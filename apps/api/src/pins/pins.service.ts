import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventType, isValidPin, ValidatePinResult } from '@hackai/shared';
import * as bcrypt from 'bcryptjs';
import { EventsService } from '../common/events.service';
import { PrismaService } from '../common/prisma.service';

/**
 * Regras dos PINs (Mensagem 1, seção 2.4):
 * - só o hash dos dois PINs fica no servidor;
 * - a resposta visível da validação é IDÊNTICA para PIN normal e PIN de coação;
 * - PIN de coação gera o evento DURESS_PIN_USED;
 * - bloqueio temporário após várias tentativas erradas.
 */
@Injectable()
export class PinsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly events: EventsService,
  ) {}

  async setPins(userId: string, pinNormal: string, pinCoacao: string): Promise<void> {
    if (!isValidPin(pinNormal) || !isValidPin(pinCoacao)) {
      throw new BadRequestException('O PIN deve ter de 4 a 6 dígitos.');
    }
    if (pinNormal === pinCoacao) {
      throw new BadRequestException('O PIN de coação deve ser diferente do PIN normal.');
    }

    const [pinNormalHash, pinDuressHash] = await Promise.all([
      bcrypt.hash(pinNormal, 10),
      bcrypt.hash(pinCoacao, 10),
    ]);

    await this.prisma.userPins.upsert({
      where: { userId },
      create: { userId, pinNormalHash, pinDuressHash },
      update: {
        pinNormalHash,
        pinDuressHash,
        failedAttempts: 0,
        lockedUntil: null,
      },
    });
    await this.events.log({ userId, type: EventType.PINS_UPDATED });
  }

  /**
   * Valida um PIN digitado. A resposta visível ({ ok: true }) é a mesma para
   * os dois PINs — nada no retorno revela que o PIN de coação foi usado.
   * Para manter até o tempo de resposta parecido, comparamos com os DOIS
   * hashes em todas as chamadas.
   */
  async validatePin(userId: string, pin: string): Promise<ValidatePinResult> {
    const pins = await this.prisma.userPins.findUnique({ where: { userId } });
    if (!pins) {
      throw new BadRequestException('PINs ainda não configurados.');
    }

    if (pins.lockedUntil && pins.lockedUntil > new Date()) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Muitas tentativas. Tente novamente em alguns minutos.',
          retryAfterSeconds: Math.ceil((pins.lockedUntil.getTime() - Date.now()) / 1000),
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const [matchNormal, matchDuress] = await Promise.all([
      bcrypt.compare(pin, pins.pinNormalHash),
      bcrypt.compare(pin, pins.pinDuressHash),
    ]);

    if (!matchNormal && !matchDuress) {
      await this.registerFailedAttempt(userId, pins.failedAttempts + 1);
      return { ok: false };
    }

    await this.prisma.userPins.update({
      where: { userId },
      data: { failedAttempts: 0, lockedUntil: null },
    });

    // PINs são diferentes por construção (setPins valida), então só um pode bater.
    if (matchDuress) {
      await this.events.log({ userId, type: EventType.DURESS_PIN_USED });
    }
    await this.events.log({ userId, type: EventType.PIN_VALIDATED });
    return { ok: true };
  }

  private async registerFailedAttempt(userId: string, attempts: number) {
    const maxAttempts = Number(this.config.get('PIN_MAX_ATTEMPTS') ?? 5);
    const lockoutSeconds = Number(this.config.get('PIN_LOCKOUT_SECONDS') ?? 300);

    const reachedLimit = attempts >= maxAttempts;
    await this.prisma.userPins.update({
      where: { userId },
      data: {
        failedAttempts: reachedLimit ? 0 : attempts,
        lockedUntil: reachedLimit ? new Date(Date.now() + lockoutSeconds * 1000) : null,
      },
    });
    if (reachedLimit) {
      await this.events.log({ userId, type: EventType.PIN_LOCKED_OUT });
    }
  }
}

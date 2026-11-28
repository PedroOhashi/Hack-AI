import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  AuthTokens,
  EventType,
  isValidPhone,
  normalizePhone,
  VerifyOtpResult,
} from '@hackai/shared';
import * as bcrypt from 'bcryptjs';
import type { StringValue } from 'ms';
import { createHash, randomInt, randomBytes } from 'crypto';
import { EventsService } from '../common/events.service';
import { PrismaService } from '../common/prisma.service';
import { SMS_PROVIDER, SmsProvider } from '../sms/sms.provider';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly events: EventsService,
    @Inject(SMS_PROVIDER) private readonly sms: SmsProvider,
  ) {}

  /**
   * Gera um código OTP de 6 dígitos e envia por SMS.
   * Códigos anteriores do mesmo telefone são invalidados.
   */
  async requestOtp(rawPhone: string): Promise<void> {
    const phone = normalizePhone(rawPhone);
    if (!isValidPhone(phone)) {
      throw new BadRequestException('Telefone inválido. Use o formato +5511999998888.');
    }

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const ttlSeconds = Number(this.config.get('OTP_TTL_SECONDS') ?? 300);

    await this.prisma.$transaction([
      this.prisma.otpCode.updateMany({
        where: { phone, consumedAt: null },
        data: { consumedAt: new Date() },
      }),
      this.prisma.otpCode.create({
        data: {
          phone,
          codeHash: await bcrypt.hash(code, 10),
          expiresAt: new Date(Date.now() + ttlSeconds * 1000),
        },
      }),
    ]);

    await this.sms.send(phone, `Seu código de verificação: ${code}`);
    await this.events.log({ phone, type: EventType.OTP_REQUESTED });
  }

  /**
   * Verifica o código OTP. Cria o usuário no primeiro acesso e emite
   * access token (JWT curto) + refresh token (opaco, longo).
   */
  async verifyOtp(
    rawPhone: string,
    code: string,
    name?: string,
  ): Promise<VerifyOtpResult> {
    const phone = normalizePhone(rawPhone);
    const otp = await this.prisma.otpCode.findFirst({
      where: { phone, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    const maxAttempts = Number(this.config.get('OTP_MAX_ATTEMPTS') ?? 5);
    const expiredOrMissing =
      !otp || otp.expiresAt < new Date() || otp.attempts >= maxAttempts;

    if (expiredOrMissing || !(await bcrypt.compare(code, otp.codeHash))) {
      if (otp) {
        await this.prisma.otpCode.update({
          where: { id: otp.id },
          data: { attempts: { increment: 1 } },
        });
      }
      await this.events.log({ phone, type: EventType.LOGIN_FAILED });
      throw new UnauthorizedException('Código inválido ou expirado.');
    }

    await this.prisma.otpCode.update({
      where: { id: otp.id },
      data: { consumedAt: new Date() },
    });

    let user = await this.prisma.user.findUnique({ where: { phone } });
    const isNewUser = !user;
    if (!user) {
      user = await this.prisma.user.create({
        data: { phone, name: name ?? null },
      });
    }

    const tokens = await this.issueTokens(user.id);
    await this.events.log({
      userId: user.id,
      type: EventType.LOGIN_SUCCEEDED,
    });
    return { ...tokens, isNewUser };
  }

  /** Rotaciona o refresh token e emite um novo par de tokens. */
  async refresh(refreshToken: string): Promise<AuthTokens> {
    const stored = await this.prisma.refreshToken.findFirst({
      where: {
        tokenHash: this.hashToken(refreshToken),
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
    if (!stored) {
      throw new UnauthorizedException('Refresh token inválido ou expirado.');
    }
    const user = await this.prisma.user.findFirst({
      where: { id: stored.userId, deletedAt: null },
    });
    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });
    return this.issueTokens(user.id);
  }

  /** Revoga todos os refresh tokens do usuário (logout em todos os aparelhos). */
  async logout(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async issueTokens(userId: string): Promise<AuthTokens> {
    const accessToken = await this.jwt.signAsync(
      { sub: userId },
      {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: (this.config.get<string>('JWT_ACCESS_TTL') ?? '15m') as StringValue,
      },
    );

    const refreshToken = randomBytes(48).toString('base64url');
    const refreshTtl = this.parseTtl(this.config.get<string>('JWT_REFRESH_TTL') ?? '30d');
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + refreshTtl),
      },
    });

    return { accessToken, refreshToken };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  /** Converte "15m" / "30d" / segundos em milissegundos. */
  private parseTtl(ttl: string): number {
    const match = /^(\d+)([smhd])?$/.exec(ttl.trim());
    if (!match) return 30 * 24 * 60 * 60 * 1000;
    const value = Number(match[1]);
    const unit = match[2] ?? 's';
    const factor = { s: 1_000, m: 60_000, h: 3_600_000, d: 86_400_000 }[unit];
    return value * (factor as number);
  }
}

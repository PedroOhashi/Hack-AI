import { Body, Controller, HttpCode, Post, Put, UseGuards } from '@nestjs/common';
import { ValidatePinResult } from '@hackai/shared';
import { AuthGuard } from '../common/auth.guard';
import { UserId } from '../common/user-id.decorator';
import { SetPinsDto, ValidatePinDto } from './pins.dto';
import { PinsService } from './pins.service';

@Controller('pins')
@UseGuards(AuthGuard)
export class PinsController {
  constructor(private readonly pins: PinsService) {}

  /** Define ou atualiza o PIN normal e o PIN de coação. */
  @Put()
  @HttpCode(204)
  setPins(@UserId() userId: string, @Body() dto: SetPinsDto): Promise<void> {
    return this.pins.setPins(userId, dto.pinNormal, dto.pinCoacao);
  }

  /**
   * Valida um PIN. Retorna sempre { ok: true } para os dois PINs válidos —
   * a resposta visível é idêntica. PIN de coação dispara evento interno.
   */
  @Post('validate')
  validate(
    @UserId() userId: string,
    @Body() dto: ValidatePinDto,
  ): Promise<ValidatePinResult> {
    return this.pins.validatePin(userId, dto.pin);
  }
}

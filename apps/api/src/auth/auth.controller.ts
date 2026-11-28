import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { AuthTokens, VerifyOtpResult } from '@hackai/shared';
import { AuthGuard } from '../common/auth.guard';
import { UserId } from '../common/user-id.decorator';
import { RefreshDto, RequestOtpDto, VerifyOtpDto } from './auth.dto';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** Pede um código OTP por SMS (em dev, o código sai no console da API). */
  @Post('otp/request')
  @HttpCode(204)
  requestOtp(@Body() dto: RequestOtpDto): Promise<void> {
    return this.auth.requestOtp(dto.phone);
  }

  /** Verifica o código e devolve access + refresh tokens. */
  @Post('otp/verify')
  verifyOtp(@Body() dto: VerifyOtpDto): Promise<VerifyOtpResult> {
    return this.auth.verifyOtp(dto.phone, dto.code, dto.name);
  }

  /** Troca um refresh token válido por um novo par de tokens. */
  @Post('refresh')
  refresh(@Body() dto: RefreshDto): Promise<AuthTokens> {
    return this.auth.refresh(dto.refreshToken);
  }

  /** Revoga os refresh tokens do usuário. */
  @Post('logout')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  logout(@UserId() userId: string): Promise<void> {
    return this.auth.logout(userId);
  }
}

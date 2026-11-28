import { IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class RequestOtpDto {
  /** Telefone em E.164 ou formato brasileiro (a API normaliza). */
  @IsString()
  @MaxLength(30)
  phone: string;
}

export class VerifyOtpDto {
  @IsString()
  @MaxLength(30)
  phone: string;

  /** Código de 6 dígitos recebido por SMS. */
  @IsString()
  @Length(6, 6)
  code: string;

  /** Nome do usuário — usado apenas no primeiro cadastro. */
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;
}

export class RefreshDto {
  @IsString()
  refreshToken: string;
}

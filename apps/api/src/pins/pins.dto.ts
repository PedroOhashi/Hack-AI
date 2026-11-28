import { IsString } from 'class-validator';

export class SetPinsDto {
  @IsString()
  pinNormal: string;

  @IsString()
  pinCoacao: string;
}

export class ValidatePinDto {
  @IsString()
  pin: string;
}

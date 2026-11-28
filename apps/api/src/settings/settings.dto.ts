import { ConsentType, PersonaRelation, VoiceGender } from '@hackai/shared';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

// ---------- Consentimentos ----------
export class ConsentItemDto {
  @IsEnum(ConsentType)
  type: ConsentType;

  @IsBoolean()
  granted: boolean;
}

export class SetConsentsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConsentItemDto)
  consents: ConsentItemDto[];
}

// ---------- Personas ----------
export class PersonaDto {
  @IsString()
  @MaxLength(60)
  displayName: string;

  @IsEnum(PersonaRelation)
  relation: PersonaRelation;

  /** Jeito de falar — texto livre curto ("fala com gírias, chama de 'filha'"). */
  @IsString()
  @MaxLength(200)
  speechStyle: string;

  @IsEnum(VoiceGender)
  voiceGender: VoiceGender;

  @IsOptional()
  @IsUrl({ require_tld: false })
  @MaxLength(500)
  photoUrl?: string | null;
}

export class UpdatePersonaDto extends PersonaDto {}

// ---------- Palavras-gatilho ----------
export class TriggerPhraseDto {
  @IsString()
  @MaxLength(120)
  phrase: string;
}

// ---------- Códigos sim/não ----------
export class CodedAnswersDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  phraseImOk?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  phraseNeedHelp?: string | null;
}

// ---------- Contatos de emergência ----------
export class EmergencyContactDto {
  @IsString()
  @MaxLength(120)
  name: string;

  /** Telefone em E.164 ou formato brasileiro (a API normaliza). */
  @IsString()
  @MaxLength(30)
  phone: string;
}

export class EmergencyContactsBulkDto {
  @IsArray()
  @ArrayMaxSize(5)
  @ValidateNested({ each: true })
  @Type(() => EmergencyContactDto)
  contacts: EmergencyContactDto[];
}

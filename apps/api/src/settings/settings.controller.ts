import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  EmergencyContact,
  Persona,
  SettingsSummary,
  TriggerPhrase,
} from '@hackai/shared';
import { AuthGuard } from '../common/auth.guard';
import { UserId } from '../common/user-id.decorator';
import {
  CodedAnswersDto,
  EmergencyContactDto,
  PersonaDto,
  SetConsentsDto,
  TriggerPhraseDto,
  UpdatePersonaDto,
} from './settings.dto';
import { SettingsService } from './settings.service';

@Controller()
@UseGuards(AuthGuard)
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  // ---------- Consentimentos ----------

  @Put('consents')
  @HttpCode(204)
  setConsents(@UserId() userId: string, @Body() dto: SetConsentsDto) {
    return this.settings.setConsents(userId, dto.consents);
  }

  // ---------- Personas ----------

  @Get('personas')
  listPersonas(@UserId() userId: string): Promise<Persona[]> {
    return this.settings.listPersonas(userId);
  }

  @Post('personas')
  createPersona(@UserId() userId: string, @Body() dto: PersonaDto): Promise<Persona> {
    return this.settings.createPersona(userId, dto);
  }

  @Patch('personas/:id')
  updatePersona(
    @UserId() userId: string,
    @Param('id') id: string,
    @Body() dto: UpdatePersonaDto,
  ): Promise<Persona> {
    return this.settings.updatePersona(userId, id, dto);
  }

  @Delete('personas/:id')
  @HttpCode(204)
  deletePersona(@UserId() userId: string, @Param('id') id: string) {
    return this.settings.deletePersona(userId, id);
  }

  @Post('personas/:id/main-contact')
  @HttpCode(204)
  setMainContact(@UserId() userId: string, @Param('id') id: string) {
    return this.settings.setMainContact(userId, id);
  }

  // ---------- Palavras-gatilho ----------

  @Get('trigger-phrases')
  listTriggerPhrases(@UserId() userId: string): Promise<TriggerPhrase[]> {
    return this.settings.listTriggerPhrases(userId);
  }

  @Post('trigger-phrases')
  addTriggerPhrase(
    @UserId() userId: string,
    @Body() dto: TriggerPhraseDto,
  ): Promise<TriggerPhrase> {
    return this.settings.addTriggerPhrase(userId, dto.phrase);
  }

  @Delete('trigger-phrases/:id')
  @HttpCode(204)
  removeTriggerPhrase(@UserId() userId: string, @Param('id') id: string) {
    return this.settings.removeTriggerPhrase(userId, id);
  }

  // ---------- Códigos sim/não ----------

  @Put('coded-answers')
  @HttpCode(204)
  setCodedAnswers(@UserId() userId: string, @Body() dto: CodedAnswersDto) {
    return this.settings.setCodedAnswers(userId, {
      phraseImOk: dto.phraseImOk ?? null,
      phraseNeedHelp: dto.phraseNeedHelp ?? null,
    });
  }

  // ---------- Contatos de emergência ----------

  @Get('emergency-contacts')
  listEmergencyContacts(@UserId() userId: string): Promise<EmergencyContact[]> {
    return this.settings.listEmergencyContacts(userId);
  }

  @Post('emergency-contacts')
  addEmergencyContact(
    @UserId() userId: string,
    @Body() dto: EmergencyContactDto,
  ): Promise<EmergencyContact> {
    return this.settings.addEmergencyContact(userId, dto);
  }

  @Patch('emergency-contacts/:id')
  updateEmergencyContact(
    @UserId() userId: string,
    @Param('id') id: string,
    @Body() dto: EmergencyContactDto,
  ): Promise<EmergencyContact> {
    return this.settings.updateEmergencyContact(userId, id, dto);
  }

  @Delete('emergency-contacts/:id')
  @HttpCode(204)
  removeEmergencyContact(@UserId() userId: string, @Param('id') id: string) {
    return this.settings.removeEmergencyContact(userId, id);
  }

  // ---------- Resumo e onboarding ----------

  @Get('settings/summary')
  getSummary(@UserId() userId: string): Promise<SettingsSummary> {
    return this.settings.getSummary(userId);
  }

  @Post('onboarding/complete')
  @HttpCode(204)
  completeOnboarding(@UserId() userId: string) {
    return this.settings.completeOnboarding(userId);
  }
}

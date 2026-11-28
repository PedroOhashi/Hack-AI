import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  CodedAnswersInput,
  ConsentInput,
  ConsentType,
  EMERGENCY_CONTACT_MAX,
  EmergencyContact,
  EmergencyContactInput,
  EventType,
  isValidPhone,
  normalizePhone,
  normalizeTriggerPhrase,
  Persona,
  PersonaInput,
  PERSONA_MAX,
  SettingsSummary,
  TRIGGER_PHRASE_MAX,
  TRIGGER_PHRASE_MAX_LEN,
  TriggerPhrase,
} from '@hackai/shared';
import { EventsService } from '../common/events.service';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
  ) {}

  // ---------- Consentimentos ----------

  async setConsents(userId: string, consents: ConsentInput[]): Promise<void> {
    for (const c of consents) {
      if (!Object.values(ConsentType).includes(c.type)) {
        throw new BadRequestException(`Tipo de consentimento inválido: ${c.type}`);
      }
    }
    await this.prisma.$transaction(
      consents.map((c) =>
        this.prisma.consent.upsert({
          where: { userId_type: { userId, type: c.type } },
          create: { userId, type: c.type, granted: c.granted },
          update: { granted: c.granted },
        }),
      ),
    );
  }

  // ---------- Personas ----------

  async listPersonas(userId: string): Promise<Persona[]> {
    const rows = await this.prisma.persona.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map(toPersona);
  }

  async createPersona(userId: string, input: PersonaInput): Promise<Persona> {
    const count = await this.prisma.persona.count({ where: { userId } });
    if (count >= PERSONA_MAX) {
      throw new BadRequestException(`Máximo de ${PERSONA_MAX} personas por usuário.`);
    }
    const row = await this.prisma.persona.create({
      data: { userId, ...input },
    });
    return toPersona(row);
  }

  async updatePersona(
    userId: string,
    personaId: string,
    input: PersonaInput,
  ): Promise<Persona> {
    await this.assertPersonaOwner(userId, personaId);
    const row = await this.prisma.persona.update({
      where: { id: personaId },
      data: input,
    });
    return toPersona(row);
  }

  async deletePersona(userId: string, personaId: string): Promise<void> {
    await this.assertPersonaOwner(userId, personaId);
    await this.prisma.persona.delete({ where: { id: personaId } });
  }

  /** Marca uma persona como contato principal (desmarca as outras). */
  async setMainContact(userId: string, personaId: string): Promise<void> {
    await this.assertPersonaOwner(userId, personaId);
    await this.prisma.$transaction([
      this.prisma.persona.updateMany({
        where: { userId },
        data: { isMainContact: false },
      }),
      this.prisma.persona.update({
        where: { id: personaId },
        data: { isMainContact: true },
      }),
    ]);
  }

  private async assertPersonaOwner(userId: string, personaId: string) {
    const persona = await this.prisma.persona.findFirst({
      where: { id: personaId, userId },
    });
    if (!persona) {
      throw new NotFoundException('Persona não encontrada.');
    }
  }

  // ---------- Palavras-gatilho ----------

  async listTriggerPhrases(userId: string): Promise<TriggerPhrase[]> {
    const rows = await this.prisma.triggerPhrase.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((r) => ({
      id: r.id,
      phrase: r.phrase,
      normalizedPhrase: r.normalizedPhrase,
    }));
  }

  async addTriggerPhrase(userId: string, phrase: string): Promise<TriggerPhrase> {
    const trimmed = phrase.trim();
    if (!trimmed || trimmed.length > TRIGGER_PHRASE_MAX_LEN) {
      throw new BadRequestException('Frase inválida.');
    }
    const normalized = normalizeTriggerPhrase(trimmed);
    if (!normalized) {
      throw new BadRequestException('Frase inválida.');
    }

    const [count, existing] = await Promise.all([
      this.prisma.triggerPhrase.count({ where: { userId } }),
      this.prisma.triggerPhrase.findUnique({
        where: {
          userId_normalizedPhrase: {
            userId,
            normalizedPhrase: normalized,
          },
        },
      }),
    ]);
    if (existing) {
      throw new BadRequestException('Esta frase já está cadastrada.');
    }
    if (count >= TRIGGER_PHRASE_MAX) {
      throw new BadRequestException(
        `Máximo de ${TRIGGER_PHRASE_MAX} palavras-gatilho por usuário.`,
      );
    }

    const row = await this.prisma.triggerPhrase.create({
      data: { userId, phrase: trimmed, normalizedPhrase: normalized },
    });
    return {
      id: row.id,
      phrase: row.phrase,
      normalizedPhrase: row.normalizedPhrase,
    };
  }

  async removeTriggerPhrase(userId: string, id: string): Promise<void> {
    const row = await this.prisma.triggerPhrase.findFirst({
      where: { id, userId },
    });
    if (!row) {
      throw new NotFoundException('Palavra-gatilho não encontrada.');
    }
    await this.prisma.triggerPhrase.delete({ where: { id } });
  }

  // ---------- Códigos sim/não ----------

  async setCodedAnswers(userId: string, input: CodedAnswersInput): Promise<void> {
    await this.prisma.codedAnswers.upsert({
      where: { userId },
      create: {
        userId,
        phraseImOk: input.phraseImOk,
        phraseNeedHelp: input.phraseNeedHelp,
      },
      update: {
        phraseImOk: input.phraseImOk,
        phraseNeedHelp: input.phraseNeedHelp,
      },
    });
  }

  // ---------- Contatos de emergência ----------

  async listEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    const rows = await this.prisma.emergencyContact.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
    return rows.map((r) => ({ id: r.id, name: r.name, phone: r.phone }));
  }

  async addEmergencyContact(
    userId: string,
    input: EmergencyContactInput,
  ): Promise<EmergencyContact> {
    const count = await this.prisma.emergencyContact.count({
      where: { userId },
    });
    if (count >= EMERGENCY_CONTACT_MAX) {
      throw new BadRequestException(
        `Máximo de ${EMERGENCY_CONTACT_MAX} contatos de emergência.`,
      );
    }
    const phone = normalizePhone(input.phone);
    if (!isValidPhone(phone)) {
      throw new BadRequestException('Telefone inválido.');
    }
    const row = await this.prisma.emergencyContact.create({
      data: { userId, name: input.name.trim(), phone },
    });
    return { id: row.id, name: row.name, phone: row.phone };
  }

  async updateEmergencyContact(
    userId: string,
    id: string,
    input: EmergencyContactInput,
  ): Promise<EmergencyContact> {
    const existing = await this.prisma.emergencyContact.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      throw new NotFoundException('Contato de emergência não encontrado.');
    }
    const phone = normalizePhone(input.phone);
    if (!isValidPhone(phone)) {
      throw new BadRequestException('Telefone inválido.');
    }
    const row = await this.prisma.emergencyContact.update({
      where: { id },
      data: { name: input.name.trim(), phone },
    });
    return { id: row.id, name: row.name, phone: row.phone };
  }

  async removeEmergencyContact(userId: string, id: string): Promise<void> {
    const row = await this.prisma.emergencyContact.findFirst({
      where: { id, userId },
    });
    if (!row) {
      throw new NotFoundException('Contato de emergência não encontrado.');
    }
    await this.prisma.emergencyContact.delete({ where: { id } });
  }

  // ---------- Onboarding / resumo ----------

  async completeOnboarding(userId: string): Promise<void> {
    const summary = await this.getSummary(userId);
    if (summary.personas.length < 1) {
      throw new BadRequestException('Cadastre ao menos 1 persona.');
    }
    if (!summary.mainContactPersonaId) {
      throw new BadRequestException('Escolha o contato principal.');
    }
    if (summary.triggerPhrases.length < 1) {
      throw new BadRequestException('Cadastre ao menos 1 palavra-gatilho.');
    }
    if (!summary.hasPins) {
      throw new BadRequestException('Configure os PINs.');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { onboardingCompletedAt: new Date() },
    });
    await this.events.log({ userId, type: EventType.ONBOARDING_COMPLETED });
  }

  async getSummary(userId: string): Promise<SettingsSummary> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        name: true,
        onboardingCompletedAt: true,
        pins: { select: { userId: true } },
        consents: true,
        personas: { orderBy: { createdAt: 'asc' } },
        triggerPhrases: { orderBy: { createdAt: 'asc' } },
        codedAnswers: true,
        emergencyContacts: { orderBy: { createdAt: 'asc' } },
      },
    });

    return {
      user: { id: user.id, phone: user.phone, name: user.name },
      hasPins: !!user.pins,
      consents: user.consents.map((c) => ({
        type: c.type as ConsentType,
        granted: c.granted,
      })),
      personas: user.personas.map(toPersona),
      mainContactPersonaId: user.personas.find((p) => p.isMainContact)?.id ?? null,
      triggerPhrases: user.triggerPhrases.map((t) => ({
        id: t.id,
        phrase: t.phrase,
        normalizedPhrase: t.normalizedPhrase,
      })),
      codedAnswers: user.codedAnswers
        ? {
            phraseImOk: user.codedAnswers.phraseImOk,
            phraseNeedHelp: user.codedAnswers.phraseNeedHelp,
          }
        : null,
      emergencyContacts: user.emergencyContacts.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
      })),
      onboardingCompletedAt: user.onboardingCompletedAt?.toISOString() ?? null,
    };
  }
}

function toPersona(row: {
  id: string;
  displayName: string;
  relation: string;
  speechStyle: string;
  voiceGender: string;
  photoUrl: string | null;
  isMainContact: boolean;
}): Persona {
  return {
    id: row.id,
    displayName: row.displayName,
    relation: row.relation as Persona['relation'],
    speechStyle: row.speechStyle,
    voiceGender: row.voiceGender as Persona['voiceGender'],
    photoUrl: row.photoUrl,
    isMainContact: row.isMainContact,
  };
}

/**
 * Persona: "contato falso" interpretado pela IA (glossário da Mensagem 0).
 */

/** Relações possíveis entre a persona e o usuário. */
export enum PersonaRelation {
  MAE = 'MAE',
  PAI = 'PAI',
  AMIGA = 'AMIGA',
  AMIGO = 'AMIGO',
  IRMA = 'IRMA',
  IRMAO = 'IRMAO',
  PARCEIRO_A = 'PARCEIRO_A',
  COLEGA = 'COLEGA',
  OUTRO = 'OUTRO',
}

export const PERSONA_RELATION_LABELS: Record<PersonaRelation, string> = {
  [PersonaRelation.MAE]: 'Mãe',
  [PersonaRelation.PAI]: 'Pai',
  [PersonaRelation.AMIGA]: 'Amiga',
  [PersonaRelation.AMIGO]: 'Amigo',
  [PersonaRelation.IRMA]: 'Irmã',
  [PersonaRelation.IRMAO]: 'Irmão',
  [PersonaRelation.PARCEIRO_A]: 'Parceiro(a)',
  [PersonaRelation.COLEGA]: 'Colega',
  [PersonaRelation.OUTRO]: 'Outro',
};

/** Gênero da voz da persona (usado na etapa de ligações com IA). */
export enum VoiceGender {
  FEMININO = 'FEMININO',
  MASCULINO = 'MASCULINO',
  NEUTRO = 'NEUTRO',
}

export const VOICE_GENDER_LABELS: Record<VoiceGender, string> = {
  [VoiceGender.FEMININO]: 'Feminina',
  [VoiceGender.MASCULINO]: 'Masculina',
  [VoiceGender.NEUTRO]: 'Neutra',
};

/** Limites do onboarding (Mensagem 1, seção 2.3). */
export const PERSONA_MIN = 1;
export const PERSONA_MAX = 5;
export const PERSONA_SPEECH_STYLE_MAX_LEN = 200;

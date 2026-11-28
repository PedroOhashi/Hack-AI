import { ConsentType } from './consents';
import { PersonaRelation, VoiceGender } from './personas';

/**
 * Contratos da API compartilhados entre mobile e backend.
 */

// ---------- Auth ----------
export interface RequestOtpInput {
  phone: string;
}

export interface VerifyOtpInput {
  phone: string;
  code: string;
  name?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface VerifyOtpResult extends AuthTokens {
  /** true quando o usuário foi criado agora (primeiro login). */
  isNewUser: boolean;
}

export interface RefreshInput {
  refreshToken: string;
}

// ---------- PIN ----------
export interface SetPinsInput {
  pinNormal: string;
  pinCoacao: string;
}

/**
 * Resposta da validação de PIN. IMPORTANTE: deve ser idêntica para PIN normal
 * e PIN de coação — nada na resposta pode revelar qual PIN foi digitado.
 */
export interface ValidatePinResult {
  ok: boolean;
}

// ---------- Consentimentos ----------
export interface ConsentInput {
  type: ConsentType;
  granted: boolean;
}

export interface SetConsentsInput {
  consents: ConsentInput[];
}

// ---------- Personas ----------
export interface PersonaInput {
  displayName: string;
  relation: PersonaRelation;
  speechStyle: string;
  voiceGender: VoiceGender;
  photoUrl?: string | null;
}

export interface Persona extends PersonaInput {
  id: string;
  isMainContact: boolean;
}

// ---------- Palavras-gatilho ----------
export interface TriggerPhraseInput {
  phrase: string;
}

export interface TriggerPhrase {
  id: string;
  phrase: string;
  normalizedPhrase: string;
}

// ---------- Códigos sim/não ----------
export interface CodedAnswersInput {
  phraseImOk: string | null;
  phraseNeedHelp: string | null;
}

// ---------- Contatos de emergência ----------
export interface EmergencyContactInput {
  name: string;
  phone: string;
}

export interface EmergencyContact extends EmergencyContactInput {
  id: string;
}

// ---------- Resumo de configurações ----------
export interface SettingsSummary {
  user: { id: string; phone: string; name: string | null };
  hasPins: boolean;
  consents: ConsentInput[];
  personas: Persona[];
  mainContactPersonaId: string | null;
  triggerPhrases: TriggerPhrase[];
  codedAnswers: CodedAnswersInput | null;
  emergencyContacts: EmergencyContact[];
  onboardingCompletedAt: string | null;
}

/**
 * Validações e limites compartilhados (usados pelo app e pela API).
 */

// ---------- PIN ----------
export const PIN_MIN_LENGTH = 4;
export const PIN_MAX_LENGTH = 6;

/** PIN: apenas dígitos, de 4 a 6 caracteres. */
export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_MIN_LENGTH},${PIN_MAX_LENGTH}}$`).test(pin);
}

// ---------- Telefone ----------
/**
 * Telefone em formato E.164 simplificado: + seguido de 8 a 15 dígitos.
 * Ex.: +5511999998888
 */
export function isValidPhone(phone: string): boolean {
  return /^\+\d{8,15}$/.test(phone);
}

/**
 * Normaliza um telefone brasileiro para E.164.
 * Aceita entradas como "+55 11 99999-8888", "11999998888" ou "(11) 99999-8888".
 * Números sem código de país recebem o prefixo +55.
 */
export function normalizePhone(input: string, defaultCountryCode = '55'): string {
  const digits = input.replace(/\D/g, '');
  if (input.trim().startsWith('+')) {
    return `+${digits}`;
  }
  if (digits.startsWith(defaultCountryCode) && digits.length > 11) {
    return `+${digits}`;
  }
  return `+${defaultCountryCode}${digits}`;
}

// ---------- Palavras-gatilho ----------
export const TRIGGER_PHRASE_MIN = 1;
export const TRIGGER_PHRASE_MAX = 10;
export const TRIGGER_PHRASE_MAX_LEN = 120;

/**
 * Normaliza uma palavra-gatilho para comparação:
 * minúsculas, sem acentos, espaços colapsados, sem pontuação nas bordas.
 */
export function normalizeTriggerPhrase(phrase: string): string {
  return phrase
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Palavras muito comuns geram alarme falso — o app deve avisar o usuário.
 * Retorna um aviso (string) ou null se a frase parece OK.
 */
export function triggerPhraseWarning(normalized: string): string | null {
  if (normalized.length === 0) {
    return 'A frase não pode ser vazia.';
  }
  const wordCount = normalized.split(' ').length;
  if (normalized.length < 6 || wordCount < 2) {
    return 'Frase muito curta ou comum pode gerar alarmes falsos. Prefira uma frase com 2+ palavras.';
  }
  return null;
}

// ---------- Contatos de emergência ----------
export const EMERGENCY_CONTACT_MAX = 5;

// ---------- Códigos de sim/não combinados ----------
export const CODED_ANSWER_MAX_LEN = 120;

// ---------- Onboarding ----------
export interface OnboardingLimits {
  personaMin: number;
  personaMax: number;
  triggerPhraseMin: number;
  triggerPhraseMax: number;
  emergencyContactMax: number;
}

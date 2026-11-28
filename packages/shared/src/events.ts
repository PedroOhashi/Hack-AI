/**
 * Tipos de evento registrados na tabela `events` (log geral).
 */
export enum EventType {
  /** O usuário digitou o PIN de coação — alerta silencioso nível 3 (alerta real na Mensagem 4). */
  DURESS_PIN_USED = 'DURESS_PIN_USED',
  /** Código OTP solicitado. */
  OTP_REQUESTED = 'OTP_REQUESTED',
  /** Login concluído com sucesso. */
  LOGIN_SUCCEEDED = 'LOGIN_SUCCEEDED',
  /** Tentativa de login/verificação falhou. */
  LOGIN_FAILED = 'LOGIN_FAILED',
  /** Conta excluída pelo usuário (LGPD). */
  ACCOUNT_DELETED = 'ACCOUNT_DELETED',
  /** PINs definidos ou atualizados. */
  PINS_UPDATED = 'PINS_UPDATED',
  /** PIN validado com sucesso (normal ou coação — o payload indica qual, uso interno). */
  PIN_VALIDATED = 'PIN_VALIDATED',
  /** PIN bloqueado temporariamente por tentativas erradas. */
  PIN_LOCKED_OUT = 'PIN_LOCKED_OUT',
  /** Onboarding concluído. */
  ONBOARDING_COMPLETED = 'ONBOARDING_COMPLETED',
}

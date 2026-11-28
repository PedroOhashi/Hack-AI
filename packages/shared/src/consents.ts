/**
 * Tipos de consentimento pedidos no onboarding (Mensagem 1, seção 2.3 item 2).
 */
export enum ConsentType {
  /** Localização em segundo plano. */
  BACKGROUND_LOCATION = 'BACKGROUND_LOCATION',
  /** Notificações push. */
  NOTIFICATIONS = 'NOTIFICATIONS',
  /** Microfone (para os recursos de voz). */
  MICROPHONE = 'MICROPHONE',
  /** Gravação de evidências durante alertas (opcional). */
  EVIDENCE_RECORDING = 'EVIDENCE_RECORDING',
}

export const CONSENT_TYPE_LABELS: Record<ConsentType, string> = {
  [ConsentType.BACKGROUND_LOCATION]: 'Localização em segundo plano',
  [ConsentType.NOTIFICATIONS]: 'Notificações',
  [ConsentType.MICROPHONE]: 'Microfone',
  [ConsentType.EVIDENCE_RECORDING]: 'Gravação de evidências durante alertas',
};

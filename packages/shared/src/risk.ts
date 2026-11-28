/**
 * Níveis de risco — padrão único para todo o projeto (Mensagem 0, seção 5).
 * Regra: o nível de um incidente só sobe automaticamente; só desce com o PIN normal.
 */
export enum RiskLevel {
  /** Tudo dentro do esperado. Nenhuma ação. */
  NORMAL = 0,
  /** Ex.: desvio de rota sem outros sinais. Inicia/continua a escada de verificação. */
  ATENCAO = 1,
  /** Ex.: respostas evasivas, sinais de coação, sem resposta na escada. Alerta à rede de apoio. */
  RISCO_PROVAVEL = 2,
  /** Ex.: palavra-gatilho, PIN de coação, pedido codificado. Alerta geral + localização ao vivo. */
  PERIGO_IMINENTE = 3,
}

export const RISK_LEVEL_NAMES: Record<RiskLevel, string> = {
  [RiskLevel.NORMAL]: 'Normal',
  [RiskLevel.ATENCAO]: 'Atenção',
  [RiskLevel.RISCO_PROVAVEL]: 'Risco provável',
  [RiskLevel.PERIGO_IMINENTE]: 'Perigo iminente',
};

export const cores = {
  primary: '#3A8E8C',
  primarySoft: '#E3F1F0',
  primaryDark: '#2C6F6D',
  secondary: '#5B7DB1',
  secondarySoft: '#E8EEF6',
  background: '#F7F5F2',
  surface: '#FFFFFF',
  text: '#2F3437',
  textMuted: '#7A8085',
  warning: '#E07A5F',
  warningSoft: '#FBEAE5',
  danger: '#C8553D',
  dangerSoft: '#F7E3DE',
  riskLow: '#7FB685',
  riskMid: '#F2C14E',
  riskHigh: '#E07A5F',
} as const

export const riscoCores = {
  baixo: cores.riskLow,
  medio: cores.riskMid,
  alto: cores.riskHigh,
} as const

export const riscoRotulo = {
  baixo: 'Baixo',
  medio: 'Médio',
  alto: 'Alto',
} as const

export type NivelRisco = keyof typeof riscoCores

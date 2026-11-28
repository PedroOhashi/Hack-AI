import type { Ocorrencia } from '../services'

export function distanciaMetros(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000, rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function fmtDistancia(m: number) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`
}

export function haQuanto(iso: string) {
  const min = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (min < 60) return `há ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `há ${h}h`
  return `há ${Math.round(h / 24)}d`
}

export const iconesTipo: Record<string, string> = {
  assalto: '🚨', assalto_em_andamento: '🚨', tentativa_de_assalto: '⚠️', furto: '👜',
  assedio: '⚠️', atividade_suspeita: '👀', acidente: '🚗', alagamento: '🌊',
  via_interditada: '🚧', pouca_iluminacao: '🌑', poste_apagado: '💡', area_deserta: '🌑',
  outro: '📍',
}

export const rotulosTipo: Record<string, string> = {
  assalto: 'Assalto', assalto_em_andamento: 'Assalto em andamento', tentativa_de_assalto: 'Tentativa de assalto',
  furto: 'Furto', assedio: 'Assédio', atividade_suspeita: 'Atividade suspeita', acidente: 'Acidente',
  alagamento: 'Alagamento', via_interditada: 'Via interditada', pouca_iluminacao: 'Pouca iluminação',
  poste_apagado: 'Poste apagado', area_deserta: 'Área deserta', outro: 'Outro',
}

export const descricaoTipo: Record<string, string> = {
  assalto: 'Roubo com violência ou ameaça reportado neste ponto.',
  assalto_em_andamento: 'Assalto acontecendo agora — evite a área e, em emergência, ligue 190.',
  tentativa_de_assalto: 'Tentativa de assalto reportada. A pessoa suspeita pode ainda estar na região.',
  furto: 'Objeto levado sem violência (celular, bolsa, bicicleta).',
  assedio: 'Assédio ou importunação reportada neste local.',
  atividade_suspeita: 'Comportamento suspeito observado por alguém da comunidade.',
  acidente: 'Acidente de trânsito neste trecho.',
  alagamento: 'Via alagada ou com risco de alagamento.',
  via_interditada: 'Via bloqueada temporariamente.',
  pouca_iluminacao: 'Trecho mal iluminado — evite passar sozinho à noite.',
  poste_apagado: 'Poste com a lâmpada apagada ou queimada.',
  area_deserta: 'Local deserto e sem movimento.',
  outro: 'Alerta reportado pela comunidade.',
}

export const corCategoria: Record<Ocorrencia['categoria'], string> = {
  seguranca: '#E07A5F',
  transito: '#F2A65A',
  iluminacao: '#6C6A8E',
}

export const tiposPorCategoria: { categoria: Ocorrencia['categoria']; rotulo: string; tipos: string[] }[] = [
  { categoria: 'seguranca', rotulo: 'Segurança', tipos: ['assalto', 'assalto_em_andamento', 'atividade_suspeita', 'assedio', 'furto', 'tentativa_de_assalto'] },
  { categoria: 'transito', rotulo: 'Trânsito', tipos: ['acidente', 'alagamento', 'via_interditada'] },
  { categoria: 'iluminacao', rotulo: 'Iluminação', tipos: ['pouca_iluminacao', 'poste_apagado', 'area_deserta'] },
]

export function periodoDoDia(iso: string): 'manha' | 'tarde' | 'noite' | 'madrugada' {
  const h = new Date(iso).getHours()
  if (h < 6) return 'madrugada'
  if (h < 12) return 'manha'
  if (h < 18) return 'tarde'
  return 'noite'
}

// Posição simulada do usuário (coerente com a tela Início)
export function posicaoSimulada(casa: { lat: number; lng: number }, trabalho: { lat: number; lng: number }) {
  const d = new Date()
  const diaUtil = d.getDay() >= 1 && d.getDay() <= 5
  const h = d.getHours()
  return diaUtil && h >= 9 && h < 18 ? trabalho : casa
}

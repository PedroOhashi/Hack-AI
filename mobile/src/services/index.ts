import bairrosJson from '../data/bairros.json'
import ocorrenciasJson from '../data/ocorrencias.json'
import areasEscurasJson from '../data/areas-escuras.json'
import usuariosJson from '../data/usuarios-comunidade.json'
import noticiasJson from '../data/noticias.json'
import usuarioJson from '../data/usuario.json'
import rotinaJson from '../data/rotina.json'
import rotasJson from '../data/rotas.json'
import appsJson from '../data/apps-conectaveis.json'
import alertasJson from '../data/alertas.json'
import amigosJson from '../data/amigos.json'
import chatJson from '../data/chat-respostas.json'

export type NivelRisco = 'baixo' | 'medio' | 'alto'

export interface Bairro {
  id: string; nome: string; lat: number; lng: number
  nivelRisco: NivelRisco; indiceCriminalidade: number
  tendencia: 'subindo' | 'estavel' | 'caindo'; tiposMaisComuns: string[]
}

export interface Ocorrencia {
  id: string; categoria: 'seguranca' | 'transito' | 'iluminacao'
  tipo: string; descricao: string; lat: number; lng: number
  bairroId: string; dataHora: string; expiraEm: string | null
  status: 'ativo' | 'expirado' | 'resolvido'
  autorId: string | null; anonimo: boolean
  confirmacoes: number; negacoes: number; uteis: number; comentarios: unknown[]
}

export interface AreaEscura {
  id: string; nome: string; bairroId: string
  nivel: 'pouca' | 'muito_escura'; pontos: [number, number][]; confirmacoes: number
}

export interface UsuarioComunidade {
  id: string; nome: string; bairro: string; reputacao: number; relatosFeitos: number; selo: string
}

export interface Noticia {
  id: string; bairroId: string; titulo: string; resumo: string
  fonte: string; data: string; categoria: string
}

export interface Rota {
  id: string; nome: string; meio: string; horarioHabitual: string
  duracaoMin: number; pontos: [number, number][]
}

export interface AppConectavel {
  id: string; nome: string; icone: string; cor: string; aprende: string
  acessa: string[]; naoAcessa: string[]; resumo: string
  recomendado?: boolean; pontos: number
}

export interface AlertaPassado {
  id: string; titulo: string; detalhe: string; dataHora: string
  etapaAlcancada: number; status: string
}

export interface Amigo {
  id: string; nome: string; foto: string | null; lat: number; lng: number
  ultimaAtualizacao: string; bateria: number
  compartilhando: 'sempre' | 'temporario' | 'pausado'
  status: 'em_casa' | 'em_movimento' | 'no_trabalho' | 'offline'; bairro: string
}

export interface RespostaChat {
  intencao: string; palavrasChave: string[]; modelo: string
}

export interface BlocoAgenda {
  local: string
  de?: string
  ate?: string
}

export interface LocalHabitual {
  id: string; nome: string; bairro: string; lat: number; lng: number; icone: string
}

export interface Rotina {
  locais: LocalHabitual[]
  semana: { dia: string; agenda: BlocoAgenda[] }[]
}

export const bairros = bairrosJson as Bairro[]
export const rotina = rotinaJson as Rotina
export const usuarioBase = usuarioJson

const atraso = (min = 300, max = 600) =>
  new Promise((r) => setTimeout(r, min + Math.random() * (max - min)))

const comAtraso = async <T>(dados: T): Promise<T> => {
  await atraso()
  return dados
}

// Funções que simulam uma API — depois podem ser trocadas por chamadas reais.
export const getBairros = () => comAtraso(bairros)
export const getBairro = (id: string) => comAtraso(bairros.find((b) => b.id === id))
export const getOcorrencias = () => comAtraso(ocorrenciasJson as Ocorrencia[])
export const getOcorrenciasAtivas = () =>
  comAtraso((ocorrenciasJson as Ocorrencia[]).filter((o) => o.status === 'ativo'))
export const getAreasEscuras = () => comAtraso(areasEscurasJson as AreaEscura[])
export const getUsuariosComunidade = () => comAtraso(usuariosJson as UsuarioComunidade[])
export const getNoticias = (bairroId?: string) =>
  comAtraso(
    bairroId
      ? (noticiasJson as Noticia[]).filter((n) => n.bairroId === bairroId)
      : (noticiasJson as Noticia[])
  )
export const getRotina = () => comAtraso(rotinaJson as Rotina)
export const getRotas = () => comAtraso(rotasJson as Rota[])
export const getAppsConectaveis = () => comAtraso(appsJson as AppConectavel[])
export const getAlertas = () => comAtraso(alertasJson as AlertaPassado[])
export const getAmigos = () => comAtraso(amigosJson)
export const getRespostasChat = () => comAtraso(chatJson as RespostaChat[])

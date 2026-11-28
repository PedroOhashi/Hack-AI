import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'
import amigosJson from '../data/amigos.json'
import usuarioJson from '../data/usuario.json'
import type { Amigo, Ocorrencia } from '../services'

export interface Contato {
  id: string
  nome: string
  telefone: string
  relacao: string
  canal: 'whatsapp' | 'sms' | 'ligacao'
  status?: 'confirmado' | 'pendente'
}

export interface ConfigCascata {
  esperaNotificacaoMin: number
  esperaLigacaoMin: number
  tentarLigarDuasVezes: boolean
  enviarLocalizacao: boolean
  enviarAudioAmbiente: boolean
  acionarEmergencia: boolean
  servicosEmergencia: { policia: boolean; samu: boolean; bombeiros: boolean }
  sensibilidade: 'tranquilo' | 'equilibrado' | 'atento'
  horarioSilencioso: { ativo: boolean; inicio: string; fim: string }
}

export interface ConfigDisfarce {
  persona: string
  nomeChamada: string
  voz: 'feminina' | 'masculina'
  fraseGatilho: string
  deteccaoAuto?: boolean
}

export interface Mensagem {
  id: string
  de: 'usuario' | 'agente'
  texto: string
  dataHora: string
  cartao?: { tipo: string; dados: unknown }
  acoes?: { rotulo: string; acao: string }[]
}

export interface SessaoEstamosJuntos {
  id: string
  nome: string
  membros: string[]
  centro: { lat: number; lng: number }
  raioMetros: number
  status: 'ativa' | 'encerrada'
}

export type StatusAgente = 'aprendendo' | 'ativo' | 'pausado' | 'viagem'
export type EstadoRotina = 'normal' | 'desvio' | 'alerta'

export interface EventoAgente {
  id: string
  motivo: string
  dataHora: string
  etapaAlcancada: 0 | 1 | 2 | 3
  resolucao: string
  duracaoSeg: number
  silencioso?: boolean
  disfarce?: boolean
}

export interface AmigoExtra extends Amigo {
  posicaoRelativa?: { lat: number; lng: number }
  dentroDoRaio?: boolean
}

interface Estado {
  onboardingConcluido: boolean
  onboardingPasso: number
  usuario: {
    nome: string; sobrenome: string; telefone: string; foto: string | null
    email?: string; enderecoCasa?: string; enderecoTrabalho?: string
    tipoSanguineo?: string; alergias?: string; condicoes?: string; observacoes?: string
  }
  appsConectados: string[]
  contatosSeguranca: Contato[]
  configCascata: ConfigCascata
  palavraSeguranca: string
  palavraCoacao: string
  statusAgente: StatusAgente
  estadoRotina: EstadoRotina
  agentePausadoAte: string | null
  checkIns: string[]
  avisoForaDaRotina: { destino: string; volta: string } | null
  relatosDoUsuario: Ocorrencia[]
  amigos: Amigo[]
  pedidosAmizade: { id: string; nome: string; bairro: string; dataHora: string }[]
  compartilhamentoLocalizacao: 'sempre' | 'temporario' | 'pausado'
  sessoesEstamosJuntos: SessaoEstamosJuntos[]
  conversaChat: Mensagem[]
  configDisfarce: ConfigDisfarce
  bairrosSeguidos: string[]
  noticiasSalvas: string[]
  alertasNoticias: boolean
  eventosAgente: EventoAgente[]
  fontesPausadas: string[]
  modoViagem: boolean
  notificacoes: Record<string, boolean>
  retencaoDias: number
  processamentoLocal: boolean
  permissoesApps: Record<string, string[]>
  preferenciasJuntos: { raioPadrao: number; perguntarAoSair: boolean; cascataSemResposta: boolean; esperaMin: number; avisarAmigosAlerta: boolean }

  setOnboardingPasso: (passo: number) => void
  setUsuario: (u: Partial<Estado['usuario']>) => void
  conectarApp: (id: string) => void
  desconectarApp: (id: string) => void
  setContatosSeguranca: (c: Contato[]) => void
  setConfigCascata: (c: Partial<ConfigCascata>) => void
  setPalavras: (seguranca: string, coacao: string) => void
  setConfigDisfarce: (c: Partial<ConfigDisfarce>) => void
  concluirOnboarding: (modoDemo?: boolean) => void
  setStatusAgente: (s: StatusAgente) => void
  setEstadoRotina: (e: EstadoRotina) => void
  pausarAgenteAte: (iso: string | null) => void
  registrarCheckIn: () => void
  setAvisoForaDaRotina: (a: Estado['avisoForaDaRotina']) => void
  adicionarRelato: (o: Ocorrencia) => void
  setCompartilhamentoLocalizacao: (v: Estado['compartilhamentoLocalizacao']) => void
  adicionarMensagemChat: (m: Mensagem) => void
  limparConversaChat: () => void
  toggleBairroSeguido: (id: string) => void
  toggleNoticiaSalva: (id: string) => void
  setAlertasNoticias: (v: boolean) => void
  adicionarEventoAgente: (e: EventoAgente) => void
  toggleFontePausada: (id: string) => void
  setModoViagem: (v: boolean) => void
  criarSessaoEstamosJuntos: (s: SessaoEstamosJuntos) => void
  encerrarSessaoEstamosJuntos: (id: string) => void
  aceitarPedidoAmizade: (id: string) => void
  recusarPedidoAmizade: (id: string) => void
  removerAmigo: (id: string) => void
  adicionarAmigo: (a: Amigo) => void
  setNotificacao: (k: string, v: boolean) => void
  setRetencaoDias: (v: number) => void
  setProcessamentoLocal: (v: boolean) => void
  togglePermissaoApp: (appId: string, perm: string) => void
  setPreferenciasJuntos: (p: Partial<Estado['preferenciasJuntos']>) => void
  atualizarContato: (id: string, c: Partial<Contato>) => void
  confirmarConviteContato: (id: string) => void
  resetarTudo: () => void
}

const estadoInicial = {
  onboardingConcluido: false,
  onboardingPasso: 1,
  usuario: { nome: '', sobrenome: '', telefone: '', foto: null as string | null },
  appsConectados: [] as string[],
  contatosSeguranca: [] as Contato[],
  configCascata: {
    esperaNotificacaoMin: 2,
    esperaLigacaoMin: 3,
    tentarLigarDuasVezes: true,
    enviarLocalizacao: true,
    enviarAudioAmbiente: false,
    acionarEmergencia: true,
    servicosEmergencia: { policia: true, samu: true, bombeiros: false },
    sensibilidade: 'equilibrado',
    horarioSilencioso: { ativo: false, inicio: '23:00', fim: '06:00' },
  } as ConfigCascata,
  palavraSeguranca: '',
  palavraCoacao: '',
  statusAgente: 'aprendendo' as StatusAgente,
  estadoRotina: 'normal' as EstadoRotina,
  agentePausadoAte: null as string | null,
  checkIns: [] as string[],
  avisoForaDaRotina: null,
  relatosDoUsuario: [] as Ocorrencia[],
  amigos: (amigosJson as { amigos: Amigo[] }).amigos,
  pedidosAmizade: amigosJson.pedidos,
  compartilhamentoLocalizacao: 'sempre' as const,
  sessoesEstamosJuntos: [] as SessaoEstamosJuntos[],
  conversaChat: [] as Mensagem[],
  bairrosSeguidos: [] as string[],
  noticiasSalvas: [] as string[],
  alertasNoticias: false,
  eventosAgente: [] as EventoAgente[],
  fontesPausadas: [] as string[],
  modoViagem: false,
  notificacoes: {
    alertasMapaRota: true, estamosJuntos: true, amigosChegaram: true,
    relatosPerto: true, relatosBairrosSeguidos: true, noticiasBairros: false,
    comunidade: true, resumoSemanal: false,
  } as Record<string, boolean>,
  retencaoDias: 30,
  processamentoLocal: true,
  permissoesApps: {} as Record<string, string[]>,
  preferenciasJuntos: {
    raioPadrao: 300, perguntarAoSair: true, cascataSemResposta: true,
    esperaMin: 5, avisarAmigosAlerta: true,
  },
  configDisfarce: {
    persona: 'mae', nomeChamada: 'mãe', voz: 'feminina', fraseGatilho: '', deteccaoAuto: true,
  } as ConfigDisfarce,
}

export const useStore = create<Estado>()(
  persist(
    (set) => ({
      ...estadoInicial,

      setOnboardingPasso: (onboardingPasso) => set({ onboardingPasso }),
      setUsuario: (u) => set((s) => ({ usuario: { ...s.usuario, ...u } })),
      conectarApp: (id) =>
        set((s) => ({
          appsConectados: s.appsConectados.includes(id) ? s.appsConectados : [...s.appsConectados, id],
        })),
      desconectarApp: (id) =>
        set((s) => ({ appsConectados: s.appsConectados.filter((a) => a !== id) })),
      setContatosSeguranca: (contatosSeguranca) => set({ contatosSeguranca }),
      setConfigCascata: (c) => set((s) => ({ configCascata: { ...s.configCascata, ...c } })),
      setPalavras: (palavraSeguranca, palavraCoacao) => set({ palavraSeguranca, palavraCoacao }),
      setConfigDisfarce: (c) => set((s) => ({ configDisfarce: { ...s.configDisfarce, ...c } })),
      concluirOnboarding: (modoDemo) =>
        set({ onboardingConcluido: true, statusAgente: modoDemo ? 'ativo' : 'aprendendo' }),
      setStatusAgente: (statusAgente) => set({ statusAgente }),
      setEstadoRotina: (estadoRotina) => set({ estadoRotina }),
      pausarAgenteAte: (agentePausadoAte) =>
        set({ agentePausadoAte, statusAgente: agentePausadoAte ? 'pausado' : 'ativo' }),
      registrarCheckIn: () => set((s) => ({ checkIns: [...s.checkIns, new Date().toISOString()] })),
      setAvisoForaDaRotina: (avisoForaDaRotina) => set({ avisoForaDaRotina }),
      adicionarRelato: (o) => set((s) => ({ relatosDoUsuario: [o, ...s.relatosDoUsuario] })),
      setCompartilhamentoLocalizacao: (compartilhamentoLocalizacao) =>
        set({ compartilhamentoLocalizacao }),
      adicionarMensagemChat: (m) => set((s) => ({ conversaChat: [...s.conversaChat, m] })),
      limparConversaChat: () => set({ conversaChat: [] }),
      toggleBairroSeguido: (id) =>
        set((s) => ({
          bairrosSeguidos: s.bairrosSeguidos.includes(id)
            ? s.bairrosSeguidos.filter((b) => b !== id)
            : [...s.bairrosSeguidos, id],
        })),
      toggleNoticiaSalva: (id) =>
        set((s) => ({
          noticiasSalvas: s.noticiasSalvas.includes(id)
            ? s.noticiasSalvas.filter((n) => n !== id)
            : [...s.noticiasSalvas, id],
        })),
      setAlertasNoticias: (alertasNoticias) => set({ alertasNoticias }),
      adicionarEventoAgente: (e) => set((s) => ({ eventosAgente: [e, ...s.eventosAgente] })),
      toggleFontePausada: (id) =>
        set((s) => ({
          fontesPausadas: s.fontesPausadas.includes(id)
            ? s.fontesPausadas.filter((f) => f !== id)
            : [...s.fontesPausadas, id],
        })),
      setModoViagem: (modoViagem) => set({ modoViagem }),
      criarSessaoEstamosJuntos: (sessao) =>
        set((s) => ({ sessoesEstamosJuntos: [...s.sessoesEstamosJuntos, sessao] })),
      encerrarSessaoEstamosJuntos: (id) =>
        set((s) => ({
          sessoesEstamosJuntos: s.sessoesEstamosJuntos.map((x) =>
            x.id === id ? { ...x, status: 'encerrada' as const } : x
          ),
        })),
      aceitarPedidoAmizade: (id) =>
        set((s) => {
          const pedido = s.pedidosAmizade.find((p) => p.id === id)
          if (!pedido) return s
          return {
            pedidosAmizade: s.pedidosAmizade.filter((p) => p.id !== id),
            amigos: [
              ...s.amigos,
              {
                id: `am${Date.now()}`, nome: pedido.nome, foto: null,
                lat: -8.045, lng: -34.9, ultimaAtualizacao: new Date().toISOString(),
                bateria: 80, compartilhando: 'sempre' as const, status: 'em_casa' as const,
                bairro: pedido.bairro,
              },
            ],
          }
        }),
      recusarPedidoAmizade: (id) =>
        set((s) => ({ pedidosAmizade: s.pedidosAmizade.filter((p) => p.id !== id) })),
      removerAmigo: (id) => set((s) => ({ amigos: s.amigos.filter((a) => a.id !== id) })),
      adicionarAmigo: (a) => set((s) => ({ amigos: [...s.amigos, a] })),
      setNotificacao: (k, v) => set((s) => ({ notificacoes: { ...s.notificacoes, [k]: v } })),
      setRetencaoDias: (retencaoDias) => set({ retencaoDias }),
      setProcessamentoLocal: (processamentoLocal) => set({ processamentoLocal }),
      togglePermissaoApp: (appId, perm) =>
        set((s) => {
          const atual = s.permissoesApps[appId] ?? []
          return {
            permissoesApps: {
              ...s.permissoesApps,
              [appId]: atual.includes(perm) ? atual.filter((p) => p !== perm) : [...atual, perm],
            },
          }
        }),
      setPreferenciasJuntos: (p) => set((s) => ({ preferenciasJuntos: { ...s.preferenciasJuntos, ...p } })),
      atualizarContato: (id, c) =>
        set((s) => ({ contatosSeguranca: s.contatosSeguranca.map((x) => (x.id === id ? { ...x, ...c } : x)) })),
      confirmarConviteContato: (id) =>
        set((s) => ({
          contatosSeguranca: s.contatosSeguranca.map((x) => (x.id === id ? { ...x, status: 'confirmado' as const } : x)),
        })),
      resetarTudo: () => {
        AsyncStorage.removeItem('guardiao-store')
        set({
          ...estadoInicial,
          usuario: { ...estadoInicial.usuario },
          configCascata: { ...estadoInicial.configCascata, servicosEmergencia: { ...estadoInicial.configCascata.servicosEmergencia }, horarioSilencioso: { ...estadoInicial.configCascata.horarioSilencioso } },
          amigos: (amigosJson as { amigos: Amigo[] }).amigos,
          pedidosAmizade: amigosJson.pedidos,
          configDisfarce: { ...estadoInicial.configDisfarce },
        })
      },
    }),
    { name: 'guardiao-store', storage: createJSONStorage(() => AsyncStorage) }
  )
)

export const demoUsuario = usuarioJson

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell, Check, CheckCheck, ChevronDown, Clock, MapPin, Mic, MicOff, PhoneCall, PhoneOff,
  ShieldCheck, Siren, Volume2, VolumeX, X,
} from 'lucide-react'
import { MapContainer, Marker, Polyline, TileLayer } from 'react-leaflet'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { BottomSheet } from '../../components/BottomSheet'
import { Input } from '../../components/Form'
import { LogoMarca } from '../../components/Logo'
import { Avatar } from '../../components/Avatar'
import { iconeUsuario } from '../../components/mapa/pins'
import { useToast } from '../../components/Toast'
import { posicaoSimulada } from '../../utils'
import { usuarioBase } from '../../services'
import { useStore } from '../../store/useStore'

type Estado =
  | 'passo0' | 'notificacao' | 'chamada' | 'em_ligacao' | 'acionando' | 'resolvido'
type Resolucao = 'notificacao' | 'ligacao' | 'acionamento' | 'silencioso' | null

interface S {
  estado: Estado
  tentativaPalavra: number
  ligacoesFeitas: number
  resolucao: Resolucao
  silencioso: boolean
  cenario: string
  inicioTs: number
}

type A =
  | { t: 'avancar'; para: Estado }
  | { t: 'errou_palavra' }
  | { t: 'nova_ligacao' }
  | { t: 'resolver'; como: NonNullable<Resolucao> }
  | { t: 'silencioso' }
  | { t: 'cenario'; nome: string }
  | { t: 'reiniciar'; para: Estado }

const inicial = (para: Estado): S => ({
  estado: para, tentativaPalavra: 0, ligacoesFeitas: 0,
  resolucao: null, silencioso: false, cenario: 'desvio', inicioTs: Date.now(),
})

function reducer(s: S, a: A): S {
  switch (a.t) {
    case 'avancar': return { ...s, estado: a.para }
    case 'errou_palavra': return { ...s, tentativaPalavra: s.tentativaPalavra + 1 }
    case 'nova_ligacao': return { ...s, ligacoesFeitas: s.ligacoesFeitas + 1, estado: 'chamada' }
    case 'resolver': return { ...s, estado: 'resolvido', resolucao: a.como }
    case 'silencioso': return { ...s, estado: 'resolvido', resolucao: 'notificacao', silencioso: true }
    case 'cenario': return { ...s, cenario: a.nome }
    case 'reiniciar': return { ...inicial(a.para), cenario: s.cenario }
  }
}

const cenarios: Record<string, { nome: string; sinais: { icone: string; texto: string }[] }> = {
  desvio: {
    nome: 'Desvio de rota à noite',
    sinais: [
      { icone: '📍', texto: 'Rota diferente: você está 2,4 km fora do trajeto trabalho → casa (Localização / Waze)' },
      { icone: '🕘', texto: 'Horário: 21:40, normalmente você já está em casa às 20h (rotina aprendida)' },
      { icone: '📅', texto: 'Sem compromisso na agenda para este horário (Google Agenda)' },
      { icone: '⚠️', texto: 'Área com 4 relatos de assalto nos últimos 7 dias (Rede Guardião)' },
    ],
  },
  uber: {
    nome: 'Viagem de Uber com desvio',
    sinais: [
      { icone: '🚗', texto: 'Viagem de Uber desviou 3,1 km do trajeto previsto (Uber)' },
      { icone: '📍', texto: 'Velocidade parou por 4 min em local desconhecido (Localização)' },
      { icone: '⚠️', texto: 'Região com alerta ativo de assalto no mapa (Rede Guardião)' },
    ],
  },
  compromisso: {
    nome: 'Não chegou ao compromisso',
    sinais: [
      { icone: '📅', texto: 'Compromisso "Faculdade" começou há 40 min e você não está lá (Agenda)' },
      { icone: '📍', texto: 'Celular está a 6 km do local do compromisso (Localização)' },
      { icone: '📱', texto: 'Sem uso do celular há 50 min (atividade)' },
    ],
  },
  queda: {
    nome: 'Queda detectada pelo smartwatch',
    sinais: [
      { icone: '💓', texto: 'Impacto seguido de imobilidade detectado (Smartwatch)' },
      { icone: '📍', texto: 'Você está a 300 m da calçada usual, fora do caminho (Localização)' },
      { icone: '📱', texto: 'Nenhuma interação com o celular após o impacto (atividade)' },
    ],
  },
}

const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)
const rastro: [number, number][] = [
  [posicao.lat + 0.004, posicao.lng + 0.003], [posicao.lat + 0.002, posicao.lng + 0.001],
  [posicao.lat, posicao.lng],
]

function falar(texto: string, feminina = false) {
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(texto)
    u.lang = 'pt-BR'
    u.pitch = feminina ? 1.15 : 1
    const vozes = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('pt'))
    const fem = vozes.find((v) => /luciana|francisca|female|maria|helena/i.test(v.name))
    u.voice = (feminina ? fem : null) ?? vozes[0] ?? null
    speechSynthesis.speak(u)
  } catch { /* voz não disponível */ }
}

export default function Cascata() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const toast = useToast()
  const {
    usuario, configCascata, palavraSeguranca, palavraCoacao, contatosSeguranca,
    adicionarEventoAgente, setEstadoRotina, amigos,
  } = useStore()
  const nome = usuario.nome || 'Ana'

  const [s, dispatch] = useReducer(reducer, params.get('inicio') === 'etapa3' ? 'acionando' : 'passo0', inicial)
  const [velocidade, setVelocidade] = useState(1)
  const [sinaisVisiveis, setSinaisVisiveis] = useState(0)
  const [pontuacao, setPontuacao] = useState(0)
  const [countdown, setCountdown] = useState(0)
  const [tempoLigacao, setTempoLigacao] = useState(0)
  const [transcricao, setTranscricao] = useState('')
  const [palavraInput, setPalavraInput] = useState('')
  const [confirmEstouBem, setConfirmEstouBem] = useState(false)
  const [cancelarAberto, setCancelarAberto] = useState(false)
  const [palavraCancelar, setPalavraCancelar] = useState('')
  const [erroCancelar, setErroCancelar] = useState('')
  const [checklist, setChecklist] = useState(0)
  const [mudo, setMudo] = useState(false)
  const [contatoConfirmou, setContatoConfirmou] = useState(false)
  const [painelAberto, setPainelAberto] = useState(true)
  const [aprendizado, setAprendizado] = useState<boolean | null>(null)
  const registroFeito = useRef(false)

  // 1 min real = 5 s na demo
  const seg = useCallback((min: number) => (min * 5) / velocidade, [velocidade])
  const esperaNotificacao = useMemo(() => seg(configCascata.esperaNotificacaoMin), [seg, configCascata.esperaNotificacaoMin])
  const esperaLigacao = useMemo(() => seg(configCascata.esperaLigacaoMin), [seg, configCascata.esperaLigacaoMin])

  const contatos = contatosSeguranca.length
    ? contatosSeguranca
    : [{ id: 'c1', nome: 'Maria (mãe)', telefone: '', relacao: 'mae', canal: 'whatsapp' as const }]

  const amigosPerto = amigos.filter((a) => a.compartilhando !== 'pausado').slice(0, 2)

  // ---------- Passo 0: sinais + pontuação ----------
  const sinais = cenarios[s.cenario].sinais
  useEffect(() => {
    if (s.estado !== 'passo0') return
    setSinaisVisiveis(0); setPontuacao(0)
    const timers: number[] = []
    sinais.forEach((_, i) => timers.push(window.setTimeout(() => setSinaisVisiveis(i + 1), 700 * (i + 1))))
    timers.push(window.setTimeout(() => {
      const int = setInterval(() => {
        setPontuacao((p) => {
          if (p >= 78) { clearInterval(int); return 78 }
          return p + 6
        })
      }, 80)
    }, 700 * sinais.length))
    timers.push(window.setTimeout(() => dispatch({ t: 'avancar', para: 'notificacao' }), 700 * sinais.length + 1600))
    return () => timers.forEach(clearTimeout)
  }, [s.estado, sinais])

  // ---------- Etapa 1: notificação + countdown ----------
  useEffect(() => {
    if (s.estado !== 'notificacao') return
    setCountdown(Math.round(esperaNotificacao))
    const int = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(int); dispatch({ t: 'nova_ligacao' }); return 0 }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(int)
  }, [s.estado, esperaNotificacao])

  // ---------- Etapa 2: chamada em andamento ----------
  useEffect(() => {
    if (s.estado !== 'em_ligacao') return
    setTempoLigacao(0)
    const fala = `Oi, ${nome}. Aqui é o Guardião. Percebi que você saiu da sua rota habitual e queria saber se está tudo bem. Pode me dizer sua palavra de segurança?`
    setTranscricao(fala)
    if (!mudo) falar(fala)
    const int = setInterval(() => setTempoLigacao((t) => t + 1), 1000)
    const timeout = setTimeout(() => {
      falar('Não consegui ouvir você. Vou avisar seus contatos de segurança agora.')
      setTranscricao('Não consegui ouvir você. Vou avisar seus contatos de segurança agora.')
      setTimeout(() => dispatch({ t: 'avancar', para: 'acionando' }), 2000)
    }, esperaLigacao * 1000 + 8000)
    return () => { clearInterval(int); clearTimeout(timeout); speechSynthesis.cancel() }
  }, [s.estado]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Etapa 3: checklist animado ----------
  const etapasChecklist = useMemo(() => {
    const lista = [
      'Localização em tempo real ativada',
      ...contatos.slice(0, 2).map((c) => `Mensagem enviada para ${c.nome} via ${c.canal === 'whatsapp' ? 'WhatsApp' : c.canal === 'sms' ? 'SMS' : 'ligação'}`),
      `Ligando para ${contatos[0].nome}… visualizou`,
      ...(amigosPerto.length ? [`Avisando amigos próximos: ${amigosPerto[0].nome.split(' ')[0]} está a 600 m de você`] : []),
      ...(configCascata.enviarAudioAmbiente ? ['Gravação de áudio ambiente iniciada'] : []),
      'Aguardando confirmação dos contatos…',
      ...(configCascata.acionarEmergencia ? ['Acionando a Polícia (190) — localização e resumo enviados'] : []),
    ]
    return lista
  }, [contatos, amigosPerto, configCascata])

  useEffect(() => {
    if (s.estado !== 'acionando') return
    setChecklist(0); setContatoConfirmou(false)
    const timers = etapasChecklist.map((_, i) =>
      window.setTimeout(() => setChecklist(i + 1), 1300 * (i + 1) / velocidade)
    )
    return () => timers.forEach(clearTimeout)
  }, [s.estado, etapasChecklist, velocidade])

  // ---------- Registro no histórico ----------
  useEffect(() => {
    if (s.estado === 'resolvido' && !registroFeito.current) {
      registroFeito.current = true
      const etapa = s.resolucao === 'notificacao' ? 1 : s.resolucao === 'ligacao' ? 2 : s.resolucao === 'acionamento' || s.resolucao === 'silencioso' ? 3 : 1
      adicionarEventoAgente({
        id: `ev${Date.now()}`,
        motivo: cenarios[s.cenario].nome,
        dataHora: new Date().toISOString(),
        etapaAlcancada: etapa as 1 | 2 | 3,
        resolucao: s.silencioso
          ? 'Palavra de coação usada — contatos avisados em silêncio'
          : `Resolvido na etapa ${etapa}`,
        duracaoSeg: Math.round((Date.now() - s.inicioTs) / 1000),
        silencioso: s.silencioso,
      })
      setEstadoRotina('normal')
    }
    if (s.estado !== 'resolvido') registroFeito.current = false
  }, [s.estado, s.resolucao, s.silencioso, s.cenario, s.inicioTs, adicionarEventoAgente, setEstadoRotina])

  // ---------- Ações ----------
  const ouvirPalavra = () => {
    const SR = (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition
      ?? (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    if (!SR) return
    try {
      // @ts-expect-error API experimental
      const rec = new SR()
      rec.lang = 'pt-BR'
      rec.onresult = (e: { results: { transcript: string }[][] }) => {
        setPalavraInput(e.results[0][0].transcript)
      }
      rec.start()
    } catch { /* ignora */ }
  }

  const enviarPalavra = () => {
    const p = palavraInput.trim().toLowerCase()
    if (!p) return
    if (p === 'socorro' || p === 'ajuda' || p === 'me ajuda') {
      dispatch({ t: 'avancar', para: 'acionando' }); return
    }
    if (palavraCoacao && p === palavraCoacao.toLowerCase()) {
      const fala = `Obrigado, ${nome}. Fico tranquilo. Se precisar, estou aqui.`
      setTranscricao(fala); falar(fala)
      setTimeout(() => dispatch({ t: 'silencioso' }), 1800)
      return
    }
    if (p === (palavraSeguranca || 'jabuticaba').toLowerCase()) {
      const fala = `Obrigado, ${nome}. Fico tranquilo. Se precisar, estou aqui.`
      setTranscricao(fala); falar(fala)
      setTimeout(() => dispatch({ t: 'resolver', como: 'ligacao' }), 1800)
      return
    }
    dispatch({ t: 'errou_palavra' })
    if (s.tentativaPalavra >= 1) {
      falar('Não consegui confirmar. Vou avisar seus contatos de segurança agora.')
      setTimeout(() => dispatch({ t: 'avancar', para: 'acionando' }), 2000)
    } else {
      setTranscricao('Não entendi. Pode repetir?')
      falar('Não entendi. Pode repetir?')
    }
    setPalavraInput('')
  }

  const recusarLigacao = () => {
    if (s.ligacoesFeitas < 1 && configCascata.tentarLigarDuasVezes) {
      toast('Ligação recusada — o Guardião tenta de novo em 5 s')
      setTimeout(() => dispatch({ t: 'nova_ligacao' }), 5000)
      dispatch({ t: 'avancar', para: 'notificacao' })
      setTimeout(() => dispatch({ t: 'nova_ligacao' }), 100)
    } else {
      dispatch({ t: 'avancar', para: 'acionando' })
    }
  }

  const cancelarAlerta = () => {
    const p = palavraCancelar.trim().toLowerCase()
    if (palavraCoacao && p === palavraCoacao.toLowerCase()) {
      setCancelarAberto(false)
      toast('Alerta cancelado (silenciosamente mantido)')
      dispatch({ t: 'silencioso' })
      return
    }
    if (p === (palavraSeguranca || 'jabuticaba').toLowerCase()) {
      setCancelarAberto(false)
      dispatch({ t: 'resolver', como: 'acionamento' })
    } else {
      setErroCancelar('Palavra incorreta — o alerta continua ativo')
    }
  }

  const fmtTempo = (seg: number) => `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`

  const etapaAtual = s.estado === 'notificacao' ? 0 : s.estado === 'chamada' || s.estado === 'em_ligacao' ? 1 : s.estado === 'acionando' ? 2 : s.estado === 'resolvido' ? -1 : -1

  const duracaoTotal = s.estado === 'resolvido' ? Math.round((Date.now() - s.inicioTs) / 1000) : 0

  return (
    <div className="relative min-h-full">
      {/* Selo demo */}
      <div className="sticky top-0 z-50 bg-surface/95 backdrop-blur px-4 py-2 flex items-center gap-2 border-b border-surface-muted">
        <span className="text-xs text-text-muted">🎬 Modo demonstração · tempos acelerados</span>
        <div className="ml-auto flex items-center gap-1">
          {[1, 2].map((v) => (
            <button key={v} onClick={() => setVelocidade(v)} className={`px-2 py-1 rounded text-xs font-medium ${velocidade === v ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}>
              {v}x
            </button>
          ))}
          <button onClick={() => navigate('/inicio')} className="ml-1 text-xs text-text-muted px-2 py-1">Encerrar</button>
        </div>
      </div>

      {/* Indicador da cascata */}
      {s.estado !== 'passo0' && (
        <div className="flex justify-center gap-3 py-3 bg-background">
          {['🔔', '📞', '🚨'].map((e, i) => (
            <div key={i} className={`w-9 h-9 rounded-full flex items-center justify-center text-base transition-colors ${etapaAtual === i ? 'bg-primary-soft ring-2 ring-primary' : etapaAtual > i || s.estado === 'resolvido' ? 'bg-primary-soft' : 'bg-surface-muted opacity-50'}`}>
              {e}
            </div>
          ))}
        </div>
      )}

      {/* PASSO 0 */}
      {s.estado === 'passo0' && (
        <div className="px-4 py-4 space-y-3">
          <Card variante="alert">
            <p className="font-title font-bold text-text">Algo diferente na sua rotina</p>
            <p className="text-sm text-text-muted">Você saiu da rota habitual de volta para casa.</p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-text-muted mb-3">O que o agente viu:</p>
            <div className="space-y-3">
              {sinais.map((sinal, i) => (
                <motion.div key={i} initial={{ opacity: 0.15 }} animate={{ opacity: i < sinaisVisiveis ? 1 : 0.15 }} className="flex gap-2 text-sm text-text">
                  <span>{sinal.icone}</span><span>{sinal.texto}</span>
                </motion.div>
              ))}
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs text-text-muted mb-1">
                <span>Pontuação de risco: <strong className="text-warning">{pontuacao}</strong></span>
                <span>Limite: 60 · sensibilidade Equilibrada</span>
              </div>
              <div className="h-2 rounded-full bg-surface-muted overflow-hidden relative">
                <div className="h-full bg-warning rounded-full transition-all" style={{ width: `${pontuacao}%` }} />
                <div className="absolute top-0 bottom-0 w-0.5 bg-danger" style={{ left: '60%' }} />
              </div>
              {pontuacao >= 60 && <p className="text-xs text-warning mt-2 font-medium">Pontuação acima do limite. Iniciando verificação…</p>}
            </div>
          </Card>
        </div>
      )}

      {/* ETAPA 1: Notificação */}
      {s.estado === 'notificacao' && (
        <div className="px-4 pt-4">
          <motion.div initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.35 }} className="bg-surface rounded-2xl shadow-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <LogoMarca tamanho={20} />
              <span className="text-xs text-text-muted">Guardião · agora</span>
            </div>
            <p className="font-medium text-text text-sm">Está tudo bem, {nome}?</p>
            <p className="text-xs text-text-muted mt-0.5">Notamos uma mudança na sua rota de volta para casa.</p>
            <div className="flex gap-2 mt-3">
              <Button tamanho="sm" className="flex-1" onClick={() => setConfirmEstouBem(true)}>Estou bem</Button>
              <Button tamanho="sm" variante="danger" className="flex-1" onClick={() => dispatch({ t: 'avancar', para: 'acionando' })}>Preciso de ajuda</Button>
            </div>
          </motion.div>

          <Card className="mt-3 !p-3">
            <p className="text-xs text-text-muted">Mensagem do Guardião no seu WhatsApp:</p>
            <div className="bg-[#E3F1F0] rounded-xl rounded-tl-none mt-2 p-2.5 text-xs text-text max-w-[85%]">
              🛡️ Está tudo bem, {nome}? Notei uma mudança na sua rota. Responda "estou bem" ou peça ajuda.
            </div>
          </Card>

          <div className="flex flex-col items-center mt-6">
            <div className="relative w-24 h-24">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="42" fill="none" stroke="#EFECE7" strokeWidth="6" />
                <circle cx="48" cy="48" r="42" fill="none" stroke="#3A8E8C" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 42} strokeDashoffset={2 * Math.PI * 42 * (countdown / esperaNotificacao)} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <PhoneCall size={18} className="text-primary" />
                <span className="text-sm font-bold text-text mt-0.5">{fmtTempo(countdown)}</span>
              </div>
            </div>
            <p className="text-xs text-text-muted mt-2">Ligando em {fmtTempo(countdown)}</p>
          </div>
        </div>
      )}

      {/* ETAPA 2a: chamada recebida */}
      {s.estado === 'chamada' && (
        <div className="flex flex-col items-center pt-16 px-6">
          <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 1.4 }}>
            <div className="w-24 h-24 rounded-full bg-primary-soft flex items-center justify-center">
              <LogoMarca tamanho={56} />
            </div>
          </motion.div>
          <h2 className="font-title font-bold text-2xl text-text mt-4">Guardião</h2>
          <p className="text-sm text-text-muted">Ligação de segurança</p>
          <div className="flex gap-14 mt-16">
            <button onClick={recusarLigacao} aria-label="Recusar" className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-full bg-danger flex items-center justify-center text-white"><PhoneOff size={26} /></div>
              <span className="text-xs text-text-muted">Recusar</span>
            </button>
            <button onClick={() => dispatch({ t: 'avancar', para: 'em_ligacao' })} aria-label="Atender" className="flex flex-col items-center gap-2">
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white">
                <PhoneCall size={26} />
              </motion.div>
              <span className="text-xs text-text-muted">Atender</span>
            </button>
          </div>
        </div>
      )}

      {/* ETAPA 2b: em ligação */}
      {s.estado === 'em_ligacao' && (
        <div className="px-4 pt-4 space-y-4">
          <div className="text-center">
            <p className="font-medium text-text">Guardião · ligação de segurança</p>
            <p className="text-xs text-text-muted">{fmtTempo(tempoLigacao)}</p>
          </div>
          <Card variante="highlight" className="min-h-[90px]">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex gap-0.5 items-end h-4">
                {[0.6, 1, 0.4, 0.8, 0.5].map((h, i) => (
                  <motion.span key={i} animate={{ height: [`${h * 8}px`, `${h * 16}px`, `${h * 8}px`] }} transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.12 }} className="w-1 bg-primary rounded-full" />
                ))}
              </div>
              <p className="text-xs text-text-muted">A IA está falando…</p>
            </div>
            <p className="text-sm text-text leading-relaxed">"{transcricao}"</p>
          </Card>
          <Card>
            <p className="text-xs font-medium text-text-muted mb-2">Responda com sua palavra de segurança:</p>
            <div className="flex gap-2">
              <Input placeholder="Digitar palavra de segurança" value={palavraInput} onChange={(e) => setPalavraInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && enviarPalavra()} className="flex-1" />
              <Button variante="secondary" onClick={ouvirPalavra} aria-label="Falar"><Mic size={18} /></Button>
            </div>
            <Button className="w-full mt-3" onClick={enviarPalavra}>Enviar palavra</Button>
            <button className="w-full text-xs text-danger py-2 mt-1" onClick={() => dispatch({ t: 'avancar', para: 'acionando' })}>Preciso de ajuda</button>
          </Card>
          <div className="flex justify-center gap-6">
            <button onClick={() => { setMudo(!mudo); if (!mudo) speechSynthesis.cancel() }} className="flex flex-col items-center gap-1 text-text-muted">
              {mudo ? <VolumeX size={20} /> : <Volume2 size={20} />}<span className="text-[10px]">{mudo ? 'Sem som' : 'Som'}</span>
            </button>
            <button onClick={() => { speechSynthesis.cancel(); dispatch({ t: 'avancar', para: 'acionando' }) }} className="flex flex-col items-center gap-1 text-danger">
              <PhoneOff size={20} /><span className="text-[10px]">Encerrar</span>
            </button>
          </div>
        </div>
      )}

      {/* ETAPA 3: acionamento */}
      {s.estado === 'acionando' && (
        <div className="px-4 space-y-4 pb-6">
          <Card variante="danger">
            <p className="font-title font-bold text-lg text-danger flex items-center gap-2"><Siren size={20} /> Alerta ativado. Estamos com você.</p>
          </Card>

          <div className="rounded-2xl overflow-hidden shadow-card" style={{ height: 170 }}>
            <MapContainer center={[posicao.lat, posicao.lng]} zoom={15} zoomControl={false} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Polyline positions={rastro} pathOptions={{ color: '#C8553D', weight: 4, dashArray: '6 6' }} />
              <Marker position={[posicao.lat, posicao.lng]} icon={iconeUsuario()} />
            </MapContainer>
          </div>

          <Card>
            <div className="space-y-2.5">
              {etapasChecklist.map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: i < checklist ? 1 : 0.15, x: 0 }} className="flex items-center gap-2.5 text-sm text-text">
                  {i < checklist ? <Check size={15} className="text-primary shrink-0" /> : <Clock size={15} className="text-text-muted shrink-0" />}
                  {item}
                </motion.div>
              ))}
              {contatoConfirmou && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2.5 text-sm text-primary font-medium">
                  <CheckCheck size={15} /> {contatos[0].nome} confirmou que está com você
                </motion.div>
              )}
            </div>
          </Card>

          <Card>
            <button className="w-full flex items-center justify-between text-sm font-medium text-text" onClick={(e) => e.currentTarget.nextElementSibling?.classList.toggle('hidden')}>
              Prévia da mensagem enviada aos contatos <ChevronDown size={16} className="text-text-muted" />
            </button>
            <div className="hidden mt-3 bg-surface-muted/60 rounded-xl p-3 text-xs text-text leading-relaxed">
              <p className="font-semibold">🛡️ Alerta do Guardião</p>
              <p className="mt-1">A {nome} pode precisar de ajuda. Ela saiu da rotina habitual às 21:40 e não respondeu às nossas verificações.</p>
              <p className="mt-1">📍 Localização em tempo real: [link]</p>
              <p>Última posição: Rua Exemplo, {bairroTexto()}, Recife</p>
              <p className="mt-1">Se você estiver com ela ou souber que está tudo bem, toque em "Ela está bem".</p>
            </div>
          </Card>

          <div className="space-y-2">
            <Button variante="danger" tamanho="lg" className="w-full" onClick={() => setCancelarAberto(true)}>
              Cancelar alerta: estou bem
            </Button>
            <div className="flex gap-2">
              <Button variante="secondary" className="flex-1" onClick={() => toast('Ligando para 190 (simulado)')}>
                <PhoneCall size={15} /> Ligar para 190
              </Button>
              <Button variante="secondary" className="flex-1" onClick={() => toast('Link de acompanhamento copiado')}>
                Compartilhar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ENCERRAMENTO */}
      {s.estado === 'resolvido' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 pt-10 flex flex-col items-center text-center pb-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 12 }} className="w-20 h-20 rounded-full bg-primary-soft flex items-center justify-center">
            <Check size={36} className="text-primary" />
          </motion.div>
          <h2 className="font-title font-bold text-xl text-text mt-4">Que bom que você está bem 💚</h2>
          <p className="text-sm text-text-muted mt-2">
            O alerta foi resolvido na etapa: <strong>{s.resolucao === 'notificacao' ? 'Notificação' : s.resolucao === 'ligacao' ? 'Ligação' : 'Acionamento'}</strong>
            {' · '}duração {Math.floor(duracaoTotal / 60)} min {duracaoTotal % 60} s
          </p>
          {s.silencioso && (
            <p className="text-xs text-text-muted mt-2 bg-surface-muted/60 rounded-xl p-3">
              🔒 (Modo demonstração) Palavra de coação: a tela parece encerrada, mas seus contatos
              foram avisados em silêncio com sua localização.
            </p>
          )}
          {(s.resolucao === 'acionamento' || s.silencioso) && (
            <Card className="w-full mt-4 text-left">
              <p className="text-xs font-medium text-text mb-2">Avisamos seus contatos que você está bem:</p>
              {contatos.slice(0, 2).map((c) => (
                <p key={c.id} className="text-xs text-text-muted flex items-center gap-2 py-1"><CheckCheck size={13} className="text-primary" /> {c.nome} · visualizou</p>
              ))}
            </Card>
          )}
          <Card className="w-full mt-4 text-left">
            <p className="text-sm font-medium text-text">Essa mudança de rotina era normal?</p>
            <div className="flex gap-2 mt-2">
              <Button tamanho="sm" variante={aprendizado === true ? 'primary' : 'secondary'} onClick={() => { setAprendizado(true); toast('Aprendido! Menos alertas parecidos no futuro') }}>Sim</Button>
              <Button tamanho="sm" variante={aprendizado === false ? 'primary' : 'secondary'} onClick={() => setAprendizado(false)}>Não</Button>
            </div>
          </Card>
          <Button tamanho="lg" className="w-full mt-4" onClick={() => navigate('/inicio')}>Voltar ao início</Button>
        </motion.div>
      )}

      {/* Confirmar "Estou bem" */}
      <BottomSheet aberto={confirmEstouBem} aoFechar={() => setConfirmEstouBem(false)} titulo="Tudo certo?">
        <p className="text-sm text-text-muted">Quer avisar o agente que essa mudança é normal para você?</p>
        <div className="space-y-2 mt-4">
          <Button className="w-full" onClick={() => { setConfirmEstouBem(false); dispatch({ t: 'resolver', como: 'notificacao' }); toast('Aprendido!') }}>
            Sim, é normal
          </Button>
          <Button variante="secondary" className="w-full" onClick={() => { setConfirmEstouBem(false); dispatch({ t: 'resolver', como: 'notificacao' }) }}>
            Só desta vez
          </Button>
        </div>
      </BottomSheet>

      {/* Cancelar alerta pede palavra */}
      <BottomSheet aberto={cancelarAberto} aoFechar={() => setCancelarAberto(false)} titulo="Confirmar com a palavra de segurança">
        <p className="text-xs text-text-muted mb-3">Para evitar que alguém cancele no seu lugar, diga sua palavra de segurança.</p>
        <Input placeholder="Palavra de segurança" value={palavraCancelar} onChange={(e) => { setPalavraCancelar(e.target.value); setErroCancelar('') }} erro={erroCancelar} />
        <Button className="w-full mt-4" onClick={cancelarAlerta}>Confirmar e cancelar alerta</Button>
      </BottomSheet>

      {/* Painel do apresentador */}
      <button
        onClick={() => setPainelAberto(!painelAberto)}
        className="fixed bottom-24 right-4 z-[70] w-11 h-11 rounded-full bg-text text-white shadow-lg flex items-center justify-center md:right-8"
        aria-label="Painel do apresentador"
      >🎬</button>
      <AnimatePresence>
        {painelAberto && (
          <motion.div
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            className="fixed right-4 bottom-40 md:right-8 md:top-8 md:bottom-auto z-[70] w-72 bg-surface rounded-2xl shadow-xl p-4 max-h-[70vh] overflow-y-auto"
          >
            <p className="text-xs font-bold text-text mb-2">Painel do apresentador</p>
            <p className="text-[11px] text-text-muted mb-2">Estado: <strong>{s.estado}</strong>{s.silencioso && ' · 🔒 alerta silencioso ativo'}</p>
            <p className="text-[11px] font-medium text-text-muted mb-1">Cenários:</p>
            <div className="flex flex-wrap gap-1 mb-3">
              {Object.entries(cenarios).map(([k, c]) => (
                <button key={k} onClick={() => dispatch({ t: 'cenario', nome: k })} className={`px-2 py-1 rounded-lg text-[10px] font-medium ${s.cenario === k ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}>
                  {c.nome}
                </button>
              ))}
            </div>
            <p className="text-[11px] font-medium text-text-muted mb-1">Controles:</p>
            <div className="grid grid-cols-2 gap-1">
              {[
                ['Usuário responde', () => dispatch({ t: 'resolver', como: 'notificacao' })],
                ['Não responde', () => dispatch({ t: 'avancar', para: 'chamada' })],
                ['Palavra correta', () => { setPalavraInput(palavraSeguranca || 'jabuticaba'); setTimeout(enviarPalavra, 100) }],
                ['Palavra de coação', () => { if (palavraCoacao) { setPalavraInput(palavraCoacao); setTimeout(enviarPalavra, 100) } else toast('Palavra de coação não configurada') }],
                ['Errar palavra', () => { setPalavraInput('errada'); setTimeout(enviarPalavra, 100) }],
                ['Ir p/ etapa 3', () => dispatch({ t: 'avancar', para: 'acionando' })],
                ['Contato confirma', () => setContatoConfirmou(true)],
                ['Reiniciar', () => dispatch({ t: 'reiniciar', para: 'passo0' })],
              ].map(([rotulo, acao]) => (
                <button key={rotulo as string} onClick={acao as () => void} className="px-2 py-2 rounded-lg bg-surface-muted text-[10px] font-medium text-text text-left">
                  {rotulo as string}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function bairroTexto() {
  return 'Pina'
}

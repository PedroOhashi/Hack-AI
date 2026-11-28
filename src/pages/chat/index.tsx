import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Info, MapPin, Mic, Navigation, PhoneCall, Route, Send, ShieldAlert, Sparkles, Trash2, X } from 'lucide-react'
import { BottomSheet } from '../../components/BottomSheet'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Avatar } from '../../components/Avatar'
import { RiskIndicator } from '../../components/RiskIndicator'
import { LogoMarca } from '../../components/Logo'
import { useToast } from '../../components/Toast'
import { useStore, type Mensagem } from '../../store/useStore'
import { responder, type ContextoChat } from '../../services/chatEngine'
import { posicaoSimulada } from '../../utils'
import { usuarioBase, bairros } from '../../services'
import type { Bairro, Ocorrencia, Rota, Amigo } from '../../services'

const SUGESTOES = [
  'Como está a segurança no Pina agora?',
  'Rota mais segura para casa',
  'Tem alerta perto de mim?',
  'Quais ruas escuras devo evitar?',
  'É seguro ir a pé até a academia às 21h?',
]

function falar(texto: string, feminina = false) {
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(texto)
    u.lang = 'pt-BR'
    u.pitch = feminina ? 1.15 : 1
    const vozes = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('pt'))
    const fem = vozes.find((v) => /luciana|francisca|female|maria|helena|vitoria/i.test(v.name))
    u.voice = (feminina ? fem : null) ?? vozes[0] ?? null
    speechSynthesis.speak(u)
  } catch { /* ignora */ }
}

export default function Chat() {
  const navigate = useNavigate()
  const toast = useToast()
  const {
    conversaChat, adicionarMensagemChat, limparConversaChat, usuario, amigos, compartilhamentoLocalizacao,
    palavraSeguranca, estadoRotina, statusAgente, pausarAgenteAte, configDisfarce,
  } = useStore()
  const nome = usuario.nome || 'Ana'
  const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

  const [texto, setTexto] = useState('')
  const [digitando, setDigitando] = useState(false)
  const [infoAberto, setInfoAberto] = useState(false)
  const [vozAberto, setVozAberto] = useState(false)
  const [escutando, setEscutando] = useState(false)
  const [transcricao, setTranscricao] = useState('')
  const [urgenciaTimer, setUrgenciaTimer] = useState<number | null>(null)
  const [tapsMic, setTapsMic] = useState(0)
  const holdTimer = useRef<number | null>(null)
  const fimRef = useRef<HTMLDivElement>(null)

  const ctx: ContextoChat = {
    posicao, amigos, compartilhamentoLocalizacao, palavraSeguranca,
    meuNome: nome, estadoRotina, statusAgente,
  }

  const enviar = useCallback((msg: string) => {
    const t = msg.trim()
    if (!t) return
    adicionarMensagemChat({ id: `m${Date.now()}`, de: 'usuario', texto: t, dataHora: new Date().toISOString() })
    setTexto('')
    setDigitando(true)
    setTimeout(() => {
      const r = responder(t, ctx)
      adicionarMensagemChat({
        id: `m${Date.now()}r`, de: 'agente', texto: r.texto,
        dataHora: new Date().toISOString(), cartao: r.cartao, acoes: r.acoes,
      })
      setDigitando(false)
      if (r.acoes?.some((a) => a.acao === 'acionar_cascata')) {
        setUrgenciaTimer(8)
      }
    }, 600 + Math.random() * 600)
  }, [adicionarMensagemChat]) // eslint-disable-line react-hooks/exhaustive-deps

  // Boas-vindas na primeira vez
  const boasVindasEnviada = useRef(false)
  useEffect(() => {
    if (conversaChat.length === 0 && !boasVindasEnviada.current) {
      boasVindasEnviada.current = true
      adicionarMensagemChat({
        id: 'm0', de: 'agente',
        texto: `Oi, ${nome}! Sou o Guardião. Posso te contar como está a segurança de um lugar, sugerir rotas mais seguras e mostrar alertas perto de você. Sobre o que quer saber?`,
        dataHora: new Date().toISOString(),
      })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps


  // Urgência: sem interação em 8 s → cascata
  useEffect(() => {
    if (urgenciaTimer === null) return
    if (urgenciaTimer <= 0) {
      navigate('/cascata')
      return
    }
    const t = setTimeout(() => setUrgenciaTimer((u) => (u ?? 0) - 1), 1000)
    return () => clearTimeout(t)
  }, [urgenciaTimer, navigate])

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversaChat, digitando])

  const executarAcao = (acao: string) => {
    if (acao === 'acionar_cascata') { navigate('/cascata?inicio=etapa3'); return }
    if (acao === 'ligar_190') { toast('Ligando para 190 (simulado)'); return }
    if (acao === 'compartilhar_loc') { toast('Localização compartilhada com amigos'); return }
    if (acao === 'rota_segura') { navigate('/rede/rota-segura'); return }
    if (acao === 'ver_mapa') { navigate('/rede'); return }
    if (acao === 'reportar') { navigate('/rede/reportar'); return }
    if (acao === 'estamos_juntos') { navigate('/amigos'); return }
    if (acao === 'pausar_1h') { pausarAgenteAte(new Date(Date.now() + 3600000).toISOString()); toast('Agente pausado por 1h'); return }
    if (acao === 'pausar_3h') { pausarAgenteAte(new Date(Date.now() + 3 * 3600000).toISOString()); toast('Agente pausado por 3h'); return }
    if (acao === 'pausar_amanha') { pausarAgenteAte(new Date(Date.now() + 12 * 3600000).toISOString()); toast('Agente pausado até amanhã'); return }
  }

  // ---------- Modo voz ----------
  const detectarDisfarce = (falaUsuario: string) => {
    const n = falaUsuario.toLowerCase()
    const apelido = (configDisfarce.nomeChamada || 'mãe').toLowerCase()
    const saudacao = /^(oi|alo|alô|ei|e ai|eai)/.test(n.trim())
    const citouApelido = n.includes(apelido)
    const citouGuardiao = n.includes('guardi')
    return (saudacao && citouApelido && !citouGuardiao) || (citouApelido && !citouGuardiao && n.split(' ').length <= 8)
  }

  const simularFalaVoz = (fala: string) => {
    setTranscricao(fala)
    if (detectarDisfarce(fala)) {
      setTimeout(() => navigate('/chat/disfarce', { state: { falaInicial: fala } }), 800)
      return
    }
    setTimeout(() => {
      const r = responder(fala, ctx)
      adicionarMensagemChat({ id: `mv${Date.now()}`, de: 'usuario', texto: fala, dataHora: new Date().toISOString() })
      adicionarMensagemChat({ id: `mv${Date.now()}r`, de: 'agente', texto: r.texto, dataHora: new Date().toISOString(), cartao: r.cartao, acoes: r.acoes })
      falar(r.texto)
      setTranscricao('')
    }, 900)
  }

  const iniciarEscuta = () => {
    const SR = (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition
      ?? (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition
    if (!SR) {
      toast('Seu navegador não suporta reconhecimento de voz — use o texto ou os botões de fala simulada')
      return
    }
    try {
      const rec = new (SR as new () => {
        lang: string; continuous: boolean; interimResults: boolean
        onresult: (e: { results: { transcript: string; isFinal: boolean }[][] }) => void
        onerror: () => void; onend: () => void; start: () => void
      })()
      rec.lang = 'pt-BR'
      rec.continuous = false
      rec.interimResults = true
      rec.onresult = (e) => {
        const ultimo = e.results[e.results.length - 1][0]
        setTranscricao(ultimo.transcript)
        if (ultimo.isFinal) { setEscutando(false); simularFalaVoz(ultimo.transcript) }
      }
      rec.onerror = () => setEscutando(false)
      rec.onend = () => setEscutando(false)
      rec.start()
      setEscutando(true)
    } catch { setEscutando(false) }
  }

  // Atalho manual: segurar avatar 2 s ou 3 toques no mic
  const onAvatarDown = () => { holdTimer.current = window.setTimeout(() => navigate('/chat/disfarce'), 2000) }
  const onAvatarUp = () => { if (holdTimer.current) clearTimeout(holdTimer.current) }
  const onMicTap = () => {
    setTapsMic((t) => {
      const n = t + 1
      if (n >= 3) { navigate('/chat/disfarce'); return 0 }
      setTimeout(() => setTapsMic(0), 800)
      return n
    })
    setVozAberto(true)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Cabeçalho */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur px-4 pt-5 pb-3 flex items-center gap-3 border-b border-surface-muted/50">
        <button
          onMouseDown={onAvatarDown} onMouseUp={onAvatarUp} onMouseLeave={onAvatarUp}
          onTouchStart={onAvatarDown} onTouchEnd={onAvatarUp}
          className="relative shrink-0"
          aria-label="Guardião"
        >
          <div className="w-11 h-11 rounded-full bg-primary-soft flex items-center justify-center">
            <ShieldAlert size={22} className="text-primary" />
          </div>
          <Sparkles size={12} className="absolute -top-0.5 -right-0.5 text-warning" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-title font-bold text-text leading-tight">Guardião</h1>
          <p className="text-xs text-text-muted">Assistente de segurança · online</p>
        </div>
        <button onClick={() => setInfoAberto(true)} aria-label="Informações" className="w-10 h-10 flex items-center justify-center rounded-full text-text-muted hover:bg-surface-muted">
          <Info size={20} />
        </button>
      </header>

      {/* Mensagens */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {conversaChat.map((m) => <Balao key={m.id} m={m} onAcao={executarAcao} navigate={navigate} />)}
        {digitando && (
          <div className="flex gap-2 items-end">
            <div className="w-8 h-8 rounded-full bg-primary-soft flex items-center justify-center shrink-0"><LogoMarca tamanho={18} /></div>
            <div className="bg-surface border border-surface-muted rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.span key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} className="w-1.5 h-1.5 rounded-full bg-text-muted" />
              ))}
            </div>
          </div>
        )}
        {urgenciaTimer !== null && (
          <Card variante="danger" className="!p-3">
            <p className="text-sm text-danger font-medium">Sem resposta — acionando a cascata em {urgenciaTimer} s…</p>
          </Card>
        )}
        <div ref={fimRef} />
      </div>

      {/* Sugestões */}
      <div className="px-4 pb-2 flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        {SUGESTOES.map((s) => (
          <button key={s} onClick={() => enviar(s)} className="shrink-0 text-xs bg-surface border border-surface-muted rounded-full px-3 py-1.5 text-text">
            {s}
          </button>
        ))}
      </div>

      {/* Entrada */}
      <div className="px-4 pb-4 pt-1 flex gap-2 items-center bg-background">
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && enviar(texto)}
          placeholder="Pergunte sobre segurança…"
          className="flex-1 bg-surface border border-surface-muted rounded-full px-4 py-3 text-sm text-text outline-none focus:border-primary"
        />
        <button onClick={onMicTap} aria-label="Falar" className="w-11 h-11 rounded-full bg-surface-muted flex items-center justify-center text-text">
          <Mic size={18} />
        </button>
        <button onClick={() => enviar(texto)} aria-label="Enviar" className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-white">
          <Send size={18} />
        </button>
      </div>

      {/* Tela de voz */}
      <AnimatePresence>
        {vozAberto && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[85] bg-text/90 backdrop-blur flex flex-col items-center justify-center px-6">
            <button onClick={() => { setVozAberto(false); speechSynthesis.cancel() }} className="absolute top-6 right-6 text-white/70"><X size={28} /></button>
            <motion.div
              animate={escutando ? { scale: [1, 1.15, 1] } : { scale: 1 }}
              transition={{ repeat: escutando ? Infinity : 0, duration: 1.2 }}
              className="w-40 h-40 rounded-full bg-primary flex items-center justify-center"
            >
              <Mic size={56} className="text-white" />
            </motion.div>
            <p className="text-white/80 text-sm mt-6 min-h-[40px] text-center">
              {transcricao || (escutando ? 'Ouvindo…' : 'Toque para falar ou use os botões abaixo')}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {['Oi, mãe, tô saindo daqui agora', 'Tem alerta perto de mim?', 'Socorro'].map((f) => (
                <button key={f} onClick={() => simularFalaVoz(f)} className="text-xs bg-white/10 text-white rounded-full px-3 py-2">
                  "{f}"
                </button>
              ))}
            </div>
            <Button className="mt-6" variante="secondary" onClick={iniciarEscuta}>
              {escutando ? 'Ouvindo…' : 'Falar com o microfone'}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info */}
      <BottomSheet aberto={infoAberto} aoFechar={() => setInfoAberto(false)} titulo="O que posso responder?">
        <p className="text-sm text-text-muted mb-4">Sou especializado só em segurança. Posso ajudar com:</p>
        <ul className="text-sm text-text space-y-2">
          {[
            'Como está a criminalidade de um bairro ou região',
            'Alertas e relatos perto de você',
            'Rota mais segura para onde você vai',
            'Ruas e trechos com pouca iluminação',
            'Últimas notícias de segurança do seu bairro',
            'Onde seus amigos estão (se compartilharem com você)',
            'O que sei da sua rotina e como pausar o agente',
            'Dicas de segurança para situações cotidianas',
          ].map((t) => <li key={t} className="flex gap-2"><span className="text-primary">•</span>{t}</li>)}
        </ul>
        <p className="text-xs text-text-muted mt-4">Não respondo assuntos fora de segurança, e nunca mostro a localização de alguém sem consentimento.</p>
        <Button variante="secondary" className="w-full mt-4" onClick={() => { limparConversaChat(); toast('Conversa apagada do aparelho'); setInfoAberto(false) }}>
          <Trash2 size={15} /> Apagar conversa
        </Button>
      </BottomSheet>
    </div>
  )
}

function Balao({ m, onAcao, navigate }: { m: Mensagem; onAcao: (a: string) => void; navigate: (p: string) => void }) {
  const toast = useToast()
  if (m.de === 'usuario') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] bg-primary text-white rounded-2xl rounded-br-md px-4 py-2.5 text-sm whitespace-pre-wrap">{m.texto}</div>
      </div>
    )
  }
  return (
    <div className="flex gap-2 items-start">
      <div className="w-8 h-8 rounded-full bg-primary-soft flex items-center justify-center shrink-0 mt-0.5"><LogoMarca tamanho={18} /></div>
      <div className="flex-1 min-w-0">
        <div className="bg-surface border border-surface-muted rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-text whitespace-pre-wrap">{m.texto}</div>
        {m.cartao && <Cartao tipo={m.cartao.tipo} dados={m.cartao.dados} navigate={navigate} toast={toast} />}
        {m.acoes && (
          <div className="flex flex-wrap gap-2 mt-2">
            {m.acoes.map((a) => (
              <button key={a.acao} onClick={() => onAcao(a.acao)} className="text-xs font-medium bg-primary text-white rounded-full px-4 py-2">
                {a.rotulo}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Cartao({ tipo, dados, navigate, toast }: { tipo: string; dados: unknown; navigate: (p: string) => void; toast: (t: string) => void }) {
  if (tipo === 'bairro') {
    const d = dados as { bairro: Bairro; alertas: Ocorrencia[] }
    return (
      <Card className="mt-2 !p-3">
        <div className="flex items-center justify-between">
          <p className="font-title font-bold text-text">{d.bairro.nome}</p>
          <RiskIndicator nivel={d.bairro.nivelRisco} tamanho="sm" />
        </div>
        <p className="text-xs text-text-muted mt-1">Índice {d.bairro.indiceCriminalidade} · {d.bairro.tendencia === 'subindo' ? '↗ subindo' : d.bairro.tendencia === 'caindo' ? '↘ caindo' : '→ estável'}</p>
        {d.alertas.length > 0 && (
          <div className="mt-2 space-y-1">
            {d.alertas.map((a) => (
              <p key={a.id} className="text-xs text-text flex gap-1.5"><MapPin size={12} className="text-text-muted shrink-0 mt-0.5" />{a.descricao}</p>
            ))}
          </div>
        )}
      </Card>
    )
  }
  if (tipo === 'rota') {
    const d = dados as { rota: Rota }
    return (
      <Card variante="highlight" className="mt-2 !p-3">
        <p className="font-medium text-text flex items-center gap-2"><Route size={15} className="text-primary" /> Mais segura: {d.rota.duracaoMin} min</p>
        <p className="text-xs text-text-muted mt-1">Evita 2 trechos escuros e uma área com relatos de furto.</p>
        <Button tamanho="sm" className="mt-2" onClick={() => navigate('/rede/rota-segura')}>Iniciar trajeto</Button>
      </Card>
    )
  }
  if (tipo === 'alertas') {
    const d = dados as { alertas: Ocorrencia[] }
    return (
      <Card className="mt-2 !p-3 space-y-1.5">
        {d.alertas.length === 0 && <p className="text-xs text-text-muted">Nenhum alerta ativo num raio de 1 km.</p>}
        {d.alertas.map((a) => (
          <div key={a.id} className="flex items-center gap-2 text-xs text-text">
            <span className="w-2 h-2 rounded-full bg-danger shrink-0" />{a.descricao}
          </div>
        ))}
      </Card>
    )
  }
  if (tipo === 'amigos') {
    const d = dados as { amigo?: Amigo; amigos?: Amigo[] }
    return (
      <Card className="mt-2 !p-3">
        {d.amigo && (
          <div className="flex items-center gap-3">
            <Avatar nome={d.amigo.nome} tamanho={36} />
            <div className="flex-1">
              <p className="text-sm font-medium text-text">{d.amigo.nome}</p>
              <p className="text-xs text-text-muted">{d.amigo.bairro}</p>
            </div>
            <button onClick={() => navigate('/amigos')} className="text-xs text-primary font-medium">Ver no mapa</button>
          </div>
        )}
        {d.amigos && (
          <div className="space-y-2">
            {d.amigos.map((a) => (
              <div key={a.id} className="flex items-center gap-3">
                <Avatar nome={a.nome} tamanho={32} />
                <p className="text-sm text-text flex-1">{a.nome.split(' ')[0]}</p>
                <p className="text-xs text-text-muted">{a.bairro}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    )
  }
  if (tipo === 'ajuda') {
    return (
      <Card variante="danger" className="mt-2 !p-3">
        <p className="text-xs text-text-muted mb-2">Local seguro mais próximo:</p>
        <p className="text-sm font-medium text-text flex items-center gap-2"><Navigation size={14} className="text-danger" /> Farmácia Santa Luzia — 120 m</p>
      </Card>
    )
  }
  if (tipo === 'reportar') {
    return (
      <Card className="mt-2 !p-3">
        <p className="text-sm text-text">Reporte rápido aberto com "Poste apagado" pré-selecionado.</p>
        <Button tamanho="sm" className="mt-2" onClick={() => navigate('/rede/reportar')}>Abrir reporte</Button>
      </Card>
    )
  }
  if (tipo === 'dicas') return null
  return null
}

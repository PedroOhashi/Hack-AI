import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Grid3X3, MicOff, Phone, PhoneOff, Volume2 } from 'lucide-react'
import { useStore } from '../../store/useStore'

type EstadoDisfarce = 'ligando' | 'em_chamada' | 'encerrada'

interface FalaRoteiro {
  id: number
  pergunta: string
  respostaSim?: string
  respostaNao?: string
}

const roteiroInicial: FalaRoteiro[] = [
  { id: 1, pergunta: 'Oi, filha! Tudo bem? Tava esperando você ligar.', respostaSim: 'Que bom! Tá voltando pra casa agora?', respostaNao: 'Aconteceu alguma coisa?' },
  { id: 2, pergunta: 'Você tá voltando pra casa agora?', respostaSim: 'Tá com alguém aí?', respostaNao: 'Onde você tá indo então?' },
  { id: 3, pergunta: 'Quer que eu vá te buscar?', respostaSim: 'PEDIDO_AJUDA', respostaNao: 'Tá bem, mas me manda sua localização que eu te encontro no caminho, tá?' },
  { id: 4, pergunta: 'Tá com alguém aí?', respostaSim: 'Tá bom, fica na linha comigo até chegar. Seu pai já tá saindo de carro pra te encontrar, chega em 5 minutinhos.', respostaNao: 'Tá bem. Fica na linha comigo até chegar, tá bom?' },
  { id: 5, pergunta: 'Me manda sua localização que eu te encontro no caminho, tá?', respostaSim: 'Recebi aqui. Seu pai já tá saindo de carro pra te encontrar, chega em 5 minutinhos.', respostaNao: 'Tudo bem, fica na linha comigo então.' },
]

function falarMae(texto: string) {
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(texto)
    u.lang = 'pt-BR'
    u.pitch = 1.2
    const vozes = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('pt'))
    const fem = vozes.find((v) => /luciana|francisca|female|maria|helena|vitoria|ana/i.test(v.name))
    u.voice = fem ?? vozes[0] ?? null
    speechSynthesis.speak(u)
  } catch { /* ignora */ }
}

export default function Disfarce() {
  const navigate = useNavigate()
  const location = useLocation()
  const { configDisfarce, palavraCoacao, adicionarEventoAgente, usuario } = useStore()
  const nome = usuario.nome || 'filha'
  const apelido = configDisfarce.nomeChamada || 'Mãe'

  const [estado, setEstado] = useState<EstadoDisfarce>('ligando')
  const [tempo, setTempo] = useState(0)
  const [indiceRoteiro, setIndiceRoteiro] = useState(0)
  const [ultimaFala, setUltimaFala] = useState('')
  const [historico, setHistorico] = useState<{ de: 'mae' | 'usuario'; texto: string }[]>([])
  const [tapsTeclado, setTapsTeclado] = useState(0)
  const [contatosAvisados, setContatosAvisados] = useState(false)
  const [acoesFundo, setAcoesFundo] = useState<string[]>(['Localização em tempo real compartilhada com os contatos'])
  const [pedidoAjuda, setPedidoAjuda] = useState(false)
  const [resolvido, setResolvido] = useState(false)
  const [painelAberto, setPainelAberto] = useState(false)
  const [transcricaoPainel, setTranscricaoPainel] = useState('')
  const timerRef = useRef<number | null>(null)
  const registrado = useRef(false)

  const falaInicial = (location.state as { falaInicial?: string } | null)?.falaInicial

  const registrarHistorico = (resolucao: string) => {
    if (registrado.current) return
    registrado.current = true
    adicionarEventoAgente({
      id: `ev${Date.now()}`,
      motivo: `Modo disfarce (${apelido})`,
      dataHora: new Date().toISOString(),
      etapaAlcancada: pedidoAjuda ? 3 : 0,
      resolucao,
      duracaoSeg: tempo,
      silencioso: true,
      disfarce: true,
    })
  }

  const falarERegistrar = useCallback((texto: string) => {
    setUltimaFala(texto)
    setHistorico((h) => [...h, { de: 'mae', texto }])
    falarMae(texto)
  }, [])

  const avisarContatos = useCallback(() => {
    if (contatosAvisados) return
    setContatosAvisados(true)
    setAcoesFundo((a) => [...a, `Mensagem silenciosa enviada aos contatos: "${apelido} ativou o modo disfarce — não ligue"`])
    setPedidoAjuda(true)
  }, [contatosAvisados, apelido])

  const escaladaSilenciosa = useCallback((motivo: string) => {
    avisarContatos()
    setAcoesFundo((a) => [...a, `Cascata silenciosa acionada (etapa 3) — ${motivo}`])
    registrarHistorico(`acionou contatos — ${motivo}`)
  }, [avisarContatos]) // eslint-disable-line react-hooks/exhaustive-deps

  const processarFala = useCallback((fala: string) => {
    const n = fala.toLowerCase()
    setHistorico((h) => [...h, { de: 'usuario', texto: fala }])

    // Frase de socorro disfarçada
    const frase = (configDisfarce.fraseGatilho || palavraCoacao || '').toLowerCase()
    if (frase && n.includes(frase)) {
      falarERegistrar('Ah, sem problema, eu deixo aberto pra você.')
      setTimeout(() => escaladaSilenciosa('frase de socorro'), 1500)
      return
    }

    // Despedida normal
    if (/\b(ta tudo bem|tudo bem.*cheguei|cheguei.*bem|era so pra avisar)\b/.test(n)) {
      falarERegistrar(`Que bom, ${nome}! Beijo, te amo.`)
      setTimeout(() => { setEstado('encerrada'); setResolvido(true); registrarHistorico('resolvido sem alerta') }, 2500)
      return
    }

    // Respostas sim/não
    const atual = roteiroInicial[indiceRoteiro]
    const ehSim = /\b(sim|isso|quero|pode|bora)\b/.test(n)
    const ehNao = /\b(nao|não|naum|desiste)\b/.test(n)

    if (atual && atual.respostaSim === 'PEDIDO_AJUDA' && ehSim) {
      falarERegistrar('Tá bom, meu bem. Já tô saindo. Fica na linha comigo.')
      escaladaSilenciosa('pedido de ajuda ("sim" para "quer que eu vá te buscar?")')
      return
    }
    if (ehSim && atual?.respostaSim) {
      falarERegistrar(atual.respostaSim)
      setIndiceRoteiro((i) => Math.min(i + 1, roteiroInicial.length - 1))
      return
    }
    if (ehNao && atual?.respostaNao) {
      falarERegistrar(atual.respostaNao)
      setIndiceRoteiro((i) => Math.min(i + 1, roteiroInicial.length - 1))
      return
    }

    // Pergunta genérica → próxima do roteiro
    const prox = roteiroInicial[Math.min(indiceRoteiro + 1, roteiroInicial.length - 1)]
    falarERegistrar(prox.pergunta)
    setIndiceRoteiro((i) => Math.min(i + 1, roteiroInicial.length - 1))
  }, [configDisfarce.fraseGatilho, palavraCoacao, nome, indiceRoteiro, falarERegistrar, escaladaSilenciosa]) // eslint-disable-line react-hooks/exhaustive-deps

  // Início da chamada
  useEffect(() => {
    const t = setTimeout(() => {
      setEstado('em_chamada')
      const abertura = `Oi, ${nome}! Tudo bem? Tava esperando você ligar.`
      falarERegistrar(abertura)
      if (falaInicial) setTimeout(() => processarFala(falaInicial), 1800)
    }, 1800)
    return () => clearTimeout(t)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Cronômetro
  useEffect(() => {
    if (estado !== 'em_chamada') return
    timerRef.current = window.setInterval(() => setTempo((t) => t + 1), 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [estado])

  // Toques no teclado: 1 = sim, 2 = não (com 600ms de janela)
  const tecladoTaps = useRef<number[]>([])
  const tecladoTap = () => {
    const agora = Date.now()
    tecladoTaps.current.push(agora)
    setTapsTeclado((t) => t + 1)
    setTimeout(() => {
      const recentes = tecladoTaps.current.filter((t) => agora - t < 700)
      if (recentes.length === 1 && tecladoTaps.current.length === 1) {
        processarFala('sim')
        tecladoTaps.current = []
      } else if (recentes.length >= 2) {
        processarFala('não')
        tecladoTaps.current = []
      }
      setTapsTeclado(0)
    }, 700)
  }

  const encerrarChamada = (abrupta = false) => {
    speechSynthesis.cancel()
    setEstado('encerrada')
    if (abrupta && !resolvido) {
      escaladaSilenciosa('chamada encerrada de forma abrupta')
    }
    if (!registrado.current) registrarHistorico(resolvido ? 'resolvido sem alerta' : 'resolvido')
  }

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="min-h-full bg-[#1a1a1c] text-white flex flex-col relative">
      {/* Status da chamada — zero marca Guardião */}
      <div className="pt-14 pb-6 flex flex-col items-center">
        <div className="w-24 h-24 rounded-full bg-[#3a3a3e] flex items-center justify-center text-3xl font-light">
          {apelido[0]?.toUpperCase()}
        </div>
        <h2 className="text-2xl font-semibold mt-4">{apelido} ❤️</h2>
        <p className="text-sm text-white/60 mt-1">
          {estado === 'ligando' ? 'chamando…' : estado === 'em_chamada' ? (
            <span className="flex items-center gap-1 justify-center">
              {contatosAvisados && <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />}
              {fmt(tempo)}
            </span>
          ) : 'chamada encerrada'}
        </p>
      </div>

      {/* Última fala como "legendas" discretas */}
      <div className="px-8 min-h-[60px] text-center">
        {ultimaFala && <p className="text-sm text-white/50 italic">"{ultimaFala}"</p>}
      </div>

      <div className="flex-1" />

      {/* Controles estilo telefone */}
      {estado === 'em_chamada' && (
        <div className="px-10 pb-12">
          <div className="grid grid-cols-3 gap-6 max-w-[280px] mx-auto">
            {[
              { icon: <MicOff size={22} />, label: 'mudo' },
              { icon: <Grid3X3 size={22} />, label: 'teclado', onClick: tecladoTap, ativo: tapsTeclado > 0 },
              { icon: <Volume2 size={22} />, label: 'viva-voz' },
            ].map((c) => (
              <button key={c.label} onClick={c.onClick} className={`flex flex-col items-center gap-1.5 ${c.ativo ? 'text-white' : 'text-white/80'}`}>
                <div className={`w-14 h-14 rounded-full flex items-center justify-center ${c.ativo ? 'bg-white/30' : 'bg-white/10'}`}>{c.icon}</div>
                <span className="text-[10px]">{c.label}</span>
              </button>
            ))}
          </div>
          <div className="flex justify-center mt-8">
            <button onClick={() => encerrarChamada(false)} className="w-16 h-16 rounded-full bg-danger flex items-center justify-center">
              <PhoneOff size={26} className="text-white" />
            </button>
          </div>
          <p className="text-center text-[10px] text-white/30 mt-3">Toque no teclado: 1× sim · 2× não</p>
        </div>
      )}

      {estado === 'encerrada' && (
        <div className="px-8 pb-16 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4"><Phone size={24} /></div>
          <p className="text-white/60 text-sm mb-6">Chamada encerrada · {fmt(tempo)}</p>
          <button onClick={() => navigate('/inicio')} className="text-sm text-white/80 underline">Voltar ao início</button>
        </div>
      )}

      {/* Painel do apresentador */}
      <button onClick={() => setPainelAberto(!painelAberto)} className="fixed bottom-24 right-4 z-[75] w-11 h-11 rounded-full bg-white text-text shadow-lg flex items-center justify-center text-lg" aria-label="Painel">
        🎬
      </button>
      <AnimatePresence>
        {painelAberto && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed right-4 bottom-40 z-[75] w-80 max-h-[70vh] overflow-y-auto bg-surface rounded-2xl shadow-xl p-4 text-text">
            <p className="text-xs font-bold mb-2">Painel do apresentador — modo disfarce</p>
            <p className="text-[11px] text-text-muted mb-1">Estado: <strong>{estado}</strong> {pedidoAjuda && '· 🚨 pedido de ajuda'} {resolvido && '· ✅ resolvido'}</p>

            <p className="text-[11px] font-medium mt-3 mb-1">Transcrição simulada:</p>
            <div className="flex gap-1 mb-1">
              <input value={transcricaoPainel} onChange={(e) => setTranscricaoPainel(e.target.value)} placeholder='"Oi, mãe…"' className="flex-1 text-xs bg-surface-muted rounded-lg px-2 py-1.5 outline-none" />
              <button onClick={() => { if (transcricaoPainel.trim()) { processarFala(transcricaoPainel); setTranscricaoPainel('') } }} className="text-xs bg-primary text-white rounded-lg px-2">Falar</button>
            </div>
            <div className="flex flex-wrap gap-1">
              {['Oi, mãe', 'Sim', 'Não', 'Esqueci a chave do portão', 'Tá tudo bem, cheguei', 'Encerrar de repente'].map((f) => (
                <button key={f} onClick={() => f === 'Encerrar de repente' ? encerrarChamada(true) : processarFala(f)} className="text-[10px] bg-surface-muted rounded-full px-2 py-1">
                  {f}
                </button>
              ))}
            </div>

            <p className="text-[11px] font-medium mt-3 mb-1">Em segundo plano:</p>
            <ul className="text-[10px] text-text-muted space-y-0.5">
              {acoesFundo.map((a, i) => <li key={i}>• {a}</li>)}
            </ul>

            <p className="text-[11px] font-medium mt-3 mb-1">Histórico:</p>
            <div className="max-h-24 overflow-y-auto space-y-0.5">
              {historico.slice(-6).map((h, i) => (
                <p key={i} className="text-[10px]"><strong>{h.de === 'mae' ? apelido : 'Você'}:</strong> {h.texto}</p>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Bell, Brain, Car, CheckCircle2, Clock, Dumbbell, GraduationCap, Home as HomeIcon,
  MapPin, Megaphone, MessageCircle, Mic, Navigation, RefreshCw, Share2, ShieldCheck,
  ShieldAlert, Siren, Sparkles, Users,
} from 'lucide-react'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Avatar } from '../../components/Avatar'
import { BottomSheet } from '../../components/BottomSheet'
import { Button } from '../../components/Button'
import { Input } from '../../components/Form'
import { RiskIndicator } from '../../components/RiskIndicator'
import { MiniMapa } from '../../components/MiniMapa'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import {
  bairros, getNoticias, getOcorrencias, getRotas, rotina, usuarioBase,
  type Bairro, type Noticia, type Ocorrencia, type Rota,
} from '../../services'

const iconeLocal: Record<string, typeof HomeIcon> = {
  casa: HomeIcon, trabalho: Car, academia: Dumbbell, faculdade: GraduationCap,
}

const iconesTipo: Record<string, string> = {
  assalto: '🚨', assalto_em_andamento: '🚨', tentativa_de_assalto: '⚠️', furto: '👜',
  assedio: '⚠️', atividade_suspeita: '👀', acidente: '🚗', alagamento: '🌊',
  via_interditada: '🚧', pouca_iluminacao: '🌑', poste_apagado: '💡', area_deserta: '🌑',
}

const rotulosTipo: Record<string, string> = {
  assalto: 'Assalto', assalto_em_andamento: 'Assalto agora', tentativa_de_assalto: 'Tentativa de assalto',
  furto: 'Furto', assedio: 'Assédio', atividade_suspeita: 'Atividade suspeita', acidente: 'Acidente',
  alagamento: 'Alagamento', via_interditada: 'Via interditada', pouca_iluminacao: 'Pouca iluminação',
  poste_apagado: 'Poste apagado', area_deserta: 'Área deserta',
}

function distanciaMetros(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000, rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

function fmtDistancia(m: number) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`
}

function haQuanto(iso: string) {
  const min = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (min < 60) return `há ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `há ${h}h`
  return `há ${Math.round(h / 24)}d`
}

const reportesRapidos = [
  { tipo: 'assalto', rotulo: 'Assalto', icone: '🚨' },
  { tipo: 'acidente', rotulo: 'Acidente', icone: '🚗' },
  { tipo: 'pouca_iluminacao', rotulo: 'Pouca iluminação', icone: '🌑' },
  { tipo: 'atividade_suspeita', rotulo: 'Atividade suspeita', icone: '👀' },
  { tipo: 'alagamento', rotulo: 'Alagamento', icone: '🌊' },
  { tipo: 'outro', rotulo: 'Outro', icone: '📍' },
]

const placeholdersChat = [
  'Como está o Pina agora à noite?',
  'Qual a rota mais segura até a faculdade?',
  'Boa Viagem está tranquila hoje?',
]

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-surface-muted ${className}`} />
}

export default function Inicio() {
  const navigate = useNavigate()
  const toast = useToast()
  const {
    usuario, appsConectados, statusAgente, estadoRotina, setEstadoRotina, setStatusAgente,
    agentePausadoAte, pausarAgenteAte, registrarCheckIn, adicionarRelato, contatosSeguranca,
    amigos, sessoesEstamosJuntos,
  } = useStore()

  const nome = usuario.nome || 'Ana'
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[] | null>(null)
  const [noticias, setNoticias] = useState<Noticia[] | null>(null)
  const [rotas, setRotas] = useState<Rota[] | null>(null)
  const [notificacoesAbertas, setNotificacoesAbertas] = useState(false)
  const [compartilharAberto, setCompartilharAberto] = useState(false)
  const [foraDaRotinaAberto, setForaDaRotinaAberto] = useState(false)
  const [reporteAberto, setReporteAberto] = useState(false)
  const [placeholderIdx, setPlaceholderIdx] = useState(0)
  const [atualizando, setAtualizando] = useState(false)
  const [formFora, setFormFora] = useState({ destino: '', volta: '' })
  const [duracaoCompartilhar, setDuracaoCompartilhar] = useState('1h')
  const [contatoCompartilhar, setContatoCompartilhar] = useState('')

  // Posição simulada: no trabalho em dia útil no horário comercial, senão em casa.
  const agora = new Date()
  const hora = agora.getHours()
  const diaUtil = agora.getDay() >= 1 && agora.getDay() <= 5
  const noTrabalho = diaUtil && hora >= 9 && hora < 18
  const posicaoAtual = noTrabalho ? usuarioBase.trabalho : usuarioBase.casa
  const bairroAtual: Bairro = useMemo(() => {
    const alvo = noTrabalho ? 'boa-vista' : 'gracas'
    return bairros.find((b) => b.id === alvo) ?? bairros[0]
  }, [noTrabalho])

  const carregar = useCallback(async () => {
    const [o, n, r] = await Promise.all([getOcorrencias(), getNoticias(), getRotas()])
    setOcorrencias(o)
    setNoticias(n)
    setRotas(r)
  }, [])

  useEffect(() => {
    carregar()
    const t = setInterval(() => setPlaceholderIdx((i) => (i + 1) % placeholdersChat.length), 3500)
    return () => clearInterval(t)
  }, [carregar])

  const pullRefresh = async () => {
    setAtualizando(true)
    await carregar()
    setAtualizando(false)
    toast('Tudo atualizado')
  }

  // ---- Agora e a seguir (rotina) ----
  const diaSemana = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'][agora.getDay()]
  const agendaHoje = rotina.semana.find((d) => d.dia === diaSemana)?.agenda ?? []
  const horaStr = `${String(hora).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`
  const blocoAtual = agendaHoje.find((b) => (!b.de || b.de <= horaStr) && (!b.ate || b.ate > horaStr)) ?? agendaHoje[0]
  const idxAtual = agendaHoje.indexOf(blocoAtual)
  const proximoBloco = agendaHoje[idxAtual + 1]
  const localAtual = rotina.locais.find((l) => l.id === blocoAtual?.local)
  const localProximo = rotina.locais.find((l) => l.id === proximoBloco?.local)
  const rotaPrevista = rotas?.find((r) => r.nome.includes('Trabalho')) ?? rotas?.[0]

  // ---- Alertas perto (< 1 km) e 24h ----
  const perto = useMemo(
    () =>
      (ocorrencias ?? [])
        .filter((o) => o.status === 'ativo')
        .map((o) => ({ o, d: distanciaMetros(o, posicaoAtual) }))
        .filter((x) => x.d <= 1000)
        .sort((a, b) => a.d - b.d),
    [ocorrencias, posicaoAtual]
  )
  const relatos24h = (ocorrencias ?? []).filter(
    (o) => Date.now() - new Date(o.dataHora).getTime() < 24 * 3600e3
  ).length
  const manchete = noticias?.find((n) => n.bairroId === bairroAtual.id) ?? noticias?.[0]
  const amigosPerto = amigos.filter(
    (a) => a.compartilhando !== 'pausado' && distanciaMetros(a, posicaoAtual) <= 2000
  )
  const sessaoAtiva = sessoesEstamosJuntos.find((s) => s.status === 'ativa')

  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'

  // ---- Botão de pânico (segurar 3s) ----
  const [progPanico, setProgPanico] = useState(0)
  const panicoTimer = useRef<number | null>(null)
  const iniciarPanico = () => {
    const inicio = Date.now()
    panicoTimer.current = window.setInterval(() => {
      const p = Math.min(1, (Date.now() - inicio) / 3000)
      setProgPanico(p)
      if (p >= 1) {
        cancelarPanico()
        navigator.vibrate?.(200)
        navigate('/cascata?inicio=etapa3')
      }
    }, 50)
  }
  const cancelarPanico = () => {
    if (panicoTimer.current) clearInterval(panicoTimer.current)
    panicoTimer.current = null
    setProgPanico(0)
  }

  const reportarRapido = (tipo: string) => {
    adicionarRelato({
      id: `rp${Date.now()}`, categoria: 'seguranca', tipo,
      descricao: rotulosTipo[tipo] ?? 'Alerta', lat: posicaoAtual.lat, lng: posicaoAtual.lng,
      bairroId: bairroAtual.id, dataHora: new Date().toISOString(), expiraEm: null,
      status: 'ativo', autorId: 'usuario', anonimo: false,
      confirmacoes: 0, negacoes: 0, uteis: 0, comentarios: [],
    })
    setReporteAberto(false)
    toast('Alerta publicado no mapa')
  }

  // ---- Card de status ----
  const statusCard = () => {
    if (estadoRotina === 'alerta')
      return {
        variante: 'danger' as const, icone: <Siren size={26} className="text-danger" />,
        titulo: 'Alerta em andamento', texto: 'Seus contatos foram avisados',
        extra: <Button variante="danger" tamanho="sm" className="mt-2" onClick={(e) => { e.stopPropagation(); setEstadoRotina('normal') }}>Cancelar alerta</Button>,
      }
    if (estadoRotina === 'desvio')
      return {
        variante: 'alert' as const, icone: <ShieldAlert size={26} className="text-warning" />,
        titulo: 'Algo diferente na sua rotina', texto: 'Você saiu da rota habitual de volta para casa.',
        extra: (
          <div className="flex gap-2 mt-2">
            <Button tamanho="sm" onClick={(e) => { e.stopPropagation(); setEstadoRotina('normal'); toast('Que bom que está tudo bem 💚') }}>Estou bem</Button>
            <Button tamanho="sm" variante="secondary" onClick={(e) => { e.stopPropagation(); navigate('/agente') }}>Ver detalhes</Button>
          </div>
        ),
      }
    if (statusAgente === 'pausado')
      return {
        variante: 'default' as const, icone: <Clock size={26} className="text-text-muted" />,
        titulo: `Agente pausado até ${agentePausadoAte ? new Date(agentePausadoAte).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '18:00'}`,
        texto: '',
        extra: <Button tamanho="sm" variante="secondary" className="mt-2" onClick={(e) => { e.stopPropagation(); pausarAgenteAte(null); setStatusAgente('ativo') }}>Retomar</Button>,
      }
    if (statusAgente === 'aprendendo')
      return {
        variante: 'highlight' as const, icone: <Brain size={26} className="text-primary" />,
        titulo: 'Aprendendo sua rotina', texto: '',
        extra: (
          <div className="mt-2">
            <div className="flex justify-between text-xs text-text-muted mb-1"><span>Dia 3 de 7</span><span>43%</span></div>
            <div className="h-1.5 rounded-full bg-surface overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: '43%' }} /></div>
          </div>
        ),
      }
    return {
      variante: 'highlight' as const,
      icone: (
        <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2.2, repeat: Infinity }}>
          <ShieldCheck size={26} className="text-primary" />
        </motion.div>
      ),
      titulo: 'Tudo certo por aqui', texto: 'Você está na sua rotina normal.', extra: null,
    }
  }
  const st = statusCard()

  return (
    <div className="pb-6">
      {/* 1. Cabeçalho */}
      <header className="px-4 pt-6 pb-2 flex items-center gap-2">
        <div className="flex-1">
          <h1 className="font-title font-bold text-xl text-text">{saudacao}, {nome}</h1>
          <p className="text-xs text-text-muted">Estamos com você</p>
        </div>
        <button
          onClick={() => setNotificacoesAbertas(true)}
          aria-label="Notificações"
          className="w-11 h-11 flex items-center justify-center rounded-full bg-surface shadow-card text-text"
        >
          <Bell size={20} />
        </button>
        <button onClick={() => navigate('/perfil')} aria-label="Perfil" className="w-11 h-11 flex items-center justify-center">
          <Avatar nome={nome} tamanho={40} />
        </button>
      </header>

      {/* Botão discreto de atualizar (pull to refresh simulado) */}
      <div className="px-4">
        <button onClick={pullRefresh} className="flex items-center gap-1.5 text-xs text-text-muted py-1">
          <RefreshCw size={12} className={atualizando ? 'animate-spin' : ''} />
          {atualizando ? 'Atualizando…' : 'Puxe para atualizar'}
        </button>
      </div>

      <div className="px-4 space-y-4">
        {/* 2. Card de status principal */}
        <Card variante={st.variante} className="py-5" onClick={() => navigate('/agente')}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-surface/70 flex items-center justify-center shrink-0">
              {st.icone}
            </div>
            <div>
              <p className="font-title font-bold text-lg text-text">{st.titulo}</p>
              {st.texto && <p className="text-sm text-text-muted">{st.texto}</p>}
            </div>
          </div>
          {st.extra}
          <p className="text-[11px] text-text-muted mt-3">
            Última verificação há 2 min · {appsConectados.length || 5} apps conectados
          </p>
        </Card>

        {/* 3. Agora e a seguir */}
        <Card>
          <p className="font-medium text-text text-sm mb-3 flex items-center gap-1.5">
            <Sparkles size={15} className="text-primary" /> Agora e a seguir
          </p>
          {!rotas ? (
            <div className="space-y-2"><Skeleton className="h-10" /><Skeleton className="h-[140px]" /></div>
          ) : (
            <>
              <div className="flex items-center gap-3 text-sm">
                <div className="flex-1 flex items-center gap-2">
                  {localAtual && (() => { const I = iconeLocal[localAtual.id] ?? MapPin; return <I size={16} className="text-primary shrink-0" /> })()}
                  <span className="text-text"><strong>Agora:</strong> {localAtual ? `${localAtual.nome} · ${localAtual.bairro}` : 'Em casa'}</span>
                </div>
              </div>
              {localProximo && (
                <div className="flex items-center gap-2 text-sm mt-2">
                  <Clock size={16} className="text-secondary shrink-0" />
                  <span className="text-text"><strong>Próximo:</strong> {localProximo.nome} às {proximoBloco.de} · {localProximo.bairro}</span>
                </div>
              )}
              {rotaPrevista && localProximo && (
                <div className="mt-3">
                  <p className="text-xs text-text-muted mb-1.5">Rota prevista · ~{rotaPrevista.duracaoMin} min de {rotaPrevista.meio === 'a_pe' ? 'caminhada' : rotaPrevista.meio}</p>
                  <MiniMapa pontos={rotaPrevista.pontos} />
                  <button onClick={() => navigate('/rede')} className="mt-2">
                    <RiskIndicator nivel={bairroAtual.nivelRisco} tamanho="sm" />
                    <span className="text-[11px] text-text-muted ml-2">Trajeto de risco {bairroAtual.nivelRisco === 'baixo' ? 'baixo' : bairroAtual.nivelRisco === 'medio' ? 'médio' : 'alto'} após 21h</span>
                  </button>
                </div>
              )}
            </>
          )}
        </Card>

        {/* 4. Ações rápidas */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icone: CheckCircle2, rotulo: 'Estou bem', acao: () => { registrarCheckIn(); toast('Check-in registrado 💚') } },
            { icone: Share2, rotulo: 'Compartilhar localização', acao: () => setCompartilharAberto(true) },
            { icone: Navigation, rotulo: 'Vou sair da rotina', acao: () => setForaDaRotinaAberto(true) },
            { icone: Megaphone, rotulo: 'Alertar no mapa', acao: () => setReporteAberto(true) },
          ].map((a) => (
            <button
              key={a.rotulo}
              onClick={a.acao}
              className="bg-surface rounded-2xl shadow-card p-4 flex flex-col items-center gap-2 min-h-[88px] justify-center text-center active:scale-[0.98] transition-transform"
            >
              <a.icone size={22} className="text-primary" />
              <span className="text-xs font-medium text-text leading-tight">{a.rotulo}</span>
            </button>
          ))}
        </div>

        {/* Pergunte ao Guardião */}
        <button
          onClick={() => navigate('/chat')}
          className="w-full bg-surface rounded-full shadow-card px-4 py-3.5 flex items-center gap-3 text-left"
        >
          <Mic size={18} className="text-primary shrink-0" />
          <span className="text-sm text-text-muted flex-1 truncate">{placeholdersChat[placeholderIdx]}</span>
          <MessageCircle size={16} className="text-text-muted" />
        </button>

        {/* 5. Botão de pânico */}
        <div className="flex flex-col items-center pt-2">
          <button
            onPointerDown={iniciarPanico}
            onPointerUp={cancelarPanico}
            onPointerLeave={cancelarPanico}
            className="relative w-36 h-36 rounded-full select-none touch-none"
            aria-label="Botão de pânico — segure por 3 segundos"
          >
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 144 144">
              <circle cx="72" cy="72" r="66" fill="none" stroke="#F7E3DE" strokeWidth="8" />
              <circle
                cx="72" cy="72" r="66" fill="none" stroke="#C8553D" strokeWidth="8"
                strokeLinecap="round" strokeDasharray={2 * Math.PI * 66}
                strokeDashoffset={2 * Math.PI * 66 * (1 - progPanico)}
              />
            </svg>
            <div className="absolute inset-2.5 rounded-full bg-danger flex flex-col items-center justify-center text-white shadow-lg">
              <Siren size={30} />
              <span className="text-xs font-semibold mt-1 leading-tight px-4 text-center">Segure para pedir ajuda</span>
            </div>
          </button>
          <p className="text-[11px] text-text-muted mt-2">Seus contatos de segurança serão avisados imediatamente.</p>
        </div>

        {/* 6. Sua região */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="font-medium text-text text-sm flex items-center gap-1.5">
              <MapPin size={15} className="text-primary" /> {bairroAtual.nome}
            </p>
            <RiskIndicator nivel={bairroAtual.nivelRisco} tamanho="sm" />
          </div>
          <p className="text-xs text-text-muted mt-1">Índice de criminalidade: {bairroAtual.indiceCriminalidade}/100</p>
          <button onClick={() => navigate('/rede')} className="text-sm text-secondary mt-2 min-h-[32px]">
            {relatos24h} relatos nas últimas 24h perto de você →
          </button>
          {manchete && (
            <button onClick={() => navigate('/noticias')} className="block text-left text-sm text-text mt-1 border-t border-surface-muted pt-2 w-full">
              <span className="text-xs text-text-muted">Última manchete · </span>{manchete.titulo}
            </button>
          )}
        </Card>

        {/* 6.1 Alertas perto de você */}
        <div>
          <p className="text-sm font-medium text-text mb-2 px-1">Alertas perto de você</p>
          {!ocorrencias ? (
            <Skeleton className="h-16" />
          ) : perto.length === 0 ? (
            <p className="text-xs text-text-muted px-1">Nenhum alerta ativo a menos de 1 km. Que bom! 💚</p>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
              {perto.slice(0, 8).map(({ o, d }) => (
                <button
                  key={o.id}
                  onClick={() => navigate('/rede')}
                  className="shrink-0 bg-surface rounded-xl shadow-card px-3 py-2.5 text-left min-w-[190px]"
                >
                  <p className="text-xs font-medium text-text">
                    {iconesTipo[o.tipo] ?? '📍'} {rotulosTipo[o.tipo] ?? o.tipo}
                  </p>
                  <p className="text-[11px] text-text-muted mt-0.5">
                    {fmtDistancia(d)} · confirmado {haQuanto(o.dataHora)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 6.2 Amigos */}
        <Card>
          <p className="font-medium text-text text-sm flex items-center gap-1.5 mb-2">
            <Users size={15} className="text-primary" /> Amigos
          </p>
          {sessaoAtiva ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text">{sessaoAtiva.nome}</p>
                <p className="text-xs text-text-muted">{sessaoAtiva.membros.length} de {sessaoAtiva.membros.length} dentro do raio ✓</p>
              </div>
              <Button tamanho="sm" onClick={() => navigate(`/amigos/estamos-juntos/${sessaoAtiva.id}`)}>Abrir</Button>
            </div>
          ) : (
            <>
              {amigosPerto.length > 0 && (
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex -space-x-2">
                    {amigosPerto.slice(0, 4).map((a) => (
                      <div key={a.id} className="ring-2 ring-surface rounded-full"><Avatar nome={a.nome} tamanho={30} /></div>
                    ))}
                  </div>
                  <p className="text-xs text-text-muted">
                    {amigosPerto.map((a) => a.nome.split(' ')[0]).slice(0, 2).join(' e ')} estão a menos de 2 km
                  </p>
                </div>
              )}
              <Button tamanho="sm" variante="secondary" onClick={() => navigate('/amigos')}>
                Criar "Estamos juntos"
              </Button>
            </>
          )}
        </Card>

        {/* 7. Atividade do agente */}
        <Card>
          <p className="font-medium text-text text-sm mb-2">Atividade do agente</p>
          <ul className="space-y-2">
            {[
              '08:12 · Rota casa → trabalho dentro do padrão',
              '12:40 · Saída para almoço reconhecida',
              'Ontem · Desvio de rota resolvido por notificação',
            ].map((e) => (
              <li key={e} className="text-xs text-text-muted flex gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />{e}
              </li>
            ))}
          </ul>
          <button onClick={() => navigate('/agente')} className="text-sm text-secondary mt-3 min-h-[32px]">Ver tudo →</button>
        </Card>

        {/* 8. Modo demonstração */}
        <button
          onClick={() => {
            setEstadoRotina('desvio')
            toast('Desvio de rotina simulado')
            setTimeout(() => navigate('/cascata'), 2000)
          }}
          className="w-full text-center text-xs text-text-muted py-3"
        >
          🎬 Modo demonstração: simular desvio de rotina
        </button>
      </div>

      {/* ---- Sheets ---- */}
      <BottomSheet aberto={notificacoesAbertas} aoFechar={() => setNotificacoesAbertas(false)} titulo="Notificações">
        <ul className="space-y-3">
          {[
            'Novo relato de pouca iluminação perto da sua rota habitual',
            'Bia aceitou seu pedido de amizade',
            'Seu resumo semanal de segurança está pronto',
          ].map((n) => (
            <li key={n} className="flex gap-3 text-sm text-text">
              <Bell size={15} className="text-primary mt-0.5 shrink-0" /> {n}
            </li>
          ))}
        </ul>
      </BottomSheet>

      <BottomSheet aberto={compartilharAberto} aoFechar={() => setCompartilharAberto(false)} titulo="Compartilhar localização">
        <p className="text-xs text-text-muted mb-3">Escolha um contato e por quanto tempo compartilhar.</p>
        <div className="space-y-2">
          {contatosSeguranca.length === 0 && <p className="text-sm text-text-muted">Nenhum contato de segurança cadastrado.</p>}
          {contatosSeguranca.map((c) => (
            <button
              key={c.id}
              onClick={() => setContatoCompartilhar(c.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-colors ${contatoCompartilhar === c.id ? 'border-primary bg-primary-soft' : 'border-surface-muted'}`}
            >
              <Avatar nome={c.nome} tamanho={32} />
              <span className="text-sm font-medium text-text">{c.nome}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2 mt-4">
          {['15 min', '1h', 'até o destino'].map((d) => (
            <button
              key={d}
              onClick={() => setDuracaoCompartilhar(d)}
              className={`flex-1 py-2 rounded-full text-xs font-medium transition-colors ${duracaoCompartilhar === d ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}
            >
              {d}
            </button>
          ))}
        </div>
        <Button
          className="w-full mt-4"
          disabled={!contatoCompartilhar}
          onClick={() => { setCompartilharAberto(false); toast('Localização compartilhada 💚') }}
        >
          Compartilhar
        </Button>
      </BottomSheet>

      <BottomSheet aberto={foraDaRotinaAberto} aoFechar={() => setForaDaRotinaAberto(false)} titulo="Vou sair da rotina">
        <p className="text-xs text-text-muted mb-3">Me avise para eu não gerar um alerta à toa.</p>
        <div className="space-y-4">
          <Input rotulo="Destino" placeholder='Ex.: "Festa no Pina"' value={formFora.destino} onChange={(e) => setFormFora({ ...formFora, destino: e.target.value })} />
          <Input rotulo="Horário de volta" placeholder="Ex.: 02:00" value={formFora.volta} onChange={(e) => setFormFora({ ...formFora, volta: e.target.value })} />
          <Button className="w-full" onClick={() => { setForaDaRotinaAberto(false); setFormFora({ destino: '', volta: '' }); toast('Anotado! Não vou te incomodar nesse período') }}>
            Avisar o agente
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet aberto={reporteAberto} aoFechar={() => setReporteAberto(false)} titulo="Alertar no mapa">
        <p className="text-xs text-text-muted mb-3">Dois toques e pronto — o alerta entra na sua localização atual.</p>
        <div className="grid grid-cols-3 gap-2">
          {reportesRapidos.map((r) => (
            <button
              key={r.tipo}
              onClick={() => reportarRapido(r.tipo)}
              className="bg-surface-muted/60 rounded-xl p-3 flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
            >
              <span className="text-2xl">{r.icone}</span>
              <span className="text-[11px] font-medium text-text text-center leading-tight">{r.rotulo}</span>
            </button>
          ))}
        </div>
        <button onClick={() => navigate('/rede/reportar')} className="w-full text-sm text-secondary py-3 mt-2">
          Formulário completo →
        </button>
      </BottomSheet>
    </div>
  )
}

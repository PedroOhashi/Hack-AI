import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Check, Clock, MapPin, Phone, Users } from 'lucide-react'
import { MapContainer, Circle, Marker, Polyline, TileLayer } from 'react-leaflet'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Avatar } from '../../components/Avatar'
import { BottomSheet } from '../../components/BottomSheet'
import { useToast } from '../../components/Toast'
import { iconeAmigo, iconeUsuario } from '../../components/mapa/pins'
import { distanciaMetros, fmtDistancia } from '../../utils'
import { useStore } from '../../store/useStore'

interface Membro {
  id: string
  nome: string
  lat: number
  lng: number
  estado: 'dentro' | 'saindo' | 'fora' | 'sem_sinal'
  ehEu?: boolean
}

interface EventoLinha { hora: string; texto: string }

const agora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

export default function EstamosJuntosSessao() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { sessoesEstamosJuntos, encerrarSessaoEstamosJuntos, amigos, usuario } = useStore()
  const sessao = sessoesEstamosJuntos.find((s) => s.id === id)
  const nome = usuario.nome || 'Ana'

  const [membros, setMembros] = useState<Membro[]>([])
  const [centro, setCentro] = useState<{ lat: number; lng: number } | null>(null)
  const [linha, setLinha] = useState<EventoLinha[]>([{ hora: agora(), texto: 'Sessão iniciada' }])
  const [quemSaiu, setQuemSaiu] = useState<string | null>(null)
  const [notif, setNotif] = useState<string | null>(null)
  const [sairAberto, setSairAberto] = useState(false)
  const [encerrando, setEncerrando] = useState(false)
  const [painelAberto, setPainelAberto] = useState(false)
  const animando = useRef<number | null>(null)

  // Inicializa membros a partir dos amigos da sessão
  useEffect(() => {
    if (!sessao) return
    const ms: Membro[] = sessao.membros.map((aid) => {
      const a = amigos.find((x) => x.id === aid)
      return a
        ? { id: a.id, nome: a.nome.split(' ')[0], lat: a.lat, lng: a.lng, estado: 'dentro' as const }
        : { id: aid, nome: aid, lat: sessao.centro.lat, lng: sessao.centro.lng, estado: 'dentro' as const }
    })
    ms.push({ id: 'eu', nome: 'Você', lat: sessao.centro.lat + 0.0004, lng: sessao.centro.lng + 0.0003, estado: 'dentro', ehEu: true })
    setMembros(ms)
    setCentro(sessao.centro)
  }, [sessao]) // eslint-disable-line react-hooks/exhaustive-deps

  const raio = sessao?.raioMetros ?? 300
  const c = centro ?? sessao?.centro ?? { lat: 0, lng: 0 }

  const dentro = membros.filter((m) => distanciaMetros(m, c) <= raio).length
  const total = membros.length

  const pushLinha = (texto: string) => setLinha((l) => [...l, { hora: agora(), texto }])
  const pushNotif = (texto: string) => { setNotif(texto); setTimeout(() => setNotif(null), 4500) }

  // Anima um membro saindo do raio
  const fazerSair = (membroId: string) => {
    const alvo = membros.find((m) => m.id === membroId)
    if (!alvo) return
    const destino = { lat: c.lat + 0.0045, lng: c.lng + 0.0045 }
    let passo = 0
    const totalPassos = 30
    pushLinha(`${alvo.nome} está se afastando`)
    animando.current = window.setInterval(() => {
      passo++
      setMembros((ms) => ms.map((m) => {
        if (m.id !== membroId) return m
        const lat = m.lat + (destino.lat - m.lat) / (totalPassos - passo + 1)
        const lng = m.lng + (destino.lng - m.lng) / (totalPassos - passo + 1)
        const d = distanciaMetros({ lat, lng }, c)
        const est = d > raio ? 'fora' : d > raio * 0.8 ? 'saindo' : 'dentro'
        return { ...m, lat, lng, estado: est }
      }))
      if (passo === Math.round(totalPassos * 0.6)) {
        const d = distanciaMetros(alvo, c)
        if (d > raio * 0.8) pushLinha(`${alvo.nome} está se afastando`)
      }
      if (passo >= totalPassos) {
        if (animando.current) clearInterval(animando.current)
        setQuemSaiu(alvo.nome)
        pushLinha(`${alvo.nome} saiu do raio`)
        pushNotif(`⚠️ ${alvo.nome} saiu do raio de "${sessao?.nome}" · está a ${fmtDistancia(distanciaMetros(destino, c))}`)
      }
    }, 80)
  }

  const fazerVoltar = (membroId: string) => {
    const alvo = membros.find((m) => m.id === membroId)
    if (!alvo) return
    let passo = 0
    const totalPassos = 30
    animando.current = window.setInterval(() => {
      passo++
      setMembros((ms) => ms.map((m) => {
        if (m.id !== membroId) return m
        const lat = m.lat + (c.lat - m.lat) / (totalPassos - passo + 1) + (Math.random() - 0.5) * 0.0002
        const lng = m.lng + (c.lng - m.lng) / (totalPassos - passo + 1) + (Math.random() - 0.5) * 0.0002
        const d = distanciaMetros({ lat, lng }, c)
        return { ...m, lat, lng, estado: d > raio ? 'fora' : 'dentro' }
      }))
      if (passo >= totalPassos) {
        if (animando.current) clearInterval(animando.current)
        setQuemSaiu(null)
        pushLinha(`${alvo.nome} voltou ao raio ✓`)
        pushNotif(`${alvo.nome} voltou ✓`)
      }
    }, 80)
  }

  const membroFora = membros.find((m) => m.estado === 'fora' && !m.ehEu)

  const respostaSaiu = (tipo: 'bem' | 'ajuda' | 'embora') => {
    if (!membroFora) return
    if (tipo === 'bem') {
      pushLinha(`${membroFora.nome} respondeu: estou bem, fui ao banheiro`)
      pushNotif(`${membroFora.nome} respondeu que está bem`)
      setQuemSaiu(null)
    } else if (tipo === 'ajuda') {
      pushLinha(`${membroFora.nome} pediu ajuda — cascata acionada`)
      pushNotif(`🚨 ${membroFora.nome} pediu ajuda. A cascata foi acionada para ele.`)
    } else {
      setMembros((ms) => ms.filter((m) => m.id !== membroFora.id))
      pushLinha(`${membroFora.nome} foi embora (compartilhou o trajeto até em casa)`)
      pushNotif(`${membroFora.nome} foi embora e compartilhou o trajeto até em casa`)
      setQuemSaiu(null)
    }
  }

  const semResposta = () => {
    if (!membroFora) return
    pushLinha(`${membroFora.nome} não respondeu`)
    pushNotif(`${membroFora.nome} não respondeu. Cascata do agente iniciada para ele.`)
    setTimeout(() => navigate('/cascata'), 1800)
  }

  if (!sessao) {
    return (
      <div className="p-6 text-center">
        <p className="text-text-muted">Sessão não encontrada.</p>
        <Button className="mt-4" onClick={() => navigate('/amigos')}>Voltar</Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full relative">
      <Header titulo={sessao.nome} voltar para="/amigos" />

      {/* Notificação push simulada */}
      <AnimatePresence>
        {notif && (
          <motion.div initial={{ y: -70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -70, opacity: 0 }} className="fixed top-3 inset-x-4 md:max-w-[390px] md:mx-auto z-[80] bg-surface rounded-2xl shadow-xl p-3 flex items-start gap-2.5">
            <Bell size={16} className="text-warning mt-0.5 shrink-0" />
            <p className="text-xs text-text">{notif}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contador */}
      <div className="px-4 pt-1 pb-3">
        <Card variante={dentro === total ? 'highlight' : 'danger'} className="!p-3 flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${dentro === total ? 'bg-primary/15' : 'bg-danger/15'}`}>
            <Users size={18} className={dentro === total ? 'text-primary' : 'text-danger'} />
          </div>
          <div>
            <p className={`font-title font-bold text-lg ${dentro === total ? 'text-text' : 'text-danger'}`}>
              {dentro} de {total} dentro do raio {dentro === total ? '✓' : ''}
            </p>
            <p className="text-xs text-text-muted">raio de {raio} m · {sessao.centro ? 'centro fixo' : ''}</p>
          </div>
        </Card>
      </div>

      {/* Mapa */}
      <div className="mx-4 rounded-2xl overflow-hidden shadow-card" style={{ height: 240 }}>
        <MapContainer center={[c.lat, c.lng]} zoom={15} zoomControl={false} style={{ height: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Circle center={[c.lat, c.lng]} radius={raio} pathOptions={{ color: '#3A8E8C', fillColor: '#3A8E8C', fillOpacity: 0.12 }} />
          {membros.map((m) => {
            const cor = m.estado === 'fora' ? '#C8553D' : m.estado === 'saindo' ? '#E2A03F' : '#3A8E8C'
            return (
              <Marker key={m.id} position={[m.lat, m.lng]}
                icon={m.ehEu ? iconeUsuario() : iconeAmigo(m.nome[0]?.toUpperCase() ?? '?', cor, m.estado === 'fora' ? '⚠️' : '')} />
            )
          })}
          {membroFora && <Polyline positions={[[membroFora.lat, membroFora.lng], [c.lat, c.lng]]} pathOptions={{ color: '#C8553D', weight: 2, dashArray: '5 6' }} />}
        </MapContainer>
      </div>

      {/* Banner quem saiu */}
      {membroFora && (
        <div className="px-4 mt-3">
          <Card variante="danger" className="!p-3">
            <p className="text-sm font-medium text-danger">{membroFora.nome} saiu do raio</p>
            <div className="flex gap-2 mt-2">
              <Button tamanho="sm" variante="secondary" onClick={() => toast(`Ligando para ${membroFora.nome} (simulado)`)}><Phone size={13} /> Ligar</Button>
              <Button tamanho="sm" variante="secondary" onClick={() => toast('Rota a pé até ele (simulado)')}><NavigationIcon /> Ir até ele</Button>
              <Button tamanho="sm" onClick={() => { respostaSaiu('bem') }}>Tudo bem</Button>
            </div>
          </Card>
        </div>
      )}

      {/* Lista de membros + linha do tempo */}
      <div className="flex-1 overflow-y-auto px-4 mt-3 space-y-3 pb-4">
        <Card className="!p-3">
          {membros.map((m) => {
            const d = distanciaMetros(m, c)
            const est = m.estado === 'sem_sinal' ? 'sem_sinal' : d > raio ? 'fora' : d > raio * 0.8 ? 'saindo' : 'dentro'
            return (
              <div key={m.id} className="flex items-center gap-3 py-1.5">
                <Avatar nome={m.nome} tamanho={30} />
                <span className="text-sm text-text flex-1">{m.nome}</span>
                <span className="text-xs text-text-muted">a {Math.round(d)} m</span>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  est === 'dentro' ? 'bg-primary-soft text-primary' :
                  est === 'saindo' ? 'bg-warning/20 text-warning' :
                  'bg-danger/20 text-danger'
                }`}>
                  {est === 'dentro' ? 'dentro' : est === 'saindo' ? 'saindo' : est === 'fora' ? 'fora' : 'sem sinal'}
                </span>
              </div>
            )
          })}
        </Card>

        <Card className="!p-3">
          <p className="text-xs font-medium text-text-muted mb-2">Linha do tempo</p>
          <div className="space-y-1.5">
            {linha.map((e, i) => (
              <p key={i} className="text-xs text-text flex gap-2"><span className="text-text-muted shrink-0 w-10">{e.hora}</span>{e.texto}</p>
            ))}
          </div>
        </Card>

        <div className="flex gap-2 pb-4">
          <Button variante="secondary" className="flex-1" onClick={() => setSairAberto(true)}>Estou saindo</Button>
          <Button variante="danger" className="flex-1" onClick={() => setEncerrando(true)}>Encerrar</Button>
        </div>
      </div>

      {/* Estou saindo */}
      <BottomSheet aberto={sairAberto} aoFechar={() => setSairAberto(false)} titulo="Avisar que está saindo">
        <p className="text-sm text-text-muted">O grupo será avisado que você está indo embora — sem gerar alerta.</p>
        <div className="space-y-2 mt-4">
          <Button className="w-full" onClick={() => { setSairAberto(false); pushLinha(`${nome} saiu (avisado) — compartilhando trajeto até em casa`); toast('Grupo avisado. Trajeto compartilhado.') }}>Sair e compartilhar trajeto até em casa</Button>
          <Button variante="secondary" className="w-full" onClick={() => { setSairAberto(false); pushLinha(`${nome} saiu (avisado)`); toast('Grupo avisado') }}>Só sair</Button>
        </div>
      </BottomSheet>

      {/* Encerrar */}
      <BottomSheet aberto={encerrando} aoFechar={() => setEncerrando(false)} titulo="Encerrar sessão?">
        <p className="text-sm text-text-muted">Resumo: {dentro} de {total} estão no raio agora.</p>
        <div className="space-y-2 mt-4">
          <Button className="w-full" onClick={() => {
            encerrarSessaoEstamosJuntos(sessao.id)
            pushLinha('Sessão encerrada · "Avisem quando chegarem" ativado')
            toast('Cada membro compartilha o trajeto até em casa 💚')
            setEncerrando(false)
            navigate('/amigos')
          }}>Encerrar e ativar "Avisem quando chegarem"</Button>
          <Button variante="secondary" className="w-full" onClick={() => setEncerrando(false)}>Cancelar</Button>
        </div>
      </BottomSheet>

      {/* Painel do apresentador */}
      <button onClick={() => setPainelAberto(!painelAberto)} className="fixed bottom-24 right-4 z-[75] w-11 h-11 rounded-full bg-text text-white shadow-lg flex items-center justify-center" aria-label="Painel">🎬</button>
      <AnimatePresence>
        {painelAberto && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="fixed right-4 bottom-40 z-[75] w-64 bg-surface rounded-2xl shadow-xl p-4">
            <p className="text-xs font-bold text-text mb-2">Painel do apresentador</p>
            <div className="grid grid-cols-1 gap-1.5">
              {membros.filter((m) => !m.ehEu).slice(0, 3).map((m) => (
                <button key={m.id} onClick={() => fazerSair(m.id)} className="text-left text-xs bg-surface-muted rounded-lg px-3 py-2 text-text">
                  Fazer {m.nome} sair do raio
                </button>
              ))}
              {membroFora && (
                <>
                  <button onClick={() => respostaSaiu('bem')} className="text-left text-xs bg-surface-muted rounded-lg px-3 py-2 text-text">Responder: "estou bem"</button>
                  <button onClick={semResposta} className="text-left text-xs bg-surface-muted rounded-lg px-3 py-2 text-text">Não responder (cascata)</button>
                  <button onClick={() => fazerVoltar(membroFora.id)} className="text-left text-xs bg-surface-muted rounded-lg px-3 py-2 text-text">Voltar ao raio</button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function NavigationIcon() {
  return <MapPin size={13} />
}

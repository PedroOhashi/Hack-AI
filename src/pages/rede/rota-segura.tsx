import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer } from 'react-leaflet'
import { AnimatePresence, motion } from 'framer-motion'
import { Navigation, Play, Share2, ShieldCheck, Zap } from 'lucide-react'
import { Header } from '../../components/Header'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Select, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { iconeUsuario } from '../../components/mapa/pins'
import { distanciaMetros, iconesTipo, posicaoSimulada, rotulosTipo } from '../../utils'
import { bairros, getOcorrencias, usuarioBase, type Ocorrencia } from '../../services'
import { useStore } from '../../store/useStore'

const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

function rotaEntre(a: { lat: number; lng: number }, b: { lat: number; lng: number }, desvio = 0): [number, number][] {
  const pontos: [number, number][] = []
  for (let i = 0; i <= 8; i++) {
    const t = i / 8
    const lat = a.lat + (b.lat - a.lat) * t + Math.sin(t * Math.PI) * desvio
    const lng = a.lng + (b.lng - a.lng) * t + Math.sin(t * Math.PI * 2) * desvio * 0.4
    pontos.push([lat, lng])
  }
  return pontos
}

export default function RotaSegura() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const toast = useToast()
  const { setAvisoForaDaRotina } = useStore()

  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([])
  const [destinoId, setDestinoId] = useState(params.get('destino') ?? 'boa-viagem')
  const destino = bairros.find((b) => b.id === destinoId) ?? bairros[0]
  const [navegando, setNavegando] = useState(false)
  const [progresso, setProgresso] = useState(0)
  const [avisoAgente, setAvisoAgente] = useState(true)
  const timer = useRef<number | null>(null)

  useEffect(() => { getOcorrencias().then(setOcorrencias) }, [])

  const rotaRapida = useMemo(() => rotaEntre(posicao, destino, 0), [destino])
  const rotaSegura = useMemo(() => rotaEntre(posicao, destino, 0.004), [destino])

  const alertasNaRota = (rota: [number, number][]) =>
    ocorrencias.filter((o) =>
      o.status === 'ativo' && rota.some((p) => distanciaMetros(o, { lat: p[0], lng: p[1] }) < 250)
    )

  const alertasRapida = alertasNaRota(rotaRapida)
  const alertasSegura = alertasNaRota(rotaSegura)

  const iniciar = () => {
    setNavegando(true)
    setProgresso(0)
    timer.current = window.setInterval(() => {
      setProgresso((p) => {
        if (p >= 1) { if (timer.current) clearInterval(timer.current); return 1 }
        return p + 0.02
      })
    }, 300)
  }

  useEffect(() => {
    if (progresso >= 1 && navegando) {
      toast('Você chegou ao destino ✓')
      setNavegando(false)
    }
  }, [progresso, navegando, toast])

  const posUsuario: [number, number] = useMemo(() => {
    if (!navegando) return [posicao.lat, posicao.lng]
    const idx = Math.min(rotaSegura.length - 1, Math.floor(progresso * rotaSegura.length))
    return rotaSegura[idx]
  }, [navegando, progresso, rotaSegura])

  const proximosAlertas = navegando
    ? alertasSegura.filter((o) => distanciaMetros(o, { lat: posUsuario[0], lng: posUsuario[1] }) < 500)
    : []

  return (
    <div className="pb-6">
      <Header titulo="Rota segura" voltar />
      <div className="px-4 space-y-4">
        <Card>
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary shrink-0" />
              <span className="text-text">Você · localização atual</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary shrink-0" />
              <Select value={destinoId} onChange={(e) => setDestinoId(e.target.value)} className="!min-h-[38px]">
                {bairros.map((b) => <option key={b.id} value={b.id}>{b.nome}</option>)}
              </Select>
            </div>
          </div>
        </Card>

        <div className="rounded-2xl overflow-hidden shadow-card" style={{ height: 260 }}>
          <MapContainer center={[(posicao.lat + destino.lat) / 2, (posicao.lng + destino.lng) / 2]} zoom={13} zoomControl={false} style={{ height: '100%', width: '100%' }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Polyline positions={rotaRapida} pathOptions={{ color: '#7A8085', weight: 4, dashArray: '6 6', opacity: 0.7 }} />
            <Polyline positions={rotaSegura} pathOptions={{ color: '#3A8E8C', weight: 5, opacity: 0.9 }} />
            <Marker position={posUsuario} icon={iconeUsuario()} />
            <CircleMarker center={[destino.lat, destino.lng]} radius={7} pathOptions={{ color: '#fff', fillColor: '#3A8E8C', fillOpacity: 1, weight: 2.5 }} />
            {ocorrencias.filter((o) => o.status === 'ativo').map((o) => (
              <CircleMarker key={o.id} center={[o.lat, o.lng]} radius={5} pathOptions={{ color: '#E07A5F', fillColor: '#E07A5F', fillOpacity: 0.7, weight: 1.5 }} />
            ))}
          </MapContainer>
        </div>

        {/* Avisos de alerta à frente durante a navegação */}
        <AnimatePresence>
          {navegando && proximosAlertas.length > 0 && (
            <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="bg-warning-soft rounded-xl p-3">
              {proximosAlertas.slice(0, 2).map((o) => (
                <p key={o.id} className="text-xs text-warning font-medium">
                  {iconesTipo[o.tipo]} {rotulosTipo[o.tipo]} em {Math.max(50, Math.round(distanciaMetros(o, { lat: posUsuario[0], lng: posUsuario[1] })))} m
                </p>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {!navegando ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Card className="!p-3">
                <p className="text-xs font-medium text-text-muted flex items-center gap-1"><Zap size={13} /> Mais rápida</p>
                <p className="font-title font-bold text-lg text-text mt-1">18 min</p>
                <p className="text-[11px] text-text-muted mt-1">
                  passa por {alertasRapida.filter((a) => a.categoria === 'iluminacao').length} trechos escuros
                  {alertasRapida.filter((a) => a.categoria === 'seguranca').length > 0 && ` e ${alertasRapida.filter((a) => a.categoria === 'seguranca').length} alerta(s) de segurança`}
                </p>
                <div className="flex gap-1 mt-2 flex-wrap">
                  {alertasRapida.slice(0, 4).map((a) => <span key={a.id} title={rotulosTipo[a.tipo]}>{iconesTipo[a.tipo]}</span>)}
                </div>
              </Card>
              <Card variante="highlight" className="!p-3 ring-2 ring-primary">
                <p className="text-xs font-medium text-primary-dark flex items-center gap-1"><ShieldCheck size={13} /> Mais segura</p>
                <p className="font-title font-bold text-lg text-text mt-1">22 min</p>
                <p className="text-[11px] text-text-muted mt-1">evita áreas com alertas e trechos escuros</p>
                <div className="flex gap-1 mt-2 flex-wrap">
                  {alertasSegura.slice(0, 4).map((a) => <span key={a.id} title={rotulosTipo[a.tipo]}>{iconesTipo[a.tipo]}</span>)}
                  {alertasSegura.length === 0 && <Badge cor="primary">sem alertas</Badge>}
                </div>
              </Card>
            </div>

            <div className="flex items-center justify-between bg-surface rounded-2xl shadow-card p-4">
              <div>
                <p className="text-sm font-medium text-text">Avisar o agente sobre este trajeto</p>
                <p className="text-xs text-text-muted">Ele passa a esperar essa rota e não gera alerta de desvio.</p>
              </div>
              <Toggle ligado={avisoAgente} onChange={setAvisoAgente} rotulo="Avisar agente" />
            </div>

            <Button tamanho="lg" className="w-full" onClick={iniciar}>
              <Play size={18} /> Iniciar trajeto
            </Button>
            <Button variante="secondary" className="w-full" onClick={() => toast('Trajeto compartilhado com seus amigos 💚')}>
              <Share2 size={16} /> Compartilhar trajeto com amigos
            </Button>
          </>
        ) : (
          <Card>
            <div className="flex items-center justify-between">
              <p className="font-medium text-text text-sm flex items-center gap-2"><Navigation size={16} className="text-primary" /> Navegando (simulação)</p>
              <span className="text-sm font-semibold text-primary-dark">{Math.round(progresso * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-surface-muted mt-2 overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progresso * 100}%` }} />
            </div>
            <Button variante="ghost" className="w-full mt-3" onClick={() => { setNavegando(false); if (timer.current) clearInterval(timer.current) }}>
              Encerrar trajeto
            </Button>
          </Card>
        )}
      </div>
    </div>
  )
}

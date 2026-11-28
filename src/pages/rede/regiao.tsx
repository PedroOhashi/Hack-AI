import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MapContainer, Marker, Polyline, TileLayer } from 'react-leaflet'
import { ArrowDownRight, ArrowUpRight, Minus, Newspaper } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Avatar } from '../../components/Avatar'
import { RiskIndicator } from '../../components/RiskIndicator'
import { useToast } from '../../components/Toast'
import { haQuanto, iconesTipo, periodoDoDia, rotulosTipo } from '../../utils'
import { iconeAlerta } from '../../components/mapa/pins'
import {
  bairros, getAreasEscuras, getOcorrencias, getUsuariosComunidade,
  type AreaEscura, type Ocorrencia, type UsuarioComunidade,
} from '../../services'
import { useStore } from '../../store/useStore'

export default function Regiao() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { bairrosSeguidos, toggleBairroSeguido } = useStore()
  const bairro = bairros.find((b) => b.id === id) ?? bairros[0]

  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([])
  const [areas, setAreas] = useState<AreaEscura[]>([])
  const [membros, setMembros] = useState<UsuarioComunidade[]>([])

  useEffect(() => {
    getOcorrencias().then(setOcorrencias)
    getAreasEscuras().then(setAreas)
    getUsuariosComunidade().then(setMembros)
  }, [])

  const doBairro = ocorrencias.filter((o) => o.bairroId === bairro.id)
  const ativas = doBairro.filter((o) => o.status === 'ativo')
  const porCat = (c: string) => ativas.filter((o) => o.categoria === c).length
  const areasBairro = areas.filter((a) => a.bairroId === bairro.id)

  const porPeriodo = useMemo(() => {
    const cont = { manha: 0, tarde: 0, noite: 0, madrugada: 0 }
    doBairro.forEach((o) => cont[periodoDoDia(o.dataHora)]++)
    return cont
  }, [doBairro])
  const maxPeriodo = Math.max(...Object.values(porPeriodo), 1)

  const tiposContagem = useMemo(() => {
    const cont: Record<string, number> = {}
    doBairro.forEach((o) => { cont[o.tipo] = (cont[o.tipo] ?? 0) + 1 })
    return Object.entries(cont).sort((a, b) => b[1] - a[1])
  }, [doBairro])

  return (
    <div className="pb-6">
      <Header titulo={bairro.nome} voltar />
      <div className="px-4 space-y-4">
        <Card variante="highlight">
          <div className="flex items-center justify-between">
            <RiskIndicator nivel={bairro.nivelRisco} />
            <span className="text-xs text-text-muted flex items-center gap-1">
              {bairro.tendencia === 'caindo' ? <ArrowDownRight size={14} className="text-risk-low" /> : bairro.tendencia === 'subindo' ? <ArrowUpRight size={14} className="text-warning" /> : <Minus size={14} />}
              {bairro.tendencia}
            </span>
          </div>
          <div className="flex justify-between text-xs text-text-muted mt-3 mb-1">
            <span>Índice de criminalidade</span><span className="font-semibold text-text">{bairro.indiceCriminalidade}/100</span>
          </div>
          <div className="h-2 rounded-full bg-surface overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${bairro.indiceCriminalidade}%` }} />
          </div>
          <p className="text-sm text-text mt-3 leading-relaxed">
            Nos últimos 30 dias, {bairro.nome} teve {doBairro.length} relatos, a maioria de{' '}
            {rotulosTipo[tiposContagem[0]?.[0] ?? 'furto']?.toLowerCase()}. Há {areasBairro.length}{' '}
            trechos com pouca iluminação reportados.
          </p>
          <div className="flex gap-2 mt-3">
            <Button tamanho="sm" variante={bairrosSeguidos.includes(bairro.id) ? 'ghost' : 'secondary'} onClick={() => toggleBairroSeguido(bairro.id)}>
              {bairrosSeguidos.includes(bairro.id) ? 'Seguindo ✓' : 'Seguir bairro'}
            </Button>
            <Button tamanho="sm" variante="secondary" onClick={() => navigate(`/noticias?bairro=${bairro.id}`)}>
              <Newspaper size={14} /> Notícias
            </Button>
            <Button tamanho="sm" onClick={() => navigate('/rede/reportar')}>Reportar aqui</Button>
          </div>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm mb-2">Agora no bairro</p>
          <div className="flex gap-1.5 flex-wrap">
            <Badge cor="warning">{porCat('seguranca')} alertas de segurança</Badge>
            <Badge cor="neutral">{porCat('transito')} de trânsito</Badge>
            <Badge cor="neutral">{porCat('iluminacao') + areasBairro.length} trechos escuros</Badge>
          </div>
          <p className="text-xs font-medium text-text mt-4 mb-2">Relatos por horário</p>
          <div className="flex items-end gap-3 h-24">
            {(['manha', 'tarde', 'noite', 'madrugada'] as const).map((p) => (
              <div key={p} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full rounded-t-lg bg-primary/70" style={{ height: `${(porPeriodo[p] / maxPeriodo) * 100}%`, minHeight: 4 }} />
                <span className="text-[10px] text-text-muted capitalize">{p === 'manha' ? 'Manhã' : p === 'tarde' ? 'Tarde' : p === 'noite' ? 'Noite' : 'Madrugada'}</span>
              </div>
            ))}
          </div>
          <p className="text-xs font-medium text-text mt-4 mb-1.5">Tipos mais comuns</p>
          <div className="flex gap-1.5 flex-wrap">
            {tiposContagem.slice(0, 4).map(([t, n]) => (
              <Badge key={t} cor="neutral">{iconesTipo[t]} {rotulosTipo[t]} ({n})</Badge>
            ))}
          </div>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm mb-2">Áreas escuras do bairro</p>
          <div className="rounded-2xl overflow-hidden" style={{ height: 180 }}>
            <MapContainer center={[bairro.lat, bairro.lng]} zoom={14} zoomControl={false} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {areasBairro.map((a) => (
                <Polyline key={a.id} positions={a.pontos} pathOptions={{ color: '#3B3A55', weight: 9, opacity: 0.45, lineCap: 'round' }} />
              ))}
              {ativas.slice(0, 12).map((o) => (
                <Marker key={o.id} position={[o.lat, o.lng]} icon={iconeAlerta(o)} />
              ))}
            </MapContainer>
          </div>
          {areasBairro.map((a) => (
            <p key={a.id} className="text-xs text-text-muted mt-2">🌑 {a.nome} · {a.confirmacoes} confirmações</p>
          ))}
        </Card>

        <div>
          <p className="font-medium text-text text-sm mb-2">Dicas e relatos do bairro</p>
          <div className="space-y-2">
            {doBairro.slice(0, 6).map((o) => {
              const autor = membros.find((m) => m.id === o.autorId)
              return (
                <Card key={o.id} className="!p-3 flex items-center gap-3">
                  <Avatar nome={o.anonimo ? 'Anônimo' : autor?.nome ?? 'Membro'} tamanho={32} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-text">{iconesTipo[o.tipo]} {rotulosTipo[o.tipo]}</p>
                    <p className="text-[11px] text-text-muted">{haQuanto(o.dataHora)} · {o.confirmacoes} confirmações</p>
                  </div>
                  <Badge cor="neutral">{o.status}</Badge>
                </Card>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

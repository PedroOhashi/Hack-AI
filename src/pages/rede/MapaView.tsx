import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Circle, MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet.heat'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Layers, Megaphone, Navigation2, PhoneCall, Route as RouteIcon, Search, X,
} from 'lucide-react'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Badge } from '../../components/Badge'
import { Toggle, Checkbox, TextArea } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { iconeAlerta, iconeCluster, iconeUsuario } from '../../components/mapa/pins'
import {
  corCategoria, descricaoTipo, distanciaMetros, fmtDistancia, haQuanto, iconesTipo, periodoDoDia,
  posicaoSimulada, rotulosTipo, tiposPorCategoria,
} from '../../utils'
import {
  bairros, getAreasEscuras, getOcorrencias, getRotas, getUsuariosComunidade, usuarioBase,
  type AreaEscura, type Ocorrencia, type Rota, type UsuarioComunidade,
} from '../../services'
import { riscoCores } from '../../theme/tokens'
import { useStore } from '../../store/useStore'

const TILES = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

interface EstadoOcorrencia {
  confirmacoes: number
  negacoes: number
  uteis: number
  status: Ocorrencia['status']
  agradecimentos: number
  voto: 'confirma' | 'nega' | null
  agradeceu: boolean
}

function HeatLayer({ pontos }: { pontos: [number, number, number][] }) {
  const map = useMap()
  useEffect(() => {
    if (!pontos.length) return
    // @ts-expect-error leaflet.heat adiciona L.heatLayer
    const layer = L.heatLayer(pontos, { radius: 45, blur: 35, maxZoom: 15, gradient: { 0.4: '#F2C14E', 0.7: '#E07A5F', 1: '#C8553D' } })
    layer.addTo(map)
    return () => { map.removeLayer(layer) }
  }, [map, pontos])
  return null
}

function ZoomWatcher({ onZoom }: { onZoom: (z: number) => void }) {
  useMapEvents({ zoomend: (e) => onZoom(e.target.getZoom()) })
  return null
}

const celulaPorZoom = (z: number) => (z >= 15 ? 0 : z >= 14 ? 0.004 : z >= 13 ? 0.008 : 0.016)

const periodos = [
  ['qualquer', 'Qualquer'], ['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite'], ['madrugada', 'Madrugada'],
] as const

export default function MapaView() {
  const navigate = useNavigate()
  const toast = useToast()
  const { relatosDoUsuario, adicionarRelato } = useStore()

  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([])
  const [areas, setAreas] = useState<AreaEscura[]>([])
  const [rotas, setRotas] = useState<Rota[]>([])
  const [membros, setMembros] = useState<UsuarioComunidade[]>([])
  const [estados, setEstados] = useState<Record<string, EstadoOcorrencia>>({})
  const [zoom, setZoom] = useState(14)
  const [modo, setModo] = useState<'agora' | 'historico'>('agora')
  const [diasHistorico, setDiasHistorico] = useState(7)
  const [periodo, setPeriodo] = useState<(typeof periodos)[number][0]>('qualquer')
  const [camadas, setCamadas] = useState({ seguranca: true, transito: true, iluminacao: true, calor: false, bairros: false, rotas: true })
  const [camadasAbertas, setCamadasAbertas] = useState(false)
  const [alertaSel, setAlertaSel] = useState<Ocorrencia | null>(null)
  const [clusterSel, setClusterSel] = useState<{ itens: Ocorrencia[]; lat: number; lng: number } | null>(null)
  const [areaSel, setAreaSel] = useState<AreaEscura | null>(null)
  const [reporteAberto, setReporteAberto] = useState(false)
  const [tipoReporte, setTipoReporte] = useState<string | null>(null)
  const [formReporte, setFormReporte] = useState({ comentario: '', anonimo: false, extra: '' })
  const [bannerConfirmacao, setBannerConfirmacao] = useState<Ocorrencia | null>(null)
  const [busca, setBusca] = useState('')
  const [minhasRotasResumo, setMinhasRotasResumo] = useState<string | null>(null)
  const mapaRef = useRef<L.Map | null>(null)

  useEffect(() => {
    getOcorrencias().then(setOcorrencias)
    getAreasEscuras().then(setAreas)
    getRotas().then(setRotas)
    getUsuariosComunidade().then(setMembros)
  }, [])

  const todas = useMemo(() => [...relatosDoUsuario, ...ocorrencias], [ocorrencias, relatosDoUsuario])

  const filtradas = useMemo(() => {
    const agora = Date.now()
    return todas.filter((o) => {
      const est = estados[o.id]
      const status = est?.status ?? o.status
      if (modo === 'agora') {
        if (status !== 'ativo') return false
      } else {
        const limite = agora - diasHistorico * 24 * 3600e3
        if (new Date(o.dataHora).getTime() < limite) return false
      }
      if (periodo !== 'qualquer' && periodoDoDia(o.dataHora) !== periodo) return false
      if (!camadas[o.categoria]) return false
      return true
    })
  }, [todas, estados, modo, diasHistorico, periodo, camadas])

  // Agrupamento simples por célula de grade quando o zoom está baixo
  const clusters = useMemo(() => {
    const celula = celulaPorZoom(zoom)
    if (!celula) return filtradas.map((o) => ({ tipo: 'pino' as const, o }))
    const grupos = new Map<string, Ocorrencia[]>()
    for (const o of filtradas) {
      const chave = `${Math.round(o.lat / celula)}|${Math.round(o.lng / celula)}`
      grupos.set(chave, [...(grupos.get(chave) ?? []), o])
    }
    return [...grupos.values()].map((g) =>
      g.length === 1
        ? { tipo: 'pino' as const, o: g[0] }
        : { tipo: 'cluster' as const, itens: g, lat: g.reduce((s, x) => s + x.lat, 0) / g.length, lng: g.reduce((s, x) => s + x.lng, 0) / g.length }
    )
  }, [filtradas, zoom])

  const pontosCalor = useMemo<[number, number, number][]>(
    () => filtradas.filter((o) => o.categoria === 'seguranca').map((o) => [o.lat, o.lng, 0.6]),
    [filtradas]
  )

  const autorDe = (o: Ocorrencia) => membros.find((m) => m.id === o.autorId)

  const estadoBase = (o: Ocorrencia): EstadoOcorrencia => ({
    confirmacoes: o.confirmacoes, negacoes: o.negacoes, uteis: o.uteis,
    status: o.status, agradecimentos: 0, voto: null, agradeceu: false,
  })

  const confirmar = (o: Ocorrencia, positivo: boolean) => {
    const novoVoto = positivo ? 'confirma' : 'nega'
    const desmarcando = (estados[o.id]?.voto ?? null) === novoVoto
    setEstados((e) => {
      const atual = e[o.id] ?? estadoBase(o)
      let { confirmacoes, negacoes } = atual
      // Desfaz o voto anterior (troca de voto ou desmarcação)
      if (atual.voto === 'confirma') confirmacoes--
      if (atual.voto === 'nega') negacoes--
      // Aplica o novo voto, a menos que seja o mesmo (desmarca)
      const voto = desmarcando ? null : novoVoto
      if (voto === 'confirma') confirmacoes++
      if (voto === 'nega') negacoes++
      return {
        ...e,
        [o.id]: { ...atual, voto, confirmacoes, negacoes, status: negacoes >= 3 ? 'resolvido' : atual.status },
      }
    })
    if (desmarcando) toast('Marcação removida')
    else toast(positivo ? 'Obrigado por confirmar 💚' : 'Anotado — vamos remover o alerta se mais pessoas confirmarem')
  }

  const agradecer = (o: Ocorrencia) => {
    const desmarcando = estados[o.id]?.agradeceu ?? false
    setEstados((e) => {
      const atual = e[o.id] ?? estadoBase(o)
      return {
        ...e,
        [o.id]: { ...atual, agradeceu: !desmarcando, agradecimentos: atual.agradecimentos + (desmarcando ? -1 : 1) },
      }
    })
    toast(desmarcando ? 'Agradecimento removido' : 'Você agradeceu quem reportou 💚')
  }

  const enviarReporte = () => {
    if (!tipoReporte) return
    const categoria = tiposPorCategoria.find((c) => c.tipos.includes(tipoReporte))?.categoria ?? 'seguranca'
    adicionarRelato({
      id: `rp${Date.now()}`, categoria, tipo: tipoReporte,
      descricao: formReporte.comentario || rotulosTipo[tipoReporte],
      lat: posicao.lat, lng: posicao.lng,
      bairroId: bairros.reduce((a, b) => (distanciaMetros(a, posicao) < distanciaMetros(b, posicao) ? a : b)).id,
      dataHora: new Date().toISOString(),
      expiraEm: categoria === 'iluminacao' ? null : new Date(Date.now() + 24 * 3600e3).toISOString(),
      status: 'ativo', autorId: 'usuario', anonimo: formReporte.anonimo,
      confirmacoes: 0, negacoes: 0, uteis: 0, comentarios: [],
    })
    setReporteAberto(false)
    setTipoReporte(null)
    setFormReporte({ comentario: '', anonimo: false, extra: '' })
    toast('Alerta enviado! Obrigado por cuidar da comunidade 💚 · +5 pontos')
  }

  const resumirMinhasRotas = () => {
    let acidentes = 0, escuros = 0, seguranca = 0
    for (const rota of rotas) {
      for (const p of rota.pontos) {
        for (const o of filtradas) {
          if (o.status !== 'ativo') continue
          if (distanciaMetros(o, { lat: p[0], lng: p[1] }) <= 200) {
            if (o.categoria === 'transito') acidentes++
            else if (o.categoria === 'iluminacao') escuros++
            else seguranca++
          }
        }
      }
    }
    for (const a of areas) for (const p of a.pontos) for (const rota of rotas) for (const rp of rota.pontos)
      if (distanciaMetros({ lat: p[0], lng: p[1] }, { lat: rp[0], lng: rp[1] }) <= 200) escuros++
    setMinhasRotasResumo(
      `Na sua rota para casa: ${seguranca} alerta(s) de segurança, ${acidentes} de trânsito e ${escuros} trechos escuros por perto`
    )
  }

  const resultadosBusca = busca.trim()
    ? [
        ...bairros.filter((b) => b.nome.toLowerCase().includes(busca.toLowerCase())).map((b) => ({ id: b.id, rotulo: b.nome, sub: 'Bairro' })),
        ...areas.filter((a) => a.nome.toLowerCase().includes(busca.toLowerCase())).map((a) => ({ id: a.id, rotulo: a.nome, sub: 'Rua' })),
      ].slice(0, 6)
    : []

  const est = (o: Ocorrencia) => ({ ...o, ...(estados[o.id] ?? { agradecimentos: 0, voto: null as EstadoOcorrencia['voto'], agradeceu: false }) })
  const autorSel = alertaSel ? autorDe(alertaSel) : undefined

  return (
    <div className="relative" style={{ height: 'calc(100% - 0px)', minHeight: 520 }}>
      {/* Busca */}
      <div className="absolute top-2 left-3 right-14 z-[500]">
        <div className="bg-surface rounded-full shadow-card flex items-center gap-2 px-4 py-2.5">
          <Search size={17} className="text-text-muted shrink-0" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Para onde você vai?"
            className="flex-1 bg-transparent outline-none text-sm text-text placeholder:text-text-muted/70 min-w-0"
          />
          {busca && <button onClick={() => setBusca('')}><X size={16} className="text-text-muted" /></button>}
        </div>
        {resultadosBusca.length > 0 && (
          <div className="bg-surface rounded-2xl shadow-card mt-1 overflow-hidden">
            {resultadosBusca.map((r) => (
              <button
                key={r.id}
                onClick={() => { setBusca(''); navigate(`/rede/rota-segura?destino=${r.id}`) }}
                className="w-full text-left px-4 py-2.5 hover:bg-surface-muted flex justify-between items-center"
              >
                <span className="text-sm text-text">{r.rotulo}</span>
                <span className="text-xs text-text-muted">{r.sub}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mapa */}
      <MapContainer
        center={[posicao.lat, posicao.lng]}
        zoom={14}
        style={{ height: '100%', width: '100%', minHeight: 520 }}
        zoomControl={false}
        ref={mapaRef}
      >
        <TileLayer url={TILES} attribution="© OpenStreetMap · © CARTO" />
        <ZoomWatcher onZoom={setZoom} />
        <Marker position={[posicao.lat, posicao.lng]} icon={iconeUsuario()} />

        {camadas.rotas && rotas.map((r) => (
          <Polyline key={r.id} positions={r.pontos} pathOptions={{ color: '#3A8E8C', weight: 3, dashArray: '4 8', opacity: 0.55 }} />
        ))}

        {camadas.bairros && bairros.map((b) => (
          <Circle
            key={b.id} center={[b.lat, b.lng]} radius={1100}
            pathOptions={{ color: riscoCores[b.nivelRisco], fillColor: riscoCores[b.nivelRisco], fillOpacity: 0.08, weight: 1.5 }}
          />
        ))}

        {camadas.calor && <HeatLayer pontos={pontosCalor} />}

        {camadas.iluminacao && areas.map((a) => (
          <Polyline
            key={a.id}
            positions={a.pontos}
            pathOptions={{ color: '#3B3A55', weight: a.nivel === 'muito_escura' ? 10 : 7, opacity: a.nivel === 'muito_escura' ? 0.5 : 0.38, lineCap: 'round' }}
            eventHandlers={{ click: () => setAreaSel(a) }}
          />
        ))}

        {clusters.map((c, i) =>
          c.tipo === 'pino' ? (
            <Marker
              key={c.o.id} position={[c.o.lat, c.o.lng]} icon={iconeAlerta(c.o)}
              eventHandlers={{ click: () => setAlertaSel(c.o) }}
            />
          ) : (
            <Marker
              key={`cl${i}`} position={[c.lat, c.lng]} icon={iconeCluster(c.itens.length)}
              eventHandlers={{ click: () => setClusterSel({ itens: c.itens, lat: c.lat, lng: c.lng }) }}
            />
          )
        )}
      </MapContainer>

      {/* Botões flutuantes */}
      <div className="absolute top-2 right-3 z-[500] flex flex-col gap-2">
        <button
          onClick={() => setCamadasAbertas(true)}
          aria-label="Camadas"
          className="w-11 h-11 rounded-full bg-surface shadow-card flex items-center justify-center text-text"
        >
          <Layers size={19} />
        </button>
        <button
          onClick={resumirMinhasRotas}
          aria-label="Minhas rotas"
          className="w-11 h-11 rounded-full bg-surface shadow-card flex items-center justify-center text-text"
        >
          <RouteIcon size={19} />
        </button>
      </div>

      <button
        onClick={() => setReporteAberto(true)}
        aria-label="Reportar alerta"
        className="absolute bottom-24 right-3 z-[500] w-14 h-14 rounded-full bg-primary text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform"
      >
        <Megaphone size={22} />
      </button>

      {/* Banner "Ainda está lá?" */}
      <AnimatePresence>
        {bannerConfirmacao && (
          <motion.div
            initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -60, opacity: 0 }}
            className="absolute top-14 left-3 right-14 z-[600] bg-surface rounded-2xl shadow-lg p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm text-text">
                {iconesTipo[bannerConfirmacao.tipo]} <strong>{rotulosTipo[bannerConfirmacao.tipo]}</strong> reportada aqui. Ainda está assim?
              </p>
              <button onClick={() => setBannerConfirmacao(null)} aria-label="Fechar"><X size={16} className="text-text-muted" /></button>
            </div>
            <div className="flex gap-2 mt-2">
              <Button tamanho="sm" className="flex-1" onClick={() => { confirmar(bannerConfirmacao, true); setBannerConfirmacao(null) }}>Sim</Button>
              <Button tamanho="sm" variante="secondary" className="flex-1" onClick={() => { confirmar(bannerConfirmacao, false); setBannerConfirmacao(null) }}>Não</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Resumo minhas rotas */}
      <AnimatePresence>
        {minhasRotasResumo && (
          <motion.div
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            className="absolute bottom-24 left-3 right-20 z-[600] bg-surface rounded-2xl shadow-lg p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs text-text">{minhasRotasResumo}</p>
              <button onClick={() => setMinhasRotasResumo(null)}><X size={15} className="text-text-muted" /></button>
            </div>
            <button className="text-xs text-secondary mt-1" onClick={() => navigate('/rede/rota-segura')}>Ver rota segura →</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Painel de camadas */}
      <BottomSheet aberto={camadasAbertas} aoFechar={() => setCamadasAbertas(false)} titulo="Camadas do mapa">
        <p className="text-xs font-medium text-text-muted mb-2">Modo</p>
        <div className="flex gap-2 mb-4">
          {(['agora', 'historico'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setModo(m)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium ${modo === m ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}
            >
              {m === 'agora' ? 'Agora' : 'Histórico'}
            </button>
          ))}
        </div>
        {modo === 'historico' && (
          <div className="flex gap-2 mb-4">
            {[7, 30].map((d) => (
              <button key={d} onClick={() => setDiasHistorico(d)} className={`px-3 py-1.5 rounded-full text-xs font-medium ${diasHistorico === d ? 'bg-secondary text-white' : 'bg-surface-muted text-text-muted'}`}>
                {d} dias
              </button>
            ))}
          </div>
        )}
        <p className="text-xs font-medium text-text-muted mb-2">Camadas</p>
        <div className="space-y-3 mb-4">
          {([
            ['seguranca', 'Segurança (assaltos, furtos…)'],
            ['transito', 'Trânsito'],
            ['iluminacao', 'Iluminação e áreas escuras'],
            ['calor', 'Mapa de calor de criminalidade'],
            ['bairros', 'Bairros (nível de risco)'],
            ['rotas', 'Minhas rotas'],
          ] as const).map(([k, rotulo]) => (
            <div key={k} className="flex items-center justify-between">
              <span className="text-sm text-text">{rotulo}</span>
              <Toggle ligado={camadas[k]} onChange={(v) => setCamadas({ ...camadas, [k]: v })} rotulo={rotulo} />
            </div>
          ))}
        </div>
        <p className="text-xs font-medium text-text-muted mb-2">Horário dos relatos</p>
        <div className="flex gap-2 flex-wrap mb-5">
          {periodos.map(([v, r]) => (
            <button key={v} onClick={() => setPeriodo(v)} className={`px-3 py-1.5 rounded-full text-xs font-medium ${periodo === v ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}>
              {r}
            </button>
          ))}
        </div>
        <Button
          variante="secondary"
          className="w-full"
          onClick={() => {
            setCamadasAbertas(false)
            const ativo = filtradas.find((o) => o.status === 'ativo' || o.categoria === 'iluminacao')
            if (ativo) setBannerConfirmacao(ativo)
          }}
        >
          Simular passar perto de um alerta
        </Button>
      </BottomSheet>

      {/* Card do alerta */}
      <BottomSheet aberto={!!alertaSel} aoFechar={() => setAlertaSel(null)} titulo={alertaSel ? `${iconesTipo[alertaSel.tipo]} ${rotulosTipo[alertaSel.tipo]}` : ''}>
        {alertaSel && (
          <div>
            {alertaSel.tipo === 'assalto_em_andamento' && (
              <div className="bg-danger-soft rounded-xl p-3 mb-3 flex items-center justify-between gap-2">
                <p className="text-xs text-danger font-medium">Evite a área. Em emergência, ligue 190.</p>
                <Button tamanho="sm" variante="danger" onClick={() => toast('Ligação para 190 (simulada)')}>
                  <PhoneCall size={14} /> Ligar
                </Button>
              </div>
            )}
            {/* O que esse ícone significa */}
            <div className="flex gap-2.5 items-start bg-surface-muted/50 rounded-xl p-3 mb-3">
              <span className="text-xl leading-none">{iconesTipo[alertaSel.tipo]}</span>
              <div>
                <p className="text-xs font-medium text-text">O que é este ícone</p>
                <p className="text-xs text-text-muted mt-0.5">{descricaoTipo[alertaSel.tipo] ?? 'Alerta reportado pela comunidade.'}</p>
              </div>
            </div>
            {/* Contexto da região */}
            {(() => {
              const bairro = bairros.find((b) => b.id === alertaSel.bairroId)
              const alertasRegiao = filtradas.filter((o) => o.bairroId === alertaSel.bairroId && o.status === 'ativo').length
              const rotuloRisco = bairro?.nivelRisco === 'alto' ? 'alto' : bairro?.nivelRisco === 'medio' ? 'moderado' : 'baixo'
              return (
                <p className="text-xs text-text-muted bg-background rounded-xl p-3 mb-1">
                  📍 <strong className="text-text">{bairro?.nome}</strong> · risco {rotuloRisco} no momento ·{' '}
                  {alertasRegiao} alerta{alertasRegiao === 1 ? '' : 's'} ativo{alertasRegiao === 1 ? '' : 's'} na região ·{' '}
                  a {fmtDistancia(distanciaMetros(alertaSel, posicao))} de você
                </p>
              )
            })()}
            <p className="text-sm text-text mt-2">
              Reportado {haQuanto(alertaSel.dataHora)} por{' '}
              {alertaSel.anonimo ? 'um membro anônimo' : <strong>{autorSel ? <button className="text-secondary" onClick={() => navigate(`/rede/membro/${autorSel.id}`)}>{autorSel.nome}</button> : 'membro'}</strong>}
              {autorSel && !alertaSel.anonimo && <span className="text-text-muted"> ({autorSel.selo})</span>}
            </p>
            {alertaSel.descricao && <p className="text-sm text-text mt-2 bg-surface-muted/60 rounded-xl p-3">{alertaSel.descricao}</p>}
            <p className="text-xs text-text-muted mt-3">
              👍 {est(alertaSel).confirmacoes} confirmaram · 👎 {est(alertaSel).negacoes} disseram que não está mais lá
              {est(alertaSel).agradecimentos > 0 && ` · 💚 ${est(alertaSel).agradecimentos} agradeceram`}
            </p>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <Button tamanho="sm" variante={est(alertaSel).voto === 'confirma' ? 'primary' : 'secondary'} onClick={() => confirmar(alertaSel, true)}>
                Ainda está lá{est(alertaSel).voto === 'confirma' && ' ✓'}
              </Button>
              <Button tamanho="sm" variante={est(alertaSel).voto === 'nega' ? 'warning' : 'secondary'} onClick={() => confirmar(alertaSel, false)}>
                Não está mais lá{est(alertaSel).voto === 'nega' && ' ✓'}
              </Button>
              <Button tamanho="sm" variante={est(alertaSel).agradeceu ? 'primary' : 'secondary'} onClick={() => agradecer(alertaSel)}>
                Obrigado{est(alertaSel).agradeceu && ' ✓'}
              </Button>
              <Button tamanho="sm" variante="ghost" onClick={() => toast('Comentários em breve')}>Comentar</Button>
            </div>
            <p className="text-[11px] text-text-muted mt-3">Toque de novo em uma opção para desmarcar.</p>
          </div>
        )}
      </BottomSheet>

      {/* Resumo do cluster */}
      <BottomSheet aberto={!!clusterSel} aoFechar={() => setClusterSel(null)} titulo={clusterSel ? `${clusterSel.itens.length} alertas nesta região` : ''}>
        {clusterSel && (() => {
          const porTipo: Record<string, number> = {}
          clusterSel.itens.forEach((o) => { porTipo[o.tipo] = (porTipo[o.tipo] ?? 0) + 1 })
          const bairro = bairros.find((b) => b.id === clusterSel.itens[0]?.bairroId)
          const maisRecente = clusterSel.itens.reduce((a, b) => (+new Date(b.dataHora) > +new Date(a.dataHora) ? b : a))
          return (
            <div>
              <div className="bg-surface-muted/50 rounded-xl p-3 mb-3">
                <p className="text-xs font-medium text-text">O que está acontecendo aqui</p>
                <p className="text-xs text-text-muted mt-0.5">
                  Região de <strong className="text-text">{bairro?.nome}</strong> com {clusterSel.itens.length} alertas agrupados.
                  O mais recente ({rotulosTipo[maisRecente.tipo]}) foi reportado {haQuanto(maisRecente.dataHora)}.
                </p>
              </div>
              <div className="space-y-2 mb-4">
                {Object.entries(porTipo).sort((a, b) => b[1] - a[1]).map(([tipo, n]) => (
                  <div key={tipo} className="flex items-center gap-2.5 text-sm text-text">
                    <span className="text-lg leading-none">{iconesTipo[tipo]}</span>
                    <span className="flex-1">{rotulosTipo[tipo]} · {n}</span>
                    <span className="text-[11px] text-text-muted">{descricaoTipo[tipo]}</span>
                  </div>
                ))}
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  mapaRef.current?.setView([clusterSel.lat, clusterSel.lng], Math.min(zoom + 2, 16))
                  setClusterSel(null)
                }}
              >
                Aproximar no mapa
              </Button>
            </div>
          )
        })()}
      </BottomSheet>

      {/* Card de área escura */}
      <BottomSheet aberto={!!areaSel} aoFechar={() => setAreaSel(null)} titulo="🌑 Trecho com pouca iluminação">
        {areaSel && (
          <div>
            <div className="bg-surface-muted/50 rounded-xl p-3 mb-3">
              <p className="text-xs font-medium text-text">O que é essa marca no mapa</p>
              <p className="text-xs text-text-muted mt-0.5">
                A faixa escura sobre a rua marca um trecho com pouca iluminação reportado pela comunidade.
                Evite passar sozinho à noite — prefira vias mais movimentadas.
              </p>
            </div>
            <p className="text-sm text-text">{areaSel.nome} · {bairros.find((b) => b.id === areaSel.bairroId)?.nome}</p>
            <p className="text-xs text-text-muted mt-1">
              Confirmado por {areaSel.confirmacoes} pessoas · costuma estar escuro entre 18h30 e 5h30
              {areaSel.nivel === 'muito_escura' && ' · nível: muito escuro'}
            </p>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <Button tamanho="sm" onClick={() => { toast('Confirmado: ainda está escuro'); setAreaSel(null) }}>Ainda está escuro</Button>
              <Button tamanho="sm" variante="secondary" onClick={() => { toast('Obrigado! Vamos verificar 💚'); setAreaSel(null) }}>Já foi consertado</Button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Reporte rápido */}
      <BottomSheet aberto={reporteAberto} aoFechar={() => { setReporteAberto(false); setTipoReporte(null) }} titulo={tipoReporte ? `${iconesTipo[tipoReporte]} ${rotulosTipo[tipoReporte]}` : 'Reportar alerta'}>
        {!tipoReporte ? (
          <div className="space-y-4">
            {tiposPorCategoria.map((cat) => (
              <div key={cat.categoria}>
                <p className="text-xs font-medium text-text-muted mb-2" style={{ color: corCategoria[cat.categoria] }}>{cat.rotulo}</p>
                <div className="grid grid-cols-3 gap-2">
                  {cat.tipos.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTipoReporte(t)}
                      className="bg-surface-muted/60 rounded-xl p-3 flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
                    >
                      <span className="text-2xl">{iconesTipo[t]}</span>
                      <span className="text-[11px] font-medium text-text text-center leading-tight">{rotulosTipo[t]}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button onClick={() => navigate('/rede/reportar')} className="w-full text-sm text-secondary py-2">Formulário completo →</button>
          </div>
        ) : (
          <div>
            <p className="text-sm text-text-muted mb-3">
              📍 Aqui · {bairros.reduce((a, b) => (distanciaMetros(a, posicao) < distanciaMetros(b, posicao) ? a : b)).nome}, Recife
            </p>
            {tipoReporte === 'acidente' && (
              <div className="flex gap-2 mb-3">
                {['Sem feridos', 'Tem feridos'].map((o) => (
                  <button key={o} onClick={() => setFormReporte({ ...formReporte, extra: o })} className={`px-3 py-1.5 rounded-full text-xs font-medium ${formReporte.extra === o ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}>{o}</button>
                ))}
              </div>
            )}
            {tipoReporte === 'pouca_iluminacao' && (
              <div className="flex gap-2 mb-3">
                {['Ponto específico', 'Trecho inteiro'].map((o) => (
                  <button key={o} onClick={() => setFormReporte({ ...formReporte, extra: o })} className={`px-3 py-1.5 rounded-full text-xs font-medium ${formReporte.extra === o ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}>{o}</button>
                ))}
              </div>
            )}
            <TextArea
              placeholder="Quer acrescentar algo? (opcional)"
              value={formReporte.comentario}
              onChange={(e) => setFormReporte({ ...formReporte, comentario: e.target.value })}
              className="mb-3"
            />
            <Checkbox marcado={formReporte.anonimo} onChange={(v) => setFormReporte({ ...formReporte, anonimo: v })}>
              Publicar como anônimo
            </Checkbox>
            <Button tamanho="lg" className="w-full mt-4" onClick={enviarReporte}>
              Enviar alerta
            </Button>
          </div>
        )}
      </BottomSheet>
    </div>
  )
}

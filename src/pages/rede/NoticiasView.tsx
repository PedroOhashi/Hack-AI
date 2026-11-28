import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Bell, Bookmark, ChevronDown, Minus, Newspaper, Search } from 'lucide-react'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { BottomSheet } from '../../components/BottomSheet'
import { RiskIndicator } from '../../components/RiskIndicator'
import { EmptyState } from '../../components/EmptyState'
import { Button } from '../../components/Button'
import { useToast } from '../../components/Toast'
import { haQuanto, iconesTipo, rotulosTipo } from '../../utils'
import {
  bairros, getNoticias, getOcorrencias, rotina, type Bairro, type Noticia, type Ocorrencia,
} from '../../services'
import { riscoCores, riscoRotulo } from '../../theme/tokens'
import { useStore } from '../../store/useStore'

const filtros = [
  ['todas', 'Todas'], ['noticias', 'Notícias'], ['comunidade', 'Comunidade'],
  ['seguranca', 'Segurança pública'], ['positivas', 'Positivas'],
] as const

const horariosRisco: Record<string, string> = {
  'boa-viagem': '19h–23h', 'boa-vista': '18h–22h', 'santo-amaro': '20h–24h', pina: '18h–22h',
}

function MiniGrafico({ dados }: { dados: number[] }) {
  const max = Math.max(...dados, 1)
  const pontos = dados.map((v, i) => `${(i / (dados.length - 1)) * 100},${34 - (v / max) * 30}`).join(' ')
  return (
    <svg viewBox="0 0 100 36" className="w-full h-9" preserveAspectRatio="none">
      <polyline points={pontos} fill="none" stroke="#3A8E8C" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export default function NoticiasView() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const toast = useToast()
  const { alertasNoticias, setAlertasNoticias, noticiasSalvas, toggleNoticiaSalva, relatosDoUsuario } = useStore()

  const [bairroId, setBairroId] = useState(params.get('bairro') ?? 'gracas')
  const bairro: Bairro = bairros.find((b) => b.id === bairroId) ?? bairros[0]
  const [noticias, setNoticias] = useState<Noticia[] | null>(null)
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([])
  const [seletorAberto, setSeletorAberto] = useState(false)
  const [compararAberto, setCompararAberto] = useState(false)
  const [comparacao, setComparacao] = useState<string[]>([bairroId])
  const [filtro, setFiltro] = useState<(typeof filtros)[number][0]>('todas')
  const [ordem, setOrdem] = useState<'recentes' | 'relevantes'>('recentes')
  const [buscaBairro, setBuscaBairro] = useState('')

  useEffect(() => {
    setNoticias(null)
    getNoticias().then(setNoticias)
    getOcorrencias().then(setOcorrencias)
  }, [bairroId])

  const noticiasBairro = useMemo(() => {
    const lista = (noticias ?? []).filter((n) => n.bairroId === bairroId)
    if (ordem === 'relevantes') return lista
    return [...lista].sort((a, b) => +new Date(b.data) - +new Date(a.data))
  }, [noticias, bairroId, ordem])

  const alertasBairro = ocorrencias.filter((o) => o.bairroId === bairroId && o.status === 'ativo')
  const total30d = ocorrencias.filter((o) => o.bairroId === bairroId).length
  const fazParteDaRotina = rotina.locais.some((l) => l.bairro === bairro.nome) || bairro.id === 'gracas' || bairro.id === 'boa-vista'
  const bairrosFrequentados = [...new Set(rotina.locais.map((l) => l.bairro))]

  const tendencia = bairro.tendencia
  const pctTendencia = tendencia === 'caindo' ? -12 : tendencia === 'subindo' ? 9 : 0

  const noticiasFiltradas = noticiasBairro.filter((n) => {
    if (filtro === 'todas') return true
    if (filtro === 'noticias') return true // nossas notícias mock são todas "notícia"
    if (filtro === 'seguranca') return n.categoria === 'seguranca' || n.categoria === 'iluminacao' || n.categoria === 'transito'
    if (filtro === 'positivas') return n.categoria === 'comunidade'
    if (filtro === 'comunidade') return false // relatos aparecem na aba comunidade
    return true
  })

  return (
    <div className="px-4 pb-6 space-y-4">
      {/* Seletor de bairro + alertas */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setSeletorAberto(true)}
          className="flex-1 bg-surface rounded-full shadow-card px-4 py-2.5 flex items-center justify-between min-h-[44px]"
        >
          <span className="text-sm font-medium text-text flex items-center gap-2">
            <Search size={15} className="text-text-muted" /> {bairro.nome}
          </span>
          <ChevronDown size={16} className="text-text-muted" />
        </button>
        <button
          onClick={() => { setAlertasNoticias(!alertasNoticias); toast(alertasNoticias ? 'Alertas de notícias desativados' : 'Você receberá alertas dos bairros que frequenta') }}
          aria-label="Alertas de notícias"
          className={`w-11 h-11 rounded-full flex items-center justify-center shadow-card ${alertasNoticias ? 'bg-primary text-white' : 'bg-surface text-text-muted'}`}
        >
          <Bell size={18} />
        </button>
      </div>

      {/* Painel do bairro */}
      <Card variante="highlight">
        <div className="flex items-center justify-between">
          <h2 className="font-title font-bold text-lg text-text">{bairro.nome}</h2>
          <RiskIndicator nivel={bairro.nivelRisco} />
        </div>

        <div className="mt-3">
          <div className="flex justify-between text-xs text-text-muted mb-1">
            <span>Índice de criminalidade</span>
            <span className="font-semibold text-text">{bairro.indiceCriminalidade}/100</span>
          </div>
          <div className="h-2 rounded-full bg-surface overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${bairro.indiceCriminalidade}%`, backgroundColor: riscoCores[bairro.nivelRisco] }} />
          </div>
        </div>

        <div className="flex items-center gap-1.5 mt-3 text-sm">
          {tendencia === 'caindo' ? <ArrowDownRight size={16} className="text-risk-low" /> : tendencia === 'subindo' ? <ArrowUpRight size={16} className="text-warning" /> : <Minus size={16} className="text-text-muted" />}
          <span className="text-text">
            {tendencia === 'caindo' && `↓ ${Math.abs(pctTendencia)}% menos ocorrências que no mês passado`}
            {tendencia === 'subindo' && `↑ ${pctTendencia}% mais ocorrências que no mês passado`}
            {tendencia === 'estavel' && 'Estável em relação ao mês passado'}
          </span>
        </div>

        <p className="text-xs text-text-muted mt-3 mb-1">Ocorrências nas últimas 8 semanas</p>
        <MiniGrafico dados={[5, 7, 4, 8, 6, 9, 5, Math.max(2, Math.round(total30d / 4))]} />

        <div className="flex gap-1.5 mt-3 flex-wrap">
          {bairro.tiposMaisComuns.slice(0, 3).map((t, i) => (
            <Badge key={t} cor="neutral">{iconesTipo[t]} {rotulosTipo[t] ?? t} · {[48, 30, 22][i]}%</Badge>
          ))}
        </div>

        <p className="text-xs text-text-muted mt-3">
          Horário de maior risco: <strong>{horariosRisco[bairroId] ?? '18h–22h'}</strong>
        </p>
        <p className="text-[11px] text-text-muted mt-2">
          Baseado em notícias e em {total30d + alertasBairro.length} relatos da comunidade
        </p>

        {alertasBairro.length > 0 && (
          <div className="mt-3 pt-3 border-t border-surface/60">
            <p className="text-xs font-medium text-text mb-1.5">Alertas ativos agora no bairro</p>
            <div className="flex flex-wrap gap-1.5">
              {alertasBairro.slice(0, 6).map((o) => (
                <Badge key={o.id} cor="warning">{iconesTipo[o.tipo]} {rotulosTipo[o.tipo]}</Badge>
              ))}
            </div>
            <button onClick={() => navigate('/rede')} className="text-xs text-secondary mt-2 min-h-[32px]">Ver no mapa →</button>
          </div>
        )}

        <button onClick={() => { setComparacao([bairroId]); setCompararAberto(true) }} className="text-xs text-secondary mt-3 min-h-[32px]">
          Comparar com outros bairros →
        </button>
      </Card>

      {/* Para você */}
      {fazParteDaRotina && (
        <Card>
          <p className="text-sm font-medium text-text">Para você</p>
          <p className="text-sm text-text-muted mt-1 leading-relaxed">
            Você passa por <strong>{bairro.nome}</strong> na sua rotina. Houve {Math.max(2, Math.round(total30d / 8))} ocorrências no seu horário habitual esta semana.
          </p>
          <p className="text-sm text-text mt-1.5">Considere a rota pela via mais movimentada, com menos relatos.</p>
          <Button tamanho="sm" variante="secondary" className="mt-3" onClick={() => navigate('/rede/rota-segura')}>
            Ver no mapa <ArrowRight size={14} />
          </Button>
        </Card>
      )}

      {/* Filtros + ordenação */}
      <div className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-1">
        {filtros.map(([v, r]) => (
          <button key={v} onClick={() => setFiltro(v)} className={`px-3 py-1.5 rounded-full text-xs font-medium shrink-0 ${filtro === v ? 'bg-primary text-white' : 'bg-surface text-text-muted'}`}>
            {r}
          </button>
        ))}
      </div>
      <div className="flex justify-end">
        <button onClick={() => setOrdem(ordem === 'recentes' ? 'relevantes' : 'recentes')} className="text-xs text-secondary min-h-[32px]">
          Ordenar: {ordem === 'recentes' ? 'mais recentes' : 'mais relevantes'}
        </button>
      </div>

      {/* Lista */}
      {!noticias ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="animate-pulse rounded-2xl bg-surface-muted h-28" />)}</div>
      ) : noticiasFiltradas.length === 0 ? (
        <EmptyState icone={Newspaper} titulo="Nenhuma notícia por aqui" texto="Boa notícia! 🌿" />
      ) : (
        <div className="space-y-3">
          {noticiasFiltradas.map((n) => (
            <Card key={n.id} onClick={() => navigate(`/noticias/${n.id}`)}>
              <div className="flex items-start justify-between gap-2">
                <Badge cor={n.categoria === 'comunidade' ? 'primary' : 'secondary'}>
                  {n.categoria === 'comunidade' ? 'Relato da comunidade' : 'Notícia'}
                </Badge>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleNoticiaSalva(n.id); toast(noticiasSalvas.includes(n.id) ? 'Removida dos salvos' : 'Notícia salva') }}
                  aria-label="Salvar"
                  className="p-1 text-text-muted"
                >
                  <Bookmark size={16} fill={noticiasSalvas.includes(n.id) ? 'currentColor' : 'none'} />
                </button>
              </div>
              <h3 className="font-medium text-text text-sm mt-2 leading-snug line-clamp-2">{n.titulo}</h3>
              <p className="text-xs text-text-muted mt-1 line-clamp-3">{n.resumo}</p>
              <p className="text-[11px] text-text-muted mt-2">{n.fonte} · {haQuanto(n.data)}</p>
            </Card>
          ))}
        </div>
      )}

      {/* Seletor de bairro */}
      <BottomSheet aberto={seletorAberto} aoFechar={() => setSeletorAberto(false)} titulo="Escolher bairro">
        <input
          value={buscaBairro}
          onChange={(e) => setBuscaBairro(e.target.value)}
          placeholder="Buscar bairro..."
          className="w-full min-h-[44px] px-4 rounded-xl border border-surface-muted bg-surface text-sm outline-none focus:border-primary mb-3"
        />
        {[
          ['Perto de você', ['gracas']],
          ['Bairros que você frequenta', bairros.filter((b) => bairrosFrequentados.includes(b.nome)).map((b) => b.id)],
          ['Todos', bairros.map((b) => b.id)],
        ].map(([secao, ids]) => (
          <div key={secao as string} className="mb-3">
            <p className="text-xs font-medium text-text-muted mb-1.5">{secao as string}</p>
            {(ids as string[])
              .map((id) => bairros.find((b) => b.id === id)!)
              .filter((b) => b && b.nome.toLowerCase().includes(buscaBairro.toLowerCase()))
              .map((b) => (
                <button
                  key={b.id}
                  onClick={() => { setBairroId(b.id); setSeletorAberto(false) }}
                  className="w-full flex items-center justify-between py-2.5 min-h-[44px]"
                >
                  <span className="text-sm text-text">{b.nome}</span>
                  <RiskIndicator nivel={b.nivelRisco} tamanho="sm" />
                </button>
              ))}
          </div>
        ))}
      </BottomSheet>

      {/* Comparar bairros */}
      <BottomSheet aberto={compararAberto} aoFechar={() => setCompararAberto(false)} titulo="Comparar bairros">
        <p className="text-xs text-text-muted mb-2">Escolha até 3 bairros para comparar.</p>
        <div className="flex gap-1.5 flex-wrap mb-4">
          {bairros.map((b) => {
            const sel = comparacao.includes(b.id)
            return (
              <button
                key={b.id}
                onClick={() => {
                  if (sel) setComparacao(comparacao.filter((x) => x !== b.id))
                  else if (comparacao.length < 3) setComparacao([...comparacao, b.id])
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium ${sel ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}
              >
                {b.nome}
              </button>
            )
          })}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-text-muted text-left">
                <th className="py-2 pr-3 font-medium">Bairro</th>
                <th className="py-2 pr-3 font-medium">Índice</th>
                <th className="py-2 pr-3 font-medium">Tendência</th>
                <th className="py-2 pr-3 font-medium">Mais comum</th>
                <th className="py-2 font-medium">Horário de risco</th>
              </tr>
            </thead>
            <tbody>
              {comparacao.map((id) => {
                const b = bairros.find((x) => x.id === id)!
                return (
                  <tr key={id} className="border-t border-surface-muted">
                    <td className="py-2.5 pr-3 font-medium text-text">{b.nome}</td>
                    <td className="py-2.5 pr-3">
                      <span style={{ color: riscoCores[b.nivelRisco] }} className="font-semibold">{b.indiceCriminalidade}</span>
                      <span className="text-text-muted"> ({riscoRotulo[b.nivelRisco]})</span>
                    </td>
                    <td className="py-2.5 pr-3 text-text-muted">
                      {b.tendencia === 'caindo' ? '↓ caindo' : b.tendencia === 'subindo' ? '↑ subindo' : '→ estável'}
                    </td>
                    <td className="py-2.5 pr-3 text-text-muted">{rotulosTipo[b.tiposMaisComuns[0]]}</td>
                    <td className="py-2.5 text-text-muted">{horariosRisco[b.id] ?? '18h–22h'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </BottomSheet>
    </div>
  )
}

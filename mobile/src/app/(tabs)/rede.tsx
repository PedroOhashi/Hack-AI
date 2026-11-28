import { useEffect, useMemo, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { MapPin, Megaphone, Route, ThumbsUp } from 'lucide-react-native'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Avatar } from '../../components/Avatar'
import { BottomSheet } from '../../components/BottomSheet'
import { Button } from '../../components/Button'
import { RiskIndicator } from '../../components/RiskIndicator'
import { Mapa, Marcador, Polilinha, Circulo } from '../../components/Mapa'
import { PinoAlerta, PinoCluster, PinoUsuario } from '../../components/pins'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import {
  bairros, getAreasEscuras, getNoticias, getOcorrencias, getUsuariosComunidade,
  usuarioBase, type AreaEscura, type Bairro, type Noticia, type Ocorrencia, type UsuarioComunidade,
} from '../../services'
import {
  distanciaMetros, fmtDistancia, haQuanto, iconesTipo, rotulosTipo, descricaoTipo, corCategoria, posicaoSimulada,
} from '../../utils'

type Visao = 'mapa' | 'comunidade' | 'noticias'

interface Votos { [id: string]: 'confirma' | 'nega' | 'obrigado' | null }
interface Reacoes { [id: string]: { confirmo?: boolean; util?: boolean } }

export default function Rede() {
  const { visao } = useLocalSearchParams<{ visao?: string }>()
  const [aba, setAba] = useState<Visao>((visao as Visao) ?? 'mapa')
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([])
  const [areasEscuras, setAreasEscuras] = useState<AreaEscura[]>([])
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [usuarios, setUsuarios] = useState<UsuarioComunidade[]>([])
  const [selecionada, setSelecionada] = useState<Ocorrencia | null>(null)
  const [clusterSel, setClusterSel] = useState<Ocorrencia[] | null>(null)
  const [areaSel, setAreaSel] = useState<AreaEscura | null>(null)
  const [noticiaSel, setNoticiaSel] = useState<Noticia | null>(null)
  const [votos, setVotos] = useState<Votos>({})
  const [reacoes, setReacoes] = useState<Reacoes>({})
  const [filtroBairro, setFiltroBairro] = useState('')
  const toast = useToast()
  const { relatosDoUsuario } = useStore()

  const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

  useEffect(() => {
    getOcorrencias().then(setOcorrencias)
    getAreasEscuras().then(setAreasEscuras)
    getNoticias().then(setNoticias)
    getUsuariosComunidade().then(setUsuarios)
  }, [])

  const ativas = useMemo(() => [...ocorrencias, ...relatosDoUsuario].filter((o) => o.status === 'ativo'), [ocorrencias, relatosDoUsuario])

  // Clusters simples: agrupa ocorrências a menos de ~700m entre si
  const { marcadores, clusters } = useMemo(() => {
    const usados = new Set<string>()
    const grupos: Ocorrencia[][] = []
    ativas.forEach((o) => {
      if (usados.has(o.id)) return
      const grupo = ativas.filter(
        (x) => !usados.has(x.id) && x.id !== o.id && distanciaMetros(x, o) < 700
      )
      if (grupo.length) {
        const g = [o, ...grupo]
        g.forEach((x) => usados.add(x.id))
        grupos.push(g)
      } else usados.add(o.id)
    })
    const singles = ativas.filter((o) => !grupos.some((g) => g.includes(o)))
    return { marcadores: singles, clusters: grupos }
  }, [ativas])

  const votar = (o: Ocorrencia, voto: 'confirma' | 'nega' | 'obrigado') => {
    const atual = votos[o.id]
    setVotos({ ...votos, [o.id]: atual === voto ? null : voto })
  }

  const contaVotos = (o: Ocorrencia) => ({
    confirma: o.confirmacoes + (votos[o.id] === 'confirma' ? 1 : 0),
    nega: o.negacoes + (votos[o.id] === 'nega' ? 1 : 0),
    obrigado: (o.uteis ?? 0) + (votos[o.id] === 'obrigado' ? 1 : 0),
  })

  const reagir = (id: string, chave: 'confirmo' | 'util') => {
    setReacoes((r) => ({ ...r, [id]: { ...r[id], [chave]: !r[id]?.[chave] } }))
  }

  const noticiasFiltradas = filtroBairro ? noticias.filter((n) => n.bairroId === filtroBairro) : noticias
  const relatosComunidade = [...relatosDoUsuario, ...ocorrencias.filter((o) => o.autorId !== 'usuario')].slice(0, 15)

  return (
    <View className="flex-1 bg-background">
      {/* abas */}
      <View className="flex-row px-4 pt-4 pb-2 gap-2">
        {([['mapa', 'Mapa'], ['comunidade', 'Comunidade'], ['noticias', 'Notícias']] as const).map(([v, r]) => (
          <Pressable key={v} onPress={() => setAba(v)} className={`px-4 py-2 rounded-full ${aba === v ? 'bg-primary' : 'bg-surface'}`}>
            <Text className={`text-sm font-medium ${aba === v ? 'text-white' : 'text-text'}`}>{r}</Text>
          </Pressable>
        ))}
      </View>

      {aba === 'mapa' && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
          <Mapa centro={[posicao.lat, posicao.lng]} zoom={13} altura={420}>
            <Marcador coordenada={[posicao.lat, posicao.lng]}><PinoUsuario /></Marcador>
            {areasEscuras.map((a) => (
              <Polilinha key={a.id} pontos={a.pontos as [number, number][]} cor={a.nivel === 'muito_escura' ? '#2F3437' : '#7A8085'} largura={a.nivel === 'muito_escura' ? 10 : 6} opacidade={0.35} />
            ))}
            {marcadores.map((o) => (
              <Marcador key={o.id} coordenada={[o.lat, o.lng]} onPress={() => setSelecionada(o)}>
                <PinoAlerta o={o} />
              </Marcador>
            ))}
            {clusters.map((g, i) => (
              <Marcador key={`c${i}`} coordenada={[g[0].lat, g[0].lng]} onPress={() => setClusterSel(g)}>
                <PinoCluster n={g.length} />
              </Marcador>
            ))}
          </Mapa>

          <View className="flex-row items-center justify-between mt-3">
            <Text className="text-xs text-text-muted">{ativas.length} alertas ativos · toque num ícone para saber o que é</Text>
            <Button tamanho="sm" variante="secondary" onPress={() => router.push('/rede/reportar')}>
              Reportar
            </Button>
          </View>
          <View className="flex-row flex-wrap gap-3 mt-3">
            {[['seguranca', 'Segurança'], ['transito', 'Trânsito'], ['infraestrutura', 'Infra'], ['clima', 'Clima']].map(([c, r]) => (
              <View key={c} className="flex-row items-center gap-1.5">
                <View className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: corCategoria[c as keyof typeof corCategoria] }} />
                <Text className="text-[11px] text-text-muted">{r}</Text>
              </View>
            ))}
            <View className="flex-row items-center gap-1.5">
              <View className="w-4 h-0.5 rounded" style={{ backgroundColor: '#2F3437', opacity: 0.5 }} />
              <Text className="text-[11px] text-text-muted">Rua escura</Text>
            </View>
          </View>

          <Card className="mt-4">
            <View className="flex-row items-center justify-between">
              <Text className="font-medium text-text text-sm">Rota mais segura</Text>
              <Button tamanho="sm" variante="secondary" onPress={() => router.push('/rede/rota-segura')}>Traçar rota</Button>
            </View>
            <Text className="text-xs text-text-muted mt-1">O agente evita trechos escuros e de alto risco ao sugerir caminhos.</Text>
          </Card>
        </ScrollView>
      )}

      {aba === 'comunidade' && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24, gap: 10 }}>
          <View className="flex-row items-center justify-between">
            <Text className="font-bold text-lg text-text">Comunidade Guardião</Text>
            <Pressable onPress={() => router.push('/rede/membro/me')}><Text className="text-sm text-secondary">Meu perfil</Text></Pressable>
          </View>
          {relatosComunidade.map((o) => {
            const bairro = bairros.find((b) => b.id === o.bairroId)
            const r = reacoes[o.id] ?? {}
            return (
              <Card key={o.id}>
                <View className="flex-row items-center gap-2.5">
                  <Avatar nome={o.anonimo ? 'Anônimo' : 'Vizinha'} tamanho={34} />
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-text">{o.anonimo ? 'Reporte anônimo' : 'Moradora de ' + (bairro?.nome ?? 'Recife')}</Text>
                    <Text className="text-[11px] text-text-muted">{haQuanto(o.dataHora)} · {bairro?.nome}</Text>
                  </View>
                  <Text className="text-xl">{iconesTipo[o.tipo] ?? '📍'}</Text>
                </View>
                <Text className="text-sm text-text mt-2">{o.descricao}</Text>
                <View className="flex-row gap-2 mt-3">
                  <Pressable
                    onPress={() => reagir(o.id, 'confirmo')}
                    className={`flex-row items-center gap-1 px-3 py-1.5 rounded-full ${r.confirmo ? 'bg-primary' : 'bg-surface-muted'}`}
                  >
                    <ThumbsUp size={13} color={r.confirmo ? '#fff' : '#7A8085'} />
                    <Text className={`text-xs font-medium ${r.confirmo ? 'text-white' : 'text-text'}`}>
                      Confirmo {o.confirmacoes + (r.confirmo ? 1 : 0)}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => reagir(o.id, 'util')}
                    className={`flex-row items-center gap-1 px-3 py-1.5 rounded-full ${r.util ? 'bg-secondary' : 'bg-surface-muted'}`}
                  >
                    <Text className={`text-xs font-medium ${r.util ? 'text-white' : 'text-text'}`}>
                      Útil {o.uteis + (r.util ? 1 : 0)}
                    </Text>
                  </Pressable>
                </View>
              </Card>
            )
          })}
          <Card variante="highlight">
            <Text className="font-medium text-text text-sm">Vizinhas de destaque</Text>
            {usuarios.slice(0, 5).map((u) => (
              <Pressable key={u.id} onPress={() => router.push(`/rede/membro/${u.id}`)} className="flex-row items-center gap-2.5 mt-3">
                <Avatar nome={u.nome} tamanho={32} />
                <View className="flex-1">
                  <Text className="text-sm text-text">{u.nome}</Text>
                  <Text className="text-[11px] text-text-muted">{u.bairro} · {u.selo}</Text>
                </View>
                <Badge cor="primary">{u.reputacao}</Badge>
              </Pressable>
            ))}
          </Card>
        </ScrollView>
      )}

      {aba === 'noticias' && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24, gap: 10 }}>
          <Text className="font-bold text-lg text-text">Notícias da sua região</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            <Pressable onPress={() => setFiltroBairro('')} className={`px-3 py-1.5 rounded-full ${!filtroBairro ? 'bg-primary' : 'bg-surface'}`}>
              <Text className={`text-xs font-medium ${!filtroBairro ? 'text-white' : 'text-text'}`}>Todos</Text>
            </Pressable>
            {bairros.map((b) => (
              <Pressable key={b.id} onPress={() => setFiltroBairro(filtroBairro === b.id ? '' : b.id)} className={`px-3 py-1.5 rounded-full ${filtroBairro === b.id ? 'bg-primary' : 'bg-surface'}`}>
                <Text className={`text-xs font-medium ${filtroBairro === b.id ? 'text-white' : 'text-text'}`}>{b.nome}</Text>
              </Pressable>
            ))}
          </ScrollView>
          {noticiasFiltradas.slice(0, 20).map((n) => (
            <Card key={n.id} onPress={() => setNoticiaSel(n)}>
              <View className="flex-row items-center justify-between">
                <Badge cor="primary">{bairros.find((b) => b.id === n.bairroId)?.nome}</Badge>
                <Text className="text-[11px] text-text-muted">{haQuanto(n.data)}</Text>
              </View>
              <Text className="font-medium text-text text-sm mt-2">{n.titulo}</Text>
              <Text className="text-xs text-text-muted mt-1" numberOfLines={2}>{n.resumo}</Text>
            </Card>
          ))}
        </ScrollView>
      )}

      {/* Detalhe do alerta */}
      <BottomSheet aberto={!!selecionada} aoFechar={() => setSelecionada(null)} titulo={selecionada ? `${iconesTipo[selecionada.tipo] ?? '📍'} ${rotulosTipo[selecionada.tipo] ?? selecionada.tipo}` : ''}>
        {selecionada && (() => {
          const bairro = bairros.find((b) => b.id === selecionada.bairroId)
          const d = distanciaMetros(selecionada, posicao)
          const v = contaVotos(selecionada)
          const ativasRegiao = ativas.filter((x) => x.bairroId === selecionada.bairroId).length
          return (
            <View>
              <Card variante="highlight" className="!p-3">
                <Text className="text-xs font-medium text-text-muted mb-0.5">O que é este ícone</Text>
                <Text className="text-sm text-text">{descricaoTipo[selecionada.tipo] ?? 'Alerta reportado pela comunidade.'}</Text>
              </Card>
              <Text className="text-sm text-text mt-3">{selecionada.descricao}</Text>
              <Card className="!p-3 mt-3">
                <Text className="text-xs font-medium text-text-muted mb-1">O que está acontecendo na região</Text>
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-text">{bairro?.nome} · {ativasRegiao} alertas ativos</Text>
                  {bairro && <RiskIndicator nivel={bairro.nivelRisco} tamanho="sm" />}
                </View>
                <Text className="text-xs text-text-muted mt-1">A {fmtDistancia(d)} de você · reportado {haQuanto(selecionada.dataHora)}</Text>
              </Card>
              <View className="flex-row gap-2 mt-4">
                {([['confirma', `Ainda está lá (${v.confirma})`], ['nega', `Não está mais (${v.nega})`], ['obrigado', `💚 ${v.obrigado}`]] as const).map(([k, r]) => (
                  <Pressable
                    key={k}
                    onPress={() => votar(selecionada, k)}
                    className={`flex-1 rounded-xl py-2.5 items-center ${votos[selecionada.id] === k ? 'bg-primary' : 'bg-surface-muted'}`}
                  >
                    <Text className={`text-xs font-medium ${votos[selecionada.id] === k ? 'text-white' : 'text-text'}`}>
                      {votos[selecionada.id] === k ? '✓ ' : ''}{r}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text className="text-[11px] text-text-muted text-center mt-2">Toque de novo para desmarcar.</Text>
              <Button variante="secondary" className="w-full mt-3" onPress={() => { setSelecionada(null); router.push(`/rede/regiao/${selecionada.bairroId}`) }}>
                Ver região
              </Button>
            </View>
          )
        })()}
      </BottomSheet>

      {/* Cluster */}
      <BottomSheet aberto={!!clusterSel} aoFechar={() => setClusterSel(null)} titulo={clusterSel ? `${clusterSel.length} alertas nesta região` : ''}>
        {clusterSel && (
          <View className="gap-2">
            {clusterSel.map((o) => (
              <Pressable key={o.id} onPress={() => { setClusterSel(null); setSelecionada(o) }} className="flex-row items-center gap-3 py-2 border-b border-surface-muted/50">
                <Text className="text-lg">{iconesTipo[o.tipo] ?? '📍'}</Text>
                <View className="flex-1">
                  <Text className="text-sm font-medium text-text">{rotulosTipo[o.tipo] ?? o.tipo}</Text>
                  <Text className="text-[11px] text-text-muted">{bairros.find((b) => b.id === o.bairroId)?.nome} · {haQuanto(o.dataHora)}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </BottomSheet>

      {/* Notícia */}
      <BottomSheet aberto={!!noticiaSel} aoFechar={() => setNoticiaSel(null)} titulo="Notícia">
        {noticiaSel && (
          <View>
            <Text className="font-bold text-lg text-text">{noticiaSel.titulo}</Text>
            <Text className="text-xs text-text-muted mt-1">{bairros.find((b) => b.id === noticiaSel.bairroId)?.nome} · {haQuanto(noticiaSel.data)} · fonte simulada</Text>
            <Text className="text-sm text-text mt-3 leading-relaxed">{noticiaSel.resumo}</Text>
            <Button variante="secondary" className="w-full mt-4" onPress={() => { setNoticiaSel(null); toast('Aberto na fonte (simulado)') }}>Ler na fonte</Button>
          </View>
        )}
      </BottomSheet>
    </View>
  )
}

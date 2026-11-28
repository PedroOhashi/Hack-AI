import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { MapPin, Pause, Route as RouteIcon, Database, History, Home, Car, Dumbbell, GraduationCap, HelpCircle } from 'lucide-react-native'
import { Header } from '../components/Header'
import { Card } from '../components/Card'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { MiniMapa } from '../components/MiniMapa'
import { useStore } from '../store/useStore'
import { rotina, getRotas, getAlertas, type Rota, type AlertaPassado } from '../services'
import { useEffect } from 'react'
import { haQuanto } from '../utils'

const abas = ['Rotina', 'Lugares', 'Rotas', 'Fontes', 'Histórico'] as const
const iconeLocal: Record<string, typeof Home> = { casa: Home, trabalho: Car, academia: Dumbbell, faculdade: GraduationCap }

export default function Agente() {
  const [aba, setAba] = useState(0)
  const [rotas, setRotas] = useState<Rota[]>([])
  const [alertas, setAlertas] = useState<AlertaPassado[]>([])
  const { statusAgente, eventosAgente, fontesPausadas, toggleFontePausada, pausarAgenteAte } = useStore()

  useEffect(() => {
    getRotas().then(setRotas)
    getAlertas().then(setAlertas)
  }, [])

  const fontes = ['GPS / Localização', 'Calendário', 'Rotinas aprendidas', 'Reportes da comunidade', 'Notícias locais']

  return (
    <View className="flex-1 bg-background">
      <Header titulo="Meu Guardião" voltar />
      <View className="flex-row px-4 pb-2 gap-1.5">
        {abas.map((a, i) => (
          <Pressable key={a} onPress={() => setAba(i)} className={`flex-1 py-2 rounded-full items-center ${aba === i ? 'bg-primary' : 'bg-surface'}`}>
            <Text className={`text-[11px] font-medium ${aba === i ? 'text-white' : 'text-text'}`}>{a}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 32 }}>
        {aba === 0 && rotina.semana.map((d) => (
          <Card key={d.dia}>
            <Text className="font-medium text-text text-sm capitalize">{d.dia}-feira</Text>
            {d.agenda.map((b, i) => {
              const l = rotina.locais.find((x) => x.id === b.local)
              return <Text key={i} className="text-xs text-text-muted mt-1">{b.de}–{b.ate} · {l?.nome} ({l?.bairro})</Text>
            })}
          </Card>
        ))}
        {aba === 1 && rotina.locais.map((l) => {
          const I = iconeLocal[l.id] ?? MapPin
          return (
            <Card key={l.id}>
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-full bg-primary-soft items-center justify-center"><I size={18} color="#3A8E8C" /></View>
                <View className="flex-1">
                  <Text className="font-medium text-text text-sm">{l.nome}</Text>
                  <Text className="text-xs text-text-muted">{l.bairro} · confiança alta</Text>
                </View>
              </View>
            </Card>
          )
        })}
        {aba === 2 && rotas.map((r) => (
          <Card key={r.id}>
            <Text className="font-medium text-text text-sm">{r.nome}</Text>
            <Text className="text-xs text-text-muted mt-0.5">~{r.duracaoMin} min · {r.meio} · {r.horarioHabitual}</Text>
            <View className="mt-2"><MiniMapa pontos={r.pontos} altura={110} /></View>
          </Card>
        ))}
        {aba === 3 && (
          <>
            <Text className="text-xs text-text-muted">O agente aprende com estas fontes. Pause uma fonte se não quiser que ela seja usada.</Text>
            {fontes.map((f) => {
              const pausada = fontesPausadas.includes(f)
              return (
                <Card key={f} className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2.5">
                    <Database size={16} color={pausada ? '#7A8085' : '#3A8E8C'} />
                    <Text className={`text-sm ${pausada ? 'text-text-muted' : 'text-text'}`}>{f}</Text>
                  </View>
                  <Button tamanho="sm" variante="secondary" onPress={() => toggleFontePausada(f)}>{pausada ? 'Retomar' : 'Pausar'}</Button>
                </Card>
              )
            })}
          </>
        )}
        {aba === 4 && (
          <>
            {eventosAgente.length === 0 && alertas.length === 0 && (
              <Text className="text-sm text-text-muted">Nenhum evento ainda.</Text>
            )}
            {[...eventosAgente.map((e) => ({ id: e.id, titulo: e.motivo, sub: `${haQuanto(e.dataHora)} · etapa ${e.etapaAlcancada} · ${e.resolucao}`, sil: e.silencioso })),
              ...alertas.map((a) => ({ id: a.id, titulo: a.titulo, sub: `${haQuanto(a.dataHora)} · etapa ${a.etapaAlcancada} · ${a.status}`, sil: false }))].map((e) => (
              <Card key={e.id}>
                <View className="flex-row items-center gap-2">
                  <History size={15} color="#7A8085" />
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-text">{e.titulo}</Text>
                    <Text className="text-xs text-text-muted">{e.sub}</Text>
                  </View>
                  {e.sil && <Badge cor="warning">silencioso</Badge>}
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  )
}

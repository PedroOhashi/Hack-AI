import { useEffect, useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { Header } from '../../../components/Header'
import { Card } from '../../../components/Card'
import { RiskIndicator } from '../../../components/RiskIndicator'
import { Button } from '../../../components/Button'
import { useStore } from '../../../store/useStore'
import { bairros, getOcorrencias, type Ocorrencia } from '../../../services'
import { haQuanto, iconesTipo, rotulosTipo, periodoDoDia } from '../../../utils'

export default function Regiao() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { bairrosSeguidos, toggleBairroSeguido } = useStore()
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([])
  useEffect(() => { getOcorrencias().then(setOcorrencias) }, [])

  const bairro = bairros.find((b) => b.id === id)
  if (!bairro) return <View className="flex-1 bg-background" />
  const ativas = ocorrencias.filter((o) => o.bairroId === id && o.status === 'ativo')
  const porPeriodo = ['manha', 'tarde', 'noite', 'madrugada'].map((p) => ({
    p, n: ocorrencias.filter((o) => o.bairroId === id && periodoDoDia(o.dataHora) === p).length,
  }))

  return (
    <View className="flex-1 bg-background">
      <Header titulo={bairro.nome} voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Card variante="highlight">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="font-medium text-text">Risco atual</Text>
              <Text className="text-xs text-text-muted">Índice de criminalidade: {bairro.indiceCriminalidade}/100</Text>
            </View>
            <RiskIndicator nivel={bairro.nivelRisco} />
          </View>
          <Button tamanho="sm" variante="secondary" className="mt-3 self-start" onPress={() => toggleBairroSeguido(bairro.id)}>
            {bairrosSeguidos.includes(bairro.id) ? '✓ Seguindo' : 'Seguir bairro'}
          </Button>
        </Card>

        <Card>
          <Text className="font-medium text-text text-sm mb-2">Ocorrências por período</Text>
          <View className="flex-row gap-2">
            {porPeriodo.map(({ p, n }) => (
              <View key={p} className="flex-1 items-center bg-surface-muted rounded-xl py-2">
                <Text className="font-bold text-text">{n}</Text>
                <Text className="text-[10px] text-text-muted capitalize">{p === 'manha' ? 'manhã' : p}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Text className="font-medium text-text text-sm">{ativas.length} alertas ativos</Text>
        {ativas.map((o) => (
          <Card key={o.id} className="!p-3">
            <Text className="text-sm font-medium text-text">{iconesTipo[o.tipo] ?? '📍'} {rotulosTipo[o.tipo] ?? o.tipo}</Text>
            <Text className="text-xs text-text-muted mt-0.5">{o.descricao}</Text>
            <Text className="text-[11px] text-text-muted mt-1">{haQuanto(o.dataHora)} · {o.confirmacoes} confirmações</Text>
          </Card>
        ))}
      </ScrollView>
    </View>
  )
}

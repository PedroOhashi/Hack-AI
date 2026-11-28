import { useEffect, useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { ShieldCheck } from 'lucide-react-native'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { MiniMapa } from '../../components/MiniMapa'
import { RiskIndicator } from '../../components/RiskIndicator'
import { getRotas, type Rota } from '../../services'

export default function RotaSegura() {
  const [rotas, setRotas] = useState<Rota[]>([])
  useEffect(() => { getRotas().then(setRotas) }, [])

  return (
    <View className="flex-1 bg-background">
      <Header titulo="Rota mais segura" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Text className="text-sm text-text-muted">
          O agente ordena suas rotas preferindo trechos iluminados, movimentados e fora de áreas de risco.
        </Text>
        {rotas.map((r, i) => (
          <Card key={r.id} variante={i === 0 ? 'highlight' : 'default'}>
            <View className="flex-row items-center justify-between">
              <Text className="font-medium text-text text-sm">{r.nome}</Text>
              {i === 0 && <Badge cor="primary"><ShieldCheck size={10} color="#3A8E8C" /> recomendada</Badge>}
            </View>
            <Text className="text-xs text-text-muted mt-0.5">~{r.duracaoMin} min · {r.meio}</Text>
            <View className="flex-row items-center gap-2 mt-1">
              <Text className="text-[11px] text-text-muted">risco médio:</Text>
              <RiskIndicator nivel={i === 0 ? 'baixo' : i === 1 ? 'medio' : 'alto'} tamanho="sm" />
            </View>
            <View className="mt-2"><MiniMapa pontos={r.pontos} altura={130} /></View>
          </Card>
        ))}
      </ScrollView>
    </View>
  )
}

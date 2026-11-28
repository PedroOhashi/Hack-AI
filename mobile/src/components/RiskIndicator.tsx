import { Text, View } from 'react-native'
import { NivelRisco, riscoCores, riscoRotulo } from '../theme/tokens'

export function RiskIndicator({ nivel, tamanho = 'md' }: { nivel: NivelRisco; tamanho?: 'sm' | 'md' }) {
  const cor = riscoCores[nivel]
  const d = tamanho === 'sm' ? 7 : 9
  return (
    <View
      className={`self-start flex-row items-center gap-1.5 rounded-full ${tamanho === 'sm' ? 'px-2 py-0.5' : 'px-3 py-1'}`}
      style={{ backgroundColor: `${cor}22` }}
    >
      <View className="rounded-full" style={{ width: d, height: d, backgroundColor: cor }} />
      <Text className={tamanho === 'sm' ? 'text-xs font-medium' : 'text-sm font-medium'} style={{ color: nivel === 'medio' ? '#8A6D1F' : cor }}>
        Risco {riscoRotulo[nivel].toLowerCase()}
      </Text>
    </View>
  )
}

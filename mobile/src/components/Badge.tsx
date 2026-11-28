import { ReactNode } from 'react'
import { Text, View } from 'react-native'

type Cor = 'primary' | 'secondary' | 'warning' | 'danger' | 'neutral' | 'low' | 'mid' | 'high'

const cores: Record<Cor, { fundo: string; texto: string }> = {
  primary: { fundo: 'bg-primary-soft', texto: 'text-primary-dark' },
  secondary: { fundo: 'bg-secondary-soft', texto: 'text-secondary' },
  warning: { fundo: 'bg-warning-soft', texto: 'text-warning' },
  danger: { fundo: 'bg-danger-soft', texto: 'text-danger' },
  neutral: { fundo: 'bg-surface-muted', texto: 'text-text-muted' },
  low: { fundo: 'bg-risk-low/15', texto: 'text-[#4C7A50]' },
  mid: { fundo: 'bg-risk-mid/20', texto: 'text-[#8A6D1F]' },
  high: { fundo: 'bg-risk-high/15', texto: 'text-warning' },
}

export function Badge({ cor = 'neutral', children, className = '' }: { cor?: Cor; children: ReactNode; className?: string }) {
  const c = cores[cor]
  return (
    <View className={`self-start flex-row items-center gap-1 px-2.5 py-1 rounded-full ${c.fundo} ${className}`}>
      <Text className={`text-xs font-medium ${c.texto}`}>{children}</Text>
    </View>
  )
}

export const Chip = Badge

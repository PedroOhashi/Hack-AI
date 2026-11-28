import { ReactNode } from 'react'
import { ActivityIndicator, Pressable, Text } from 'react-native'

type Variante = 'primary' | 'secondary' | 'ghost' | 'warning' | 'danger'
type Tamanho = 'sm' | 'md' | 'lg'

interface Props {
  variante?: Variante
  tamanho?: Tamanho
  carregando?: boolean
  disabled?: boolean
  onPress?: () => void
  className?: string
  textoClassName?: string
  children: ReactNode
}

const variantes: Record<Variante, { fundo: string; texto: string }> = {
  primary: { fundo: 'bg-primary', texto: 'text-white' },
  secondary: { fundo: 'bg-secondary-soft', texto: 'text-secondary' },
  ghost: { fundo: 'bg-transparent', texto: 'text-text-muted' },
  warning: { fundo: 'bg-warning', texto: 'text-white' },
  danger: { fundo: 'bg-danger', texto: 'text-white' },
}

const tamanhos: Record<Tamanho, { caixa: string; texto: string }> = {
  sm: { caixa: 'px-4 py-2 min-h-[36px]', texto: 'text-sm' },
  md: { caixa: 'px-5 py-3 min-h-[44px]', texto: 'text-base' },
  lg: { caixa: 'px-6 py-4 min-h-[52px]', texto: 'text-base' },
}

export function Button({
  variante = 'primary',
  tamanho = 'md',
  carregando = false,
  disabled,
  onPress,
  className = '',
  textoClassName = '',
  children,
}: Props) {
  const v = variantes[variante]
  const t = tamanhos[tamanho]
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || carregando}
      accessibilityRole="button"
      style={({ pressed }) => (pressed ? { opacity: 0.85 } : undefined)}
      className={`rounded-xl flex-row items-center justify-center gap-2 ${v.fundo} ${t.caixa} ${disabled || carregando ? 'opacity-50' : ''} ${className}`}
    >
      {carregando && <ActivityIndicator size="small" color={variante === 'secondary' || variante === 'ghost' ? '#5B7DB1' : '#fff'} />}
      <Text className={`font-medium ${v.texto} ${t.texto} ${textoClassName}`}>{children}</Text>
    </Pressable>
  )
}

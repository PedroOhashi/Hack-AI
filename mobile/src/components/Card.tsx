import { ReactNode } from 'react'
import { Pressable, View } from 'react-native'

type Variante = 'default' | 'highlight' | 'alert' | 'danger'

const variantes: Record<Variante, string> = {
  default: 'bg-surface',
  highlight: 'bg-primary-soft',
  alert: 'bg-warning-soft',
  danger: 'bg-danger-soft',
}

export function Card({
  variante = 'default',
  children,
  className = '',
  onPress,
}: {
  variante?: Variante
  children: ReactNode
  className?: string
  onPress?: () => void
}) {
  const classes = `rounded-2xl p-4 ${variantes[variante]} ${className}`
  const estilo = { shadowColor: '#2F3437', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 }
  if (onPress) {
    return (
      <Pressable onPress={onPress} accessibilityRole="button" className={classes} style={({ pressed }) => [estilo, pressed && { opacity: 0.9 }]}>
        {children}
      </Pressable>
    )
  }
  return <View className={classes} style={estilo}>{children}</View>
}

import { ReactNode } from 'react'
import { Text, View } from 'react-native'
import type { LucideIcon } from 'lucide-react-native'

export function EmptyState({
  icone: Icone,
  titulo,
  texto,
  acao,
}: {
  icone: LucideIcon
  titulo: string
  texto?: string
  acao?: ReactNode
}) {
  return (
    <View className="items-center py-10 px-6 gap-3">
      <View className="w-16 h-16 rounded-full bg-primary-soft items-center justify-center">
        <Icone size={28} color="#3A8E8C" />
      </View>
      <Text className="font-bold text-text text-lg text-center">{titulo}</Text>
      {texto && <Text className="text-sm text-text-muted text-center max-w-[260px]">{texto}</Text>}
      {acao}
    </View>
  )
}

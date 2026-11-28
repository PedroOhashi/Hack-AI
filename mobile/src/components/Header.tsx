import { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { ChevronLeft } from 'lucide-react-native'
import { router } from 'expo-router'

export function Header({
  titulo,
  voltar,
  para,
  acao,
}: {
  titulo: string
  voltar?: boolean
  para?: string
  acao?: ReactNode
}) {
  return (
    <View className="bg-background px-4 pt-3 pb-3 flex-row items-center gap-2">
      {voltar && (
        <Pressable
          onPress={() => (para ? router.replace(para as never) : router.back())}
          accessibilityLabel="Voltar"
          accessibilityRole="button"
          className="w-11 h-11 -ml-2 items-center justify-center rounded-full"
        >
          <ChevronLeft size={24} color="#2F3437" />
        </Pressable>
      )}
      <Text className="flex-1 font-bold text-xl text-text" numberOfLines={1}>{titulo}</Text>
      {acao}
    </View>
  )
}

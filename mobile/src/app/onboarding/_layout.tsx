import { useEffect } from 'react'
import { Pressable, Text, View } from 'react-native'
import { Redirect, Stack, router, usePathname } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronLeft } from 'lucide-react-native'
import { ProgressSteps } from '../../components/ProgressSteps'
import { useStore } from '../../store/useStore'

export const PASSOS = [
  'boas-vindas',
  'como-funciona',
  'privacidade',
  'perfil',
  'conectar-apps',
  'contatos',
  'cascata',
  'palavra',
  'concluido',
] as const

export default function OnboardingLayout() {
  const pathname = usePathname()
  const insets = useSafeAreaInsets()
  const { onboardingConcluido, setOnboardingPasso } = useStore()
  const atual = PASSOS.findIndex((p) => pathname.endsWith(p)) + 1

  useEffect(() => {
    if (atual > 0) setOnboardingPasso(atual)
  }, [atual, setOnboardingPasso])

  if (onboardingConcluido) return <Redirect href="/(tabs)/inicio" />

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top + 4 }}>
      <View className="px-4 pb-2 flex-row items-center gap-3">
        {atual > 1 ? (
          <Pressable
            onPress={() => router.push(`/onboarding/${PASSOS[atual - 2]}`)}
            accessibilityLabel="Voltar"
            className="w-11 h-11 -ml-2 items-center justify-center rounded-full"
          >
            <ChevronLeft size={24} color="#2F3437" />
          </Pressable>
        ) : (
          <View className="w-11" />
        )}
        <View className="flex-1">
          <ProgressSteps total={PASSOS.length} atual={atual} />
        </View>
        <View className="w-11 items-end">
          <Text className="text-xs text-text-muted">{atual}/{PASSOS.length}</Text>
        </View>
      </View>
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#F7F5F2' } }} />
    </View>
  )
}

import { useEffect, useState } from 'react'
import { Redirect } from 'expo-router'
import { View } from 'react-native'
import { LogoMarca } from '../components/Logo'
import { useStore } from '../store/useStore'

export default function Index() {
  const [hidratado, setHidratado] = useState(useStore.persist.hasHydrated())
  const onboardingConcluido = useStore((s) => s.onboardingConcluido)

  useEffect(() => useStore.persist.onFinishHydration(() => setHidratado(true)), [])

  if (!hidratado) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <LogoMarca tamanho={80} />
      </View>
    )
  }

  return <Redirect href={onboardingConcluido ? '/(tabs)/inicio' : '/onboarding/boas-vindas'} />
}

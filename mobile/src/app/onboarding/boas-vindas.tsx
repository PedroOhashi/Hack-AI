import { useEffect, useRef } from 'react'
import { Animated, Pressable, Text, View } from 'react-native'
import { router } from 'expo-router'
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg'
import { LogoMarca } from '../../components/Logo'
import { Button } from '../../components/Button'
import { useToast } from '../../components/Toast'

export default function BoasVindas() {
  const toast = useToast()
  const anim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1.06, duration: 1200, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start()
  }, [])

  return (
    <View className="flex-1 items-center justify-center px-8">
      <Animated.View style={{ transform: [{ scale: anim }] }}>
        <LogoMarca tamanho={96} />
      </Animated.View>

      <Text className="font-bold text-2xl text-text mt-8 text-center">Olá! Eu sou o Guardião.</Text>
      <Text className="text-text-muted mt-3 leading-relaxed text-center">
        Vou aprender sua rotina para cuidar de você nos momentos em que algo sair do normal.
      </Text>

      <Svg viewBox="0 0 200 90" width={224} height={100} style={{ marginTop: 24 }}>
        <Ellipse cx="100" cy="45" rx="82" ry="40" fill="#E3F1F0" />
        <Path d="M100 22c0 0-26 8-26 26 0 15 12 24 26 30 14-6 26-15 26-30 0-18-26-26-26-26Z" fill="#3A8E8C" opacity={0.25} />
        <Circle cx="100" cy="34" r="7" fill="#2F3437" />
        <Rect x="93" y="42" width="14" height="22" rx="7" fill="#2F3437" />
        <Path d="M80 78h40" stroke="#3A8E8C" strokeWidth={3} strokeLinecap="round" />
      </Svg>

      <View className="w-full mt-8 gap-3">
        <Button tamanho="lg" className="w-full" onPress={() => router.push('/onboarding/como-funciona')}>
          Começar
        </Button>
        <Pressable onPress={() => toast('Em breve')} className="py-2 min-h-[44px] items-center">
          <Text className="text-sm text-secondary">Já tenho conta</Text>
        </Pressable>
      </View>
    </View>
  )
}

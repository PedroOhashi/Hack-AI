import { ReactNode, useEffect, useRef, useState } from 'react'
import { Animated, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { X } from 'lucide-react-native'

export function BottomSheet({
  aberto,
  aoFechar,
  titulo,
  children,
  telaCheia = false,
}: {
  aberto: boolean
  aoFechar: () => void
  titulo?: string
  children: ReactNode
  telaCheia?: boolean
}) {
  const [visivel, setVisivel] = useState(aberto)
  const anim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (aberto) {
      setVisivel(true)
      Animated.timing(anim, { toValue: 1, duration: 280, useNativeDriver: true }).start()
    } else if (visivel) {
      Animated.timing(anim, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setVisivel(false))
    }
  }, [aberto])

  return (
    <Modal visible={visivel} transparent animationType="none" onRequestClose={aoFechar}>
      <Animated.View className="flex-1 justify-end" style={{ backgroundColor: `rgba(47,52,55,${0.4 * (visivel ? 1 : 0)})`, opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) }}>
        <Pressable className="flex-1" onPress={aoFechar} accessibilityLabel="Fechar" />
        <Animated.View
          className={`bg-surface rounded-t-3xl overflow-hidden ${telaCheia ? 'h-[92%]' : 'max-h-[85%]'}`}
          style={{ transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [600, 0] }) }] }}
        >
          <View className="pt-3 pb-1 items-center">
            <View className="w-10 h-1 rounded-full bg-surface-muted" />
          </View>
          <View className="px-5 pb-2 flex-row items-center justify-between">
            <Text className="font-bold text-lg text-text flex-1">{titulo}</Text>
            <Pressable onPress={aoFechar} accessibilityLabel="Fechar" className="w-9 h-9 items-center justify-center rounded-full">
              <X size={20} color="#7A8085" />
            </Pressable>
          </View>
          <ScrollView className="px-5" contentContainerStyle={{ paddingBottom: 32 }}>{children}</ScrollView>
        </Animated.View>
      </Animated.View>
    </Modal>
  )
}

export const Modal$1 = BottomSheet

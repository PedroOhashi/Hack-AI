import { createContext, ReactNode, useCallback, useContext, useRef, useState } from 'react'
import { Animated, Text, View } from 'react-native'
import { CheckCircle2 } from 'lucide-react-native'

const ToastContext = createContext<(msg: string) => void>(() => {})

export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; msg: string; anim: Animated.Value }[]>([])

  const mostrar = useCallback((msg: string) => {
    const anim = new Animated.Value(0)
    const id = Date.now() + Math.random()
    setToasts((t) => [...t.slice(-2), { id, msg, anim }])
    Animated.timing(anim, { toValue: 1, duration: 200, useNativeDriver: true }).start()
    setTimeout(() => {
      Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() =>
        setToasts((t) => t.filter((x) => x.id !== id))
      )
    }, 2600)
  }, [])

  return (
    <ToastContext.Provider value={mostrar}>
      {children}
      <View className="absolute bottom-24 left-0 right-0 items-center gap-2 px-6" pointerEvents="none">
        {toasts.map((t) => (
          <Animated.View
            key={t.id}
            style={{ opacity: t.anim, transform: [{ translateY: t.anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}
            className="bg-text rounded-full px-4 py-2.5 flex-row items-center gap-2"
          >
            <CheckCircle2 size={16} color="#E3F1F0" />
            <Text className="text-white text-sm">{t.msg}</Text>
          </Animated.View>
        ))}
      </View>
    </ToastContext.Provider>
  )
}

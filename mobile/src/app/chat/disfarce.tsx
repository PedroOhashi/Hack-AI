import { useEffect, useRef, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Speech from 'expo-speech'
import { PhoneOff, Volume2 } from 'lucide-react-native'
import { useStore } from '../../store/useStore'

const roteiro = [
  'Oi, filha! Tudo bem?',
  'Já está chegando em casa?',
  'Quer que eu deixe a luz da varanda acesa?',
  'Vem jantar aqui hoje?',
]

export default function Disfarce() {
  const { configDisfarce, adicionarEventoAgente } = useStore()
  const [segundos, setSegundos] = useState(0)
  const [fala, setFala] = useState('')
  const [passo, setPasso] = useState(0)
  const [toques, setToques] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const falaTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const nome = configDisfarce.nomeChamada || 'Mãe'
  const pitch = configDisfarce.voz === 'masculina' ? 0.9 : 1.2

  const falar = (t: string) => {
    setFala(t)
    Speech.speak(t, { language: 'pt-BR', pitch })
  }

  useEffect(() => {
    timer.current = setInterval(() => setSegundos((s) => s + 1), 1000)
    falaTimer.current = setTimeout(() => falar(roteiro[0]), 1200)
    return () => {
      if (timer.current) clearInterval(timer.current)
      if (falaTimer.current) clearTimeout(falaTimer.current)
      Speech.stop()
    }
  }, [])

  const responder = () => {
    const prox = Math.min(passo + 1, roteiro.length - 1)
    setPasso(prox)
    falar(roteiro[prox])
  }

  // 3 toques no tempo → frase de socorro → cascata silenciosa
  const toqueCronometro = () => {
    const n = toques + 1
    setToques(n)
    setTimeout(() => setToques(0), 1200)
    if (n >= 3) {
      adicionarEventoAgente({
        id: `ev${Date.now()}`, motivo: 'Frase de socorro no disfarce', dataHora: new Date().toISOString(),
        etapaAlcancada: 3, resolucao: 'Cascata acionada em silêncio', duracaoSeg: segundos, silencioso: true, disfarce: true,
      })
      router.replace('/cascata?inicio=etapa3')
    }
  }

  const mm = String(Math.floor(segundos / 60)).padStart(2, '0')
  const ss = String(segundos % 60).padStart(2, '0')

  const teclas = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']]

  return (
    <View className="flex-1 bg-[#111418] px-6 pt-14 pb-10">
      {/* Nada aqui identifica o Guardião — tela de chamada comum */}
      <View className="items-center">
        <View className="w-24 h-24 rounded-full bg-[#2A2F36] items-center justify-center">
          <Text className="text-4xl">👩</Text>
        </View>
        <Text className="text-white text-2xl font-semibold mt-3">{nome}</Text>
        <Pressable onPress={toqueCronometro}>
          <View className="flex-row items-center gap-1.5 mt-1">
            {/* ponto verde secreto: indica que o disfarce está ativo */}
            <View className="w-1.5 h-1.5 rounded-full bg-risk-low" />
            <Text className="text-white/60 text-sm">{mm}:{ss}</Text>
          </View>
        </Pressable>
      </View>

      {/* legenda do que a "mãe" está dizendo — sutil, some depois */}
      <View className="items-center mt-6 min-h-[48px]">
        {fala ? <Text className="text-white/50 text-center text-sm">{fala}</Text> : null}
      </View>

      <View className="flex-1 justify-center">
        <View className="flex-row flex-wrap justify-center">
          {teclas.map(([n, l]) => (
            <Pressable
              key={n}
              onPress={responder}
              className="w-[28%] aspect-square m-[2%] rounded-full bg-[#2A2F36] items-center justify-center"
              style={({ pressed }) => pressed && { opacity: 0.6 }}
            >
              <Text className="text-white text-2xl font-medium">{n}</Text>
              {!!l && <Text className="text-white/40 text-[10px] tracking-widest">{l}</Text>}
            </Pressable>
          ))}
        </View>
        <Text className="text-white/30 text-[11px] text-center">1 toque = "sim" · 2 toques = "não"</Text>
      </View>

      <View className="flex-row justify-center gap-8">
        <Pressable onPress={() => falar(roteiro[passo])} accessibilityLabel="Viva-voz" className="w-14 h-14 rounded-full bg-[#2A2F36] items-center justify-center">
          <Volume2 size={22} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => { Speech.stop(); router.back() }}
          accessibilityLabel="Encerrar chamada"
          className="w-14 h-14 rounded-full bg-danger items-center justify-center"
        >
          <PhoneOff size={24} color="#fff" />
        </Pressable>
      </View>
    </View>
  )
}

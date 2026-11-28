import { Pressable, Text, View } from 'react-native'
import { corCategoria, iconesTipo } from '../utils'
import type { Ocorrencia } from '../services'

// Pino estilo Waze: círculo branco com ícone colorido e borda na cor da categoria.
export function PinoAlerta({ o, onPress }: { o: Ocorrencia; onPress?: () => void }) {
  const cor = o.tipo === 'assalto_em_andamento' ? '#C8553D' : corCategoria[o.categoria]
  const conteudo = (
    <View
      className="items-center justify-center rounded-full bg-white"
      style={{ width: 34, height: 34, borderWidth: 2.5, borderColor: cor, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 3, elevation: 3 }}
    >
      <Text style={{ fontSize: 15 }}>{iconesTipo[o.tipo] ?? '📍'}</Text>
    </View>
  )
  return onPress ? <Pressable onPress={onPress}>{conteudo}</Pressable> : conteudo
}

export function PinoCluster({ n, cor = '#3A8E8C', onPress }: { n: number; cor?: string; onPress?: () => void }) {
  const conteudo = (
    <View
      className="items-center justify-center rounded-full"
      style={{ width: 40, height: 40, backgroundColor: cor, borderWidth: 3, borderColor: '#fff', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 3, elevation: 4 }}
    >
      <Text className="text-white font-bold" style={{ fontSize: 14 }}>{n}</Text>
    </View>
  )
  return onPress ? <Pressable onPress={onPress}>{conteudo}</Pressable> : conteudo
}

export function PinoUsuario() {
  return (
    <View className="items-center justify-center" style={{ width: 24, height: 24 }}>
      <View className="absolute rounded-full bg-secondary/30" style={{ width: 24, height: 24 }} />
      <View className="rounded-full bg-secondary" style={{ width: 14, height: 14, borderWidth: 3, borderColor: '#fff' }} />
    </View>
  )
}

export function PinoAmigo({ iniciais, cor, selo, onPress }: { iniciais: string; cor: string; selo?: string; onPress?: () => void }) {
  const conteudo = (
    <View style={{ width: 42, height: 44 }}>
      <View
        className="items-center justify-center rounded-full"
        style={{ width: 38, height: 38, backgroundColor: cor, borderWidth: 3, borderColor: '#fff', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 3, elevation: 4 }}
      >
        <Text className="text-white font-bold" style={{ fontSize: 13 }}>{iniciais}</Text>
      </View>
      {selo ? (
        <View className="absolute bottom-0 right-0 bg-white rounded-full items-center justify-center" style={{ width: 18, height: 18, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 2, elevation: 2 }}>
          <Text style={{ fontSize: 10 }}>{selo}</Text>
        </View>
      ) : null}
    </View>
  )
  return onPress ? <Pressable onPress={onPress}>{conteudo}</Pressable> : conteudo
}

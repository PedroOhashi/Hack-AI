import { Image, Text, View } from 'react-native'

const coresAvatar = ['#3A8E8C', '#5B7DB1', '#E07A5F', '#7FB685', '#8A6D8E', '#C8553D']

export function Avatar({ nome, foto, tamanho = 40 }: { nome: string; foto?: string | null; tamanho?: number }) {
  if (foto) {
    return <Image source={{ uri: foto }} accessibilityLabel={nome} className="rounded-full" style={{ width: tamanho, height: tamanho }} />
  }
  const iniciais = nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
  const cor = coresAvatar[nome.length % coresAvatar.length]
  return (
    <View
      className="rounded-full items-center justify-center"
      style={{ width: tamanho, height: tamanho, backgroundColor: cor }}
      accessibilityLabel={nome}
    >
      <Text className="text-white font-semibold" style={{ fontSize: tamanho * 0.38 }}>{iniciais}</Text>
    </View>
  )
}

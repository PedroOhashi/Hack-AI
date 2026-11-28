import { useMemo } from 'react'
import { Text, View } from 'react-native'
import { Mapa, Marcador, Polilinha, type Coord } from './Mapa'

// Mini-mapa estático (sem interação), usado em cards.
export function MiniMapa({ pontos, altura = 140 }: { pontos: Coord[]; altura?: number }) {
  const centro = useMemo<Coord>(() => {
    const lats = pontos.map((p) => p[0])
    const lngs = pontos.map((p) => p[1])
    return [(Math.min(...lats) + Math.max(...lats)) / 2, (Math.min(...lngs) + Math.max(...lngs)) / 2]
  }, [pontos])

  return (
    <Mapa centro={centro} zoom={13} altura={altura} interativo={false}>
      <Polilinha pontos={pontos} cor="#3A8E8C" largura={4} />
      <Marcador coordenada={pontos[0]}>
        <View className="rounded-full bg-primary" style={{ width: 14, height: 14, borderWidth: 2, borderColor: '#fff' }} />
      </Marcador>
      <Marcador coordenada={pontos[pontos.length - 1]}>
        <View className="rounded-full bg-secondary" style={{ width: 14, height: 14, borderWidth: 2, borderColor: '#fff' }} />
      </Marcador>
    </Mapa>
  )
}

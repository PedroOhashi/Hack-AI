import { ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import MapView, { Circle, Marker, Polygon, Polyline, UrlTile } from 'react-native-maps'

export type Coord = [number, number]

export function zoomParaDelta(zoom: number) {
  return 360 / Math.pow(2, zoom)
}

export function Mapa({
  centro,
  zoom = 14,
  altura = 240,
  interativo = true,
  onPress,
  children,
  region: regiaoExterna,
  onRegionChangeComplete,
}: {
  centro: Coord
  zoom?: number
  altura?: number | string
  interativo?: boolean
  onPress?: () => void
  children?: ReactNode
  region?: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number }
  onRegionChangeComplete?: (r: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number }) => void
}) {
  const delta = zoomParaDelta(zoom)
  const region = regiaoExterna ?? {
    latitude: centro[0],
    longitude: centro[1],
    latitudeDelta: delta,
    longitudeDelta: delta,
  }
  return (
    <View className="rounded-2xl overflow-hidden bg-surface-muted" style={{ height: altura as number }}>
      <MapView
        style={{ flex: 1 }}
        region={region}
        onRegionChangeComplete={onRegionChangeComplete}
        scrollEnabled={interativo}
        zoomEnabled={interativo}
        rotateEnabled={false}
        pitchEnabled={false}
        onPress={onPress}
        mapType="none"
        moveOnMarkerPress={false}
      >
        <UrlTile urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} tileSize={256} />
        {children}
      </MapView>
    </View>
  )
}

export function Marcador({
  coordenada,
  onPress,
  children,
  zIndex = 1,
}: {
  coordenada: Coord
  onPress?: () => void
  children?: ReactNode
  zIndex?: number
}) {
  return (
    <Marker
      coordinate={{ latitude: coordenada[0], longitude: coordenada[1] }}
      onPress={onPress}
      tracksViewChanges
      zIndex={zIndex}
    >
      {onPress ? (
        <Pressable onPress={onPress} hitSlop={8}>{children}</Pressable>
      ) : (
        children
      )}
    </Marker>
  )
}

export function Polilinha({ pontos, cor, largura = 4, opacidade = 0.85 }: { pontos: Coord[]; cor: string; largura?: number; opacidade?: number }) {
  return (
    <Polyline
      coordinates={pontos.map(([lat, lng]) => ({ latitude: lat, longitude: lng }))}
      strokeColor={cor}
      strokeWidth={largura}
      strokeColors={[cor]}
    />
  )
}

export function Poligono({ pontos, corPreenchimento, corBorda }: { pontos: Coord[]; corPreenchimento: string; corBorda?: string }) {
  return (
    <Polygon
      coordinates={pontos.map(([lat, lng]) => ({ latitude: lat, longitude: lng }))}
      fillColor={corPreenchimento}
      strokeColor={corBorda ?? 'transparent'}
      strokeWidth={corBorda ? 1 : 0}
    />
  )
}

export function Circulo({ centro, raioMetros, cor, preenchimento }: { centro: Coord; raioMetros: number; cor: string; preenchimento?: string }) {
  return (
    <Circle
      center={{ latitude: centro[0], longitude: centro[1] }}
      radius={raioMetros}
      strokeColor={cor}
      strokeWidth={2}
      fillColor={preenchimento ?? `${cor}26`}
    />
  )
}

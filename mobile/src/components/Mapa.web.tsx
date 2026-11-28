// Fallback web: mapa estilizado com projeção simples (só para prévia no navegador).
import { Children, isValidElement, ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import Svg, { Circle as SvgCircle, Polygon as SvgPolygon, Polyline as SvgPolyline } from 'react-native-svg'
import { zoomParaDelta, type Coord } from './mapa-base'

function projecao(lat: number, lng: number, centro: Coord, delta: number) {
  // centro ± delta/2 em cada eixo; x/y em % com ajuste de aspecto para lng
  const x = ((lng - (centro[1] - delta / 2)) / delta) * 100
  const y = ((1 - (lat - (centro[0] - delta / 2)) / delta) * 100)
  return { x: Math.max(-10, Math.min(110, x)), y: Math.max(-10, Math.min(110, y)) }
}

export function Mapa({
  centro,
  zoom = 14,
  altura = 240,
  children,
}: {
  centro: Coord
  zoom?: number
  altura?: number | string
  children?: ReactNode
  interativo?: boolean
  onPress?: () => void
  region?: unknown
  onRegionChangeComplete?: (r: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number }) => void
}) {
  const delta = zoomParaDelta(zoom)
  const marcadores: ReactNode[] = []
  const linhas: ReactNode[] = []

  Children.forEach(children, (child, i) => {
    if (!isValidElement(child)) return
    const p = child.props as Record<string, unknown>
    if (p.coordenada) {
      const [lat, lng] = p.coordenada as Coord
      const pos = projecao(lat, lng, centro, delta)
      marcadores.push(
        <View key={`m${i}`} className="absolute items-center justify-center" style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%, -50%)' }}>
          {p.onPress ? <Pressable onPress={p.onPress as () => void}>{p.children as ReactNode}</Pressable> : (p.children as ReactNode)}
        </View>
      )
    } else if (p.pontos && child.type === Polilinha) {
      const pts = (p.pontos as Coord[]).map(([a, o]) => { const q = projecao(a, o, centro, delta); return `${q.x},${q.y}` }).join(' ')
      linhas.push(<SvgPolyline key={`l${i}`} points={pts} stroke={p.cor as string} strokeWidth={(p.largura as number) ?? 4} fill="none" vectorEffect="non-scaling-stroke" />)
    } else if (p.pontos && child.type === Poligono) {
      const pts = (p.pontos as Coord[]).map(([a, o]) => { const q = projecao(a, o, centro, delta); return `${q.x},${q.y}` }).join(' ')
      linhas.push(<SvgPolygon key={`g${i}`} points={pts} fill={p.corPreenchimento as string} stroke={(p.corBorda as string) ?? 'none'} />)
    } else if (p.centro) {
      const [lat, lng] = p.centro as Coord
      const pos = projecao(lat, lng, centro, delta)
      const rPx = ((p.raioMetros as number) / (delta * 111320)) * 100
      linhas.push(<SvgCircle key={`c${i}`} cx={pos.x} cy={pos.y} r={rPx} fill={(p.preenchimento as string) ?? 'rgba(58,142,140,0.15)'} stroke={p.cor as string} strokeWidth={2} />)
    }
  })

  return (
    <View className="rounded-2xl overflow-hidden relative" style={{ height: altura as number, backgroundColor: '#DCE9E4' }}>
      {/* grade sutil simulando ruas */}
      <View className="absolute inset-0 opacity-30" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 34px, #fff 35px), repeating-linear-gradient(90deg, transparent, transparent 34px, #fff 35px)' }} />
      <Svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" style={{ position: 'absolute' }}>{linhas}</Svg>
      {marcadores}
      <Text className="absolute bottom-1 right-2 text-[9px] text-text-muted">© OpenStreetMap (prévia)</Text>
    </View>
  )
}

export function Marcador(_props: { coordenada: Coord; onPress?: () => void; children?: ReactNode; zIndex?: number }) {
  return null
}

export function Polilinha(_props: { pontos: Coord[]; cor: string; largura?: number; opacidade?: number }) {
  return null
}

export function Poligono(_props: { pontos: Coord[]; corPreenchimento: string; corBorda?: string }) {
  return null
}

export function Circulo(_props: { centro: Coord; raioMetros: number; cor: string; preenchimento?: string }) {
  return null
}

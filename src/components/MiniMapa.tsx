import { MapContainer, Polyline, TileLayer, CircleMarker } from 'react-leaflet'
import { useMemo } from 'react'

// Mini-mapa estático (sem interação), usado em cards.
export function MiniMapa({
  pontos,
  altura = 140,
}: {
  pontos: [number, number][]
  altura?: number
}) {
  const centro = useMemo<[number, number]>(() => {
    const lats = pontos.map((p) => p[0])
    const lngs = pontos.map((p) => p[1])
    return [(Math.min(...lats) + Math.max(...lats)) / 2, (Math.min(...lngs) + Math.max(...lngs)) / 2]
  }, [pontos])

  return (
    <div className="rounded-2xl overflow-hidden" style={{ height: altura }}>
      <MapContainer
        center={centro}
        zoom={13}
        zoomControl={false}
        dragging={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        touchZoom={false}
        keyboard={false}
        attributionControl={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Polyline positions={pontos} pathOptions={{ color: '#3A8E8C', weight: 4, opacity: 0.8 }} />
        <CircleMarker center={pontos[0]} radius={6} pathOptions={{ color: '#fff', fillColor: '#3A8E8C', fillOpacity: 1, weight: 2 }} />
        <CircleMarker center={pontos[pontos.length - 1]} radius={6} pathOptions={{ color: '#fff', fillColor: '#5B7DB1', fillOpacity: 1, weight: 2 }} />
      </MapContainer>
    </div>
  )
}

export type Coord = [number, number]

export function zoomParaDelta(zoom: number) {
  return 360 / Math.pow(2, zoom)
}

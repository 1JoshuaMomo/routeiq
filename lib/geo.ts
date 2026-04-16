/** Haversine distance in kilometers */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export interface LatLng {
  lat: number
  lng: number
  id?: string
}

/** Nearest-neighbor ordering starting from `start`; returns ordered indices into `points`. */
export function nearestNeighborOrder(
  start: LatLng,
  points: LatLng[]
): number[] {
  if (points.length === 0) return []
  const remaining = new Set(points.map((_, i) => i))
  const order: number[] = []
  let current = start

  while (remaining.size > 0) {
    let bestIdx = -1
    let bestDist = Infinity
    for (const i of remaining) {
      const p = points[i]
      const d = haversineKm(current.lat, current.lng, p.lat, p.lng)
      if (d < bestDist) {
        bestDist = d
        bestIdx = i
      }
    }
    if (bestIdx < 0) break
    remaining.delete(bestIdx)
    order.push(bestIdx)
    current = points[bestIdx]!
  }

  return order
}

/** Rough driving minutes from km (avg urban speed ~35 km/h). */
export function estimateMinutesFromKm(km: number, avgKmh = 35): number {
  return Math.round((km / avgKmh) * 60)
}

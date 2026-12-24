export type Gate = 'top' | 'left' | 'right' | 'bridge'
export type Location = { gate: Gate; distance: number }
type Point = [number, number]
const center: Point = [50,59]

// Percent coordinates of the path centrelines. The two illustrations share a bridge.
function road(...points: Point[]) {
  let previous = center, length = 0
  const segments = points.map(point => {
    const start = previous, offset = length
    const dx = point[0]-start[0], dy = point[1]-start[1]
    const size = Math.hypot(dx*16/9,dy)
    previous = point
    length += size
    return {start, offset, dx, dy, size}
  })
  return {length, segments}
}
const bridge = road([45,65],[41,70],[38,74],[35,80],[33.5,88],[33.5,94])
export const village = {
  top:road([55,52],[58,47],[57.5,43],[54,38]),
  left:road([44,54],[40,52],[33,54],[32.5,49],[33.5,45]),
  right:road([56,64],[63,67],[67,65],[71,60],[74,60]),
  bridge
}
export const market = {
  top:road([54,52],[55,47],[52,40]),
  left:road([44,54],[40,52],[32,54]),
  right:road([56,64],[63,67],[67,65],[71,60]),
  bridge
}
export function feet(roads: typeof village, location: Location): Point {
  const {segments} = roads[location.gate]
  const s = segments.find(s => location.distance <= s.offset+s.size) ?? segments[segments.length-1]
  const fraction = Math.min(1,Math.max(0,(location.distance-s.offset)/s.size))
  return [s.start[0]+fraction*s.dx,s.start[1]+fraction*s.dy]
}

// Reject off-road taps and snap valid ones to the closest point on the path.
export function pickRoad(roads: typeof village, x: number, y: number) {
  let best: Location | undefined, nearest = 3.5
  for (const gate of Object.keys(roads) as Gate[]) {
    for (const {start,dx,dy,offset,size} of roads[gate].segments) {
      const u = x-start[0], v = y-start[1]
      const t = Math.max(0,Math.min(1,(u*dx*(16/9)**2+v*dy)/(size*size)))
      const gap = Math.hypot((u-t*dx)*16/9,v-t*dy)
      if (gap < nearest) {
        nearest = gap
        best = {gate,distance:offset+t*size}
      }
    }
  }
  return best
}

// Different roads meet only at the crossroads. Never interpolate across the grass.
export function advance(from: Location, to: Location, step: number): Location {
  if (from.gate !== to.gate && from.distance > 0) return {...from,distance:Math.max(0,from.distance-step)}
  const difference = to.distance-from.distance
  return Math.abs(difference) <= step ? to : {gate:to.gate,distance:from.distance+Math.sign(difference)*step}
}

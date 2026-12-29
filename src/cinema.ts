import { type Point, type State } from './contract'
import { MURAL, GIFT, TABLE, giftPosition } from './night'
import { PLOTS } from './hydro'

export type Frame = { focus: Point; y: number; zoom: number; yaw: number; pitch: number; fov: number }
export const curve = (v: number) => {
  v = Math.max(0, Math.min(1, v))
  return v * v * (3 - 2 * v)
}
export function cut(a: Frame, b: Frame, t: number): Frame {
  const k = curve(t),
    lerp = (x: number, y: number) => x + (y - x) * k
  return {
    focus: { x: lerp(a.focus.x, b.focus.x), z: lerp(a.focus.z, b.focus.z) },
    y: lerp(a.y, b.y),
    zoom: lerp(a.zoom, b.zoom),
    yaw: lerp(a.yaw, b.yaw),
    pitch: lerp(a.pitch, b.pitch),
    fov: lerp(a.fov, b.fov),
  }
}
const shot = (p: Point, y: number, zoom: number, yaw: number, pitch: number, fov = 35): Frame => ({
  focus: { x: p.x, z: p.z },
  y,
  zoom,
  yaw,
  pitch,
  fov,
})
const mid = (a: Point, b: Point, k = 0.5) => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k })
export function recall(s: State, origin: Frame, t: number): Frame {
  const n = s.night,
    last = n.reviewLength - 80
  const dish = giftPosition(n)
  const hand = shot(mid(dish, GIFT, 0.4), 0.78, 3.58, 16, 28, 39)
  const wall = shot({ x: MURAL.x, z: MURAL.z - 0.58 }, 0.85, 3.31, -7, 21, 33)
  const wait = shot(mid(GIFT, TABLE, 0.48), 0.65, 5.72, 5, 38, 42)
  const friend = s.people.child
  const seat = shot({ x: friend.x + 0.336, z: friend.z + 0.249 }, 0.714, 1.42, 36, 6, 50)
  const keys: [number, Frame][] = [
    [0, origin],
    [33, hand],
    [52, { ...hand, yaw: 11, pitch: 25, zoom: 3.2 }],
  ]
  if (n.reviewLength >= 200) keys.push([87, { ...wall, yaw: 8, zoom: 3.96 }], [113, wall])
  if (n.reviewLength === 300) {
    const farm = n.story === 'water'
    const a = farm ? s.water.cap : s.lamps[s.lamps.length - 1],
      b = farm ? PLOTS[1] : s.lamps[0]
    if (a && b) {
      const d = Math.hypot(a.x - b.x, a.z - b.z)
      keys.push(
        [135, shot(mid(MURAL, a, 0.38), 0.74, 9.3, 5, 55, 39)],
        [158, shot(mid(a, b, 0.34), 0.45, Math.max(6, d * 1.46), farm ? 8 : 23, 40)],
        [201, shot(mid(a, b, 0.68), 0.48, Math.max(6.2, d * 1.34), farm ? -15 : 12, 30)],
        [222, shot(mid(mid(a, b, 0.64), TABLE, 0.48), 0.72, 10.9, 2, 53, 42)],
      )
    }
  }
  // Climb above the nearer figures before descending into the empty seat.
  keys.push([last + 25, wait], [last + 70, seat], [last + 80, seat])
  for (let i = 1; i < keys.length; i++) {
    const [end, to] = keys[i],
      [beg, from] = keys[i - 1]
    if (t <= end) return cut(from, to, (t - beg) / (end - beg))
  }
  return seat
}

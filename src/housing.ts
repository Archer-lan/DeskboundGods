import { LAND, ROAD_ANGLE, along, type State, type Point, type Pose, type Intent } from './contract'
import { TABLE, STORE, MURAL, homePose, type BuildingId } from './night'
import { PLOTS, SOLAR } from './hydro'
import { axis, pose, wet } from './sim/geometry'
import { record } from './sim/state'

type Box = Pose & { w: number; d: number }
const box = (q: Point, w: number, d: number, a = 0): Box => ({ x: q.x, z: q.z, w, d, angle: a })
const foot = (q: Pose, w: number, d: number) => box(q, w, d, q.angle)
const buildings: BuildingId[] = ['house0', 'house1', 'house2', 'station', 'granary']
function overlaps(a: Box, b: Box) {
  const x = b.x - a.x,
    z = b.z - a.z
  const c = Math.abs(Math.cos(a.angle - b.angle)),
    s = Math.abs(Math.sin(a.angle - b.angle))
  for (const [u, v] of [
    [a, b],
    [b, a],
  ]) {
    const ca = Math.cos(u.angle),
      sa = Math.sin(u.angle)
    if (
      Math.abs(x * ca + z * sa) >= u.w + v.w * c + v.d * s ||
      Math.abs(z * ca - x * sa) >= u.d + v.w * s + v.d * c
    )
      return false
  }
  return true
}
const buildable = (s: State, id: BuildingId) =>
  (id !== 'station' && id !== 'granary') || s.night[id].done >= 0
const step = (p: Pose, cart: boolean) =>
  box(axis(p, 0, cart ? -1.88 : -1.55), cart ? 0.85 : 0.4, cart ? 0.9 : 0.57, p.angle)
const works = (s: State, id: BuildingId) =>
  buildable(s, id) || ((id === 'station' || id === 'granary') && s.night[id].start >= 0)
export function validHome(s: State, id: BuildingId, p: Pose): boolean {
  if (!buildable(s, id) || ![p.x, p.z, p.angle].every(Number.isFinite)) return false
  const w = s.water,
    n = s.night
  const base = foot(p, 1.18, 1.12),
    door = step(p, id === 'station')
  const avoid = [
    box(LAND.book, 3.35, 2.2),
    box({ x: 16.3, z: 9.2 }, 2, 1.9),
    box(TABLE, 2.92, 1.88),
    box(LAND.lamp, 1.45, 1.45),
    box(LAND.altar, 0.6, 0.5),
    box(SOLAR, 0.31, 0.31),
    box(STORE, 0.55, 0.47),
    box(MURAL, 0.8, 0.14),
    box({ x: -0.8, z: 1.6 }, 1.15, 0.61),
    ...PLOTS.map((q) => box(q, 1.12, 1.42)),
    foot(s.pencil, 4, 0.55),
    foot(s.eraser, 0.8, 0.7),
    foot(w.ruler, 2, 0.625),
    foot(w.paper, 1.275, 1.05),
    box(w.cup, 1.7, 1.7),
    box(w.cap, 1.03, 1.03),
    foot(s.cart, 0.89, 0.38),
    ...Object.values(s.people).map((q) => box(q, 0.25, 0.25)),
    ...s.lamps.map((q) => box(q, 0.18, 0.18)),
    ...s.gifts.map((q) => box(q, 0.3, 0.3)),
    ...Object.values(w.cells).map((q) => box(q, 0.05, 0.05)),
  ]
  for (const k of buildings) {
    if (k === id || !works(s, k)) continue
    const a = homePose(n, k)
    avoid.push(foot(a, 1.18, 1.12))
    if (overlaps(base, step(a, k === 'station'))) return false
  }
  // A shared path may cross a doorstep, but cannot disappear under a roof.
  if (overlaps(base, box(along(9), 10, 0.68, ROAD_ANGLE))) return false
  for (const test of [base, door]) {
    if (avoid.some((b) => overlaps(test, b))) return false
    for (const i of [-1, 0, 1])
      for (const j of [-1, 0, 1]) {
        const q = axis(test, test.w * i, test.d * j)
        if (Math.abs(q.x) > 18.97 || Math.abs(q.z) > 12.97 || wet(q, 0.08)) return false
      }
  }
  return true
}
export function housingCommand(s: State, cmd: Intent): boolean {
  const n = s.night
  if (cmd.type === 'knock') {
    n.tapped = cmd.id
    n.tapTick = s.tick
    record(s, 'knock', '轻叩屋门', { id: cmd.id })
    return true
  }
  if (cmd.type !== 'relocate') return false
  const id = cmd.id
  if (!validHome(s, id, cmd.pose)) return true
  const from = pose(homePose(n, id)),
    to = pose(cmd.pose)
  if (id === 'granary' || id === 'station') n[id].pose = to
  else n.homes[Number(id.slice(-1))] = to
  s.runtime.illuminated = null
  record(s, 'relocate', '整座搬好，粮食与工作保留', { id, from, to: pose(to) })
  return true
}

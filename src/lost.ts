import { LAND, type State, type Intent, type Point, type Pose, type Tool } from './contract'
import { FLOOD, PLOTS, type Extra } from './hydro'
import { TABLE } from './night'
import { extra, canPlace } from './water'
import { coords, distance, axis, wet, valid } from './sim/geometry'

type Lost = Tool | Extra | 'cookie'
type Request = { id: Lost; at: Pose; index: number; title: string }
const title = {
  pencil: '黄铅笔',
  eraser: '扁橡皮',
  cup: '水杯',
  cap: '瓶盖',
  paper: '纸巾',
  ruler: '短尺',
  cookie: '饼干块',
}
export function underCover(p: Pose) {
  return [-1, 1].every((a) =>
    [-1, 1].every((b) => {
      const q = axis(p, 1.275 * a, 1.05 * b)
      return Math.abs(q.x - LAND.book.x) < 3.33 && Math.abs(q.z - LAND.book.z) < 2.18
    }),
  )
}
export function missing(s: State) {
  const list: Request[] = []
  const item = (id: Lost, at: Pose, index = -1) => {
    if (
      Math.abs(at.x) > 19 ||
      Math.abs(at.z) > 13 ||
      (id === 'paper' && s.water.paperTucked && underCover(at))
    )
      list.push({ id, at, index, title: title[id] })
  }
  if (!s.pending) item('pencil', s.pencil)
  if (!s.pending) item('eraser', s.eraser)
  for (const id of ['cup', 'cap', 'paper', 'ruler'] as const)
    if (id !== 'ruler' || !s.water.rulerPending) item(id, s.water[id])
  s.gifts.forEach((p, i) => item('cookie', { ...p, angle: 0 }, i))
  return list
}
export function destination(s: State, m: Request): Pose | null {
  const { at, id } = m
  if (s.hazard.victims.some((v) => v.stage === 'water' || v.stage === 'climb')) return null
  const r = { pencil: 4, eraser: 1, cookie: 0.38, cup: 1.75, cap: 1.07, ruler: 2.11, paper: 1.66 }[id]
  const x = Math.max(-18.9, Math.min(at.x, 18.9)),
    z = Math.max(-12.9, Math.min(at.z, 12.9))
  for (let j = 1; j < 72; j++)
    for (let a = 0; a < 24; a++) {
      const p = {
        x: x + 0.25 * j * Math.cos((a * Math.PI) / 12),
        z: z + 0.25 * j * Math.sin((a * Math.PI) / 12),
        angle: at.angle,
      }
      const c = coords(p)
      if (
        wet(p, r) ||
        Math.abs(p.x) > 19 - r ||
        Math.abs(p.z) > 13 - r ||
        Math.sign(c.x - 7) !== Math.sign(coords(at).x - 7) ||
        (c.x > -1 && c.x < 19 && Math.abs(c.z) < 1 + r) ||
        (p.x > FLOOD.x - 6 - r && p.x < FLOOD.x + r && Math.abs(p.z - FLOOD.z) < r + 0.35) ||
        (Math.abs(p.x - LAND.book.x) < 3.35 + r && Math.abs(p.z - LAND.book.z) < 2.2 + r) ||
        distance(p, TABLE) < r + 2.9 ||
        [
          s.cart,
          LAND.altar,
          LAND.village,
          ...PLOTS,
          ...s.night.homes,
          s.night.station.pose,
          s.night.granary.pose,
        ].some((q) => distance(p, q) < r + 1.65) ||
        Object.values(s.people).some((q) => distance(p, q) < r + 0.31) ||
        Object.values(s.water.cells).some((q) => distance(p, q) < r) ||
        [
          s.pencil,
          s.eraser,
          s.water.cup,
          s.water.cap,
          s.water.paper,
          s.water.ruler,
          s.pending?.pose,
          s.water.rulerPending,
        ].some((q) => q && q !== at && distance(p, q) < r + 1.27)
      )
        continue
      if (extra(id) ? canPlace(s, id, p) : valid(s, id, p)) return p
    }
  return null
}
export function retrieve(m: Request, p: Pose, command: (i: Intent) => void) {
  const id = m.id
  if (extra(id)) {
    command({ type: 'liftTool', id })
    command({ type: 'putTool', id, pose: p })
  } else if (id === 'cookie') command({ type: 'refeed', index: m.index, at: p })
  else command({ type: 'place', id, pose: p })
}
export const locationHint = (p: Point) =>
  p.x > 7 ? '书本附近的干地' : p.x < -6 ? '田边的干地' : p.z > 0 ? '村庄后方的空地' : '村庄前方的空地'

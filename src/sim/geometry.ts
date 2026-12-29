// All positions are in desk coordinates. The nominal 18 H centreline starts at the village.
import { LAND, ROAD_ANGLE, along } from '../contract'
import { inSun } from '../hydro'
import { TABLE } from '../night'
import type { Bridge, Point, Pose, State, Tool } from '../contract'

export const EPS = 1e-8
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.z - a.z)
export const mix = (a: Point, b: Point, t: number) => ({
  x: a.x + (b.x - a.x) * t,
  z: a.z + (b.z - a.z) * t,
})
export const heading = (a: Point, b: Point) => Math.atan2(b.z - a.z, b.x - a.x)
export const point = (p: Point) => ({ x: p.x, z: p.z })
export const pose = (p: Pose) => ({ ...point(p), angle: p.angle })
export const axis = (p: Pose, x: number, z = 0) => ({
  x: p.x + x * Math.cos(p.angle) - z * Math.sin(p.angle),
  z: p.z + x * Math.sin(p.angle) + z * Math.cos(p.angle),
})
export function local(p: Pose, q: Point): Point {
  const dx = q.x - p.x,
    dz = q.z - p.z,
    c = Math.cos(p.angle),
    d = Math.sin(p.angle)
  return { x: dx * c + dz * d, z: dz * c - dx * d }
}
const road = { ...LAND.village, angle: ROAD_ANGLE }
export const coords = (q: Point) => local(road, q)
const dryStage = (s: number) => ({ ...along(s), angle: ROAD_ANGLE })
export const initialPencil = { x: 3.4, z: -7.1, angle: 0 }
export const initialEraser = { x: -6.6, z: 6.65, angle: 0 }
export function bridgePose(offsetAngle = 0): Pose {
  const angle = ROAD_ANGLE + offsetAngle
  // The usable portion runs from -3 to +3.5 in the 8 H object's local frame.
  return { ...axis({ ...along(7), angle }, -0.25), angle }
}

interface Rect extends Pose {
  hx: number
  hz: number
}
const rect = (p: Pose, hx: number, hz: number): Rect => ({ ...pose(p), hx, hz })
const solid = (p: Point, hx: number, hz: number) => rect({ ...p, angle: 0 }, hx, hz)
const toolBox = (id: Tool, p: Pose) => (id === 'pencil' ? rect(p, 4, 0.55) : rect(p, 0.8, 0.7))
const eraserTop = (p: Pose) => rect(p, 0.7, 0.6)
const banks = [rect(dryStage(3.825), 0.675, 2.2), rect(dryStage(10.175), 0.675, 2.2)]
function structures(s: State) {
  const n = s.night
  const result = n.homes.map((p) => rect(p, 1.2, 1.2))
  for (const b of [n.station, n.granary]) if (b.done >= 0) result.push(rect(b.pose, 1.18, 1.12))
  return result
}
const book = solid(LAND.book, 3.35, 2.2)
const tin = solid({ x: 16.3, z: 9.2 }, 2, 1.9)
const fixed = [book, tin]
function inside(r: Rect, p: Point, pad = 0) {
  const q = local(r, p)
  return Math.abs(q.x) <= r.hx + pad + EPS && Math.abs(q.z) <= r.hz + pad + EPS
}
function touches(r: Rect, p: Point, radius: number) {
  const q = local(r, p)
  return Math.hypot(Math.max(0, Math.abs(q.x) - r.hx), Math.max(0, Math.abs(q.z) - r.hz)) < radius - EPS
}
function overlap(a: Rect, b: Rect) {
  const c = Math.abs(Math.cos(a.angle - b.angle)),
    d = Math.abs(Math.sin(a.angle - b.angle))
  const ab = local(a, b),
    ba = local(b, a)
  return (
    Math.abs(ab.x) < a.hx + b.hx * c + b.hz * d - EPS &&
    Math.abs(ab.z) < a.hz + b.hz * c + b.hx * d - EPS &&
    Math.abs(ba.x) < b.hx + a.hx * c + a.hz * d - EPS &&
    Math.abs(ba.z) < b.hz + a.hz * c + a.hx * d - EPS
  )
}
export function wet(at: Point, margin = 0) {
  const q = coords(at)
  return (
    Math.hypot(Math.max(0, Math.abs(q.x - 7) - 1.2), Math.max(0, Math.abs(q.z) - 2.2)) <
    1.3 + margin - EPS
  )
}
export function valid(s: State, id: Tool | 'cookie', p: Pose) {
  if (![p.x, p.z, p.angle].every(Number.isFinite)) return false
  const box = id === 'cookie' ? rect(p, 0.32, 0.26) : toolBox(id, p)
  if (!inside(solid({ x: 0, z: 0 }, LAND.width / 2, LAND.depth / 2), p)) return false
  for (const sign of [-1, 1])
    for (const side of [-1, 1]) {
      const corner = axis(box, sign * box.hx, side * box.hz)
      if (Math.abs(corner.x) > LAND.width / 2 || Math.abs(corner.z) > LAND.depth / 2) return false
    }
  if (
    fixed.some((r) => overlap(box, r)) ||
    structures(s).some((r) => overlap(box, r)) ||
    (s.night.setup > 0 && overlap(box, solid(TABLE, 2.2, 1.15))) ||
    touches(box, LAND.lamp, 1.5) ||
    touches(box, s.water.cup, 1.8) ||
    touches(box, s.water.cap, 1.07)
  )
    return false
  if (id === 'cookie') return !wet(p, 0.32)
  if (touches(box, LAND.altar, 0.55)) return false
  if (
    Object.values(s.people).some((actor) => touches(box, actor, 0.21)) ||
    overlap(box, rect(s.cart, 0.87, 0.35))
  )
    return false
  if (s.lamps.some((lamp) => touches(box, lamp, 0.13))) return false
  const pen = id === 'pencil' ? p : s.pencil
  const rubber = id === 'eraser' ? p : s.eraser
  if (overlap(toolBox('pencil', pen), toolBox('eraser', rubber))) {
    // The sole permitted stacking arrangement is a pencil on a dry eraser.
    return (
      banks.some((bank) => inside(bank, rubber)) && !wet(rubber) && evaluate(s, pen, rubber).supported
    )
  }
  return true
}

// Clip a segment against a rotated rectangle using two independent slab intervals.
function clip(a: Point, b: Point, area: Rect): [number, number] | null {
  const p = local(area, a),
    q = local(area, b)
  let lo = 0,
    hi = 1
  for (const [x, v, h] of [
    [p.x, q.x - p.x, area.hx],
    [p.z, q.z - p.z, area.hz],
  ]) {
    if (Math.abs(v) < EPS) {
      if (Math.abs(x) > h + EPS) return null
    } else {
      const u = (-h - x) / v,
        w = (h - x) / v
      lo = Math.max(lo, Math.min(u, w))
      hi = Math.min(hi, Math.max(u, w))
      if (hi < lo - EPS) return null
    }
  }
  return [lo, hi]
}

// A 0.4 × 0.6 contact patch must fit in the support. Erode that support by the
// rotated patch, then intersect it with the admissible rectangle of patch centres.
function bears(surface: Rect, deck: Pose, end: number): boolean {
  const c = Math.abs(Math.cos(surface.angle - deck.angle))
  const d = Math.abs(Math.sin(surface.angle - deck.angle))
  const target = rect(surface, surface.hx - 0.2 * c - 0.3 * d, surface.hz - 0.2 * d - 0.3 * c)
  if (target.hx < -EPS || target.hz < -EPS) return false
  // Conservative flat underside of the six-sided pencil is 0.90 H wide.
  const centres = rect({ ...axis(deck, end * 1.625), angle: deck.angle }, 1.425, 0.15)
  return overlap({ ...target, hx: target.hx + 4 * EPS, hz: target.hz + 4 * EPS }, centres)
}
function deckPose(pencil: Pose) {
  const angle = pencil.angle + (Math.cos(pencil.angle - ROAD_ANGLE) < 0 ? Math.PI : 0)
  return { ...axis(pencil, 0.25), angle }
}

// Find the obstruction's actual cross-section at an entrance. Only the portion
// of the eraser overlapping the approach counts, even when rotated.
function aperture(deck: Pose, eraser: Pose) {
  const r = toolBox('eraser', eraser)
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, z]) => local(deck, axis(r, x * r.hx, z * r.hz)))
  let lo = Infinity,
    hi = -Infinity
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4]
    const segment = clip(a, b, solid({ x: 0, z: 0 }, 5.05, 10))
    if (segment)
      for (const t of segment) {
        const z = a.z + (b.z - a.z) * t
        lo = Math.min(lo, z)
        hi = Math.max(hi, z)
      }
  }
  return clamp(Math.max(lo + 0.45, 0.45 - hi), 0, 0.9)
}

// Test both handles as the driver aligns the 1.8 H cart with the bridge.
// A rectangle alone at either endpoint of a turn would miss the swept corners.
function turnsFit(deck: Pose, eraser: Pose) {
  const obstacle = toolBox('eraser', eraser)
  for (const end of [-1, 1]) {
    const pivot = axis(deck, 4.15 * end)
    if (distance(pivot, eraser) > 2.1) continue
    const approach = end === -1 ? heading(LAND.village, pivot) : heading(pivot, along(18))
    const diff = approach - deck.angle
    const delta = Math.atan2(Math.sin(diff), Math.cos(diff))
    const steps = Math.max(1, Math.ceil((Math.abs(delta) * 90) / Math.PI))
    for (let i = 0; i <= steps; i++) {
      const body = rect({ ...pivot, angle: deck.angle + (delta * i) / steps }, 0.9, 0.35)
      if (overlap(body, obstacle)) return false
    }
  }
  return true
}
export function evaluate(s: State, pencil: Pose, eraser: Pose): Bridge {
  const deck = deckPose(pencil),
    from = axis(deck, -3.25),
    to = axis(deck, 3.25)
  const lengths = banks.map((b) => {
    const crossing = clip(from, to, b)
    return crossing ? Math.max(0, (crossing[1] - crossing[0]) * 6.5) : 0
  })
  const [near, far] = lengths
  const top = eraserTop(eraser)
  const pads = banks.map((b, i) => inside(b, eraser) && !wet(eraser) && bears(top, deck, i ? 1 : -1))
  const supported = pads.some(Boolean)
  const stable = banks.every((b, i) => lengths[i] + EPS >= 0.4 && bears(b, deck, i ? 1 : -1))
  const rise = s.runtime.roadRise
  const heights = [s.seed === 'support' ? -rise - 0.2 : -rise, -rise].map(
    (y, i) => y + 0.3 + (pads[i] ? 0.2 : 0),
  )
  const step = Math.max(...heights.map(Math.abs))
  const slope = (Math.atan2(Math.abs(heights[0] - heights[1]), 6.5) * 180) / Math.PI
  const width = supported ? 0.9 : aperture(deck, eraser)
  const foot = stable && width + EPS >= 0.6 && step <= 0.12 + EPS && slope <= 20 + EPS
  const cart =
    foot &&
    width + EPS >= 0.8 &&
    step <= 0.06 + EPS &&
    slope <= 12 + EPS &&
    (supported || turnsFit(deck, eraser))
  const reason = !stable
    ? '桥端搭接不足'
    : width < 0.8 - EPS
      ? '入口过窄'
      : step > 0.06 + EPS
        ? '入口高差过大'
        : slope > 12 + EPS
          ? '坡面过陡'
          : !cart
            ? '车把转不过入口'
            : ''
  return { stable, supported, foot, cart, near, far, step, width, slope, reason, from, to }
}

export function toolHeights(s: State, id: Tool) {
  const rise = s.runtime.roadRise
  if (id === 'eraser') {
    const bank = banks.findIndex((b) => inside(b, s.eraser))
    return {
      bottom:
        bank === 0 && s.seed === 'support' ? -rise - 0.2 : bank >= 0 ? -rise : wet(s.eraser) ? -0.6 : 0,
      tilt: 0,
    }
  }
  const b = s.bridge
  const reverse = Math.cos(s.pencil.angle - ROAD_ANGLE) < 0 ? -1 : 1
  if (b.stable) {
    const pad = b.supported ? (coords(s.eraser).x < 7 ? 0 : 1) : -1
    const near = (s.seed === 'support' ? -rise - 0.2 : -rise) + (pad === 0 ? 0.2 : 0)
    const far = -rise + (pad === 1 ? 0.2 : 0)
    return {
      bottom: (near + far) / 2 - (0.25 * reverse * (far - near)) / 6.5,
      tilt: Math.atan2(reverse * (far - near), 6.5),
    }
  }
  if (!wet(axis(s.pencil, 0.25))) return { bottom: 0, tilt: 0 }
  const t = clamp((s.tick - s.runtime.settledSince) / 10, 0, 1)
  const side = b.near >= b.far ? -1 : 1
  return { bottom: -0.26 - 0.25 * t, tilt: reverse * side * 0.085 * t }
}

export function ground(s: State, at: Point) {
  if (s.runtime.farm.path?.lane === 'ruler' && inside(rect(s.water.ruler, 2, 0.625), at)) return 0.05
  if (!s.bridge.stable || !inside(rect(deckPose(s.pencil), 3.25, 0.55), at)) return 0
  const { bottom, tilt } = toolHeights(s, 'pencil')
  return bottom + 0.3 + local(s.pencil, at).x * Math.tan(tilt)
}

export const lampOrigin = { x: 7.7, z: 6.4 }
const occluders = [
  // The broad walls end below the tapered roof. An opaque box up to the
  // ridge would shadow the first bed even with the lamp centred on it.
  { area: book, h: 1 },
  { area: tin, h: 1.6 },
  { area: solid(LAND.lamp, 1.35, 1.35), h: 0.42 },
]
function visible(s: State, source: Point, height: number, p: Point) {
  for (const body of structures(s)) {
    if (
      Math.min(source.x, p.x) > body.x + 1.7 ||
      Math.max(source.x, p.x) < body.x - 1.7 ||
      Math.min(source.z, p.z) > body.z + 1.7 ||
      Math.max(source.z, p.z) < body.z - 1.7
    )
      continue
    const span = clip(source, p, body)
    if (!span) continue
    if ((1 - span[1]) * height < 1.55) return false
    const roof = clip(source, p, rect(body, 0.46, 0.42))
    if (roof && (1 - roof[1]) * height < 2.65) return false
  }
  for (const { area, h } of occluders) {
    if (
      Math.min(source.x, p.x) > area.x + area.hx ||
      Math.max(source.x, p.x) < area.x - area.hx ||
      Math.min(source.z, p.z) > area.z + area.hz ||
      Math.max(source.z, p.z) < area.z - area.hz
    )
      continue
    const span = clip(source, p, area)
    if (span && (1 - span[1]) * height < h) return false
  }
  return true
}
export function lightOnly(s: State, at: Point) {
  if (!s.on || distance(s.light, at) > 10 + EPS || !visible(s, lampOrigin, 4.8, at)) return false
  if (s.water.held === 'cup') return true
  const hit = clip(lampOrigin, at, solid(s.water.cup, 1.65, 1.65))
  return !hit || 4.8 * (1 - hit[1]) >= 3.9
}
export function localLight(s: State, at: Point) {
  return s.lamps.some((l) => distance(l, at) <= 4 + EPS && visible(s, l, 1, at))
}
export const lit = (s: State, at: Point) => localLight(s, at) || lightOnly(s, at) || inSun(s, at)

export function blockedAt(s: State, p: Pose) {
  const swept = rect(p, 0.9, 0.35)
  return overlap(swept, toolBox('eraser', s.eraser)) || overlap(swept, toolBox('pencil', s.pencil))
}

import { ROAD_ANGLE, along } from '../contract'
import type { Intent, Point, Pose, State, Tool } from '../contract'
import { handleWater } from '../water'
import { housingCommand } from '../housing'
import { giftCommand } from './feast'
import { needsFood, reserve, reserved } from './town'
import { crossing } from './farm'
import {
  EPS,
  axis,
  coords,
  distance,
  evaluate,
  heading,
  lit,
  mix,
  point,
  pose,
  valid,
  wet,
} from './geometry'
import { act, carrierPose, makeRoute, onBridge, record, routePoint, walk, withCargo } from './state'

// The road stays intact until the last user has cleared the entire usable span.
export const halfLength = (s: State) => (s.runtime.mode === 'cart' ? 0.9 : 0.3)
export const speed = (s: State) =>
  s.runtime.mode === 'cart' ? (withCargo(s) ? 0.05 : 0.06) : withCargo(s) ? 0.06 : 0.075
export const carrying = (s: State) =>
  s.runtime.mode === 'cart' ? 'push' : withCargo(s) ? 'carry' : 'walk'

export function roadLit(s: State) {
  const r = s.runtime
  if (r.illuminated === null) {
    const count = Math.ceil(r.route.length / 0.05)
    r.illuminated = true
    for (let i = 0; i <= count; i++) {
      const d = (i * r.route.length) / count
      if (!lit(s, routePoint(r.route, d))) {
        r.darkAt = d
        r.illuminated = false
        break
      }
    }
  }
  return r.illuminated
}

export function collectible(s: State, gift: Point) {
  const q = coords(gift)
  return (
    q.x <= 4.5 ||
    (!wet(gift, 0.3) && (Math.abs(q.z) > 3.8 || (s.bridge.foot && !s.runtime.closed && roadLit(s))))
  )
}

function commit(s: State, id: Tool, where: Pose) {
  const r = s.runtime
  const old = r.route,
    p = s.cart.distance
  s[id] = pose(where)
  s.bridge = evaluate(s, s.pencil, s.eraser)
  r.route = makeRoute(s.bridge)
  // A waiting carrier on the far side keeps their distance to the box.
  if (p > old.exit || r.phase === 'load')
    s.cart.distance = Math.max(0, r.route.length - (old.length - p))
  r.settledSince = s.tick
  r.illuminated = null
  r.lastResult = s.tick
  const b = s.bridge
  record(s, 'place', id === 'pencil' ? '放下黄铅笔' : '放下扁橡皮', {
    id,
    pose: pose(where),
    bridge: { ...b },
    reason: b.reason,
  })
}

function cancel(s: State) {
  if (!s.pending) return
  record(s, 'cancel', '保留原桥，人车从当前位置继续', { id: s.pending.id })
  s.pending = null
  s.runtime.evac = s.runtime.lampEvac = null
  s.runtime.town.bunBank = null
}
export function targetBank(s: State, d: number, half: number, returning: boolean) {
  const r = s.runtime.route,
    near = r.entry - half,
    far = r.exit + half
  return d < (near + far) / 2 - EPS || (returning && Math.abs(d * 2 - near - far) < EPS) ? near : far
}
function place(s: State, id: Tool, where: Pose) {
  if (!valid(s, id, where)) {
    record(s, 'rejected', '落点冲突，保留原物', { id, pose: pose(where) })
    return
  }
  const c = s.cart,
    r = s.runtime
  const next = evaluate(s, id === 'pencil' ? where : s.pencil, id === 'eraser' ? where : s.eraser)
  const movingRoad =
    id === 'pencil' ||
    s.bridge.supported ||
    next.supported ||
    (s.bridge.cart && !next.cart) ||
    (s.bridge.foot && !next.foot)
  if (movingRoad && s.bridge.stable) {
    if ((r.phase === 'out' || r.phase === 'back') && onBridge(s, c.distance, halfLength(s)))
      r.evac = targetBank(s, c.distance, halfLength(s), r.phase === 'back')
    // The assistant can stand clear at either lamp post. Retreat cannot erase
    // the first installation or count it again when she resumes the crossing.
    if (r.relay > 160 && r.relay < 280) r.lampEvac = r.relay < 220 ? 160 : 280
    if (r.town.bunReturn > 0 && onBridge(s, r.town.bunReturn, 1.45))
      r.town.bunBank = targetBank(s, r.town.bunReturn, 1.45, true)
    if (r.evac !== null || r.lampEvac !== null || r.town.bunBank !== null || crossing(s, 'pencil')) {
      s.pending = { id, pose: pose(where) }
      record(s, 'pending', '拦住两岸，等桥面腾空', {
        id,
        pose: pose(where),
        cartTarget: r.evac,
        lampTarget: r.lampEvac,
      })
      return
    }
  }
  commit(s, id, where)
}
export function evacuate(s: State) {
  if (!s.pending) return
  const r = s.runtime,
    c = s.cart
  act(s, 'artisan', 'point', ROAD_ANGLE)
  s.wait = '等人车离开桥面'
  if (r.evac !== null) {
    const diff = r.evac - c.distance,
      delta = Math.min(Math.abs(diff), speed(s))
    c.distance += Math.sign(diff) * delta
    c.moved += delta
    carrierPose(s, carrying(s))
    if (Math.abs(c.distance - r.evac) < EPS) {
      c.distance = r.evac
      r.evac = null
    }
  }
  if (r.lampEvac !== null) {
    r.relay += Math.sign(r.lampEvac - r.relay)
    lampWalk(s)
    if (r.relay === r.lampEvac) r.lampEvac = null
  }
  if (r.evac !== null || r.lampEvac !== null || r.town.bunBank !== null || crossing(s, 'pencil')) return
  const { id, pose: where } = s.pending
  s.pending = null
  if (valid(s, id, where)) {
    record(s, 'evacuated', '桥面已清空，落点复查通过', { id })
    commit(s, id, where)
  } else record(s, 'rejected', '落点被占，恢复通行', { id })
}

// Place posts on the dry shoulders. Measure longitudinally along the road,
// even if an oblique bridge makes the actual journey longer than 18 H.
function peg(s: State, d: number) {
  const from = coords(s.bridge.from),
    to = coords(s.bridge.to)
  if (d > 11 || !s.bridge.stable) return along(d, -0.92)
  const z = from.z + ((to.z - from.z) * (d - from.x)) / (to.x - from.x)
  // Choose the inside shoulder at a bend to keep the first post in range.
  return along(d, z + (z < -0.6 ? 0.92 : -0.92))
}
function relayDistance(s: State) {
  const t = s.runtime.relay
  if (t <= 160) return Math.min(3.6, t * 0.06)
  if (t <= 400) return Math.min(10.8, 3.6 + (t - 160) * 0.06)
  return Math.min(16.8, 10.8 + (t - 400) * 0.06)
}
function lampWalk(s: State) {
  const t = s.runtime.relay,
    d = relayDistance(s)
  const p = routePoint(s.runtime.route, d)
  const placing = (t >= 60 && t <= 160) || (t >= 280 && t <= 400) || t >= 500
  // The travelling helper crosses on the deck and steps to the roadside at each post.
  const offset = t > 160 && t < 280 ? -1.3 * Math.max(0, 1 - Math.min(t - 160, 280 - t) / 12) : -1.3
  Object.assign(
    s.people.bun,
    t <= 60 ? mix(along(1.1, -1), along(3.6, -1.3), t / 60) : axis(p, 0, offset),
  )
  act(s, 'bun', placing ? 'place' : 'lit', placing ? p.angle + Math.PI / 2 : p.angle)
  if (t <= 160) {
    Object.assign(
      s.people.artisan,
      t <= 60 ? mix(along(0.6, 1.2), along(3.6, 1.2), t / 60) : axis(p, 0, 1.2),
    )
    act(s, 'artisan', placing ? 'place' : 'lit', placing ? p.angle - Math.PI / 2 : p.angle)
  } else if (!s.runtime.town.builder && !reserved(s, 'artisan')) {
    if (walk(s, 'artisan', along(2.2, 1.55)))
      act(s, 'artisan', 'point', heading(s.people.artisan, s.people.bun))
  }
}
export function relay(s: State) {
  const r = s.runtime
  if (r.relay >= 600 || r.signal < 0 || s.pending || s.station !== 'none') return
  if (!r.relay && s.night.invited >= 0 && !s.on && !needsFood(s)) return
  if (!r.relay && (reserved(s, 'bun') || reserved(s, 'artisan'))) return
  if (!r.relay && roadLit(s)) {
    if (!r.town.builder && s.night.invited < 0)
      act(s, 'artisan', 'lit', heading(s.people.artisan, s.light))
    return
  }
  if (!r.relay && s.night.granary.done >= 0) {
    // The mason may be at the granary, away from the first dark stretch.
    const a = along(0.6, 1.2),
      b = along(1.1, -1)
    if (r.town.toRelay === 0) {
      r.town.toRelay = Math.ceil(
        Math.max(6, distance(s.people.artisan, a), distance(s.people.bun, b)) / 0.075,
      )
      record(s, 'toRelay', '从仓门走到近岸，交接架灯', { duration: r.town.toRelay })
    }
    if (r.town.toRelay > 0) {
      reserve(s, 'artisan', 'toRelay')
      reserve(s, 'bun', 'toRelay')
      if (walk(s, 'artisan', a)) act(s, 'artisan', 'lit', heading(a, b))
      if (walk(s, 'bun', b)) act(s, 'bun', 'inspect', heading(b, a))
      if (--r.town.toRelay === 0) r.town.toRelay = -1
      return
    }
  }
  if (r.relay >= 160 && r.relay < 280 && (!s.bridge.foot || r.closed)) return
  if (r.relay === 160 && (crossing(s, 'pencil') || onBridge(s, s.cart.distance, halfLength(s)))) return
  r.relay++
  lampWalk(s)
  const i = [160, 400, 600].indexOf(r.relay)
  if (i >= 0) {
    const at = peg(s, [3.6, 10.8, 16.8][i])
    s.lamps.push(at)
    r.illuminated = null
    record(s, 'lamp', '第' + (i + 1) + '盏村灯架好', { at, index: i + 1, actor: i ? 'bun' : 'artisan' })
    if (i === 2) act(s, 'bun', 'point', ROAD_ANGLE + Math.PI)
  }
}
export function dispatch(s: State, cmd: Intent) {
  const before = s.log.length
  applyIntent(s, cmd)
  const e = s.runtime.emergency,
    event = s.log.length > before ? s.log.at(-1) : null
  if (event?.kind === 'putTool' && event.id === 'paper') e.aidPaper = s.tick
  if (event?.kind === 'place' && event.id === 'pencil') e.aidPen = s.tick
  if (event?.kind === 'tilt' && event.on) e.waterAction = s.tick
  if (s.runtime.town.seated && s.log.length > before && s.log.at(-1)?.kind !== 'rejected')
    s.runtime.town.seated = false
}
function applyIntent(s: State, cmd: Intent) {
  if (housingCommand(s, cmd) || giftCommand(s, cmd)) return
  if (
    (cmd.type === 'liftTool' && cmd.id === 'cup') ||
    (cmd.type === 'dropTool' && s.water.held === 'cup')
  )
    s.runtime.illuminated = null
  if (handleWater(s, cmd)) return
  const r = s.runtime
  switch (cmd.type) {
    case 'place':
      cancel(s)
      place(s, cmd.id, cmd.pose)
      break
    case 'cancel':
      cancel(s)
      break
    case 'aim':
      if (!Number.isFinite(cmd.at.x) || !Number.isFinite(cmd.at.z)) return
      if (distance(cmd.at, s.light) < EPS) return
      s.light = point(cmd.at)
      r.illuminated = null
      r.lastResult = s.tick
      record(s, 'aim', '转动灯头', { at: point(cmd.at) })
      break
    case 'switch':
      s.on = !s.on
      r.illuminated = null
      record(s, 'switch', s.on ? '开灯' : '关灯', { on: s.on })
      break
    case 'feed':
    case 'refeed':
      if (!valid(s, 'cookie', { ...cmd.at, angle: 0 })) return
      if (cmd.type === 'feed') {
        s.gifts.push(point(cmd.at))
        r.giftIds.push(++s.pieces)
        record(s, 'feed', '掰下一块饼干，等村民接取', { at: point(cmd.at), piece: s.pieces })
      } else if (cmd.type === 'refeed' && s.gifts[cmd.index]) {
        s.gifts[cmd.index] = point(cmd.at)
        record(s, 'refeed', '移动原饼干', { at: point(cmd.at), piece: r.giftIds[cmd.index] })
      }
      break
    case 'pray':
      if (!s.prayer || s.tick - s.replay < (s.prayer === 8 ? 120 : 80)) return
      s.replay = s.tick
      r.prompt = Math.min(r.prompt || Infinity, s.tick + 160)
      record(s, 'pray', '重看尚未解决的求助', { prayer: s.prayer, part: r.emergency.replay || 'single' })
      break
    case 'handover': {
      if (s.runtime.emergency.transfer >= 0) return
      if (
        r.hand ||
        r.mode !== 'cart' ||
        s.pending ||
        !['out', 'load', 'back', 'unload'].includes(r.phase) ||
        onBridge(s, s.cart.distance, 0.9)
      )
        return
      const next = s.cart.driver === 'driver' ? 'farmer' : 'driver'
      if (reserved(s, next) || s.runtime.town.working[next] === 'granaryTrial') return
      r.hand = { next, elapsed: 0 }
      record(s, 'handover', '原车停稳，等同伴接手', { next })
      break
    }
  }
}

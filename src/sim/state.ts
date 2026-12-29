import { LAND, ROAD_ANGLE, along } from '../contract'
import { initWater } from '../hydro'
import { initNight } from '../night'
import { initHazard } from '../hazard'
import { initEmergency, type Emergency } from './emergency'
import { initTown, type Town } from './town'
import { initFarm, type Farm } from './farm'
import type { ActorId, Bridge, Fact, Motion, Person, Point, Pose, Start, State } from '../contract'
import {
  axis,
  bridgePose,
  distance,
  EPS,
  evaluate,
  heading,
  initialEraser,
  initialPencil,
  mix,
  point,
} from './geometry'

export type Route = { a: Point; b: Point; entry: number; exit: number; length: number }
export type Stage = 'idle' | 'out' | 'load' | 'back' | 'unload' | 'trial' | 'passed'
interface Runtime {
  ritual: { stopped: boolean; placed: boolean }
  emergency: Emergency
  town: Town
  farm: Farm
  cartLearned: boolean
  cartIndependent: boolean
  closed: boolean
  inspection: number
  drained: boolean
  floodTrip: number
  roadRise: number
  mode: 'cart' | 'foot'
  phase: Stage
  work: number
  foodOnBack: number
  hand: { next: ActorId; elapsed: number } | null
  holdsUntil: number
  relay: number
  signal: number
  shade: number
  stationSteps: number
  settledSince: number
  route: Route
  illuminated: boolean | null
  darkAt: number
  localRun: number
  lastBorrow: number
  evac: number | null
  lampEvac: number | null
  giftIds: number[]
  giftInHand: number
  meal: number
  blocked: number
  prompt: number
  lastPrayer: number
  guide: number
  lastResult: number
  guessed: number
  unlit: boolean
  obstructed: boolean
}
declare module '../contract' {
  interface State {
    runtime: Runtime
  }
}

const facing = -Math.PI / 2
export const homes = {
  child: { x: LAND.altar.x, z: 0.155 },
  braids: { x: -2.88, z: -2.8 },
  farmer: { x: -3.86, z: -2.12 },
  artisan: { x: 0.72, z: -2.09 },
  bun: { x: -0.05, z: -0.9 },
  driver: along(-0.66),
}
const person = (id: ActorId, motion: Motion, angle = facing): Person => ({
  ...homes[id],
  id,
  angle,
  motion,
  since: 0,
})
export function create(seed: Start = 'normal'): State {
  const s: State = {
    night: initNight(),
    hazard: initHazard(),
    water: initWater(),
    tick: 0,
    seed,
    pencil: seed === 'normal' ? { ...initialPencil } : bridgePose(),
    eraser:
      seed === 'normal'
        ? { ...initialEraser }
        : { ...(seed === 'support' ? along(3.8) : along(1.95, -0.9)), angle: ROAD_ANGLE },
    light: point(LAND.field),
    on: true,
    bridge: {} as Bridge,
    cart: {
      ...LAND.village,
      angle: ROAD_ANGLE,
      phase: 'idle',
      trip: 0,
      distance: 0,
      food: 0,
      driver: 'driver',
      borrowed: false,
      moved: 0,
    },
    people: {
      child: person('child', 'dish'),
      braids: person('braids', 'basket'),
      farmer: person('farmer', 'hungry'),
      artisan: person('artisan', 'hungry'),
      bun: person('bun', 'idle'),
      driver: person('driver', 'idle', ROAD_ANGLE),
    },
    pending: null,
    gifts: [],
    pieces: 0,
    eaten: 0,
    aid: 0,
    stock: 0,
    lamps: [],
    learned: false,
    sun: false,
    independent: false,
    prayer: 1,
    replay: -100,
    station: 'none',
    wait: '',
    log: [],
    runtime: {
      ritual: { stopped: false, placed: false },
      town: initTown(),
      emergency: initEmergency(),
      farm: initFarm(),
      cartLearned: false,
      cartIndependent: false,
      closed: false,
      inspection: 0,
      drained: false,
      floodTrip: 0,
      roadRise: 0.26,
      mode: 'cart',
      phase: 'idle',
      work: 0,
      foodOnBack: 0,
      hand: null,
      holdsUntil: 0,
      relay: 0,
      signal: -1,
      shade: -100,
      stationSteps: 0,
      settledSince: 0,
      route: makeRoute(),
      illuminated: null,
      darkAt: 0,
      localRun: 0,
      lastBorrow: -1,
      evac: null,
      lampEvac: null,
      giftIds: [],
      giftInHand: 0,
      meal: -100,
      blocked: 0,
      prompt: 0,
      lastPrayer: 0,
      guide: 0,
      lastResult: -100,
      guessed: -1000,
      unlit: false,
      obstructed: false,
    },
  }
  s.bridge = evaluate(s, s.pencil, s.eraser)
  s.runtime.route = makeRoute(s.bridge)
  s.wait = s.bridge.foot ? '前路缺光' : s.bridge.reason
  record(s, 'start', '黄帽子抱着空碟走向祭坛', { seed })
  return s
}
export function record(s: State, kind: string, detail: string, data: Partial<Fact> = {}) {
  const c = s.cart
  s.log.push({
    kind,
    step: s.tick,
    detail,
    trip: c.trip,
    cart: 1,
    driver: c.driver,
    phase: s.runtime.phase,
    mode: s.runtime.mode,
    distance: c.distance,
    food: c.food,
    back: s.runtime.foodOnBack,
    eaten: s.eaten,
    aid: s.aid,
    stock: s.stock,
    borrowed: c.borrowed,
    ...data,
  })
}
export function phase(s: State, stage: Stage) {
  const r = s.runtime
  r.phase = stage
  r.work = 0
  s.cart.phase = r.mode === 'foot' && stage !== 'idle' ? 'foot' : stage
}
export function act(s: State, id: ActorId, motion: Motion, angle?: number, restart = false) {
  const a = s.people[id]
  if (motion !== a.motion || restart) {
    a.motion = motion
    a.since = s.tick
  }
  if (angle !== undefined) a.angle = angle
}
export function walk(s: State, id: ActorId, target: Point, motion: Motion = 'walk', speed = 0.075) {
  const a = s.people[id],
    len = distance(a, target)
  if (len < EPS) return true
  act(s, id, motion, heading(a, target))
  Object.assign(a, len <= speed + EPS ? point(target) : mix(a, target, speed / len))
  return len <= speed + EPS
}

export function makeRoute(b?: Bridge): Route {
  // Leave a half-cart on each shore for aligning with a rotated bridge.
  if (!b?.stable) return { a: along(2.85), b: along(11.15), entry: 3.75, exit: 10.25, length: 18 }
  const angle = heading(b.from, b.to)
  const a = axis({ ...b.from, angle }, -0.9),
    end = axis({ ...b.to, angle }, 0.9)
  const entry = distance(LAND.village, a) + 0.9,
    exit = entry + 6.5
  return { a, b: end, entry, exit, length: exit + 0.9 + distance(end, along(18)) }
}
export function routePoint(route: Route, d: number): Pose {
  const entry = route.entry - 0.9,
    exit = route.exit + 0.9
  const [a, b, t] =
    d < entry
      ? [LAND.village, route.a, d / entry]
      : d < exit
        ? [route.a, route.b, (d - entry) / (exit - entry)]
        : [route.b, along(18), (d - exit) / (route.length - exit)]
  return { ...mix(a, b, t), angle: heading(a, b) }
}
export function cartPose(s: State, pose: Pose, motion: Motion) {
  const c = s.cart
  Object.assign(c, pose)
  const a = s.people[c.driver]
  Object.assign(a, axis(pose, -0.66))
  act(s, c.driver, motion, pose.angle)
}
export function carrierPose(s: State, motion: Motion) {
  const c = s.cart,
    r = s.runtime
  const p = routePoint(r.route, c.distance)
  if (r.phase === 'back' || r.phase === 'unload') p.angle += Math.PI
  if (r.mode === 'cart') cartPose(s, p, motion)
  else {
    Object.assign(s.people[c.driver], point(p))
    act(s, c.driver, motion, p.angle)
  }
}
export function withCargo(s: State) {
  return s.runtime.mode === 'cart' ? s.cart.food : s.runtime.foodOnBack
}
export function onBridge(s: State, d: number, extent: number) {
  const route = s.runtime.route
  return d > route.entry - extent + EPS && d < route.exit + extent - EPS
}

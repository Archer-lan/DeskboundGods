import { ROAD_ANGLE, along } from '../contract'
import type { ActorId, Point, Pose, State } from '../contract'
import { PLOTS, SHOAL, U, inSun } from '../hydro'
import {
  axis,
  coords,
  distance,
  EPS,
  heading,
  lightOnly,
  lit,
  local,
  localLight,
  mix,
  point,
} from './geometry'
import { act, onBridge, record, walk } from './state'
import { receipt } from './haul'
import { collectible } from './board'
import { reserved } from './town'

type Lane = 'dry' | 'shoal' | 'ruler' | 'pencil'
type WaterPath = { lane: Lane; points: Point[]; leg: number; crossing: boolean }
type Irrigation = 'idle' | 'out' | 'scoop' | 'back' | 'pour'
export interface Farm {
  carrier: ActorId
  claimed: Partial<Record<ActorId, boolean>>
  phase: Irrigation
  work: number
  field: number
  path: WaterPath | null
  source: Point | null
  routeHelp: boolean
  moved: boolean
  trip: number
  learned: boolean
  independent: boolean
  active: boolean
  wait: string
  stuck: number
  lastPour: number
  harvested: number
  supplied: number[]
  lastSource: (Point | null)[]
  supplyAt: number[]
  potential: number[]
  lastFull: number[]
}
export function initFarm(): Farm {
  return {
    carrier: 'braids',
    claimed: {},
    phase: 'idle',
    work: 0,
    field: -1,
    path: null,
    source: null,
    routeHelp: false,
    moved: false,
    trip: 0,
    learned: false,
    independent: false,
    active: false,
    wait: '',
    stuck: 0,
    lastPour: -100,
    harvested: 0,
    supplied: [0, 0],
    lastSource: [null, null],
    supplyAt: [-1, -1],
    potential: [0, 0],
    lastFull: [0, 0],
  }
}

// The ruler is 4 × 1.25 H. The shallows have a 3 H opening with a 1.5 H
// landing at either end. Require a centred 0.60 H strip of real bearing.
export function rulerBridge(_s: State, pose: Pose) {
  const sign = Math.cos(pose.angle - ROAD_ANGLE) >= 0 ? 1 : -1
  for (const end of [-1, 1]) {
    for (const lateral of [-0.3, 0.3]) {
      const q = local(SHOAL, axis(pose, 1.6 * sign * end, lateral))
      if (end * q.x < 1.5 - EPS || Math.abs(q.z) > 0.75 + EPS) return false
      const tip = local(SHOAL, axis(pose, 2 * sign * end, lateral))
      if (Math.abs(tip.z) > 0.75 + EPS) return false
    }
  }
  return true
}
export function crossing(s: State, lane: Lane) {
  const path = s.runtime.farm.path
  return !!(path?.crossing && path.lane === lane)
}
export const rulerBusy = (s: State) => crossing(s, 'ruler')
export const plotEdge = (i: number) => ({ x: PLOTS[i].x, z: PLOTS[i].z - 1.2 })
const farmerEdge = (i: number) => ({ ...plotEdge(i), x: PLOTS[i].x + 0.72 })
function capEdge(s: State) {
  const cap = s.water.cap
  const far = coords(cap).x >= 9.5
  const front = { x: cap.x, z: cap.z - 1.2 }
  if (front.z < -12.7 || (far && coords(front).x < 9.5)) return { x: cap.x, z: cap.z + 1.2 }
  return front
}
function span(s: State, lane: Lane): [Point, Point] {
  if (lane === 'pencil') return [s.runtime.route.a, s.runtime.route.b]
  if (lane === 'ruler') {
    const ruler = s.water.ruler,
      d = Math.cos(ruler.angle - ROAD_ANGLE) >= 0 ? 2 : -2
    return [axis(ruler, -d * 1.18), axis(ruler, d * 1.18)]
  }
  return [along(5.1, -3.42), along(8.9, -3.42)]
}
function open(s: State, lane: Lane) {
  const w = s.water
  if (lane === 'pencil') return !s.pending && !s.runtime.closed && s.bridge.foot
  if (lane === 'ruler') return !w.rulerPending && rulerBridge(s, w.ruler)
  if (lane === 'shoal') return w.shoal <= 0 && !rulerBridge(s, w.ruler)
  return true
}
function busy(s: State) {
  const r = s.runtime
  return (
    (r.relay > 160 && r.relay < 280) ||
    ((r.phase === 'out' || r.phase === 'back') &&
      onBridge(s, s.cart.distance, r.mode === 'cart' ? 0.9 : 0.3))
  )
}
function plan(s: State, from: Point, to: Point): WaterPath | null {
  const farA = coords(from).x > 7,
    farB = coords(to).x > 7
  if (farA === farB) return { lane: 'dry', points: [to], leg: 0, crossing: false }
  let best: WaterPath | null = null,
    length = Infinity
  for (const lane of ['pencil', 'ruler', 'shoal'] as const) {
    if (!open(s, lane)) continue
    const [left, right] = span(s, lane)
    const [near, far] = farA ? [right, left] : [left, right]
    const available = lane !== 'pencil' || !busy(s)
    const visible = lit(s, near) && lit(s, far) && lit(s, mix(near, far, 0.5))
    const cost =
      distance(from, near) +
      distance(near, far) +
      distance(far, to) +
      (available ? 0 : 20) +
      (visible ? 0 : 30)
    if (cost < length) {
      best = { lane, points: [near, far, to], leg: 0, crossing: false }
      length = cost
    }
  }
  return best
}

function ask(s: State, reason: string) {
  const f = s.runtime.farm
  f.wait = reason
  const target =
    reason === '缺光' ? s.light : reason === '缺水' ? PLOTS[Math.max(0, f.field)] : s.water.cap
  act(s, f.carrier, reason === '缺水' ? 'dry' : 'blocked', heading(s.people[f.carrier], target))
}
function prepare(s: State, field: number) {
  const f = s.runtime.farm,
    w = s.water
  f.field = field
  f.phase = w.bowl ? 'back' : 'out'
  f.path = null
  f.work = 0
  f.source = point(w.cap)
  if (!w.bowl) {
    f.trip++
    f.moved = f.routeHelp = false
    record(s, 'fetch', '出发取水', { worker: f.carrier, field, waterTrip: f.trip, source: f.source })
  }
}
function walkWater(s: State) {
  const w = s.water,
    f = s.runtime.farm,
    actor = s.people[f.carrier],
    i = f.field
  const home = plotEdge(i),
    dest = f.phase === 'back' ? home : capEdge(s)
  const full = w.bowl > 0
  const pace = full ? 0.06 : 0.075,
    motion = full ? 'water' : 'bowl'
  let path = f.path
  if (
    path?.crossing &&
    (!open(s, path.lane) ||
      (!full && (w.held === 'cap' || (f.source && distance(f.source, w.cap) > EPS))))
  ) {
    // A change to a supporting object takes effect only after both feet clear it.
    const [a, b] = path.points
    const to = distance(actor, a) <= distance(actor, b) ? a : b
    if (walk(s, f.carrier, to, motion, pace)) {
      record(s, 'waterClear', '端碗人已撤至岸边', { lane: path.lane, bowl: w.bowl, field: i })
      f.path = null
    }
    return
  }
  if (!full && (!w.capLeft || w.held === 'cap')) {
    f.path = null
    return ask(s, w.held === 'cap' ? '瓶盖未放稳' : '缺水')
  }
  if (!full && f.source && distance(f.source, w.cap) > EPS) {
    f.moved = true
    f.source = point(w.cap)
    path = f.path = null
  }
  if (path && !path.crossing && !open(s, path.lane)) path = f.path = null
  if (path && path.lane !== 'dry' && !path.crossing && path.leg < 2) {
    // Another route may have opened since the walker left the field. Keep a
    // committed crossing stable, but reassess a blocked approach immediately.
    const [a, b] = span(s, path.lane)
    const endpointsChanged =
      Math.min(distance(a, path.points[0]), distance(b, path.points[0])) > EPS ||
      Math.min(distance(a, path.points[1]), distance(b, path.points[1])) > EPS
    if (endpointsChanged || (path.lane === 'pencil' && busy(s)) || !lit(s, path.points[1])) {
      const replacement = plan(s, actor, dest)
      if (replacement?.lane !== path.lane || endpointsChanged) path = f.path = replacement
    }
  }
  if (!path) path = f.path = plan(s, actor, dest)
  if (!path) return ask(s, '取水路断了')
  const to = path.points[path.leg]
  if (path.lane !== 'dry' && path.leg === 1 && !path.crossing) {
    if (path.lane === 'pencil' && busy(s)) return ask(s, '等人车先过桥')
    if (!lit(s, to)) return ask(s, '缺光')
  }
  const d = distance(actor, to),
    next = d < pace ? to : mix(actor, to, pace / d)
  if (!lit(s, next)) return ask(s, '缺光')
  if (inSun(s, next) && !localLight(s, next) && !lightOnly(s, next)) f.routeHelp = true
  if (path.leg === 1 && !path.crossing) {
    path.crossing = true
    record(s, 'waterCross', full ? '端水过桥' : '空碗过桥', {
      lane: path.lane,
      bowl: w.bowl,
      waterTrip: f.trip,
      cartOnBridge: onBridge(s, s.cart.distance, 0.9),
    })
  }
  if (!walk(s, f.carrier, to, motion, pace)) return
  path.crossing = false
  if (++path.leg < path.points.length) return
  if (full && w.plots[i].water >= 2 * U) {
    f.phase = 'idle'
    f.path = null
    act(s, f.carrier, 'water', Math.PI / 2)
    return
  }
  f.phase = full ? 'pour' : 'scoop'
  f.path = null
  f.work = 0
  act(s, f.carrier, f.phase, heading(actor, full ? PLOTS[i] : w.cap))
}

function takeWater(s: State) {
  const w = s.water,
    f = s.runtime.farm,
    i = f.field,
    plot = w.plots[i]
  if (w.held === 'cap' || !f.source || distance(w.cap, f.source) > EPS || !w.capLeft) {
    f.phase = 'out'
    f.work = 0
    f.moved = true
    return ask(s, '瓶盖未放稳')
  }
  if (++f.work < 40) return
  const amount = Math.min(U, w.capLeft, 2 * U - plot.water)
  if (amount <= 0) {
    f.phase = 'idle'
    return
  }
  const old = f.lastSource[i]
  if (old && (distance(old, w.cap) > EPS || (w.capAdded > f.supplyAt[i] && f.potential[i] < 2 * U)))
    f.moved = true
  if (!old) f.potential[i] = plot.water + w.capLeft
  f.lastSource[i] = point(w.cap)
  f.supplyAt[i] = w.capAdded
  w.capLeft -= amount
  w.bowl = amount
  f.phase = 'back'
  f.work = 0
  act(s, f.carrier, 'water', heading(s.people[f.carrier], plotEdge(i)))
  record(s, 'scoop', '水从瓶盖移入碗中', { waterTrip: f.trip, field: i, cap: w.capLeft, bowl: w.bowl })
}

function pourWater(s: State) {
  const w = s.water,
    f = s.runtime.farm,
    i = f.field,
    plot = w.plots[i]
  if (++f.work < 40) return
  const amount = Math.max(0, Math.min(w.bowl, 2 * U - plot.water))
  // Water the player has already supplied cannot be delivered a second time.
  // Keep excess in the original bowl for another dry bed.
  if (amount) {
    plot.water += amount
    w.bowl -= amount
    f.supplied[i] += amount
    f.lastPour = s.tick
    if (f.moved || f.routeHelp) plot.assisted = true
    record(s, 'irrigate', '取来的水浇入田中', {
      waterTrip: f.trip,
      field: i,
      amount,
      moisture: plot.water,
      cap: w.capLeft,
      bowl: w.bowl,
      worker: f.carrier,
      help: f.moved || f.routeHelp,
    })
    if (!f.learned && !f.routeHelp && !f.moved) {
      f.learned = true
      if (!s.learned) s.sun = true
      s.learned = true
      record(s, 'waterLearned', '亲自送水浇田，掌握取水', {
        waterTrip: f.trip,
        field: i,
        worker: f.carrier,
      })
    }
    if (plot.water === 2 * U) record(s, 'irrigated', '田垄浇足', { field: i })
  }
  f.work = 0
  f.phase = 'idle'
  act(s, f.carrier, 'thanks', heading(s.people[f.carrier], s.people.farmer))
}

function harvest(s: State, i: number, who: ActorId) {
  const f = s.runtime.farm,
    w = s.water,
    p = w.plots[i]
  f.claimed[who] = true
  if (!walk(s, who, farmerEdge(i))) return
  act(
    s,
    who,
    p.harvest < 160 ? 'reap' : 'thresh',
    p.harvest < 160 ? Math.PI / 2 : heading(s.people[who], { x: -2.27, z: -2.22 }),
    p.harvest === 80,
  )
  if (++p.harvest < 300) return
  const independent = !p.assisted && f.supplied[i] >= 2 * U
  const cycle = ++p.cycles,
    batch = ++f.harvested
  w.consumed += p.water
  receipt(s, 7, 'plot', batch)
  record(s, 'harvest', independent ? '独立收成七份' : '协作收成七份', {
    field: i,
    cycle,
    batch,
    worker: who,
    independent,
    delivered: f.supplied[i],
    consumed: p.water,
    assisted: p.assisted,
  })
  if (independent) {
    if (!f.independent) record(s, 'farmIndependent', '首次独立农耕供粮', { field: i, cycle })
    f.independent = s.independent = s.sun = true
  }
  Object.assign(p, {
    first: false,
    planted: false,
    water: 0,
    growth: 0,
    harvest: 0,
    sow: 0,
    assisted: false,
  })
  f.lastSource[i] = null
  f.supplied[i] = 0
  f.lastFull[i] = 0
  act(s, who, 'thanks', heading(s.people[who], s.people[f.carrier]))
}

function tend(s: State) {
  const w = s.water,
    f = s.runtime.farm
  const worker = s.cart.driver === 'farmer' ? 'driver' : 'farmer'
  const free =
    s.runtime.hand?.next !== worker &&
    !reserved(s, worker) &&
    !(s.night.granary.start >= 0 && s.night.granary.progress < 360)
  let target = -1
  for (const [i, p] of w.plots.entries()) {
    if (!p.planted) continue
    const max = p.first ? 1200 : 1500
    if (p.growth >= max) {
      if (free && !f.claimed[worker]) harvest(s, i, worker)
      continue
    }
    if (target < 0 || p.growth > w.plots[target].growth) target = i
    if (p.water < 2 * U || f.lastFull[i] === s.tick) continue
    if (!lightOnly(s, PLOTS[i]) && !inSun(s, PLOTS[i])) {
      f.wait = '缺光'
      continue
    }
    if (!lightOnly(s, PLOTS[i])) p.assisted = true
    p.growth++
    if (p.growth === 1) record(s, 'growing', '幼苗恢复生长', { field: i })
    if (p.growth === max - 400) record(s, 'ear', '抽穗', { field: i })
    if (p.growth === max) record(s, 'ripe', '作物成熟', { field: i })
  }
  if (free && target >= 0 && !f.claimed[worker] && !atDinner(s)) {
    f.claimed[worker] = true
    if (walk(s, worker, farmerEdge(target))) {
      const motion =
        s.tick - f.lastPour < 36
          ? 'thanks'
          : f.wait === '缺光'
            ? 'point'
            : w.plots[target].water < 2 * U
              ? 'dry'
              : 'inspect'
      act(
        s,
        worker,
        motion,
        motion === 'thanks' ? heading(s.people[worker], s.people[f.carrier]) : Math.PI / 2,
      )
    }
  }
}

// Dry seedlings and unlit sprouts do not need an all-night watch. Leave
// unfinished irrigation in the carrier's hands until it can be put down.
function atDinner(s: State) {
  return s.night.invited >= 0 && (!s.on || s.night.review >= 0 || s.runtime.town.seated)
}

function chooseSow(s: State): number {
  const plots = s.water.plots,
    f = s.runtime.farm
  if (plots.some((p) => !p.planted && p.sow > 0)) return plots.findIndex((p) => !p.planted && p.sow > 0)
  const damp = plots.findIndex((p) => !p.planted && p.water > 0)
  if (damp >= 0) return damp
  if (!plots[1].planted && !plots[1].cycles && plots[0].first && plots[0].growth >= 800) return 1
  if (!plots.some((p) => p.planted) && (!f.independent || s.water.capLeft >= 2 * U))
    return plots[0].cycles <= plots[1].cycles ? 0 : 1
  return -1
}

function cultivate(s: State, sow: number) {
  const w = s.water,
    f = s.runtime.farm,
    who = f.carrier
  if (s.runtime.giftInHand || reserved(s, who)) return
  if (f.phase === 'idle') {
    if (s.gifts.some((at) => collectible(s, at)) && !w.bowl) return
    if (sow >= 0) {
      const p = w.plots[sow]
      f.claimed[who] = true
      if (!walk(s, who, plotEdge(sow))) return
      act(s, who, 'sow', Math.PI / 2)
      if (++p.sow === 300) {
        p.planted = true
        record(s, 'sown', '松土、下种、覆土完毕', { field: sow, worker: who })
      }
      return
    }
    const dry = w.plots.findIndex((p) => p.planted && p.water < 2 * U)
    if (dry >= 0 && (w.bowl || (w.capLeft > 0 && w.held !== 'cap'))) {
      prepare(s, dry)
    } else {
      if (dry >= 0 && !f.wait) f.wait = '缺水'
      if (w.bowl) {
        f.claimed[who] = true
        act(s, who, 'water', Math.PI / 2)
        return
      }
      if (w.plots[0].first && w.plots[0].growth > 0 && !w.plots[1].planted) {
        f.claimed[who] = true
        if (walk(s, who, plotEdge(1))) act(s, who, 'idle', Math.PI / 2)
      }
      return
    }
  }
  f.claimed[who] = true
  if (!w.bowl && w.plots[f.field].water >= 2 * U && !f.path?.crossing) {
    f.phase = 'idle'
    f.path = null
    f.work = 0
    return
  }
  if (f.phase === 'out' || f.phase === 'back') walkWater(s)
  else if (f.phase === 'scoop') takeWater(s)
  else if (f.phase === 'pour') pourWater(s)
}

export function farm(s: State) {
  const f = s.runtime.farm,
    w = s.water
  f.claimed = {}
  if (!f.active && !w.capLeft && !w.plots.some((p) => p.water > 0)) return
  f.active = true
  const previous = f.wait
  f.wait = ''
  const sow = chooseSow(s)
  tend(s)
  if (!atDinner(s) || f.phase !== 'idle' || w.bowl > 0) cultivate(s, sow)
  if (f.wait && f.wait !== previous)
    record(s, 'farmWait', f.wait, { field: f.field, bowl: w.bowl, cap: w.capLeft })
  f.stuck = f.wait ? (previous === f.wait ? f.stuck + 1 : 1) : 0
}

import { LAND, ROAD_ANGLE } from '../contract'
import { crossing } from './farm'
import { inSun } from '../hydro'
import { reserve, store } from './town'
import type { Pose, State } from '../contract'
import {
  axis,
  blockedAt,
  clamp,
  distance,
  EPS,
  heading,
  lit,
  lightOnly,
  localLight,
  mix,
  point,
  pose,
} from './geometry'
import { carrying, halfLength, roadLit, speed, targetBank } from './board'
import {
  act,
  carrierPose,
  cartPose,
  onBridge,
  phase,
  record,
  routePoint,
  walk,
  withCargo,
} from './state'

// Each receipt has one source, one owner and one final destination.
// The six portions in the first meal can come from more than one shipment.
export function receipt(s: State, n: number, source: 'gift' | 'trip' | 'plot', batch: number) {
  const eaten = Math.min(6 - s.eaten, n)
  s.eaten += eaten
  if (source === 'gift') s.aid += n - eaten
  else store(s, source, batch, n - eaten)
  record(
    s,
    source === 'gift' ? 'collect' : source === 'plot' ? 'grain' : 'unload',
    source === 'gift' ? '接回救济粮' : source === 'plot' ? '谷粒入篮' : '放稳一份粮',
    { source, batch, portions: n, served: eaten, stored: n - eaten },
  )
  if (eaten && s.eaten === 6) {
    s.runtime.meal = s.tick
    record(s, 'eat', '六人吃完第一餐')
  }
}

function transfer(s: State) {
  const r = s.runtime,
    c = s.cart,
    h = r.hand!
  const a = s.people[c.driver],
    b = s.people[h.next]
  s.wait = '等同伴接稳车把'
  act(s, c.driver, 'point', heading(a, b))
  if (distance(a, b) > 0.46) {
    walk(s, h.next, a)
    return
  }
  act(s, h.next, 'inspect', heading(b, a))
  if (++h.elapsed < 40) return
  const old = c.driver
  const before = point(a)
  Object.assign(a, point(b))
  Object.assign(b, before)
  act(s, old, 'idle', heading(a, b))
  c.driver = h.next
  r.hand = null
  carrierPose(s, r.phase === 'unload' ? 'unload' : r.phase === 'load' ? 'load' : 'push')
  record(s, 'transferred', '同伴接稳原车', { old, work: r.work })
}

function begin(s: State) {
  const c = s.cart,
    r = s.runtime
  if (s.tick <= r.holdsUntil) {
    s.wait = '车夫尚未到岗'
    return false
  }
  if (!s.bridge.foot || !roadLit(s)) {
    r.obstructed = !s.bridge.foot
    r.unlit = !r.obstructed
    s.wait = r.obstructed ? s.bridge.reason : '前路缺光'
    return false
  }
  if (s.night.invited >= 0) {
    const start = routePoint(r.route, 0)
    reserve(s, c.driver, 'returnToCart')
    if (!walk(s, c.driver, s.bridge.cart ? axis(s.cart, -0.66) : start)) return false
  }
  r.mode = s.bridge.cart ? 'cart' : 'foot'
  c.trip++
  c.distance = c.moved = r.localRun = 0
  c.borrowed = false
  r.lastBorrow = -1
  phase(s, 'out')
  record(s, 'leave', r.mode === 'cart' ? '推空车出发' : '入口只够背粮，一人出发', {
    fromStep: s.tick - 1,
  })
  return true
}

function credit(s: State, from: number, to: number, independent: boolean, sunlight: boolean) {
  const c = s.cart,
    r = s.runtime
  if (independent) {
    r.localRun += Math.abs(to - from)
    r.lastBorrow = -1
    return
  }
  r.localRun = 0
  c.borrowed = true
  const span = s.log[r.lastBorrow]
  const source = sunlight ? 'sunlight' : 'lamp'
  if (
    span?.kind === 'borrow' &&
    span.trip === c.trip &&
    span.driver === c.driver &&
    span.phase === r.phase &&
    span.source === source &&
    span.endStep === s.tick - 1
  ) {
    span.to = to
    span.endStep = s.tick
  } else {
    if (sunlight) record(s, 'sunHelp', '掌心日光补上暗段', { from, to })
    r.lastBorrow = s.log.length
    record(s, 'borrow', sunlight ? '此段实际借用掌心日光' : '此段缺村灯，实际借用台灯', {
      source,
      from,
      to,
      endStep: s.tick,
    })
  }
}

function arrive(s: State) {
  const r = s.runtime,
    c = s.cart
  const outbound = r.phase === 'out'
  phase(s, outbound ? 'load' : 'unload')
  carrierPose(s, outbound ? 'load' : 'unload')
  record(s, 'arrive', outbound ? '到达盒口' : '回到村口')
  // Merely crossing the short pool beside the village after retreating
  // from a dark bridge cannot demonstrate lighting the whole broken link.
  if (
    !r.cartLearned &&
    r.localRun > EPS &&
    s.lamps.length &&
    localLight(s, routePoint(r.route, c.distance)) &&
    roadLit({ ...s, on: false, runtime: { ...r, illuminated: null } })
  ) {
    if (!s.learned) s.sun = true
    r.cartLearned = s.learned = true
    act(s, 'bun', 'point', heading(s.people.bun, s.people[c.driver]))
    record(s, 'learned', '靠村灯通过原暗段，留下一束日光', { localRun: r.localRun })
  }
  if (!outbound && r.signal < 0 && c.borrowed) {
    r.signal = s.tick
    act(s, 'artisan', 'lit', heading(s.people.artisan, s.light))
    record(s, 'signal', '大胡子在开始卸货时举灯')
  }
}

function move(s: State) {
  const c = s.cart,
    r = s.runtime,
    forward = r.phase === 'out'
  const from = c.distance,
    to = clamp(from + (forward ? 1 : -1) * speed(s), 0, r.route.length)
  // A missing bridge requires extra room beyond the load-bearing section.
  // Otherwise the waiting handle would permanently block replacing the pencil.
  if (!s.bridge.stable) {
    const clear = halfLength(s) + 1.15
    const stop = forward ? r.route.entry - clear : r.route.exit + clear
    if (forward ? from < r.route.entry && to > stop : from > r.route.exit && to < stop) {
      r.obstructed = true
      s.wait = s.bridge.reason
      const delta = clamp(stop - from, -speed(s), speed(s))
      if (Math.abs(delta) > EPS) {
        c.distance += delta
        c.moved += Math.abs(delta)
        carrierPose(s, carrying(s))
      } else act(s, c.driver, 'wheel')
      return
    }
  }
  const approaching = onBridge(s, to, halfLength(s))
  if (approaching && crossing(s, 'pencil')) {
    s.wait = '让端碗人先过桥'
    act(s, c.driver, 'point')
    return
  }
  if (approaching && !(r.mode === 'cart' ? s.bridge.cart : s.bridge.foot)) {
    r.obstructed = true
    s.wait = s.bridge.reason
    act(s, c.driver, 'wheel')
    return
  }
  if (approaching && r.relay >= 160 && r.relay < 280 && !onBridge(s, from, halfLength(s))) {
    s.wait = '提灯人先过桥'
    act(s, c.driver, 'idle')
    return
  }
  // The trip keeps its previous contributions even after the lamp is restored.
  const start = routePoint(r.route, from),
    mid = routePoint(r.route, (from + to) / 2),
    end = routePoint(r.route, to)
  // A stopped trolley waits for a safe stopping point. The second post alone
  // lights part of the final approach but cannot get it all the way to the tin.
  const destination = forward ? r.route.length : 0
  const stopping = r.relay > 0 && r.relay < 600 && !lit(s, routePoint(r.route, destination))
  if (stopping || !lit(s, start) || !lit(s, mid) || !lit(s, end)) {
    // The lamp assistant cannot take the single lane while a trolley is stopped
    // on it. Guide it to the nearest shoulder without claiming a lit crossing.
    if (r.signal >= 0 && onBridge(s, from, halfLength(s))) {
      const target = targetBank(s, from, halfLength(s), !forward)
      const delta = Math.min(speed(s), Math.abs(target - from))
      c.distance += Math.sign(target - from) * delta
      c.moved += delta
      r.localRun = 0
      carrierPose(s, carrying(s))
      s.wait = '先让出桥面给提灯人'
      return
    }
    s.wait = '前路缺光'
    r.unlit = true
    act(s, c.driver, 'lamp')
    return
  }
  c.distance = Math.abs(to - r.route.length) < EPS ? r.route.length : to < EPS ? 0 : to
  c.moved += Math.abs(c.distance - from)
  if (approaching && r.floodTrip === c.trip && r.drained) {
    c.borrowed = true
    r.floodTrip = 0
    record(s, 'drainHelp', '退水后通行，保留临时帮助', { from, to })
  }
  const sunlight = [start, mid, end].some((p) => inSun(s, p) && !lightOnly(s, p) && !localLight(s, p))
  credit(s, from, c.distance, localLight(s, start) && localLight(s, mid) && localLight(s, end), sunlight)
  carrierPose(s, s.tick - r.shade < 22 ? 'shade' : carrying(s))
  if ((forward && c.distance === r.route.length) || (!forward && c.distance === 0)) arrive(s)
}
function load(s: State) {
  const c = s.cart,
    r = s.runtime
  const foot = r.mode === 'foot'
  act(s, c.driver, 'load')
  if (++r.work < (foot ? 60 : 30)) return
  r.work = 0
  if (foot) r.foodOnBack++
  else c.food++
  record(s, 'load', '取一份粮', { source: 'trip', batch: c.trip, ordinal: withCargo(s) })
  act(s, c.driver, 'load', undefined, true)
  if (withCargo(s) === (foot ? 1 : 6)) {
    phase(s, 'back')
    r.localRun = 0
    carrierPose(s, carrying(s))
  }
}
function unload(s: State) {
  const c = s.cart,
    r = s.runtime
  const foot = r.mode === 'foot'
  act(s, c.driver, 'unload')
  if (++r.work < (foot ? 60 : 20)) return
  r.work = 0
  if (foot) r.foodOnBack--
  else c.food--
  receipt(s, 1, 'trip', c.trip)
  if (withCargo(s)) {
    act(s, c.driver, 'unload', undefined, true)
    return
  }
  record(s, 'deliver', c.borrowed ? '整趟送达，曾借光' : '整趟送达，未借光')
  if (!c.borrowed) s.sun = true
  phase(s, 'idle')
  if (!c.borrowed && !r.cartIndependent) {
    r.cartIndependent = s.independent = s.sun = true
    s.station = 'mark'
    r.mode = 'cart'
    act(s, c.driver, 'point', heading(s.people[c.driver], LAND.station))
    record(s, 'independent', '首次独立供粮，商量驿站入口')
  } else {
    r.shade = s.tick
    act(s, c.driver, 'shade', ROAD_ANGLE)
  }
}

export function haul(s: State) {
  const r = s.runtime
  if (r.hand) return transfer(s)
  if (r.phase === 'idle' && !begin(s)) return
  if (r.phase === 'out' || r.phase === 'back') move(s)
  else if (r.phase === 'load') load(s)
  else if (r.phase === 'unload') unload(s)
}

const trialDirection = heading(LAND.village, LAND.station)
function trialPose(t: number): Pose {
  const a = trialDirection
  // Approach, pivot through the doorway, turn in the 2.4 H clear space and return.
  if (t <= 20) return { ...LAND.village, angle: ROAD_ANGLE + ((a - ROAD_ANGLE) * t) / 20 }
  if (t <= 80) return { ...mix(LAND.village, LAND.station, (t - 20) / 60), angle: a }
  if (t <= 140) return { ...LAND.station, angle: a + (Math.PI * (t - 80)) / 60 }
  return { ...mix(LAND.station, LAND.village, (t - 140) / 60), angle: a + Math.PI }
}
export function station(s: State) {
  const r = s.runtime
  if (s.station === 'passed') return
  const artisan = { x: LAND.station.x + 0.42, z: LAND.station.z + 1.42 }
  if (s.station === 'mark') {
    if (walk(s, 'artisan', artisan)) act(s, 'artisan', 'inspect', heading(artisan, LAND.station))
    if (++r.stationSteps < 160) return
    phase(s, 'trial')
    s.station = 'trial'
    record(s, 'trial', '用原空车试走入口')
    return
  }
  const next = r.stationSteps + 1 - 160
  const target = trialPose(next)
  const sweep = trialPose(next - 0.5)
  if (blockedAt(s, sweep) || blockedAt(s, target)) {
    if (s.station !== 'blocked') record(s, 'blocked', '车把受阻，等入口腾空', { at: pose(target) })
    s.station = 'blocked'
    s.wait = '驿站车把受阻'
    act(s, 'artisan', 'point', heading(s.people.artisan, s.eraser))
    act(s, s.cart.driver, 'wheel')
    return
  }
  s.station = 'trial'
  cartPose(s, target, 'push')
  act(s, 'artisan', 'inspect', heading(s.people.artisan, s.cart))
  if (++r.stationSteps === 360) {
    s.station = 'passed'
    phase(s, 'passed')
    act(s, s.cart.driver, 'point', heading(s.people[s.cart.driver], s.people.artisan))
    act(s, 'artisan', 'point', heading(s.people.artisan, s.cart))
    record(s, 'passed', '原空车试走通过')
  }
}

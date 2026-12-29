import type { ActorId, Point, State } from '../contract'
import { along } from '../contract'
import type { Victim } from '../hazard'
import { FLOOD } from '../hydro'
import { axis, clamp, coords, distance, heading, local, mix, point, wet } from './geometry'
import { act, onBridge, record, routePoint, walk } from './state'
import { reserve } from './town'

export interface Emergency {
  // The lab can place two workers on an exposed bank, or leave it inaccessible.
  pair: boolean
  isolated: boolean
  trip: number
  cartBank: number
  grip: number
  climb: Partial<Record<ActorId, number>>
  from: Partial<Record<ActorId, Point>>
  replacement: ActorId | null
  transfer: number
  faultTrip: number
  waterAction: number
  actualLoss: boolean
  recovered: number
  safePending: boolean
  safeCrossing: number
  fieldCycle: string
  retreat: number
  jointTrip: number
  jointField: number
  method: 'light' | 'paper' | 'bank' | null
  drain: 'light' | 'paper' | null
  fieldMethod: 'cup' | 'cap' | 'sun' | null
  cursor: number
  thanked: string[]
  prayers: number[]
  replay: string
  salute: ActorId | null
  saluteUntil: number
  aidPaper: number
  aidPen: number
}
export const initEmergency = (): Emergency => ({
  pair: false,
  isolated: false,
  trip: 0,
  cartBank: 0,
  grip: -1,
  climb: {},
  from: {},
  replacement: null,
  transfer: -1,
  faultTrip: 0,
  waterAction: -1,
  actualLoss: false,
  recovered: -1,
  safePending: false,
  safeCrossing: 0,
  fieldCycle: '',
  jointTrip: 0,
  jointField: -1,
  method: null,
  drain: null,
  fieldMethod: null,
  cursor: 0,
  thanked: [],
  prayers: [],
  replay: '',
  retreat: -1,
  salute: null,
  saluteUntil: -1,
  aidPaper: -1,
  aidPen: -1,
})

export const inDanger = (s: State) => s.hazard.start >= 0 && s.hazard.end < 0
function threatened(s: State, far: boolean, id: ActorId, kind: Victim['kind']): Victim {
  const drift = kind === 'drift'
  const d = drift ? 1.35 : 1.8
  const start = along(7 + (far ? d : -d), drift ? -1.9 : 1.7)
  const bank = along(far ? 11.25 : 2.75, drift ? -1.9 : 1.9)
  Object.assign(s.people[id], start)
  act(s, id, kind, heading(start, bank))
  return {
    id,
    kind,
    stage: 'water',
    start,
    bank,
    progress: 0,
    rescuedBy: null,
    landed: -1,
    restUntil: -1,
  }
}
export function loss(s: State) {
  const h = s.hazard,
    e = s.runtime.emergency
  if (e.actualLoss || e.waterAction <= e.recovered || s.tick - e.waterAction > 80) return
  e.actualLoss = true
  e.faultTrip = s.cart.trip
  e.safePending = false
  h.safeTrips = 0
  if (h.fear > 0) h.trust = Math.max(0, h.trust - 1)
  h.fear = Math.min(2, h.fear + 1)
  if (s.night.offer === 0) s.night.wary = h.trust === 0
  record(s, 'loss', '漫水造成停运，同一场只记一次', { trust: h.trust, fear: h.fear })
}
export function startFlood(s: State) {
  const r = s.runtime,
    h = s.hazard,
    c = s.cart,
    e = r.emergency
  if (inDanger(s) || e.transfer >= 0 || r.phase !== 'back' || !c.food) return
  if (!onBridge(s, c.distance, 0.9) && !e.pair) return
  const far = c.distance > (r.route.entry + r.route.exit) / 2 + 1e-8
  const pair = e.pair || (r.town.bunReturn > 0 && onBridge(s, r.town.bunReturn, 0.3))
  h.start = s.tick
  h.end = -1
  h.victims = [threatened(s, far, c.driver, 'drift')]
  if (pair) h.victims.push(threatened(s, far, c.driver === 'bun' ? 'driver' : 'bun', 'cling'))
  h.helper = e.isolated ? null : 'artisan'
  h.target = h.helper ? c.driver : null
  e.trip = c.trip
  e.cartBank = far
    ? Math.max(c.distance, r.route.exit + 1.75)
    : Math.min(c.distance, r.route.entry - 1.65)
  e.replacement = null
  e.transfer = 0
  e.from = {}
  e.climb = {}
  e.grip = -1
  e.pair = false
  r.hand = null
  r.closed = true
  r.inspection = 80
  r.floodTrip = c.trip
  r.drained = false
  if (s.pending) {
    record(s, 'discardMove', '撤离中断，保留旧支撑，撤销待办', { id: s.pending.id })
    s.pending = null
    r.evac = r.lampEvac = r.town.bunBank = null
  }
  if (s.night.review >= 0) {
    record(s, 'reviewStop', '先处理险情', { elapsed: s.night.review })
    s.night.review = -1
  }
  record(s, 'distress', '立即呼救，保留同一车粮', {
    people: h.victims.map((v) => v.id),
    park: e.cartBank,
  })
  loss(s)
}
function playerAid(s: State, v: Victim) {
  const e = s.runtime.emergency,
    w = s.water,
    a = s.people[v.id]
  if (e.aidPen >= s.hazard.start) {
    for (const d of [-4, 4]) {
      const tip = axis(s.pencil, d),
        base = axis(s.pencil, -d)
      if (distance(tip, a) <= 1.15 && !wet(base, 0.2)) return true
    }
  }
  if (e.aidPaper >= s.hazard.start && w.held !== 'paper') {
    const p = local(w.paper, FLOOD)
    // A sheet at the inlet must actually uncover the bank. A sheet at the
    // victim's side must reach both their hands and the lip of the channel.
    if (
      v.kind === 'drift' &&
      Math.abs(p.x) <= 1.275 &&
      Math.abs(p.z) <= 1.05 &&
      !w.flooded &&
      s.runtime.drained
    )
      return true
    const q = local(w.paper, a)
    if (w.paperLeft > 0 && Math.abs(q.x) <= 1.4 && Math.abs(q.z) <= 1.2 && !wet(w.paper)) return true
  }
  return false
}
function beginClimb(s: State, v: Victim, by: NonNullable<Victim['rescuedBy']>) {
  const e = s.runtime.emergency
  e.climb[v.id] = s.tick
  e.from[v.id] = point(s.people[v.id])
  v.stage = 'climb'
  v.progress = 0
  v.rescuedBy = by
  act(s, v.id, 'climb', heading(s.people[v.id], v.bank))
  record(s, 'reach', '抓牢支撑，向岸上攀爬', { id: v.id, by })
}
function assist(s: State) {
  const h = s.hazard,
    e = s.runtime.emergency
  if (!h.helper) return
  const id = h.helper
  reserve(s, id, 'rescue')
  const v =
    h.victims.find((v) => v.stage === 'climb' && v.rescuedBy === id) ??
    h.victims.find((v) => v.stage === 'water')
  if (h.target !== v?.id) e.grip = -1
  h.target = v?.id ?? null
  if (!v) {
    act(s, id, 'point', heading(s.people[id], FLOOD))
    return
  }
  const edge = coords(v.bank)
  const landing = along(edge.x + (edge.x > 7 ? 0.65 : -0.65), edge.z)
  if (!walk(s, id, landing)) return
  if (e.grip < 0) e.grip = s.tick
  act(s, id, 'pull', heading(landing, s.people[v.id]))
  if (s.tick - e.grip >= 40 && v.stage === 'water') beginClimb(s, v, id)
}
function landing(s: State, v: Victim) {
  const h = s.hazard
  v.landed = s.tick
  v.restUntil = s.tick + (v.kind === 'drift' ? 360 : 40)
  v.stage = 'rest'
  v.progress = 0
  if (v.rescuedBy === 'player' && !h.remembered.includes(v.id)) h.remembered.push(v.id)
  record(s, 'landed', '在岸上站稳', { id: v.id, by: v.rescuedBy, restUntil: v.restUntil })
}
function advance(s: State, v: Victim) {
  const h = s.hazard,
    e = s.runtime.emergency
  const id = v.id,
    a = s.people[id]
  if (v.stage === 'safe') return
  reserve(s, id, 'rescue')
  if (v.stage === 'water') {
    const drift = v.kind === 'drift'
    v.progress = clamp((s.tick - h.start) / (drift ? 300 : 240), 0, 1)
    const far = coords(v.bank).x > 7
    const end = along(far ? (drift ? 9.12 : 9.25) : drift ? 4.88 : 4.75, drift ? -2.3 : 2.15)
    Object.assign(a, mix(v.start, end, v.progress))
    act(s, id, v.kind, heading(a, v.bank))
    if (playerAid(s, v)) beginClimb(s, v, 'player')
    else if (v.progress === 1) beginClimb(s, v, 'self')
  }
  if (v.stage === 'climb') {
    v.progress = clamp((s.tick - e.climb[id]!) / 60, 0, 1)
    Object.assign(a, mix(e.from[id]!, v.bank, v.progress))
    if (v.progress === 1) landing(s, v)
  }
  if (v.stage === 'rest') {
    v.progress = clamp((s.tick - v.landed) / (v.restUntil - v.landed), 0, 1)
    if (s.tick >= v.restUntil) {
      v.stage = 'safe'
      act(s, id, 'idle')
      record(s, 'recovered', '整理好衣物，重新到岗', { id })
    } else act(s, id, s.tick >= v.restUntil - 40 ? 'recover' : 'rest', heading(a, s.cart))
  }
}

// The cart comes to rest on its own bank. No new stock or empty substitute
// is created. A recovered colleague can take the same handles while the
// original worker is still resting. The final 2 s include securing the load.
function replace(s: State) {
  const h = s.hazard,
    r = s.runtime,
    e = r.emergency,
    c = s.cart
  const delta = clamp(e.cartBank - c.distance, -0.05, 0.05)
  if (Math.abs(delta) > 1e-8) {
    c.distance += delta
    c.moved += Math.abs(delta)
    const p = routePoint(r.route, c.distance)
    Object.assign(c, { ...p, angle: p.angle + Math.PI })
  }
  if (h.end < 0) return
  const ready = h.victims.find((v) => v.stage === 'safe')
  if (!ready) return
  const id = (e.replacement ??= ready.id)
  reserve(s, id, 'rescueTransfer')
  const hand = axis(c, -0.66)
  const at = walk(s, id, hand)
  if (at) act(s, id, 'inspect', heading(hand, c))
  if (s.tick > ready.restUntil) e.transfer++
  if (!at || e.transfer < 40) return
  const old = c.driver
  c.driver = id
  e.transfer = -1
  act(s, id, 'push', c.angle)
  record(s, 'rescueHandover', '接稳原车，原粮仍在', { old, next: id, work: r.work })
}
export function rescue(s: State) {
  const r = s.runtime,
    h = s.hazard,
    e = r.emergency,
    w = s.water
  if (w.rising && w.flooded && (e.pair || onBridge(s, s.cart.distance, 0.9))) startFlood(s)
  if (h.start < 0) return false
  const emergency = inDanger(s)
  for (const v of h.victims) advance(s, v)
  if (emergency) {
    if (s.tick !== h.start) assist(s)
    if (h.victims.every((v) => v.landed >= 0)) {
      h.end = s.tick
      h.helper = h.target = null
      record(s, 'allSafe', '两岸无人继续遇险', { people: h.victims.map((v) => v.id) })
    }
  }
  if (e.transfer < 0) return false
  replace(s)
  r.obstructed = true
  s.wait = h.end < 0 ? '先救人，再恢复通行' : '等同伴接稳原车'
  return true
}
export function beforeInspect(s: State, wasFlooded: boolean, before: number, paperLeft: number) {
  const e = s.runtime.emergency,
    w = s.water
  if (!s.runtime.closed && w.danger) e.drain = null
  if (before - w.flood > 32 && (w.flooded || wasFlooded || s.runtime.closed)) {
    const p = local(w.paper, FLOOD)
    if (paperLeft > w.paperLeft && Math.abs(p.x) <= 1.275 && Math.abs(p.z) <= 1.05) e.drain = 'paper'
    else if (w.heat > 40) e.drain ??= 'light'
  }
  if (w.stream > 0) e.waterAction = s.tick
  if (w.danger && s.cart.food && onBridge(s, s.cart.distance, 0.9)) e.retreat = s.cart.trip
  else if (!w.danger && !wasFlooded) e.retreat = -1
  if (!wasFlooded && w.flooded) {
    if (e.retreat === s.cart.trip) loss(s)
    startFlood(s)
  }
}

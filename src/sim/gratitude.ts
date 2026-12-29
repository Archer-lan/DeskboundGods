import type { ActorId, State } from '../contract'
import { LAND } from '../contract'
import { U, PLOTS, inSun } from '../hydro'
import { heading, lightOnly } from './geometry'
import { act, record } from './state'
import { claimed } from './town'
import { inDanger } from './emergency'

export function beginJoint(s: State) {
  const h = s.hazard,
    e = s.runtime.emergency
  if (h.joint) return
  h.joint = true
  e.jointTrip = s.cart.trip
  e.method = e.drain
  e.jointField = s.water.plots.findIndex((p) => p.planted && p.water < 2 * U)
  record(s, 'joint', '缺水的幼苗与低桥上的车粮共同求助', { field: e.jointField })
}
function desire(s: State, part: 'field' | 'road' | 'both' | 'single') {
  const e = s.runtime.emergency
  e.replay = part
  if (s.prayer && !e.prayers.includes(s.prayer)) e.prayers.push(s.prayer)
}
export function focus(s: State) {
  const h = s.hazard
  desire(
    s,
    h.joint && !h.mural ? (h.fieldResolved ? 'road' : h.roadResolved ? 'field' : 'both') : 'single',
  )
}
function honor(s: State, reason: string, who: ActorId, player: boolean, prayers: number[]) {
  const e = s.runtime.emergency,
    h = s.hazard
  if (e.thanked.includes(reason)) return
  e.thanked.push(reason)
  const earned = player && h.trust < 3
  if (earned) h.trust++
  if (s.night.offer === 0) s.night.wary = h.trust === 0
  e.salute = who
  e.saluteUntil = s.tick + 40
  const answered = prayers.filter((p) => e.prayers.includes(p))
  e.prayers = e.prayers.filter((p) => !answered.includes(p))
  record(s, 'thanks', player ? '记住这次帮助' : '同伴完成工作', {
    reason,
    who,
    answered,
    player,
    earned,
    trust: h.trust,
  })
}
function safeWork(s: State, field: number) {
  const e = s.runtime.emergency
  if (!s.hazard.fear || e.actualLoss) return
  const key = field + '-' + s.water.plots[field].cycles
  if (e.fieldCycle === key) return
  e.fieldCycle = key
  e.safePending = true
  record(s, 'safeWater', '为需要的田畦用水，等待粮车安全通过', { field })
}
export function eventProgress(s: State) {
  const r = s.runtime,
    h = s.hazard,
    e = r.emergency
  if (!e.cursor && s.prayer === 1) focus(s)
  // Events and their high-water mark are both serialized. Replaying a view,
  // loading a snapshot or repeating an input never grants the same result.
  while (e.cursor < s.log.length) {
    const f = s.log[e.cursor++]
    const field = Number(f.field)
    switch (f.kind) {
      case 'collect':
        if (Number(f.served) > 0) honor(s, 'meal', 'child', true, [1])
        break
      case 'irrigate':
        if (Number(f.amount) > 0) {
          if (!h.mural && (!h.joint || field === e.jointField)) e.fieldMethod = 'cap'
          if (e.prayers.includes(4)) honor(s, 'water-' + f.waterTrip, 'braids', true, [4])
          safeWork(s, field)
        }
        break
      case 'growing': {
        const p = s.water.plots[field]
        const assisted = p.assisted || r.farm.supplied[field] > 0
        if (!h.mural && (!h.joint || field === e.jointField)) {
          e.fieldMethod =
            r.farm.supplied[field] > 0
              ? 'cap'
              : inSun(s, PLOTS[field]) && !lightOnly(s, PLOTS[field])
                ? 'sun'
                : 'cup'
        }
        if (h.joint && !h.fieldResolved && e.jointField === field) {
          h.fieldResolved = true
          record(s, 'fieldResolved', '幼苗恢复，收起空碗', { field, method: e.fieldMethod })
        }
        honor(s, 'seedling-' + field + '-' + p.cycles, 'farmer', assisted, [3])
        if (assisted) safeWork(s, field)
        break
      }
      case 'harvest':
        if (e.prayers.includes(2) || Number(f.batch) === 1)
          honor(s, 'harvest-' + f.batch, 'farmer', false, [1, 2])
        break
      case 'drainHelp':
        if (!h.mural && (!h.joint || f.trip === e.jointTrip)) {
          e.method = e.drain ?? e.method ?? 'light'
        }
        break
      case 'deliver': {
        const ownLoss = f.trip === e.faultTrip
        if (h.joint && !h.roadResolved && f.trip === e.jointTrip) {
          h.roadResolved = true
          e.method ??= 'bank'
          record(s, 'roadResolved', '原粮入篮，收起湿粮袋', { method: e.method })
        }
        const helped = !!f.borrowed || (f.trip === 1 && e.aidPen >= 0)
        if (
          f.trip === 1 ||
          e.prayers.some((p) => p === 2 || p === 5 || p === 6) ||
          (h.joint && f.trip === e.jointTrip)
        )
          honor(s, 'delivery-' + f.trip, s.cart.driver, helped && !ownLoss, [1, 2, 5, 6])
        if (e.actualLoss && !r.closed) {
          e.recovered = s.tick
          e.actualLoss = false
          record(s, 'restored', '原车恢复劳动，原险情已结束')
        }
        break
      }
      case 'allSafe':
        if (h.victims.some((v) => v.rescuedBy === 'player'))
          honor(s, 'rescue-' + h.start, 'artisan', e.faultTrip !== s.cart.trip, [])
        break
      case 'materials':
        if (e.prayers.includes(7)) honor(s, 'timber-' + f.site, 'artisan', true, [7])
        break
    }
  }
  if (h.joint && !h.mural && h.fieldResolved && h.roadResolved) {
    h.mural = true
    e.prayers = e.prayers.filter((p) => p !== 8)
    record(s, 'jointMural', '两边都完成，合画一次', { road: e.method, field: e.fieldMethod })
  }
  const crossed =
    (r.phase === 'back' && s.cart.distance <= r.route.entry - 0.9 + 1e-8) ||
    (r.phase === 'out' && s.cart.distance >= r.route.exit + 0.9 - 1e-8)
  if (e.safePending && crossed && !r.closed && !e.actualLoss && e.safeCrossing !== s.cart.trip) {
    e.safePending = false
    e.safeCrossing = s.cart.trip
    h.safeTrips++
    if (h.safeTrips >= 2) h.fear = 0
    else h.fear = Math.min(1, h.fear)
    record(s, 'safeTrip', '需水处已浇好，粮车安全过桥', { safeTrips: h.safeTrips, fear: h.fear })
  }
}
export function gratitude(s: State) {
  const e = s.runtime.emergency
  if (
    inDanger(s) ||
    s.night.invited >= 0 ||
    e.saluteUntil <= s.tick ||
    !e.salute ||
    claimed(s, e.salute)
  )
    return
  if (
    s.tick - s.runtime.meal < 64 ||
    (e.salute === 'artisan' && s.runtime.relay > 0 && s.runtime.relay < 600)
  )
    return
  act(s, e.salute, 'rejoice', heading(s.people[e.salute], LAND.altar))
}

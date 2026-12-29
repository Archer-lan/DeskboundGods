import type { State } from '../contract'
import { FLOOD } from '../hydro'
import { halfLength, speed, carrying, targetBank } from './board'
import { EPS, heading } from './geometry'
import { act, carrierPose, onBridge, record } from './state'
import { inDanger } from './emergency'

// The water model supplies the two threshold flags. The road keeps its own
// inspection and trip history so draining never resets a partially loaded cart.
export function inspectRoad(s: State, before: number, wasFlooded: boolean) {
  const r = s.runtime,
    w = s.water
  const old = r.closed
  if (w.danger || wasFlooded) {
    if (!r.closed) {
      r.drained = false
      r.floodTrip = s.cart.trip + (r.phase === 'idle' ? 1 : 0)
      record(s, 'closeRoad', '低桥水线在涨，暂停通行', { level: w.flood })
    }
    if (before - w.flood > 32 && (w.heat > 40 || w.flood > 0 || before > 32)) r.drained = true
    if (wasFlooded || w.flooded) r.inspection = 80
    r.closed = true
  }
  if (!w.danger && !w.flooded) {
    if (r.inspection > 0) {
      if (!wasFlooded && !w.rising && s.bridge.stable && !inDanger(s)) r.inspection--
      if (r.inspection === 0)
        record(s, 'rechecked', '检查支点并试走，重新开放低桥', { drained: r.drained })
    }
    r.closed = r.inspection > 0
  }
  if (old && !r.closed && !r.inspection && !eventsSinceClosure(s))
    record(s, 'clearRoad', '水线不再上涨，通路恢复')
}
function eventsSinceClosure(s: State) {
  return s.log.at(-1)?.kind === 'rechecked'
}

export function waitAtFlood(s: State) {
  const r = s.runtime,
    c = s.cart
  if (!r.closed || r.hand || r.phase === 'load' || r.phase === 'unload') return false
  if (r.phase === 'idle' && !s.bridge.stable) return false
  const onDeck = onBridge(s, c.distance, halfLength(s))
  const past =
    (r.phase === 'out' && c.distance >= r.route.exit + halfLength(s) - EPS) ||
    (r.phase === 'back' && c.distance <= r.route.entry - halfLength(s) + EPS)
  if (!onDeck && past) return false
  r.obstructed = true
  if (onDeck) {
    const goal = targetBank(s, c.distance, halfLength(s), r.phase === 'back')
    const amount = Math.min(speed(s), Math.abs(c.distance - goal))
    c.distance += Math.sign(goal - c.distance) * amount
    c.moved += amount
    carrierPose(s, carrying(s))
    s.wait = '带原粮车撤到安全岸'
  } else {
    s.wait = s.water.danger ? '桥头水涨，停稳护粮' : '工匠检查并试走'
    act(s, c.driver, 'point', heading(s.people[c.driver], FLOOD))
  }
  return true
}

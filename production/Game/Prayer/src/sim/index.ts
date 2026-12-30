import type { State } from '../contract'
import { collectible, evacuate, relay } from './board'
import { haul } from './haul'
import { phase, record } from './state'
import { village } from './village'
import { flow } from '../water'
import { U } from '../hydro'
import { farm } from './farm'
import { inspectRoad, waitAtFlood } from './flood'
import { construct, returnHelper } from './construction'
import { feast } from './feast'
import { claimed, needsFood, reserve, reserved } from './town'
import { beforeInspect, rescue } from './emergency'
import { eventProgress, gratitude } from './gratitude'

export { create } from './state'
export { dispatch } from './board'
export { bridgePose, evaluate, ground, lightOnly, lit, toolHeights, valid } from './geometry'

// Boundary convention: dispatch applies immediately to the last completed state.
// Exactly one 50 ms interval passes per call. Never consume a second action in
// the interval where a load, a handover, a lamp or a station phase finishes.
export function step(s: State) {
  s.tick++
  const {flood,flooded,plots,paperLeft}=s.water
  const a=plots[0].water,b=plots[1].water
  flow(s)
  if (a<2*U && plots[0].water===2*U) s.runtime.farm.lastFull[0]=s.tick
  if (b<2*U && plots[1].water===2*U) s.runtime.farm.lastFull[1]=s.tick
  beforeInspect(s,flooded,flood,paperLeft)
  inspectRoad(s,flood,flooded)
  const previous = s.wait
  s.wait = ''
  const r=s.runtime
  r.town.working={}
  s.runtime.obstructed = s.runtime.unlit = false
  const held=rescue(s)
  if (held || r.emergency.trip===s.cart.trip && s.hazard.end>=0 && s.log.at(-1)?.kind==='rechecked' && s.log.at(-1)?.step===s.tick) {
    r.obstructed=true
  }
  else if (s.pending) evacuate(s)
  else {
    const rolling=['out','load','back','unload'].includes(r.phase)
    const needed=s.station==='none' || s.station==='passed' && needsFood(s)
    const free=!reserved(s,s.cart.driver) && !r.town.seated && (s.on || s.night.invited<0 || needsFood(s))
    if(rolling || needed && free) {
      if(r.phase==='passed') phase(s,'idle')
      if (!waitAtFlood(s)) haul(s)
    }
    relay(s)
  }
  if(['out','load','back','unload'].includes(r.phase)) reserve(s,s.cart.driver,'haul')
  if(r.relay>0 && r.relay<600) reserve(s,'bun','relay')
  if(r.relay>0 && r.relay<160 || s.pending) reserve(s,'artisan','relay')
  farm(s)
  returnHelper(s)
  construct(s)
  if(s.night.invited>=0 && !claimed(s,'braids') && !reserved(s,'braids') &&
     (r.giftInHand || s.gifts.some(at=>collectible(s,at)))) reserve(s,'braids','aid')
  feast(s)
  eventProgress(s)
  village(s)
  gratitude(s)
  if (s.wait && previous !== s.wait) record(s,'wait',s.wait,{darkAt:s.runtime.unlit ? s.runtime.darkAt : null})
}


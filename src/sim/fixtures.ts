// Lab-only checkpoints. The normal start never imports this module.
// Progress comes from the public 20 Hz step and intents; explicit adjustments
// are confined to the documented initial water / exposed bank conditions.
import { along, LAND, ROAD_ANGLE, type State } from '../contract'
import { U, FLOOD, PLOTS } from '../hydro'
import { create, dispatch, step, bridgePose } from './index'
import { startFlood } from './emergency'
import { record } from './state'

const until = (s: State, t: number) => {
  while (s.tick < t) step(s)
}
const aim = (s: State, at = LAND.aim) => dispatch(s, { type: 'aim', at })
const bridge = (s: State) => dispatch(s, { type: 'place', id: 'pencil', pose: bridgePose() })
function checkpoint(t = 5400) {
  const s = create()
  bridge(s)
  until(s, 2400)
  aim(s)
  until(s, 4200)
  aim(s, LAND.field)
  until(s, t)
  return s
}
function expose(s: State) {
  s.runtime.emergency.pair = true
  // The craftsperson is exactly 6 H from the drift pickup at the exposed bank.
  Object.assign(s.people.artisan, along(17.9, -1.9))
  Object.assign(s.people.bun, along(11.25, 1.9))
}
function ready(kind: string) {
  const s = checkpoint()
  const w = s.water
  expose(s)
  s.runtime.emergency.isolated = kind === 'nohelp'
  w.flood = 3.5 * U
  w.cupLeft -= w.flood
  w.danger = w.flooded = true
  record(s, 'fixture', '满车停靠对岸，最后一股水刚刚抵达', { kindName: kind, units: w.flood })
  if (kind === 'heat') aim(s)
  startFlood(s)
  return s
}
function joint() {
  const s = checkpoint(),
    w = s.water
  w.flood = 3.5 * U
  w.danger = w.flooded = true
  w.plots[0].water = 0.5 * U
  w.cupLeft -= 4 * U
  record(s, 'fixture', '需要护粮的低桥与缺水幼苗', { units: w.flood })
  return s
}
function dinner(short: boolean) {
  const s = create()
  bridge(s)
  aim(s)
  until(s, 960)
  aim(s, LAND.field)
  until(s, 2520)
  if (short) dispatch(s, { type: 'place', id: 'pencil', pose: create().pencil })
  until(s, 4320)
  s.runtime.town.servingDistance = 6
  dispatch(s, { type: 'switch' })
  until(s, 5010)
  return s
}
export function scenario(kind: string): State | null {
  switch (kind) {
    case 'withdraw':
    case 'withdrawFlood': {
      const s = create('support')
      aim(s)
      until(s, 700)
      if (kind === 'withdrawFlood') {
        dispatch(s, { type: 'place', id: 'eraser', pose: create().eraser })
        dispatch(s, { type: 'liftTool', id: 'cup' })
        dispatch(s, { type: 'tilt', at: FLOOD, on: true })
        until(s, 774)
        dispatch(s, { type: 'dropTool' })
      }
      return s
    }
    case 'offscreen': {
      const s = checkpoint(5395)
      expose(s)
      const w = s.water
      w.flood = 2.98 * U
      w.cupLeft -= 3.5 * U
      // Final crest already outside the lip. Releasing the cup or pressing
      // Escape cannot put this water back. Fall time is five fixed steps.
      w.drops.push({ at: { ...FLOOD }, amount: 0.52 * U, left: 5 })
      record(s, 'fixture', '杯外最后一股水正流向低桥', { units: w.flood })
      dispatch(s, { type: 'liftTool', id: 'cup' })
      dispatch(s, { type: 'tilt', at: FLOOD, on: true })
      return s
    }
    case 'natural':
    case 'heat':
    case 'nohelp':
      return ready(kind)
    case 'joint':
    case 'jointEarly': {
      const s = joint()
      if (kind === 'joint') until(s, 5500)
      return s
    }
    case 'short':
      return dinner(true)
    case 'shortAid': {
      // Narrow the far entrance so each delivery is one real foot load. The
      // first portion precedes a relief gift, leaving one relief portion.
      const s = create()
      bridge(s)
      dispatch(s, { type: 'place', id: 'eraser', pose: { ...along(12.05, 0.9), angle: ROAD_ANGLE } })
      aim(s)
      until(s, 660)
      dispatch(s, { type: 'feed', at: LAND.village })
      until(s, 3960)
      aim(s, LAND.field)
      until(s, 5220)
      dispatch(s, { type: 'place', id: 'pencil', pose: create().pencil })
      until(s, 7020)
      s.runtime.town.servingDistance = 6
      dispatch(s, { type: 'switch' })
      until(s, 7710)
      return s
    }
    case 'seventh':
      return dinner(false)
    case 'seventhEmpty': {
      // First meal from a gift, one independently irrigated field. Exactly
      // seven portions produced, the next plot still short of water.
      const s = create()
      dispatch(s, { type: 'feed', at: LAND.village })
      dispatch(s, { type: 'liftTool', id: 'cup' })
      dispatch(s, { type: 'tilt', at: s.water.cap, on: true })
      until(s, 54)
      dispatch(s, { type: 'dropTool' })
      // The empty basket now stays on the ground. The collector walks
      // around it. Start the serving test at the actual invitation.
      while (s.tick < 5400 && s.night.invited < 0) step(s)
      if (s.night.invited < 0) throw Error('The single harvest must trigger an invitation')
      s.runtime.town.servingDistance = 6
      dispatch(s, { type: 'switch' })
      until(s, s.night.invited + 690)
      return s
    }
    case 'sun': {
      const s = create()
      for (const [at, duration] of [
        [PLOTS[0], 44],
        [s.water.cap, 54],
      ] as const) {
        dispatch(s, { type: 'liftTool', id: 'cup' })
        dispatch(s, { type: 'tilt', at, on: true })
        until(s, s.tick + duration)
        dispatch(s, { type: 'dropTool' })
        until(s, s.tick + 5)
      }
      until(s, 3469)
      bridge(s)
      aim(s, { x: 4, z: 0 })
      return s
    }
    default:
      return null
  }
}

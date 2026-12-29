// R2. Distances in H, one bowl of water = 32,000 units, timers use ticks.
import { along, LAND, ROAD_ANGLE, type Pose, type Point, type State } from './contract'
export const U = 32000
export type Extra = 'cup' | 'cap' | 'paper' | 'ruler'
export const PLOTS = [
  { x: -4, z: 0.5 },
  { x: -6.5, z: 0.5 },
]
export const FLOOD = along(4.5)
export const SHOAL = { ...along(7, -3.42), angle: ROAD_ANGLE }
export const SOLAR = { x: -0.15, z: -2.84 }
export const channel = (d: number) => ({ x: FLOOD.x - 6 + d, z: FLOOD.z })
export type Plot = {
  water: number
  assisted: boolean
  planted: boolean
  first: boolean
  growth: number
  harvest: number
  sow: number
  cycles: number
}
const plot = (first: boolean): Plot => ({
  water: 0,
  assisted: false,
  planted: first,
  first,
  growth: 0,
  harvest: 0,
  sow: 0,
  cycles: 0,
})
export type Drop = { at: Point; amount: number; left: number }
export type Spill = Point & { amount: number; heat: number; ox: number; oz: number }
export type Water = {
  cup: Pose
  cap: Pose
  paper: Pose
  ruler: Pose
  held: Extra | null
  aim: Point
  tilting: boolean
  tilt: number
  stream: number
  ripple: number
  cupLeft: number
  capLeft: number
  paperLeft: number
  bowl: number
  plots: Plot[]
  drops: Drop[]
  channel: number[]
  cells: Record<string, Spill>
  flood: number
  rising: boolean
  flooded: boolean
  danger: boolean
  shoal: number
  heat: number
  shoalHeat: number
  still: number
  refill: boolean
  capAdded: number
  consumed: number
  evaporated: number
  drained: number
  condensed: number
  sun: null | { at: Point; until: number }
  priorSuns: { at: Point; until: number }[]
  rulerPending: Pose | null
  fractionalHeat: number
  paperTucked: boolean
}
export const initWater = (): Water => ({
  cup: { ...LAND.cup, angle: 0 },
  cap: { x: -12.5, z: 0.5, angle: 0 },
  paper: { x: 8.69, z: -3.9, angle: -0.4 },
  ruler: { x: 10.18, z: -5.8, angle: 0.12 },
  held: null,
  aim: { x: 0, z: 0 },
  tilting: false,
  tilt: 0,
  stream: 0,
  ripple: -100,
  cupLeft: 8 * U,
  capLeft: 0,
  paperLeft: 4 * U,
  bowl: 0,
  plots: [plot(true), plot(false)],
  drops: [],
  channel: Array(60).fill(0),
  cells: {},
  flood: 0,
  rising: false,
  flooded: false,
  danger: false,
  shoal: 3.6 * U,
  heat: 0,
  shoalHeat: 0,
  still: 0,
  refill: false,
  capAdded: -1,
  paperTucked: true,
  evaporated: 0,
  drained: 0,
  consumed: 0,
  condensed: 0,
  sun: null,
  priorSuns: [],
  fractionalHeat: 0,
  rulerPending: null,
})
export function inSun(s: State, p: Point) {
  const sun = s.water.sun
  const inside = (q: NonNullable<Water['sun']>) =>
    s.tick <= q.until && Math.hypot(p.x - q.at.x, p.z - q.at.z) <= 4 + 1e-8
  return s.on && ((!!sun && inside(sun)) || s.water.priorSuns.some(inside))
}

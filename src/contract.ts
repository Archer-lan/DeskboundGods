// Deskbound Gods · stage 3 / step 10. Horizontal coordinates in H.
// x right, z AWAY (Three.js -Z). Heading radians: 0 along +x, pi/2 towards +z.
import type { Extra, Water } from './hydro'
import type { Hazard } from './hazard'
import type { Night, BuildingId } from './night'
export type Point = { x: number; z: number }
export type Pose = Point & { angle: number }
export type Tool = 'pencil' | 'eraser'
export type ActorId = 'child' | 'farmer' | 'driver' | 'artisan' | 'braids' | 'bun'
export const PEOPLE: ActorId[] = ['child', 'farmer', 'driver', 'artisan', 'braids', 'bun']
export type Target =
  | Tool
  | ActorId
  | 'cookie'
  | 'lamp'
  | 'switch'
  | 'altar'
  | Extra
  | 'sun'
  | BuildingId
  | 'gift'
export type Intent =
  | { type: 'take' | 'interrupt' }
  | { type: 'relocate'; id: BuildingId; pose: Pose }
  | { type: 'knock'; id: BuildingId }
  | { type: 'liftTool'; id: Extra }
  | { type: 'putTool'; id: Extra; pose: Pose }
  | { type: 'tilt'; on: boolean; at: Point }
  | { type: 'sunlight'; at: Point }
  | { type: 'cupTap' | 'dropTool' }
  | { type: 'place'; id: Tool; pose: Pose }
  | { type: 'feed' | 'aim'; at: Point }
  | { type: 'refeed'; index: number; at: Point }
  | { type: 'switch' | 'pray' | 'cancel' | 'handover' }
export type Start = 'normal' | 'support' | 'narrow'
export type Bridge = {
  stable: boolean
  cart: boolean
  foot: boolean
  supported: boolean
  near: number
  far: number
  width: number
  step: number
  slope: number
  reason: string
  from: Point
  to: Point
}
export type Motion =
  | 'idle'
  | 'walk'
  | 'dish'
  | 'tap'
  | 'basket'
  | 'point'
  | 'eat'
  | 'carry'
  | 'push'
  | 'load'
  | 'unload'
  | 'shade'
  | 'lamp'
  | 'lit'
  | 'place'
  | 'inspect'
  | 'wheel'
  | 'hungry'
  | 'sow'
  | 'bowl'
  | 'scoop'
  | 'water'
  | 'pour'
  | 'reap'
  | 'thresh'
  | 'dry'
  | 'blocked'
  | 'thanks'
  | 'hammer'
  | 'timber'
  | 'invite'
  | 'serve'
  | 'set'
  | 'offer'
  | 'pat'
  | 'toast'
  | 'sit'
  | 'publicBasket'
  | 'drift'
  | 'cling'
  | 'pull'
  | 'climb'
  | 'rest'
  | 'recover'
  | 'rejoice'
export type Person = Pose & { id: ActorId; motion: Motion; since: number }
export type Cart = Pose & {
  phase: string
  trip: number
  distance: number
  food: number
  driver: ActorId
  borrowed: boolean
  moved: number
}
export type Fact = { step: number; kind: string; detail: string; [key: string]: unknown }
export interface State {
  hazard: Hazard
  night: Night
  water: Water
  tick: number
  seed: Start
  pencil: Pose
  eraser: Pose
  light: Point
  on: boolean
  bridge: Bridge
  cart: Cart
  people: Record<ActorId, Person>
  pending: null | { id: Tool; pose: Pose }
  gifts: Point[]
  pieces: number
  eaten: number
  aid: number
  stock: number
  lamps: Point[]
  learned: boolean
  sun: boolean
  independent: boolean
  prayer: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  replay: number
  station: 'none' | 'mark' | 'trial' | 'blocked' | 'passed'
  wait: string
  log: Fact[]
}
export interface UiFrame {
  time: number
  hover: Target | null
  lifted: ActorId | null
  follow: ActorId | null
  hoverGift?: number
  eye?: Point
  preview: null | {
    id: Tool | 'cookie' | Extra | 'sun' | BuildingId
    pose: Pose
    valid: boolean
    bridge?: Bridge
    giftIndex?: number
  }
  debug: boolean
}
export const LAND = {
  village: { x: 0, z: -4 },
  box: { x: 13.5, z: 7.9 },
  field: { x: -8, z: -1 },
  aim: { x: 6.75, z: 1.95 },
  lamp: { x: 10.5, z: 9 },
  altar: { x: -1.2, z: -3.05 },
  station: { x: 2.8, z: -4.7 },
  cup: { x: -11.8, z: 5.3 },
  book: { x: 11.7, z: -5.9 },
  houses: [
    { x: -4.1, z: 4.7 },
    { x: -0.4, z: 5.55 },
    { x: 2.85, z: 4.7 },
  ],
  width: 38,
  depth: 26,
}
export const ROAD_ANGLE = Math.atan2(11.9, 13.5)
export function along(s: number, offset = 0): Point {
  const c = Math.cos(ROAD_ANGLE),
    d = Math.sin(ROAD_ANGLE)
  return { x: s * c - offset * d, z: -4 + s * d + offset * c }
}
export const STEP = 1 / 20

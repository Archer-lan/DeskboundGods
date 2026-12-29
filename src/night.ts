import { LAND, PEOPLE, STEP, type Point, type Pose, type ActorId, type State } from './contract'

export type Facility = 'granary' | 'station'
export type Home = 'house0' | 'house1' | 'house2'
export type BuildingId = Facility | Home
export type Building = {
  pose: Pose
  start: number
  progress: number
  materials: number
  blocked: boolean
  done: number
}
export type Meal = { source: 'plot' | 'trip'; batch: number; id: number }
export type Courier = {
  id: ActorId
  target: number
  phase: 'out' | 'pick' | 'back' | 'set'
  food: Meal | null
  work: number
}
export const TABLE = { x: -2.8, z: -6.85 }
export const TABLE_Y = 0.48
export const STORE = { x: -2.27, z: -2.22 }
// Stand off centre so the wide rim doesn't hide the farmer's face.
export const STORE_GRIP = { x: STORE.x + 0.6, z: STORE.z + 0.42 }
export const SHOW_EMPTY_STEPS = 52
// Both hands and the original store mesh follow the same pivot. Unlike the
// opening relief basket, only the mouth of this empty basket tips forward.
export function publicBasketPose(s: State, time: number) {
  if (
    s.on ||
    s.stock ||
    s.night.gift ||
    s.night.couriers.length ||
    s.cart.food ||
    s.runtime.foodOnBack ||
    (s.hazard.start >= 0 && s.hazard.end < 0)
  )
    return null
  const id = PEOPLE.find(
    (id) => s.runtime.town.working[id] === 'watch' && s.people[id].motion === 'publicBasket',
  )
  if (!id) return null
  const t = time / STEP - s.people[id].since
  const smooth = (start: number, end: number) => {
    const x = Math.max(0, Math.min(1, (t - start) / (end - start)))
    return x * x * (3 - 2 * x)
  }
  const lift = smooth(0, 12) - smooth(40, SHOW_EMPTY_STEPS)
  const tilt = -0.87 * (smooth(9, 19) - smooth(33, 43))
  return { id, lift, tilt, y: 0.228 + 0.362 * lift }
}
export const GRANARY = { x: -5.9, z: -3.6 }
export const MURAL = { x: -1.42, z: -2.44 }
const off = (x: number, z: number): Point => ({ x: TABLE.x + x, z: TABLE.z + z })
export const SEATS: Record<ActorId, Point> = {
  farmer: off(-1.15, 1.54),
  artisan: off(0, 1.54),
  bun: off(1.15, 1.54),
  braids: off(-2.53, 0),
  driver: off(2.53, 0),
  child: off(-0.96, -1.56),
}
export const PLATES = [
  off(-1.15, 0.71),
  off(0, 0.71),
  off(1.15, 0.71),
  off(-1.8, 0),
  off(1.8, 0),
  off(-0.96, -0.73),
  off(0.29, -0.39),
]
export const GIFT = off(0.29, -1.14)
export const EMPTY = off(0.29, -1.62)
export const GIFT_Y = 0.525
export type Night = {
  granary: Building
  station: Building
  homes: Pose[]
  tapped: BuildingId | null
  tapTick: number
  invited: number
  setup: number
  plates: (Meal | null)[]
  couriers: Courier[]
  gift: Meal | null
  offer: number
  served: number
  taken: number
  review: number
  story: 'water' | 'lamp' | null
  reviewLength: number
  wary: boolean
}
export function initNight(): Night {
  const plan = (p: Point): Building => ({
    pose: { ...p, angle: 0 },
    start: -1,
    progress: 0,
    materials: 0,
    blocked: false,
    done: -1,
  })
  return {
    granary: { ...plan(GRANARY), pose: { ...GRANARY, angle: Math.PI / 2 } },
    station: { ...plan(LAND.station), pose: { ...LAND.station, angle: -Math.PI / 2 } },
    homes: LAND.houses.map((p, i) => ({ ...p, angle: [0.26, -0.05, -0.27][i] })),
    tapped: null,
    tapTick: -100,
    invited: -1,
    setup: 0,
    plates: Array(6).fill(null),
    couriers: [],
    gift: null,
    offer: 0,
    served: -1,
    taken: -1,
    review: -1,
    reviewLength: 0,
    story: null,
    wary: false,
  }
}
export const isBuilding = (id: unknown): id is BuildingId =>
  id === 'granary' || id === 'station' || id === 'house0' || id === 'house1' || id === 'house2'
export const homePose = (n: Night, id: BuildingId): Pose =>
  id === 'granary' || id === 'station' ? n[id].pose : n.homes[Number(id.slice(-1))]
export const giftPosition = (n: Night): Point => {
  const t = Math.max(0, Math.min(1, (n.offer - 40) / 40))
  const goal = n.wary ? LAND.altar : GIFT
  const a = n.wary ? { x: LAND.altar.x - 0.35, z: LAND.altar.z - 0.25 } : PLATES[6]
  return { x: a.x + (goal.x - a.x) * t, z: a.z + (goal.z - a.z) * t }
}

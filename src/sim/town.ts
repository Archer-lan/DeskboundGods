import type { ActorId, Point, State } from '../contract'
import type { Facility, Meal } from '../night'

interface Worksite {
  porter: ActorId | null
  journey: number
  stopped: number
  inspect: number
  sack: Meal | null
}
export interface Town {
  food: Meal[]
  serial: number
  working: Partial<Record<ActorId, string>>
  sites: Record<Facility, Worksite>
  builder: Facility | null
  bunReturn: number
  bunBank: number | null
  toRelay: number
  elapsed: number
  nextStart: number
  offerer: ActorId | null
  standing: ActorId[]
  paths: Partial<Record<ActorId, Point[]>>
  tripSteps: Partial<Record<ActorId, number>>
  // Optional fixed-length approach for the documented 6 H timing comparison.
  servingDistance: number | null
  seated: boolean
  lastNeed: string
}
const job = (): Worksite => ({ porter: null, journey: 0, stopped: 0, inspect: 0, sack: null })
export function initTown(): Town {
  return {
    food: [],
    serial: 0,
    working: {},
    sites: { granary: job(), station: job() },
    builder: null,
    bunReturn: -1,
    bunBank: null,
    toRelay: 0,
    elapsed: 0,
    nextStart: 100,
    offerer: null,
    standing: [],
    paths: {},
    tripSteps: {},
    servingDistance: null,
    seated: false,
    lastNeed: '',
  }
}
export const claimed = (s: State, id: ActorId) =>
  !!s.runtime.town.working[id] || !!s.runtime.farm.claimed[id]
export const reserve = (s: State, id: ActorId, task: string) => {
  s.runtime.town.working[id] = task
}
export function reserved(s: State, id: ActorId) {
  const town = s.runtime.town
  return (
    s.night.couriers.some((c) => c.id === id) ||
    town.sites.station.porter === id ||
    town.sites.granary.porter === id ||
    (s.night.served < 0 && s.night.gift && town.offerer === id)
  )
}
export function needsFood(s: State) {
  const n = s.night
  if (n.served >= 0) return s.on && s.stock < 7
  const assigned =
    n.plates.filter(Boolean).length + n.couriers.filter((c) => c.food).length + Number(!!n.gift)
  return s.stock + assigned < 7
}
export function store(s: State, source: Meal['source'], batch: number, n: number) {
  const town = s.runtime.town
  for (let i = 0; i < n; i++) town.food.push({ id: ++town.serial, source, batch })
  s.stock = town.food.length
}
export function withdraw(s: State) {
  const t = s.runtime.town,
    n = s.night
  // Alternate the two ingredients when both have actually been brought home.
  const served = [...n.plates, ...n.couriers.map((c) => c.food), n.gift].filter((v) => !!v)
  const plots = served.filter((m) => m?.source === 'plot').length
  const desired = plots * 2 < served.length ? 'plot' : 'trip'
  const i = t.food.findIndex((m) => m.source === desired)
  if (!t.food.length) return null
  const [result] = t.food.splice(Math.max(0, i), 1)
  s.stock = t.food.length
  return result
}

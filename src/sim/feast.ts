import { LAND, type ActorId, type Intent, type Point, type State } from '../contract'
import {
  EMPTY,
  GIFT,
  PLATES,
  SEATS,
  SHOW_EMPTY_STEPS,
  STORE,
  STORE_GRIP,
  TABLE,
  giftPosition,
  type Courier,
} from '../night'
import { distance, heading, mix, point } from './geometry'
import { act, record, walk } from './state'
import { claimed, reserve, withdraw } from './town'
import { inDanger } from './emergency'

const adults: ActorId[] = ['braids', 'farmer', 'bun', 'driver', 'artisan']
const stations = [
  SEATS.farmer,
  SEATS.artisan,
  SEATS.bun,
  SEATS.braids,
  SEATS.driver,
  SEATS.child,
  { x: GIFT.x + 0.58, z: GIFT.z - 0.2 },
]
function station(s: State, c: Courier) {
  return c.target === 6 && s.night.wary
    ? { x: LAND.altar.x - 0.75, z: LAND.altar.z - 0.53 }
    : stations[c.target]
}
const dish = (s: State, c: Courier) => (c.target === 6 ? giftPosition(s.night) : PLATES[c.target])

// Walk the shorter clear route around the four corners. This also sends the
// child to the near side without crossing the tabletop from the village.
const corners = [-1, 1].flatMap((sx) =>
  [-1, 1].map((sz) => ({ x: TABLE.x + sx * 2.53, z: TABLE.z + sz * 1.5 })),
)
function clear(a: Point, b: Point) {
  let lo = 0,
    hi = 1
  for (const key of ['x', 'z'] as const) {
    const offset = a[key] - TABLE[key],
      delta = b[key] - a[key],
      edge = key === 'x' ? 2.34 : 1.28
    if (Math.abs(delta) < 1e-8) {
      if (Math.abs(offset) >= edge) return true
    } else {
      const l = (-edge - offset) / delta,
        h = (edge - offset) / delta
      lo = Math.max(lo, Math.min(l, h))
      hi = Math.min(hi, Math.max(l, h))
    }
  }
  return lo >= hi - 1e-8
}
function around(a: Point, b: Point) {
  if (clear(a, b)) return [a, b]
  let route = [a, b],
    length = Infinity
  for (const p of corners) {
    if (!clear(a, p)) continue
    for (const q of corners) {
      if (!clear(p, q) || !clear(q, b)) continue
      const d = distance(a, p) + distance(p, q) + distance(q, b)
      if (d >= length) continue
      route = p === q ? [a, p, b] : [a, p, q, b]
      length = d
    }
  }
  return route
}

function seated(s: State, id: ActorId) {
  reserve(s, id, 'meal')
  const at = SEATS[id]
  const next = around(s.people[id], at)[1]
  if (!walk(s, id, next) || next !== at) return
  const toast = s.night.review >= 0 && s.night.review < 100
  act(s, id, toast ? 'toast' : s.night.served >= 0 ? 'eat' : 'sit', heading(at, TABLE))
}

// Each tray follows a path around the tabletop. A 6-H reference fixture can
// replace the measured lengths, never the assignment, pickup or deposit rules.
function route(s: State, c: Courier) {
  const start = point(s.people[c.id])
  const end = c.phase === 'out' ? STORE : station(s, c)
  const points = around(start, end)
  const town = s.runtime.town
  town.paths[c.id] = points
  const length =
    town.servingDistance ?? points.slice(1).reduce((d, p, i) => d + distance(points[i], p), 0)
  town.tripSteps[c.id] = Math.max(1, Math.ceil(length / (c.phase === 'out' ? 0.075 : 0.06) - 1e-8))
}
function progress(s: State, c: Courier) {
  const town = s.runtime.town
  const points = town.paths[c.id]!,
    ticks = town.tripSteps[c.id]!
  const length = points.slice(1).reduce((d, p, i) => d + distance(points[i], p), 0)
  let left = length * (++c.work / ticks)
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      d = distance(a, b)
    if (left <= d || i === points.length - 1) {
      Object.assign(s.people[c.id], mix(a, b, d ? Math.min(1, left / d) : 1))
      act(s, c.id, c.phase === 'out' ? 'walk' : 'serve', heading(a, b))
      break
    }
    left -= d
  }
  if (c.work < ticks) return
  c.phase = c.phase === 'out' ? 'pick' : 'set'
  c.work = 0
  const dest = c.phase === 'pick' ? STORE : dish(s, c)
  act(s, c.id, c.phase === 'pick' ? 'load' : 'set', heading(s.people[c.id], dest))
}

function assign(s: State) {
  const n = s.night,
    t = s.runtime.town
  if (
    t.elapsed <= t.nextStart ||
    n.couriers.length >= 3 ||
    n.couriers.filter((c) => !c.food).length >= s.stock
  )
    return
  const taken = n.couriers.map((c) => c.target)
  const target = [...n.plates, n.gift].findIndex((food, i) => !food && !taken.includes(i))
  if (target < 0) return
  const id = t.standing.find((id) => !claimed(s, id) && !n.couriers.some((c) => c.id === id))
  if (!id) return
  const c: Courier = { id, target, phase: 'out', food: null, work: 0 }
  n.couriers.push(c)
  route(s, c)
  t.nextStart = t.elapsed + 29
  record(s, 'fetchMeal', '从桌边去取一份', { target, carrier: id, travel: t.tripSteps[id] })
}

function trays(s: State) {
  const n = s.night,
    t = s.runtime.town
  let pick = n.couriers.find((c) => c.phase === 'pick' && c.work > 0)?.id
  for (const c of [...n.couriers]) {
    reserve(s, c.id, 'serve')
    if (c.phase === 'out' || c.phase === 'back') {
      progress(s, c)
      continue
    }
    const a = s.people[c.id]
    if (c.phase === 'pick') {
      if ((pick && pick !== c.id) || !s.stock) {
        act(s, c.id, 'idle', heading(a, STORE))
        continue
      }
      pick = c.id
      act(s, c.id, 'load', heading(a, STORE))
      if (++c.work < 30) continue
      c.food = withdraw(s)
      c.phase = 'back'
      c.work = 0
      route(s, c)
      act(s, c.id, 'serve', heading(a, station(s, c)))
      record(s, 'tray', '端起一份，离开公共篮', {
        meal: c.food,
        carrier: c.id,
        target: c.target,
        travel: t.tripSteps[c.id],
      })
      continue
    }
    const food = c.food
    if (!food || n.setup < 300) continue
    act(s, c.id, 'set', heading(a, dish(s, c)))
    if (++c.work < 30) continue
    if (c.target === 6) {
      n.gift = food
      t.offerer = c.id
    } else n.plates[c.target] = food
    n.couriers.splice(n.couriers.indexOf(c), 1)
    delete t.paths[c.id]
    delete t.tripSteps[c.id]
    record(
      s,
      c.target === 6 ? 'giftReady' : 'plate',
      c.target === 6 ? '把第七份放上蓝线碟' : '摆稳一份晚餐',
      { target: c.target, meal: food, carrier: c.id, plates: n.plates.filter(Boolean).length },
    )
  }
}

// Approach along the aisle left of the relief basket. Grip only at the store,
// set the basket down before turning and yield to any actual job next step.
const aisle = { x: STORE.x - 1.22, z: STORE.z - 1.94 }
const bend = { x: aisle.x, z: STORE.z + 1.5 }
function showEmpty(s: State, id: ActorId) {
  const p = s.people[id]
  const dest = p.z < aisle.z ? aisle : p.x <= aisle.x && p.z < bend.z ? bend : STORE_GRIP
  const next = around(p, dest)[1]
  if (!walk(s, id, next) || next !== STORE_GRIP) return
  if (p.motion === 'point' || (p.motion === 'publicBasket' && s.tick - p.since >= SHOW_EMPTY_STEPS)) {
    act(s, id, 'point', heading(p, s.runtime.farm.active ? LAND.field : LAND.box))
  } else act(s, id, 'publicBasket', heading(p, STORE))
}

function indicate(s: State) {
  const n = s.night,
    t = s.runtime.town
  const left = n.couriers.find((c) => c.target === 6)
  const coming = s.runtime.foodOnBack
    ? s.people[s.cart.driver]
    : s.cart.food
      ? s.cart
      : t.sites.granary.sack
        ? s.people[s.cart.driver === 'farmer' ? 'driver' : 'farmer']
        : null
  const need = left ? 'tray' : s.stock ? 'store' : coming ? 'cart' : 'empty'
  const at = left ? s.people[left.id] : s.stock ? STORE : (coming ?? STORE)
  if (t.lastNeed !== need) {
    t.lastNeed = need
    record(
      s,
      'lastMeal',
      need === 'empty' ? '还差一份，望向公共篮' : need === 'cart' ? '最后一份还在路上' : '等候端菜人',
      { need },
    )
  }
  const free = (id: ActorId) => !claimed(s, id) && s.runtime.hand?.next !== id
  const witness = inDanger(s)
    ? undefined
    : need === 'empty' && free('farmer')
      ? 'farmer'
      : adults.find(free)
  if (witness) {
    reserve(s, witness, 'watch')
    if (need === 'empty') showEmpty(s, witness)
    else act(s, witness, 'point', heading(s.people[witness], at))
  }
  act(s, 'child', 'sit', heading(s.people.child, at))
}

function handOver(s: State) {
  const n = s.night,
    t = s.runtime.town
  const id = t.offerer!
  n.offer++
  reserve(s, id, 'offer')
  reserve(s, 'child', 'pat')
  act(s, id, 'offer', heading(s.people[id], giftPosition(n)))
  const reach = { x: EMPTY.x - 0.66, z: EMPTY.z }
  if (n.offer < 20) act(s, 'child', 'sit', heading(s.people.child, PLATES[6]))
  else if (walk(s, 'child', reach)) act(s, 'child', n.offer <= 40 ? 'sit' : 'pat', 0)
  if (n.offer < 80) return
  n.served = s.tick
  const foods = [...n.plates, n.gift]
  const water = foods.some((m) => m?.source === 'plot') && s.runtime.farm.learned
  const lamp = foods.some((m) => m?.source === 'trip') && s.runtime.cartLearned
  n.story = water ? 'water' : lamp ? 'lamp' : null
  record(s, 'feast', '满碟递到空位，首次夜宴达成', {
    story: n.story,
    meals: foods.map((m) => m?.id),
    carrier: id,
  })
}

export function feast(s: State) {
  const n = s.night,
    t = s.runtime.town
  if (n.invited < 0) return
  if (n.review >= 0 && ++n.review >= n.reviewLength) {
    n.review = -1
    t.seated = true
    record(s, 'reviewEnd', '回到席间')
  }
  if (n.served >= 0) {
    if (!s.on || n.review >= 0 || t.seated || s.tick - n.served < 60)
      for (const id of ['child', ...adults] as ActorId[]) if (!claimed(s, id)) seated(s, id)
    return
  }
  if (s.on) {
    for (const id of adults) if (s.people[id].motion === 'publicBasket') act(s, id, 'idle')
    // Pause the existing trip at its last stable position. Return neither
    // the bowl nor its reservation to the warehouse on a switch toggle.
    for (const c of n.couriers) {
      reserve(s, c.id, 'keep')
      act(s, c.id, c.food ? 'serve' : 'idle')
    }
    if (n.gift && t.offerer) {
      reserve(s, t.offerer, 'keepGift')
      act(s, t.offerer, 'idle')
    }
    return
  }
  if (n.invited === s.tick) return
  if (t.elapsed++ === 0) record(s, 'evening', '点起席边小灯')
  const offering = !!n.gift && n.plates.every(Boolean)
  n.setup = Math.min(300, n.setup + 1)
  if (!offering) {
    t.standing = t.standing.filter((id) => !claimed(s, id) || n.couriers.some((c) => c.id === id))
    for (const id of adults)
      if (t.standing.length < 3 && !claimed(s, id) && !t.standing.includes(id)) t.standing.push(id)
    assign(s)
    trays(s)
    seated(s, 'child')
    if (n.plates.every(Boolean) && !n.gift) indicate(s)
  } else handOver(s)
  for (const id of adults)
    if (!claimed(s, id)) {
      if (n.setup < 300 && !t.standing.includes(id)) {
        reserve(s, id, 'setup')
        const next = around(s.people[id], SEATS[id])[1]
        if (walk(s, id, next) && next === SEATS[id]) act(s, id, 'inspect', heading(SEATS[id], TABLE))
      } else seated(s, id)
    }
}

export function giftCommand(s: State, cmd: Intent) {
  const n = s.night
  if (cmd.type === 'take') {
    if (n.served >= 0 && n.taken < 0 && n.gift) {
      n.taken = s.tick
      n.review = 0
      const visible =
        n.story === 'water' ? s.water.held !== 'cap' : n.story === 'lamp' && !!s.lamps.length
      n.reviewLength = !n.story ? 140 : visible ? 300 : 200
      record(s, 'take', '主动接过回礼', { story: n.story, reviewLength: n.reviewLength })
    }
    return true
  }
  if (cmd.type === 'interrupt') {
    if (n.review >= 0) {
      record(s, 'reviewStop', '主动接回操作', { elapsed: n.review })
      n.review = -1
    }
    return true
  }
  return false
}

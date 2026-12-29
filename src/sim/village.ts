import { LAND, ROAD_ANGLE, along } from '../contract'
import type { Point, State } from '../contract'
import { STORE } from '../night'
import { clamp, coords, distance, EPS, heading, mix } from './geometry'
import { act, homes, record, routePoint, walk } from './state'
import { receipt } from './haul'
import { collectible } from './board'
import { claimed } from './town'
import { inDanger } from './emergency'
import { beginJoint, focus } from './gratitude'

// The relief basket now stays on the ground just in front of the collector.
// Keep the original walking speeds and pickup reach. Route only the biscuit
// errand around the two rims and altar, including after a player moves it.
const relief = { x: -2.68, z: -3.47 }
// Set down from the nearest reachable side of the same basket, always
// within .71 H of its centre. Never make a full-handed lap for a fixed mark.
const delivery = [homes.braids, { x: -3.38, z: -3.47 }, { x: -2.12, z: -3.89 }]
const obstacles = [
  { center: relief, radius: 0.66 },
  { center: STORE, radius: 0.74 },
  { center: LAND.altar, radius: 0.845 },
]
const parked = [...obstacles, { center: homes.driver, radius: 0.68 }]
const corners = [
  { x: -3.33, z: -2.83 },
  { x: -3.42, z: -3.76 },
  { x: -2.98, z: -4.17 },
  { x: -2.47, z: -4.21 },
  { x: -1.21, z: -3.97 },
  { x: -0.62, z: -3.73 },
  { x: -0.24, z: -3.55 },
  { x: -0.23, z: -1.4 },
  { x: -3.28, z: -1.4 },
]
function clear(a: Point, b: Point, blocks: typeof obstacles) {
  const x = b.x - a.x,
    z = b.z - a.z,
    d = x * x + z * z
  if (d < EPS) return true
  for (const { center, radius } of blocks) {
    // R4a also accepts a biscuit placed on a prop. The last step may
    // approach that prop, but the pickup still uses the real .44 H reach.
    const limit = Math.min(radius, distance(center, a), distance(center, b))
    const t = clamp(((center.x - a.x) * x + (center.z - a.z) * z) / d, 0, 1)
    if (distance(center, mix(a, b, t)) < limit - EPS) return false
  }
  return true
}
function nextStop(s: State, ends: Point[]): Point {
  const start = s.people.braids
  const blocks = distance(s.people[s.cart.driver], homes.driver) < EPS ? parked : obstacles
  if (ends.length === 1 && clear(start, ends[0], blocks)) return ends[0]
  // Shortest visible path through the village, searched from the destination.
  const nodes = [...ends, ...corners, start],
    cost = nodes.map((_, i) => (i < ends.length ? 0 : Infinity))
  const next: Point[] = [],
    used = new Set<number>()
  for (;;) {
    let i = -1
    for (let j = 0; j < nodes.length; j++)
      if (!used.has(j) && cost[j] < (i < 0 ? Infinity : cost[i])) i = j
    if (i < 0) return ends[0]
    if (nodes[i] === start) return next[i]
    used.add(i)
    for (let j = 0; j < nodes.length; j++) {
      if (used.has(j)) continue
      const d = cost[i] + distance(nodes[i], nodes[j])
      if (d < cost[j] && clear(nodes[i], nodes[j], blocks)) {
        cost[j] = d
        next[j] = nodes[i]
      }
    }
  }
}

function collect(s: State) {
  const r = s.runtime,
    p = s.people.braids
  if (claimed(s, 'braids') && r.town.working.braids !== 'aid') return
  if (r.giftInHand) {
    const dest = nextStop(s, delivery)
    if (walk(s, 'braids', dest, 'carry', 0.06) && delivery.includes(dest)) {
      receipt(s, 6, 'gift', r.giftInHand)
      r.giftInHand = 0
      act(s, 'braids', s.aid ? 'point' : 'eat', -Math.PI / 2)
    }
    return
  }
  const idx = s.gifts.findIndex((at) => collectible(s, at))
  if (idx < 0) {
    // Keep the full eating animation at the side where the parcel arrived.
    if (s.tick - r.meal < 65 && p.motion === 'eat') return
    const dest = nextStop(s, [homes.braids])
    if (!walk(s, 'braids', dest) || dest !== homes.braids) return
    act(
      s,
      'braids',
      s.tick - r.meal < 65 ? 'eat' : s.eaten < 6 ? 'basket' : s.aid ? 'point' : 'idle',
      -Math.PI / 2,
    )
    return
  }
  const at = s.gifts[idx]
  if (distance(p, at) > 0.44) {
    walk(s, 'braids', nextStop(s, [at]))
    return
  }
  r.giftInHand = r.giftIds.splice(idx, 1)[0]
  s.gifts.splice(idx, 1)
  act(s, 'braids', 'carry', heading(p, homes.braids))
  record(s, 'pickup', '双辫子接过饼干', { piece: r.giftInHand })
}

function prayer(s: State) {
  const r = s.runtime,
    current = s.prayer
  const progressing =
    (!r.unlit && !r.obstructed) || !!s.pending || (r.relay > 0 && r.relay < 600 && s.bridge.foot)
  if (progressing || r.meal === s.tick) r.blocked = 0
  else r.blocked++
  let next: State['prayer'] = 0
  const f = r.farm
  const h = s.hazard
  if (inDanger(s)) next = 0
  else if (s.eaten < 6) next = 1
  else if (s.night.served >= 0 || (s.night.invited >= 0 && !s.on)) next = 0
  else if (h.joint && !h.mural) next = h.fieldResolved ? 5 : h.roadResolved ? 3 : 8
  else if (r.town.builder && r.town.sites[r.town.builder].stopped >= 80) next = 7
  else if (f.active && f.stuck >= 80) {
    if (s.water.flooded && r.blocked >= 80 && s.cart.food > 0 && f.wait === '缺水' && !h.joint) {
      beginJoint(s)
      next = 8
    } else if (f.wait === '取水路断了' || f.wait === '瓶盖未放稳') next = 4
    else if (f.wait === '缺光' || f.wait === '缺水') next = 3
  } else if (f.active && !s.bridge.stable && !s.cart.trip) next = 0
  else if (!progressing && r.blocked >= 80) {
    next = r.unlit ? 6 : !s.cart.trip && (current === 0 || (current === 2 && s.tick < r.prompt)) ? 2 : 5
  }
  if (next !== current) {
    s.prayer = next
    focus(s)
    s.replay = -100
    r.lastPrayer = s.tick
    r.prompt = s.tick + (next === 8 ? 360 : 320)
    r.guide = 0
    if (next)
      record(
        s,
        'prayer',
        next === 3
          ? '举碗示干土与光'
          : next === 4
            ? '满瓶盖，空水碗'
            : next === 8
              ? '田畦与粮路一同求助'
              : next === 7
                ? '试门受阻'
                : next === 6
                  ? '举起熄灯'
                  : '比照车轮',
        { prayer: next },
      )
  }
  if (s.prayer && s.tick >= r.prompt && r.guide < 2 && !progressing) {
    r.prompt = s.tick + 540
    r.guide++
  }
}
// The child takes 60 actual steps from behind the altar. Stop if another
// task moved them. Later prayers can repeat a gesture, never this walk.
const altarStep = { x: LAND.altar.x, z: -2.245 }
function petition(s: State) {
  const r = s.runtime,
    t = s.tick
  const child = s.people.child,
    ritual = r.ritual
  const busy = claimed(s, 'child'),
    danger = inDanger(s)
  if (t < 100 && !ritual.stopped) {
    const expected = { x: homes.child.x, z: homes.child.z - 0.04 * Math.min(t - 1, 60) }
    if (busy || danger || s.eaten >= 6 || distance(child, expected) > EPS) ritual.stopped = true
  }
  if (busy) return
  if (s.eaten >= 6) {
    const eating = t - r.meal < 64
    act(s, 'child', eating ? 'eat' : 'idle', eating ? -Math.PI / 2 : heading(child, s.cart))
    return
  }
  if (danger || s.prayer !== 1) {
    act(s, 'child', 'idle')
    return
  }
  if (t < 100 && !ritual.stopped) {
    if (t <= 60) walk(s, 'child', altarStep, 'dish', 0.04)
    if (t >= 60) act(s, 'child', 'tap', -Math.PI / 2)
    if (t === 93 && !ritual.placed) {
      ritual.placed = true
      record(s, 'emptyDish', '把空碟轻轻放在祭坛上')
    }
    return
  }
  // Replays use the prayer hand gesture on the seated dish. A second tap
  // would restart the delivery and could put the same dish in two places.
  if (ritual.placed && (t < 224 || (s.replay >= 183 && t - s.replay < 100)))
    act(s, 'child', 'dish', -Math.PI / 2)
  else if (r.guessed + 48 > t) act(s, 'child', 'hungry', -Math.PI / 2)
  else if ((t >= 400 && t < 470) || (r.guide === 2 && t > r.prompt - 500))
    act(s, 'child', 'point', heading(child, LAND.box))
  else act(s, 'child', ritual.stopped && !ritual.placed ? 'hungry' : 'dish', -Math.PI / 2)
}
function opening(s: State) {
  const r = s.runtime,
    eating = s.tick - r.meal < 64
  petition(s)
  if (s.cart.driver !== 'farmer' && r.hand?.next !== 'farmer' && !claimed(s, 'farmer')) {
    if (eating) act(s, 'farmer', 'eat')
    else if (walk(s, 'farmer', homes.farmer))
      act(s, 'farmer', s.eaten < 6 ? 'hungry' : 'idle', -Math.PI / 2)
  }
}
function witnesses(s: State) {
  const r = s.runtime,
    c = s.cart,
    id = c.driver
  if (
    s.pending ||
    s.station !== 'none' ||
    r.town.builder ||
    s.night.invited >= 0 ||
    r.emergency.transfer >= 0
  )
    return
  if (r.closed) {
    if (!r.relay || r.relay >= 160) {
      const bank = along(coords(s.people.artisan).x > 7 ? 11.55 : 3, 1.6)
      if (walk(s, 'artisan', bank)) act(s, 'artisan', r.inspection ? 'inspect' : 'point', ROAD_ANGLE)
    }
    return
  }
  const replay = s.tick - s.replay
  if (s.tick - r.meal < 64 && r.signal < 0 && r.phase === 'idle') {
    for (const actor of ['artisan', 'bun', id] as const) act(s, actor, 'eat', -Math.PI / 2)
    return
  }
  if (r.phase === 'idle' && s.tick - r.shade >= 22) {
    if (r.unlit) act(s, id, r.relay ? 'point' : 'lamp', ROAD_ANGLE)
    else if (s.prayer === 2 || s.prayer === 5) {
      act(s, id, replay < 40 || s.tick - r.lastPrayer < 40 ? 'wheel' : 'point', ROAD_ANGLE)
    } else act(s, id, r.obstructed && s.tick > 80 ? 'wheel' : 'idle', ROAD_ANGLE)
  }
  if (r.signal >= 0) return
  if (r.phase !== 'idle') {
    const pos = along(0.6, 1.2)
    if (walk(s, 'artisan', pos)) act(s, 'artisan', 'idle', heading(pos, c))
    if (walk(s, 'bun', along(1.1, -1.0))) act(s, 'bun', 'idle', ROAD_ANGLE)
    return
  }
  if (s.tick < 80 && !s.bridge.stable) return
  // Stand clear of both the useful bridge surface and the player's drop area.
  const d = r.unlit ? Math.min(r.darkAt, 3) : 3
  const pos = along(d, 1.6)
  if (walk(s, 'artisan', pos)) {
    const target = r.unlit ? routePoint(r.route, r.darkAt) : s.bridge.stable ? s.bridge.from : along(4.5)
    const cue = r.unlit || (r.guide && s.tick - r.prompt < -500)
    act(s, 'artisan', cue ? 'point' : 'inspect', heading(pos, target))
  }
}

export function village(s: State) {
  const r = s.runtime
  collect(s)
  if (s.tick - r.lastResult === 20 && s.tick - r.guessed >= 160 && (r.obstructed || r.unlit))
    r.guessed = s.tick
  prayer(s)
  opening(s)
  witnesses(s)
}

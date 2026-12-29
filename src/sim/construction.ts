import { LAND, ROAD_ANGLE, type ActorId, type Point, type State } from '../contract'
import { STORE, type Facility } from '../night'
import { blockedAt, coords, distance, heading, mix, point } from './geometry'
import { station } from './haul'
import { act, record, routePoint, walk } from './state'
import { claimed, reserve } from './town'

const wood = { x: -0.8, z: 1.6 }
const sites: Facility[] = ['granary', 'station']
const rack = (id: Facility) => {
  const x = id === 'station' ? 2.45 : -4.6
  return { x, z: wood.z - Math.sqrt(36 - (x - wood.x) ** 2) }
}
const siteEdge = (s: State, id: Facility) => {
  const p = s.night[id].pose
  return { x: p.x + 0.42, z: p.z + 1.42 }
}

function openSites(s: State) {
  for (const id of sites) {
    const b = s.night[id]
    if (b.start >= 0 || !(id === 'granary' ? s.runtime.farm.independent : s.runtime.cartIndependent))
      continue
    b.start = s.tick
    record(s, 'plan', id === 'granary' ? '独立收成，议定粮仓' : '独立送达，议定驿站', { site: id })
  }
}

// A real sack from the common store accompanies the granary trial. The same
// item is returned before giving the carrier another task.
function granaryTrial(s: State) {
  const n = s.night,
    r = s.runtime,
    site = n.granary,
    t = site.progress,
    job = r.town.sites.granary
  const id = s.cart.driver === 'farmer' ? 'driver' : 'farmer'
  if (claimed(s, id)) return
  reserve(s, id, 'granaryTrial')
  const artisan = siteEdge(s, 'granary'),
    front = { x: site.pose.x + 0.95, z: site.pose.z }
  if (walk(s, 'artisan', artisan)) act(s, 'artisan', 'inspect', heading(artisan, site.pose))
  if (t < 160) {
    if (walk(s, id, STORE)) act(s, id, 'inspect', heading(STORE, front))
    if (++site.progress === 160) record(s, 'granaryTrial', '宽檐帽背粮袋试门', { site: 'granary' })
    return
  }
  const x = t - 160
  if (!job.sack) {
    if (!r.town.food.length) return
    job.sack = r.town.food.shift()!
    s.stock = r.town.food.length
    record(s, 'sackOut', '取出试门用的粮袋', { meal: job.sack })
  }
  const p =
    x < 20
      ? STORE
      : x < 80
        ? mix(STORE, front, (x - 19) / 60)
        : x < 140
          ? front
          : mix(front, STORE, (x - 139) / 60)
  if (blockedAt(s, { ...p, angle: heading(STORE, front) })) {
    site.blocked = true
    act(s, id, 'point', heading(s.people[id], site.pose))
    return
  }
  Object.assign(s.people[id], point(p))
  act(s, id, 'carry', x < 110 ? heading(STORE, front) : heading(front, STORE))
  site.blocked = false
  if (++site.progress === 360) {
    r.town.food.unshift(job.sack)
    s.stock = r.town.food.length
    record(s, 'sackBack', '试门通过，原袋归还', { meal: job.sack })
    job.sack = null
    act(s, id, 'thanks', heading(STORE, artisan))
  }
}

function materials(s: State, id: Facility) {
  const b = s.night[id],
    job = s.runtime.town.sites[id]
  if (b.materials >= 4) return
  const dock = rack(id)
  if (!job.porter) {
    const candidates: ActorId[] = ['braids', 'bun', 'farmer', 'driver']
    job.porter =
      candidates.find(
        (a) =>
          !claimed(s, a) &&
          a !== s.cart.driver &&
          (a !== 'braids' || (!s.runtime.giftInHand && !s.gifts.length)) &&
          !(id === 'granary' && a === 'farmer' && b.progress < 360),
      ) ?? null
  }
  const a = job.porter
  if (!a || claimed(s, a)) return
  reserve(s, a, 'materials')
  if (!job.journey && distance(s.people[a], dock) > 0.001) {
    walk(s, a, dock)
    return
  }
  if (b.progress < 360) {
    act(s, a, 'idle', heading(dock, b.pose))
    return
  }
  const t = job.journey
  if (t < 80) walk(s, a, wood)
  else if (t < 110) act(s, a, 'timber', heading(wood, dock))
  else if (t < 210) walk(s, a, dock, 'timber', 0.06)
  else act(s, a, 'timber', heading(dock, b.pose))
  if (++job.journey === 240) {
    b.materials++
    job.journey = 0
    record(s, 'materials', '送到一捆木料', { site: id, bundle: b.materials, porter: a })
    if (b.materials === 4) {
      act(s, a, 'idle', heading(dock, b.pose))
      job.porter = null
    }
  }
}

function assemble(s: State, id: Facility) {
  const n = s.night,
    b = n[id],
    job = s.runtime.town.sites[id]
  const t = b.progress,
    edge = siteEdge(s, id)
  if (!walk(s, 'artisan', edge)) return
  const obstruction = blockedAt(s, { ...b.pose, angle: b.pose.angle })
  if (obstruction) {
    b.blocked = true
    job.inspect = 40
    act(s, 'artisan', 'point', heading(edge, b.pose))
    return
  }
  if (job.inspect > 0) {
    job.inspect--
    act(s, 'artisan', 'inspect', heading(edge, b.pose))
    return
  }
  b.blocked = false
  const need = [600, 900, 1200, 1500].filter((threshold) => t >= threshold).length
  if (need > b.materials) {
    act(s, 'artisan', 'point', heading(edge, wood))
    return
  }
  act(s, 'artisan', t < 600 || t >= 1700 ? 'inspect' : 'hammer', heading(edge, b.pose))
  if (++b.progress !== 1800) return
  b.done = s.tick
  s.runtime.illuminated = null
  record(s, 'built', id === 'granary' ? '粮仓完工' : '驿站完工', { site: id, materials: b.materials })
  if (n.invited < 0) {
    n.invited = s.tick
    act(s, 'artisan', 'invite', heading(edge, LAND.lamp))
    record(s, 'invite', '第一座设施完工，挂起月亮信', { site: id })
  }
}

// A single mallet gives priority to the earlier unblocked project. Already
// delivered bundles stay with their own building during switches.
export function construct(s: State) {
  openSites(s)
  const n = s.night,
    r = s.runtime,
    town = r.town
  const candidates = sites
    .filter((k) => n[k].start >= 0 && n[k].start < s.tick && n[k].done < 0)
    .sort((a, b) => Number(n[a].blocked) - Number(n[b].blocked) || n[a].start - n[b].start)
  if (!candidates.length) {
    town.builder = null
    if (n.invited >= 0 && s.on && s.tick - n.invited < 60 && !claimed(s, 'artisan')) {
      reserve(s, 'artisan', 'invite')
      act(s, 'artisan', 'invite', heading(s.people.artisan, LAND.lamp))
    }
    return
  }
  const id = (town.builder = candidates[0]),
    b = n[id],
    job = town.sites[id]
  if (claimed(s, 'artisan')) return
  reserve(s, 'artisan', 'construct')
  materials(s, id)
  if (b.progress < 360) {
    if (id === 'granary') granaryTrial(s)
    else {
      reserve(s, s.cart.driver, 'stationTrial')
      station(s)
      b.progress = r.stationSteps
      b.blocked = s.station === 'blocked'
    }
  } else assemble(s, id)
  job.stopped = b.blocked ? job.stopped + 1 : 0
  if (job.stopped === 1)
    record(s, 'siteBlocked', '门口受阻，保留原工程', { site: id, progress: b.progress })
  if (b.done >= 0) town.builder = null
}

export function returnHelper(s: State) {
  const r = s.runtime,
    t = r.town
  const id = s.cart.driver === 'bun' ? 'driver' : 'bun'
  if (r.relay !== 600 || !r.cartIndependent || claimed(s, id)) return
  if (t.bunReturn < 0) t.bunReturn = id === 'driver' ? Math.max(0, coords(s.people[id]).x) : 16.8
  if (t.bunReturn === 0) return
  reserve(s, id, 'return')
  if (t.bunBank !== null) {
    const d = t.bunBank - t.bunReturn
    t.bunReturn += Math.sign(d) * Math.min(0.075, Math.abs(d))
    if (walk(s, id, routePoint(r.route, t.bunReturn)) && Math.abs(t.bunBank - t.bunReturn) < 1e-8)
      t.bunBank = null
    return
  }
  if ((!s.bridge.foot || r.closed || s.pending) && t.bunReturn >= r.route.entry) {
    act(s, id, 'point', ROAD_ANGLE + Math.PI)
    return
  }
  if (walk(s, id, routePoint(r.route, t.bunReturn))) {
    t.bunReturn = Math.max(0, t.bunReturn - 0.075)
    if (t.bunReturn === 0) act(s, id, 'idle', -Math.PI / 2)
  }
}

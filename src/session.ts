import { PEOPLE, type State } from './contract'
import { U } from './hydro'
import type { DeskView } from './view'
import type { Controls } from './controls'

type Bookmark = ReturnType<DeskView['bookmark']>
interface Save {
  schema: number
  key: string
  run: string
  serial: number
  action: number
  generation: number
  snapshot: State
  camera: Bookmark
  taught: string[]
}
const known = (id: unknown) => PEOPLE.some((p) => p === id)
const inRange = (n: number, a: number, b: number) => Number.isSafeInteger(n) && n >= a && n <= b
function safeShape(data: unknown, base: unknown): boolean {
  if (base === null) return true
  if (Array.isArray(base))
    return (
      Array.isArray(data) && data.length >= base.length && base.every((x, i) => safeShape(data[i], x))
    )
  if (typeof base === 'object') {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return false
    return Object.entries(base).every(
      ([key, v]) => Object.hasOwn(data, key) && safeShape((data as Record<string, unknown>)[key], v),
    )
  }
  return typeof data === typeof base && (typeof data !== 'number' || Number.isFinite(data))
}
export function validProgress(s: State) {
  const n = s.night,
    h = s.hazard,
    w = s.water,
    t = s.runtime.town
  if (
    !inRange(s.tick, 0, 1e9) ||
    !known(s.cart.driver) ||
    !known(s.runtime.farm.carrier) ||
    !PEOPLE.every((id) => s.people[id].id === id) ||
    h.victims.some((v) => !known(v.id)) ||
    h.remembered.some((id) => !known(id)) ||
    (h.helper !== null && !known(h.helper)) ||
    (h.target !== null && !known(h.target))
  )
    return false
  if (
    s.pending &&
    (!['pencil', 'eraser'].includes(s.pending.id) ||
      !Number.isFinite(s.pending.pose.x + s.pending.pose.z + s.pending.pose.angle))
  )
    return false
  if (
    !inRange(s.eaten, 0, 6) ||
    !inRange(s.stock, 0, 1e7) ||
    !inRange(s.aid, 0, 1e7) ||
    !inRange(s.cart.food, 0, 6) ||
    s.gifts.length !== s.runtime.giftIds.length ||
    s.lamps.length > 3 ||
    s.lamps.some((p) => !Number.isFinite(p.x + p.z))
  )
    return false
  if (
    w.held !== null ||
    w.tilting ||
    !inRange(w.cupLeft, 0, 8 * U) ||
    !inRange(w.capLeft, 0, 2.5 * U) ||
    !inRange(w.paperLeft, 0, 4 * U) ||
    !inRange(w.bowl, 0, U) ||
    w.plots.length !== 2 ||
    w.channel.length !== 60 ||
    w.plots.some((p) => !inRange(p.water, 0, 2 * U)) ||
    w.channel.some((amount) => !inRange(amount, 0, 8 * U))
  )
    return false
  for (const sun of [...w.priorSuns, w.sun])
    if (sun && (!inRange(sun.until - s.tick, 0, 400) || !Number.isFinite(sun.at.x + sun.at.z)))
      return false
  const holds = [
    ...t.food,
    ...n.plates,
    n.gift,
    ...n.couriers.map((c) => c.food),
    t.sites.granary.sack,
  ].filter((m) => m != null)
  if (
    holds.length !== t.serial ||
    t.food.length !== s.stock ||
    new Set(holds.map((m) => m.id)).size !== holds.length ||
    holds.some((m) => !inRange(m.id, 1, t.serial) || !['plot', 'trip'].includes(m.source))
  )
    return false
  if (
    n.plates.length !== 6 ||
    n.homes.length !== 3 ||
    new Set(n.couriers.map((c) => c.id)).size !== n.couriers.length ||
    new Set(n.couriers.map((c) => c.target)).size !== n.couriers.length
  )
    return false
  for (const c of n.couriers) {
    if (!known(c.id) || !inRange(c.target, 0, 6) || (c.target === 6 ? n.gift : n.plates[c.target]))
      return false
    if (
      !['out', 'pick', 'back', 'set'].includes(c.phase) ||
      !!c.food !== (c.phase === 'back' || c.phase === 'set')
    )
      return false
    if (['out', 'back'].includes(c.phase) && !t.paths[c.id]?.length) return false
  }
  if (
    (n.served >= 0 && (!n.gift || !n.plates.every(Boolean) || n.invited < 0)) ||
    (n.taken >= 0 && (n.served < 0 || n.taken < n.served)) ||
    (n.review >= 0 && (n.taken < 0 || n.review >= n.reviewLength))
  )
    return false
  return true
}
export function progressNote(s: State) {
  const n = s.night
  if (s.hazard.victims.some((v) => v.stage === 'water' || v.stage === 'climb'))
    return '岸边还有人在等接应。'
  if (s.pending || s.water.rulerPending) return '等人和车离开，再挪动支撑。按 Esc 可以撤销。'
  if (n.review >= 0) return '回顾停在刚才的画面。'
  if (n.taken >= 0) return '你已接过小碟，晚饭还在继续。'
  if (n.served >= 0) return '满碟已递到桌边。'
  if (n.gift) return '第七份已经装好。'
  if (n.couriers.some((c) => c.target === 6 && c.food)) return '最后一份菜还在路上。'
  if (n.setup > 0) return '桌上已经摆好 ' + n.plates.filter(Boolean).length + ' 盘。'
  if (n.invited >= 0) return '月亮信挂在灯绳上。'
  if (s.cart.food) return '车上还载着 ' + s.cart.food + ' 份粮。'
  return '村庄停在第 ' + Math.floor(s.tick / 1200) + ' 分 ' + Math.floor((s.tick / 20) % 60) + ' 秒。'
}

// Save a completed world, never pointer capture or uncommitted preview poses.
export class Session {
  private run: string = crypto.randomUUID?.() ?? String(performance.timeOrigin)
  private serial = 0
  action = 0
  unavailable = false
  unreadable = false
  stats = { bytes: 0, encode: 0, write: 0 }
  private readonly key: string
  private first = true
  constructor(build: string, entry: string) {
    this.key = 'DeskboundGods:' + build + ':' + location.pathname + ':' + entry
  }
  read(base: State, view: DeskView): Save | null {
    try {
      const nav = performance.getEntriesByType('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined
      if (nav?.type !== 'reload') {
        sessionStorage.removeItem(this.key)
        return null
      }
      const text = sessionStorage.getItem(this.key)
      if (!text) return null
      let candidate: Save | null = null
      try {
        const r: Save = JSON.parse(text),
          c = r.camera
        if (
          r.schema === 4 &&
          r.key === this.key &&
          typeof r.run === 'string' &&
          inRange(r.serial, 1, 1e9) &&
          inRange(r.action, 0, 1e9) &&
          inRange(r.generation, 1, 1e9) &&
          Array.isArray(r.taught) &&
          r.taught.every((x) => typeof x === 'string') &&
          safeShape(c, view.bookmark()) &&
          c.frame.zoom > 0 &&
          c.frame.zoom < 100 &&
          c.frame.fov > 1 &&
          c.frame.fov < 90 &&
          (!c.follow || known(c.follow)) &&
          (!c.roll || safeShape(c.roll, c.frame)) &&
          (!c.returning ||
            (safeShape(c.returning.from, c.frame) && Number.isFinite(c.returning.elapsed))) &&
          safeShape(r.snapshot, base) &&
          r.snapshot.seed === base.seed &&
          validProgress(r.snapshot)
        )
          candidate = r
      } catch {
        /* Treat incompatible or truncated saves as a single failed record. */
      }
      if (!candidate) {
        this.unreadable = true
        sessionStorage.removeItem(this.key)
        return null
      }
      this.run = candidate.run
      this.serial = candidate.serial
      this.action = candidate.action
      this.first = false
      return candidate
    } catch {
      this.unavailable = true
      return null
    }
  }
  newRun() {
    this.run = crypto.randomUUID?.() ?? String(performance.now())
    this.serial = 0
    this.first = true
    this.action = 0
    this.unavailable = false
    try {
      sessionStorage.removeItem(this.key)
    } catch {
      this.unavailable = true
    }
  }
  checkOwner() {
    try {
      const raw = sessionStorage.getItem(this.key)
      if (raw && JSON.parse(raw).run !== this.run) this.unavailable = true
    } catch {
      this.unavailable = true
    }
  }
  save(s: State, view: DeskView, input: Controls, generation: number) {
    if (this.unavailable) return
    try {
      const start = performance.now()
      const w = s.water,
        a = input.active
      const snapshot: State = {
        ...s,
        water: { ...w, held: null, tilting: false, tilt: 0, stream: 0 },
        light: a?.target === 'lamp' && a.crossed ? a.light : s.light,
        runtime: { ...s.runtime, illuminated: null },
      }
      if (!validProgress(snapshot)) return
      const data: Save = {
        schema: 4,
        key: this.key,
        run: this.run,
        serial: this.serial + 1,
        action: this.action,
        generation,
        snapshot,
        camera: view.bookmark(),
        taught: input.bookmark(),
      }
      const text = JSON.stringify(data)
      const writing = performance.now()
      sessionStorage.setItem(this.key, text)
      this.stats = {
        encode: writing - start,
        write: performance.now() - writing,
        bytes: new TextEncoder().encode(text).length,
      }
      this.serial++
      this.first = false
    } catch {
      this.unavailable = true
      if (this.first)
        try {
          sessionStorage.removeItem(this.key)
        } catch {}
    }
  }
}

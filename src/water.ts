import { LAND, type State, type Pose, type Intent, type Point } from './contract'
import { U, SOLAR, SHOAL, PLOTS, FLOOD, channel, type Extra, type Water, type Spill } from './hydro'
import { distance, wet, lightOnly, local, axis, point, pose } from './sim/geometry'
import { record } from './sim/state'
import { rulerBusy } from './sim/farm'

const finite = (p: Point) => Number.isFinite(p.x) && Number.isFinite(p.z)
const onDesk = (p: Point, pad = 0) => finite(p) && Math.abs(p.x) <= 19 - pad && Math.abs(p.z) <= 13 - pad
const inside = (p: Point, center: Point, width: number, depth: number) =>
  Math.abs(p.x - center.x) <= width && Math.abs(p.z - center.z) <= depth
const patch = (p: Point) => PLOTS.findIndex((q) => inside(p, q, 1.14, 1.42))
const book = (p: Point, margin = 0) => inside(p, LAND.book, 3.35 + margin, 2.2 + margin)
function fixed(s: State, p: Point, margin: number) {
  const n = s.night
  return (
    n.homes.some((q) => inside(p, q, 1.25 + margin, 1.25 + margin)) ||
    [n.granary, n.station].some((b) => b.done >= 0 && inside(p, b.pose, 1.12 + margin, 1.12 + margin)) ||
    inside(p, { x: 16.3, z: 9.2 }, 2 + margin, 1.9 + margin) ||
    distance(p, LAND.lamp) < 1.4 + margin
  )
}
export function extra(id: unknown): id is Extra {
  return id === 'cup' || id === 'cap' || id === 'paper' || id === 'ruler'
}
export function cupBase(d: Pose): Pose {
  return { x: d.x - 1.65 * Math.sin(d.angle), z: d.z + 1.65 * Math.cos(d.angle), angle: d.angle }
}
export function canShine(s: State, p: Point) {
  return (
    s.on &&
    s.sun &&
    onDesk(p) &&
    !fixed(s, p, 0) &&
    !book(p) &&
    distance(p, LAND.altar) > 0.84 &&
    distance(p, SOLAR) > 0.57 &&
    distance(p, s.water.cup) > 1.7
  )
}
export function canPlace(s: State, id: Extra, p: Pose) {
  if (!Number.isFinite(p.angle) || !onDesk(p)) return false
  const w = s.water
  if (id === 'cup' || id === 'cap') {
    const radius = id === 'cup' ? 1.7 : 1.03
    const other = id === 'cup' ? w.cap : w.cup
    if (!onDesk(p, radius) || wet(p, radius - 0.12) || fixed(s, p, radius) || book(p, radius))
      return false
    if (
      distance(p, other) < 2.72 ||
      distance(p, LAND.altar) < radius + 0.56 ||
      distance(p, SOLAR) < radius + 0.35
    )
      return false
    if (PLOTS.some((q) => inside(p, q, 1.05 + radius, 1.3 + radius))) return false
    if (
      Object.values(s.people).some((a) => distance(a, p) < radius + 0.12) ||
      distance(s.cart, p) < radius + 0.56
    )
      return false
    for (const [t, len, wide] of [
      [s.pencil, 4, 0.55],
      [s.eraser, 0.8, 0.7],
      [w.ruler, 2, 0.625],
    ] as const) {
      const at = local(t, p)
      if (Math.hypot(Math.max(0, Math.abs(at.x) - len), Math.max(0, Math.abs(at.z) - wide)) < radius)
        return false
    }
    if (w.cells[key(Math.round(p.x * 10), Math.round(p.z * 10))]) return false
  } else {
    const [l, b] = id === 'ruler' ? [2, 0.625] : [1.275, 1.05]
    if (fixed(s, p, 0) || distance(p, w.cup) < 1.75 || distance(p, w.cap) < 1.05) return false
    for (const x of [-l, l]) for (const z of [-b, b]) if (!onDesk(axis(p, x, z))) return false
    if (
      id === 'ruler' &&
      Object.values(s.people).some((a) => inside(local(p, a), { x: 0, z: 0 }, 2.1, 0.72))
    )
      return false
  }
  return true
}

function commit(s: State, id: Extra, p: Pose) {
  const w = s.water
  w[id] = pose(p)
  if (id === 'paper') w.paperTucked = false
  if (id === 'cup') s.runtime.illuminated = null
  record(s, 'putTool', '放下' + { cup: '水杯', cap: '瓶盖', paper: '纸巾', ruler: '短木尺' }[id], {
    id,
    pose: pose(p),
  })
}
export function handleWater(s: State, cmd: Intent): boolean {
  const w = s.water
  switch (cmd.type) {
    case 'liftTool':
      if (w.held) return true
      w.held = cmd.id
      w.rulerPending = null
      if (cmd.id === 'cup') {
        w.still = 0
        w.refill = false
        s.runtime.illuminated = null
      }
      record(s, 'liftTool', '拿起物件', { id: cmd.id })
      return true
    case 'tilt':
      if (w.held !== 'cup' || !finite(cmd.at)) return true
      w.aim = point(cmd.at)
      if (cmd.on !== w.tilting)
        record(s, 'tilt', cmd.on ? '杯沿开始倾斜' : '扶正水杯', { at: w.aim, on: cmd.on })
      w.tilting = cmd.on
      if (!cmd.on) w.tilt = w.stream = 0
      return true
    case 'cupTap':
      w.ripple = s.tick
      return true
    case 'putTool':
    case 'dropTool': {
      const id = w.held
      if (id === 'cup') s.runtime.illuminated = null
      w.held = null
      w.tilting = false
      w.tilt = w.stream = 0
      if (cmd.type === 'putTool' && cmd.id === id && canPlace(s, id, cmd.pose)) {
        if (id === 'ruler' && rulerBusy(s)) {
          w.rulerPending = pose(cmd.pose)
          record(s, 'rulerPending', '等取水人离开尺面', { pose: pose(cmd.pose) })
        } else commit(s, id, cmd.pose)
      } else if (id) record(s, 'returnTool', '原物放回，保留水量', { id })
      return true
    }
    case 'sunlight':
      if (canShine(s, cmd.at)) {
        if (w.sun) w.priorSuns.push(w.sun)
        w.sun = { at: point(cmd.at), until: s.tick + 400 }
        s.sun = false
        s.runtime.illuminated = null
        record(s, 'sunlight', '放下一束掌心日光', { at: point(cmd.at), until: w.sun.until })
      }
      return true
    case 'switch':
      if (s.on && (w.sun || w.priorSuns.length)) {
        w.sun = null
        w.priorSuns = []
        record(s, 'sunOff', '关灯收起已放出的日光')
      }
      return false
    case 'cancel':
      if (w.rulerPending) {
        w.rulerPending = null
        record(s, 'cancelRuler', '保留取水便道')
        return true
      }
      return false
    default:
      return false
  }
}

const key = (x: number, z: number) => x + ',' + z
const tile = (x: number, z: number, ox: number, oz: number): Spill => ({
  x: x / 10,
  z: z / 10,
  amount: 0,
  heat: 0,
  ox,
  oz,
})
function soil(s: State, i: number, n: number) {
  const w = s.water,
    t = w.plots[i],
    delta = Math.min(n, 2 * U - t.water)
  if (delta > 0) {
    t.water += delta
    t.assisted = true
    if (t.water === 2 * U) record(s, 'watered', '田地吸足两碗水', { plot: i })
  }
  if (n > delta) w.channel[0] += n - delta
}
function shoal(at: Point) {
  const q = local(SHOAL, at)
  return Math.abs(q.x) <= 1.5 && Math.abs(q.z) <= 0.75
}
function land(s: State, at: Point, n: number, fromCap = false) {
  const w = s.water
  if (!onDesk(at)) {
    w.drained += n
    return
  }
  if (!fromCap && w.held !== 'cap' && distance(at, w.cap) <= 1.06) {
    const amount = Math.min(2.5 * U - w.capLeft, n)
    if (amount > 0) w.capAdded = s.tick
    w.capLeft += amount
    if (amount && w.capLeft === 2.5 * U) record(s, 'fullCap', '瓶盖已满', { at: point(w.cap) })
    if (n > amount) land(s, axis(w.cap, 0, -1.17), n - amount, true)
    return
  }
  const i = patch(at)
  if (i >= 0) {
    soil(s, i, n)
    return
  }
  if (shoal(at)) {
    w.shoal += n
    return
  }
  if (distance(at, FLOOD) < 0.96 || wet(at)) {
    w.flood += n
    return
  }
  const d = at.x - FLOOD.x + 6
  if (d >= 0 && d < 6 && Math.abs(at.z - FLOOD.z) < 0.18) {
    w.channel[Math.floor(10 * d)] += n
    return
  }
  const x = Math.round(at.x * 10),
    z = Math.round(at.z * 10)
  const cell = (w.cells[key(x, z)] ??= tile(x, z, x, z))
  cell.amount += n
}

// A cell may distribute no more than its starting volume. Use a single update
// for all edges, so flowing water cannot cross a second edge in the same tick.
export function portions(requests: number[], budget: number) {
  const total = requests.reduce((a, b) => a + b, 0)
  if (total <= budget) return requests
  const out = requests.map((n) => Math.floor((n * budget) / total))
  let left = budget - out.reduce((a, b) => a + b, 0)
  for (let i = 0; left && i < out.length; i++)
    if (out[i] < requests[i]) {
      out[i]++
      left--
    }
  return out
}
const directions = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
]
function diffuse(s: State) {
  const w = s.water,
    cells = w.cells
  const changes = new Map<Spill, number>()
  const add = (a: Spill, n: number) => changes.set(a, (changes.get(a) ?? 0) + n)
  for (const c of Object.values(cells)) {
    if (c.amount < 2) continue
    const x = Math.round(c.x * 10),
      z = Math.round(c.z * 10)
    const targets: Spill[] = [],
      requests: number[] = []
    for (const [dx, dz] of directions) {
      const nx = x + dx,
        nz = z + dz,
        k = key(nx, nz)
      if ((nx - c.ox) ** 2 + (nz - c.oz) ** 2 > 100) continue
      const target = cells[k] ?? tile(nx, nz, c.ox, c.oz)
      const delta = Math.floor((c.amount - target.amount) / 2)
      if (delta < 1) continue
      if (fixed(s, target, 0) || book(target) || distance(target, w.cup) < 1.53) continue
      cells[k] = target
      targets.push(target)
      requests.push(delta)
    }
    portions(requests, c.amount).forEach((n, i) => {
      add(c, -n)
      add(targets[i], n)
    })
  }
  for (const [c, n] of changes) c.amount += n
  for (const [k, c] of Object.entries(cells)) {
    if (c.amount === 0) {
      delete cells[k]
      continue
    }
    if (
      !onDesk(c) ||
      patch(c) >= 0 ||
      wet(c) ||
      shoal(c) ||
      distance(c, FLOOD) < 0.96 ||
      (Math.abs(c.z - FLOOD.z) < 0.18 && c.x >= FLOOD.x - 6 && c.x < FLOOD.x)
    ) {
      land(s, c, c.amount, true)
      delete cells[k]
    }
  }
}

function paperTouches(w: Water, at: Point) {
  if (w.held === 'paper' || !w.paperLeft) return false
  const d = local(w.paper, at)
  return Math.abs(d.x) <= 1.275 && Math.abs(d.z) <= 1.05
}
function absorb(w: Water) {
  if (w.held === 'paper' || w.paperLeft === 0) return
  let budget = Math.min(3200, w.paperLeft)
  function take(n: number) {
    const delta = Math.min(n, budget)
    budget -= delta
    w.paperLeft -= delta
    return n - delta
  }
  if (paperTouches(w, FLOOD)) w.flood = take(w.flood)
  if (paperTouches(w, SHOAL)) w.shoal = take(w.shoal)
  // The leading edge dams the groove. Water that already crossed this
  // edge cannot flow backwards into a newly placed sheet.
  if (budget && Math.abs(w.paper.z - FLOOD.z) < 1.7) {
    for (let i = 0; i < w.channel.length; i++)
      if (paperTouches(w, channel(0.1 * (i + 0.5)))) {
        w.channel[i] = take(w.channel[i])
        break
      }
  }
  for (const c of Object.values(w.cells)) {
    if (!budget) break
    if (paperTouches(w, c)) c.amount = take(c.amount)
  }
}
function evaporate(s: State) {
  const w = s.water
  for (const [pool, temp, where] of [
    ['flood', 'heat', FLOOD],
    ['shoal', 'shoalHeat', SHOAL],
  ] as const) {
    w[temp] = w[pool] > 0 && lightOnly(s, where) ? Math.min(41, w[temp] + 1) : 0
    const d = Math.min(w[pool], w[temp] > 40 ? 320 : 32)
    w[pool] -= d
    w.evaporated += d
  }
  const cells = Object.values(w.cells)
  if (!cells.length) return
  let hot = 0
  for (const c of cells) {
    c.heat = lightOnly(s, c) ? Math.min(41, c.heat + 1) : 0
    if (c.heat > 40) hot++
  }
  const rate = 32 + (288 * hot) / cells.length + w.fractionalHeat
  w.fractionalHeat = rate - Math.floor(rate)
  const amounts = portions(
    cells.map((c) => c.amount),
    Math.floor(rate),
  )
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i]
    c.amount -= amounts[i]
    w.evaporated += amounts[i]
    if (!c.amount) delete w.cells[key(Math.round(c.x * 10), Math.round(c.z * 10))]
  }
}
export function waterTotal(w: Water) {
  const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0)
  return (
    w.cupLeft +
    w.capLeft +
    w.bowl +
    (4 * U - w.paperLeft) +
    sum(w.plots.map((p) => p.water)) +
    sum(w.channel) +
    sum(w.drops.map((d) => d.amount)) +
    sum(Object.values(w.cells).map((c) => c.amount)) +
    w.flood +
    w.shoal +
    w.consumed +
    w.evaporated +
    w.drained -
    w.condensed
  )
}

export function flow(s: State, fallSteps = 5) {
  const w = s.water,
    previous = w.flood
  if (w.rulerPending && !rulerBusy(s)) {
    const p = w.rulerPending
    w.rulerPending = null
    if (canPlace(s, 'ruler', p)) commit(s, 'ruler', p)
    else record(s, 'rulerCancel', '尺子的新落点被挡住，保留原路')
  }
  if (w.sun && s.tick > w.sun.until) {
    w.sun = null
    s.runtime.illuminated = null
    record(s, 'sunOff', '掌心日光熄灭')
  }
  if (w.priorSuns.some((q) => s.tick > q.until)) {
    w.priorSuns = w.priorSuns.filter((q) => s.tick <= q.until)
    s.runtime.illuminated = null
  }
  w.flood += w.channel[59]
  for (let i = 59; i > 0; i--) w.channel[i] = w.channel[i - 1]
  w.channel[0] = 0
  for (const drop of w.drops) drop.left--
  while (w.drops.length && w.drops[0].left <= 0) {
    const d = w.drops.shift()!
    land(s, d.at, d.amount)
  }
  if (w.held === 'cup' && w.tilting) {
    const max = w.tilt >= 8
    w.tilt = Math.min(8, w.tilt + 1)
    w.stream = Math.min(w.cupLeft, max ? 1600 : 100 * (2 * w.tilt - 1))
    w.cupLeft -= w.stream
    if (w.stream) {
      if (fallSteps) w.drops.push({ at: point(w.aim), amount: w.stream, left: fallSteps })
      else land(s, w.aim, w.stream)
    }
  } else w.stream = w.tilt = 0
  if (w.held === 'cup') {
    w.still = 0
    w.refill = false
  } else if (w.cupLeft + w.capLeft < 2 * U || w.refill) {
    if (++w.still > 40) {
      w.refill = true
      const n = Math.min(400, 2 * U - w.cupLeft)
      w.condensed += n
      w.cupLeft += n
      if (w.cupLeft === 2 * U) {
        w.refill = false
        w.still = 0
        record(s, 'dew', '杯中重新凝出两碗水')
      }
    }
  } else w.still = 0
  if (s.tick % 2 === 0) diffuse(s)
  absorb(w)
  evaporate(s)
  if (w.flood > 3.5 * U) {
    w.drained += w.flood - 3.5 * U
    w.flood = 3.5 * U
  }
  w.rising = w.flood > previous
  if (w.flood >= 3 * U && !w.flooded) {
    w.flooded = true
    record(s, 'flooded', '水漫过低桥', { units: w.flood })
  }
  if (w.flooded && w.flood <= 2.8 * U && !w.rising) {
    w.flooded = false
    record(s, 'recede', '车辙重新露出', { units: w.flood })
  }
  w.danger = w.flooded || (w.rising && w.flood >= U)
}

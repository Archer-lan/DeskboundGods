// Board actions, irrigation, food, villagers’ work and the evening feast.
import * as THREE from 'three'
import {
  $r,
  $t,
  $v,
  A5,
  AC,
  Ag,
  Bn,
  C5,
  Ci,
  DE,
  Ds,
  E5,
  FC,
  Ge,
  H5,
  HE,
  Hu,
  Ig,
  Is,
  J5,
  K5,
  Ku,
  LC,
  Lt,
  NC,
  Ou,
  Qc,
  Qe,
  Qh,
  Qv,
  Sn,
  T5,
  Tg,
  Tt,
  UC,
  UE,
  Ui,
  Vu,
  Xn,
  Y5,
  YE,
  Yu,
  Yv,
  Z5,
  Zr,
  Zv,
  _1,
  _5,
  _n,
  _t,
  a1,
  b1,
  bi,
  claimed,
  ct,
  dC,
  ed,
  el,
  en,
  f5,
  fieldCenters,
  g1,
  i4,
  jE,
  jv,
  kC,
  ki,
  locations,
  m5,
  mi,
  nc,
  nl,
  nn,
  oc,
  ol,
  or,
  p1,
  pi,
  qn,
  rc,
  rd,
  reserve,
  rl,
  s5,
  sharedGrace,
  tl,
  w5,
  waterUnit,
  wo,
  xr,
  y1,
  y5,
  yr,
  zC,
  zE,
} from './study.js'
import { dt } from './garden.js'
import { handsFull } from './villagers.js'
import { guideLight } from './hands.js'

function $o(n2, e) {
  let t = n2.water.sun,
    i = (r) => n2.tick <= r.until && Math.hypot(e.x - r.at.x, e.z - r.at.z) <= 4 + 1e-8
  return n2.on && ((!!t && i(t)) || n2.water.priorSuns.some(i))
}
function c1(n2, e) {
  if (
    n2.on ||
    n2.stock ||
    n2.night.gift ||
    n2.night.couriers.length ||
    n2.cart.food ||
    n2.runtime.foodOnBack ||
    (n2.hazard.start >= 0 && n2.hazard.end < 0)
  )
    return null
  let t = pi.find(
    (a) => n2.runtime.town.working[a] === 'watch' && n2.people[a].motion === 'publicBasket',
  )
  if (!t) return null
  let i = e / Sn - n2.people[t].since,
    r = (a, c) => {
      let l = Math.max(0, Math.min(1, (i - a) / (c - a)))
      return l * l * (3 - 2 * l)
    },
    o = r(0, 12) - r(40, Ag),
    s = -0.87 * (r(9, 19) - r(33, 43))
  return { id: t, lift: o, tilt: s, y: 0.228 + 0.362 * o }
}
function Kv() {
  let n2 = (e) => ({
    pose: { ...e, angle: 0 },
    start: -1,
    progress: 0,
    materials: 0,
    blocked: false,
    done: -1,
  })
  return {
    granary: { ...n2(Yv), pose: { ...Yv, angle: Math.PI / 2 } },
    station: { ...n2(locations.station), pose: { ...locations.station, angle: -Math.PI / 2 } },
    homes: locations.houses.map((e, t) => ({ ...e, angle: [0.26, -0.05, -0.27][t] })),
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
function fn(n2, e) {
  let t = e.x - n2.x,
    i = e.z - n2.z,
    r = Math.cos(n2.angle),
    o = Math.sin(n2.angle)
  return { x: t * r + i * o, z: i * r - t * o }
}
function Jh(n2 = 0) {
  let e = Tt + n2
  return { ..._t({ ...dt(7), angle: e }, -0.25), angle: e }
}
function e5(n2) {
  let e = n2.night,
    t = e.homes.map((i) => ki(i, 1.2, 1.2))
  for (let i of [e.station, e.granary]) i.done >= 0 && t.push(ki(i.pose, 1.18, 1.12))
  return t
}
function Bu(n2, e, t = 0) {
  let i = fn(n2, e)
  return Math.abs(i.x) <= n2.hx + t + ct && Math.abs(i.z) <= n2.hz + t + ct
}
function Fu(n2, e, t) {
  let i = fn(n2, e)
  return Math.hypot(Math.max(0, Math.abs(i.x) - n2.hx), Math.max(0, Math.abs(i.z) - n2.hz)) < t - ct
}
function pa(n2, e) {
  let t = Math.abs(Math.cos(n2.angle - e.angle)),
    i = Math.abs(Math.sin(n2.angle - e.angle)),
    r = fn(n2, e),
    o = fn(e, n2)
  return (
    Math.abs(r.x) < n2.hx + e.hx * t + e.hz * i - ct &&
    Math.abs(r.z) < n2.hz + e.hz * t + e.hx * i - ct &&
    Math.abs(o.x) < e.hx + n2.hx * t + n2.hz * i - ct &&
    Math.abs(o.z) < e.hz + n2.hz * t + n2.hx * i - ct
  )
}
function xn(n2, e = 0) {
  let t = qn(n2)
  return (
    Math.hypot(Math.max(0, Math.abs(t.x - 7) - 1.2), Math.max(0, Math.abs(t.z) - 2.2)) < 1.3 + e - ct
  )
}
function ma(n2, e, t) {
  if (![t.x, t.z, t.angle].every(Number.isFinite)) return false
  let i = e === 'cookie' ? ki(t, 0.32, 0.26) : nl(e, t)
  if (!Bu(nc({ x: 0, z: 0 }, locations.width / 2, locations.depth / 2), t)) return false
  for (let s of [-1, 1])
    for (let a of [-1, 1]) {
      let c = _t(i, s * i.hx, a * i.hz)
      if (Math.abs(c.x) > locations.width / 2 || Math.abs(c.z) > locations.depth / 2) return false
    }
  if (
    DE.some((s) => pa(i, s)) ||
    e5(n2).some((s) => pa(i, s)) ||
    (n2.night.setup > 0 && pa(i, nc($t, 2.2, 1.15))) ||
    Fu(i, locations.lamp, 1.5) ||
    Fu(i, n2.water.cup, 1.8) ||
    Fu(i, n2.water.cap, 1.07)
  )
    return false
  if (e === 'cookie') return !xn(t, 0.32)
  if (
    Fu(i, locations.altar, 0.55) ||
    Object.values(n2.people).some((s) => Fu(i, s, 0.21)) ||
    pa(i, ki(n2.cart, 0.87, 0.35)) ||
    n2.lamps.some((s) => Fu(i, s, 0.13))
  )
    return false
  let r = e === 'pencil' ? t : n2.pencil,
    o = e === 'eraser' ? t : n2.eraser
  return pa(nl('pencil', r), nl('eraser', o))
    ? Ou.some((s) => Bu(s, o)) && !xn(o) && Qo(n2, r, o).supported
    : true
}
function il(n2, e, t) {
  let i = fn(t, n2),
    r = fn(t, e),
    o = 0,
    s = 1
  for (let [a, c, l] of [
    [i.x, r.x - i.x, t.hx],
    [i.z, r.z - i.z, t.hz],
  ])
    if (Math.abs(c) < ct) {
      if (Math.abs(a) > l + ct) return null
    } else {
      let u = (-l - a) / c,
        f = (l - a) / c
      if (((o = Math.max(o, Math.min(u, f))), (s = Math.min(s, Math.max(u, f))), s < o - ct)) return null
    }
  return [o, s]
}
function Cg(n2, e, t) {
  let i = Math.abs(Math.cos(n2.angle - e.angle)),
    r = Math.abs(Math.sin(n2.angle - e.angle)),
    o = ki(n2, n2.hx - 0.2 * i - 0.3 * r, n2.hz - 0.2 * r - 0.3 * i)
  if (o.hx < -ct || o.hz < -ct) return false
  let s = ki({ ..._t(e, t * 1.625), angle: e.angle }, 1.425, 0.15)
  return pa({ ...o, hx: o.hx + 4 * ct, hz: o.hz + 4 * ct }, s)
}
function Pg(n2) {
  let e = n2.angle + (Math.cos(n2.angle - Tt) < 0 ? Math.PI : 0)
  return { ..._t(n2, 0.25), angle: e }
}
function kE(n2, e) {
  let t = nl('eraser', e),
    i = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([s, a]) => fn(n2, _t(t, s * t.hx, a * t.hz))),
    r = 1 / 0,
    o = -1 / 0
  for (let s = 0; s < 4; s++) {
    let a = i[s],
      c = i[(s + 1) % 4],
      l = il(a, c, nc({ x: 0, z: 0 }, 5.05, 10))
    if (l)
      for (let u of l) {
        let f = a.z + (c.z - a.z) * u
        r = Math.min(r, f)
        o = Math.max(o, f)
      }
  }
  return wo(Math.max(r + 0.45, 0.45 - o), 0, 0.9)
}
function NE(n2, e) {
  let t = nl('eraser', e)
  for (let i of [-1, 1]) {
    let r = _t(n2, 4.15 * i)
    if (Qe(r, e) > 2.1) continue
    let s = (i === -1 ? Ge(locations.village, r) : Ge(r, dt(18))) - n2.angle,
      a = Math.atan2(Math.sin(s), Math.cos(s)),
      c = Math.max(1, Math.ceil((Math.abs(a) * 90) / Math.PI))
    for (let l = 0; l <= c; l++) {
      let u = ki({ ...r, angle: n2.angle + (a * l) / c }, 0.9, 0.35)
      if (pa(u, t)) return false
    }
  }
  return true
}
function i5(n2, e, t) {
  return t + ct >= 0.4 && Cg(Ou[e], Pg(n2), e ? 1 : -1)
}
function Qo(n2, e, t) {
  let i = Pg(e),
    r = _t(i, -3.25),
    o = _t(i, 3.25),
    s = Ou.map((w) => {
      let v = il(r, o, w)
      return v ? Math.max(0, (v[1] - v[0]) * 6.5) : 0
    }),
    [a, c] = s,
    l = zE(t),
    u = Ou.map((w, v) => Bu(w, t) && !xn(t) && Cg(l, i, v ? 1 : -1)),
    f = u.some(Boolean),
    h = Ou.every((w, v) => s[v] + ct >= 0.4 && Cg(w, i, v ? 1 : -1)),
    d = n2.runtime.roadRise,
    p = [n2.seed === 'support' ? -d - 0.2 : -d, -d].map((w, v) => w + 0.3 + (u[v] ? 0.2 : 0)),
    x = Math.max(...p.map(Math.abs)),
    m = (Math.atan2(Math.abs(p[0] - p[1]), 6.5) * 180) / Math.PI,
    g = f ? 0.9 : kE(i, t),
    b = h && g + ct >= 0.6 && x <= 0.12 + ct && m <= 20 + ct,
    y = b && g + ct >= 0.8 && x <= 0.06 + ct && m <= 12 + ct && (f || NE(i, t)),
    M = h
      ? g < 0.8 - ct
        ? '入口过窄'
        : x > 0.06 + ct
          ? '入口高差过大'
          : m > 12 + ct
            ? '坡面过陡'
            : y
              ? ''
              : '车把转不过入口'
      : '桥端搭接不足'
  return {
    stable: h,
    supported: f,
    foot: b,
    cart: y,
    near: a,
    far: c,
    step: x,
    width: g,
    slope: m,
    reason: M,
    from: r,
    to: o,
  }
}
function l1(n2, e) {
  let t = n2.runtime.roadRise
  if (e === 'eraser') {
    let a = Ou.findIndex((c) => Bu(c, n2.eraser))
    return {
      bottom: a === 0 && n2.seed === 'support' ? -t - 0.2 : a >= 0 ? -t : xn(n2.eraser) ? -0.6 : 0,
      tilt: 0,
    }
  }
  let i = n2.bridge,
    r = Math.cos(n2.pencil.angle - Tt) < 0 ? -1 : 1
  if (i.stable) {
    let a = i.supported ? (qn(n2.eraser).x < 7 ? 0 : 1) : -1,
      c = (n2.seed === 'support' ? -t - 0.2 : -t) + (a === 0 ? 0.2 : 0),
      l = -t + (a === 1 ? 0.2 : 0)
    return { bottom: (c + l) / 2 - (0.25 * r * (l - c)) / 6.5, tilt: Math.atan2(r * (l - c), 6.5) }
  }
  if (!xn(_t(n2.pencil, 0.25))) return { bottom: 0, tilt: 0 }
  let o = wo((n2.tick - n2.runtime.settledSince) / 10, 0, 1),
    s = i.near >= i.far ? -1 : 1
  return { bottom: -0.26 - 0.25 * o, tilt: r * s * 0.085 * o }
}
function gi(n2, e) {
  if (n2.runtime.farm.path?.lane === 'ruler' && Bu(ki(n2.water.ruler, 2, 0.625), e)) return 0.05
  if (!n2.bridge.stable || !Bu(ki(Pg(n2.pencil), 3.25, 0.55), e)) return 0
  let { bottom: t, tilt: i } = l1(n2, 'pencil')
  return t + 0.3 + fn(n2.pencil, e).x * Math.tan(i)
}
function r5(n2, e, t, i) {
  for (let r of e5(n2)) {
    if (
      Math.min(e.x, i.x) > r.x + 1.7 ||
      Math.max(e.x, i.x) < r.x - 1.7 ||
      Math.min(e.z, i.z) > r.z + 1.7 ||
      Math.max(e.z, i.z) < r.z - 1.7
    )
      continue
    let o = il(e, i, r)
    if (!o) continue
    if ((1 - o[1]) * t < 1.55) return false
    let s = il(e, i, ki(r, 0.46, 0.42))
    if (s && (1 - s[1]) * t < 2.65) return false
  }
  for (let { area: r, h: o } of UE) {
    if (
      Math.min(e.x, i.x) > r.x + r.hx ||
      Math.max(e.x, i.x) < r.x - r.hx ||
      Math.min(e.z, i.z) > r.z + r.hz ||
      Math.max(e.z, i.z) < r.z - r.hz
    )
      continue
    let s = il(e, i, r)
    if (s && (1 - s[1]) * t < o) return false
  }
  return true
}
function Ni(n2, e) {
  if (!n2.on || Qe(n2.light, e) > 10 + ct || !r5(n2, Vu, 4.8, e)) return false
  if (n2.water.held === 'cup') return true
  let t = il(Vu, e, nc(n2.water.cup, 1.65, 1.65))
  return !t || 4.8 * (1 - t[1]) >= 3.9
}
function ga(n2, e) {
  return n2.lamps.some((t) => Qe(t, e) <= 4 + ct && r5(n2, t, 1, e))
}
function Gu(n2, e) {
  let t = ki(e, 0.9, 0.35)
  return pa(t, nl('eraser', n2.eraser)) || pa(t, nl('pencil', n2.pencil))
}
function o5(n2) {
  let e = nc(n2, 1.65, 1.65)
  return (t) => {
    let i = il(Vu, t, e)
    return !i || 4.8 * (1 - i[1]) >= 3.9
  }
}
function a5() {
  return {
    food: [],
    serial: 0,
    working: {},
    sites: { granary: s5(), station: s5() },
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
function reserved(n2, e) {
  let t = n2.runtime.town
  return (
    n2.night.couriers.some((i) => i.id === e) ||
    t.sites.station.porter === e ||
    t.sites.granary.porter === e ||
    (n2.night.served < 0 && n2.night.gift && t.offerer === e)
  )
}
function needsFood(n2) {
  let e = n2.night
  if (e.served >= 0) return n2.on && n2.stock < 7
  let t = e.plates.filter(Boolean).length + e.couriers.filter((i) => i.food).length + +!!e.gift
  return n2.stock + t < 7
}
function c5(n2, e, t, i) {
  let r = n2.runtime.town
  for (let o = 0; o < i; o++) r.food.push({ id: ++r.serial, source: e, batch: t })
  n2.stock = r.food.length
}
function l5(n2) {
  let e = n2.runtime.town,
    t = n2.night,
    i = [...t.plates, ...t.couriers.map((c) => c.food), t.gift].filter((c) => !!c),
    o = i.filter((c) => c?.source === 'plot').length * 2 < i.length ? 'plot' : 'trip',
    s = e.food.findIndex((c) => c.source === o)
  if (!e.food.length) return null
  let [a] = e.food.splice(Math.max(0, s), 1)
  n2.stock = e.food.length
  return a
}
function u5(n2, e, t, i) {
  let r = i === 'drift',
    o = r ? 1.35 : 1.8,
    s = dt(7 + (e ? o : -o), r ? -1.9 : 1.7),
    a = dt(e ? 11.25 : 2.75, r ? -1.9 : 1.9)
  Object.assign(n2.people[t], s)
  act(n2, t, i, Ge(s, a))
  return {
    id: t,
    kind: i,
    stage: 'water',
    start: s,
    bank: a,
    progress: 0,
    rescuedBy: null,
    landed: -1,
    restUntil: -1,
  }
}
function h5(n2) {
  let e = n2.hazard,
    t = n2.runtime.emergency
  t.actualLoss ||
    t.waterAction <= t.recovered ||
    n2.tick - t.waterAction > 80 ||
    ((t.actualLoss = true),
    (t.faultTrip = n2.cart.trip),
    (t.safePending = false),
    (e.safeTrips = 0),
    e.fear > 0 && (e.trust = Math.max(0, e.trust - 1)),
    (e.fear = Math.min(2, e.fear + 1)),
    n2.night.offer === 0 && (n2.night.wary = e.trust === 0),
    record(n2, 'loss', '漫水造成停运，同一场只记一次', { trust: e.trust, fear: e.fear }))
}
function u1(n2) {
  let e = n2.runtime,
    t = n2.hazard,
    i = n2.cart,
    r = e.emergency
  if (
    $r(n2) ||
    r.transfer >= 0 ||
    e.phase !== 'back' ||
    !i.food ||
    (!xi(n2, i.distance, 0.9) && !r.pair)
  )
    return
  let o = i.distance > (e.route.entry + e.route.exit) / 2 + 1e-8,
    s = r.pair || (e.town.bunReturn > 0 && xi(n2, e.town.bunReturn, 0.3))
  t.start = n2.tick
  t.end = -1
  t.victims = [u5(n2, o, i.driver, 'drift')]
  s && t.victims.push(u5(n2, o, i.driver === 'bun' ? 'driver' : 'bun', 'cling'))
  t.helper = r.isolated ? null : 'artisan'
  t.target = t.helper ? i.driver : null
  r.trip = i.trip
  r.cartBank = o ? Math.max(i.distance, e.route.exit + 1.75) : Math.min(i.distance, e.route.entry - 1.65)
  r.replacement = null
  r.transfer = 0
  r.from = {}
  r.climb = {}
  r.grip = -1
  r.pair = false
  e.hand = null
  e.closed = true
  e.inspection = 80
  e.floodTrip = i.trip
  e.drained = false
  n2.pending &&
    (record(n2, 'discardMove', '撤离中断，保留旧支撑，撤销待办', { id: n2.pending.id }),
    (n2.pending = null),
    (e.evac = e.lampEvac = e.town.bunBank = null))
  n2.night.review >= 0 &&
    (record(n2, 'reviewStop', '先处理险情', { elapsed: n2.night.review }), (n2.night.review = -1))
  record(n2, 'distress', '立即呼救，保留同一车粮', {
    people: t.victims.map((a) => a.id),
    park: r.cartBank,
  })
  h5(n2)
}
function FE(n2, e) {
  let t = n2.runtime.emergency,
    i = n2.water,
    r = n2.people[e.id]
  if (t.aidPen >= n2.hazard.start)
    for (let o of [-4, 4]) {
      let s = _t(n2.pencil, o),
        a = _t(n2.pencil, -o)
      if (Qe(s, r) <= 1.15 && !xn(a, 0.2)) return true
    }
  if (t.aidPaper >= n2.hazard.start && i.held !== 'paper') {
    let o = fn(i.paper, _n)
    if (
      e.kind === 'drift' &&
      Math.abs(o.x) <= 1.275 &&
      Math.abs(o.z) <= 1.05 &&
      !i.flooded &&
      n2.runtime.drained
    )
      return true
    let s = fn(i.paper, r)
    if (i.paperLeft > 0 && Math.abs(s.x) <= 1.4 && Math.abs(s.z) <= 1.2 && !xn(i.paper)) return true
  }
  return false
}
function Rg(n2, e, t) {
  let i = n2.runtime.emergency
  i.climb[e.id] = n2.tick
  i.from[e.id] = nn(n2.people[e.id])
  e.stage = 'climb'
  e.progress = 0
  e.rescuedBy = t
  act(n2, e.id, 'climb', Ge(n2.people[e.id], e.bank))
  record(n2, 'reach', '抓牢支撑，向岸上攀爬', { id: e.id, by: t })
}
function OE(n2) {
  let e = n2.hazard,
    t = n2.runtime.emergency
  if (!e.helper) return
  let i = e.helper
  reserve(n2, i, 'rescue')
  let r =
    e.victims.find((a) => a.stage === 'climb' && a.rescuedBy === i) ??
    e.victims.find((a) => a.stage === 'water')
  if ((e.target !== r?.id && (t.grip = -1), (e.target = r?.id ?? null), !r)) {
    act(n2, i, 'point', Ge(n2.people[i], _n))
    return
  }
  let o = qn(r.bank),
    s = dt(o.x + (o.x > 7 ? 0.65 : -0.65), o.z)
  walkTo(n2, i, s) &&
    (t.grip < 0 && (t.grip = n2.tick),
    act(n2, i, 'pull', Ge(s, n2.people[r.id])),
    n2.tick - t.grip >= 40 && r.stage === 'water' && Rg(n2, r, i))
}
function BE(n2, e) {
  let t = n2.hazard
  e.landed = n2.tick
  e.restUntil = n2.tick + (e.kind === 'drift' ? 360 : 40)
  e.stage = 'rest'
  e.progress = 0
  e.rescuedBy === 'player' && !t.remembered.includes(e.id) && t.remembered.push(e.id)
  record(n2, 'landed', '在岸上站稳', { id: e.id, by: e.rescuedBy, restUntil: e.restUntil })
}
function VE(n2, e) {
  let t = n2.hazard,
    i = n2.runtime.emergency,
    r = e.id,
    o = n2.people[r]
  if (e.stage !== 'safe') {
    if ((reserve(n2, r, 'rescue'), e.stage === 'water')) {
      let s = e.kind === 'drift'
      e.progress = wo((n2.tick - t.start) / (s ? 300 : 240), 0, 1)
      let a = qn(e.bank).x > 7,
        c = dt(a ? (s ? 9.12 : 9.25) : s ? 4.88 : 4.75, s ? -2.3 : 2.15)
      Object.assign(o, Xn(e.start, c, e.progress))
      act(n2, r, e.kind, Ge(o, e.bank))
      FE(n2, e) ? Rg(n2, e, 'player') : e.progress === 1 && Rg(n2, e, 'self')
    }
    e.stage === 'climb' &&
      ((e.progress = wo((n2.tick - i.climb[r]) / 60, 0, 1)),
      Object.assign(o, Xn(i.from[r], e.bank, e.progress)),
      e.progress === 1 && BE(n2, e))
    e.stage === 'rest' &&
      ((e.progress = wo((n2.tick - e.landed) / (e.restUntil - e.landed), 0, 1)),
      n2.tick >= e.restUntil
        ? ((e.stage = 'safe'),
          act(n2, r, 'idle'),
          record(n2, 'recovered', '整理好衣物，重新到岗', { id: r }))
        : act(n2, r, n2.tick >= e.restUntil - 40 ? 'recover' : 'rest', Ge(o, n2.cart)))
  }
}
function GE(n2) {
  let e = n2.hazard,
    t = n2.runtime,
    i = t.emergency,
    r = n2.cart,
    o = wo(i.cartBank - r.distance, -0.05, 0.05)
  if (Math.abs(o) > 1e-8) {
    r.distance += o
    r.moved += Math.abs(o)
    let f = yi(t.route, r.distance)
    Object.assign(r, { ...f, angle: f.angle + Math.PI })
  }
  if (e.end < 0) return
  let s = e.victims.find((f) => f.stage === 'safe')
  if (!s) return
  let a = (i.replacement ??= s.id)
  reserve(n2, a, 'rescueTransfer')
  let c = _t(r, -0.66),
    l = walkTo(n2, a, c)
  if (
    (l && act(n2, a, 'inspect', Ge(c, r)), n2.tick > s.restUntil && i.transfer++, !l || i.transfer < 40)
  )
    return
  let u = r.driver
  r.driver = a
  i.transfer = -1
  act(n2, a, 'push', r.angle)
  record(n2, 'rescueHandover', '接稳原车，原粮仍在', { old: u, next: a, work: t.work })
}
function rescue(n2) {
  let e = n2.runtime,
    t = n2.hazard,
    i = e.emergency,
    r = n2.water
  if ((r.rising && r.flooded && (i.pair || xi(n2, n2.cart.distance, 0.9)) && u1(n2), t.start < 0))
    return false
  let o = $r(n2)
  for (let s of t.victims) VE(n2, s)
  o &&
    (n2.tick !== t.start && OE(n2),
    t.victims.every((s) => s.landed >= 0) &&
      ((t.end = n2.tick),
      (t.helper = t.target = null),
      record(n2, 'allSafe', '两岸无人继续遇险', { people: t.victims.map((s) => s.id) })))
  return i.transfer < 0
    ? false
    : (GE(n2),
      (e.obstructed = true),
      (n2.wait = t.end < 0 ? '先救人，再恢复通行' : '等同伴接稳原车'),
      true)
}
function beforeInspect(n2, e, t, i) {
  let r = n2.runtime.emergency,
    o = n2.water
  if (
    (!n2.runtime.closed && o.danger && (r.drain = null),
    t - o.flood > 32 && (o.flooded || e || n2.runtime.closed))
  ) {
    let s = fn(o.paper, _n)
    i > o.paperLeft && Math.abs(s.x) <= 1.275 && Math.abs(s.z) <= 1.05
      ? (r.drain = 'paper')
      : o.heat > 40 && (r.drain ??= 'light')
  }
  o.stream > 0 && (r.waterAction = n2.tick)
  o.danger && n2.cart.food && xi(n2, n2.cart.distance, 0.9)
    ? (r.retreat = n2.cart.trip)
    : !o.danger && !e && (r.retreat = -1)
  !e && o.flooded && (r.retreat === n2.cart.trip && h5(n2), u1(n2))
}
function h1(n2, e, t) {
  let i = n2.night
  return (
    i.homes.some((r) => rl(e, r, 1.25 + t, 1.25 + t)) ||
    [i.granary, i.station].some((r) => r.done >= 0 && rl(e, r.pose, 1.12 + t, 1.12 + t)) ||
    rl(e, { x: 16.3, z: 9.2 }, 2 + t, 1.9 + t) ||
    Qe(e, locations.lamp) < 1.4 + t
  )
}
function xa(n2) {
  return n2 === 'cup' || n2 === 'cap' || n2 === 'paper' || n2 === 'ruler'
}
function m1(n2) {
  return { x: n2.x - 1.65 * Math.sin(n2.angle), z: n2.z + 1.65 * Math.cos(n2.angle), angle: n2.angle }
}
function Lg(n2, e) {
  return (
    n2.on &&
    n2.sun &&
    Hu(e) &&
    !h1(n2, e, 0) &&
    !Ig(e) &&
    Qe(e, locations.altar) > 0.84 &&
    Qe(e, Qc) > 0.57 &&
    Qe(e, n2.water.cup) > 1.7
  )
}
function Wu(n2, e, t) {
  if (!Number.isFinite(t.angle) || !Hu(t)) return false
  let i = n2.water
  if (e === 'cup' || e === 'cap') {
    let r = e === 'cup' ? 1.7 : 1.03,
      o = e === 'cup' ? i.cap : i.cup
    if (
      !Hu(t, r) ||
      xn(t, r - 0.12) ||
      h1(n2, t, r) ||
      Ig(t, r) ||
      Qe(t, o) < 2.72 ||
      Qe(t, locations.altar) < r + 0.56 ||
      Qe(t, Qc) < r + 0.35 ||
      fieldCenters.some((s) => rl(t, s, 1.05 + r, 1.3 + r)) ||
      Object.values(n2.people).some((s) => Qe(s, t) < r + 0.12) ||
      Qe(n2.cart, t) < r + 0.56
    )
      return false
    for (let [s, a, c] of [
      [n2.pencil, 4, 0.55],
      [n2.eraser, 0.8, 0.7],
      [i.ruler, 2, 0.625],
    ]) {
      let l = fn(s, t)
      if (Math.hypot(Math.max(0, Math.abs(l.x) - a), Math.max(0, Math.abs(l.z) - c)) < r) return false
    }
    if (i.cells[g1(Math.round(t.x * 10), Math.round(t.z * 10))]) return false
  } else {
    let [r, o] = e === 'ruler' ? [2, 0.625] : [1.275, 1.05]
    if (h1(n2, t, 0) || Qe(t, i.cup) < 1.75 || Qe(t, i.cap) < 1.05) return false
    for (let s of [-r, r]) for (let a of [-o, o]) if (!Hu(_t(t, s, a))) return false
    if (e === 'ruler' && Object.values(n2.people).some((s) => rl(fn(t, s), { x: 0, z: 0 }, 2.1, 0.72)))
      return false
  }
  return true
}
function g5(n2, e, t) {
  let i = n2.water
  i[e] = Ci(t)
  e === 'paper' && (i.paperTucked = false)
  e === 'cup' && (n2.runtime.illuminated = null)
  record(n2, 'putTool', '放下' + { cup: '水杯', cap: '瓶盖', paper: '纸巾', ruler: '短木尺' }[e], {
    id: e,
    pose: Ci(t),
  })
}
function x5(n2, e) {
  let t = n2.water
  switch (e.type) {
    case 'liftTool':
      return (
        t.held ||
          ((t.held = e.id),
          (t.rulerPending = null),
          e.id === 'cup' && ((t.still = 0), (t.refill = false), (n2.runtime.illuminated = null)),
          record(n2, 'liftTool', '拿起物件', { id: e.id })),
        true
      )
    case 'tilt':
      return (
        t.held !== 'cup' ||
          !m5(e.at) ||
          ((t.aim = nn(e.at)),
          e.on !== t.tilting &&
            record(n2, 'tilt', e.on ? '杯沿开始倾斜' : '扶正水杯', { at: t.aim, on: e.on }),
          (t.tilting = e.on),
          e.on || (t.tilt = t.stream = 0)),
        true
      )
    case 'cupTap':
      return ((t.ripple = n2.tick), true)
    case 'putTool':
    case 'dropTool': {
      let i = t.held
      i === 'cup' && (n2.runtime.illuminated = null)
      t.held = null
      t.tilting = false
      t.tilt = t.stream = 0
      e.type === 'putTool' && e.id === i && Wu(n2, i, e.pose)
        ? i === 'ruler' && Qh(n2)
          ? ((t.rulerPending = Ci(e.pose)),
            record(n2, 'rulerPending', '等取水人离开尺面', { pose: Ci(e.pose) }))
          : g5(n2, i, e.pose)
        : i && record(n2, 'returnTool', '原物放回，保留水量', { id: i })
      return true
    }
    case 'sunlight':
      return (
        Lg(n2, e.at) &&
          (t.sun && t.priorSuns.push(t.sun),
          (t.sun = { at: nn(e.at), until: n2.tick + 400 }),
          (n2.sun = false),
          (n2.runtime.illuminated = null),
          record(n2, 'sunlight', '放下一束掌心日光', { at: nn(e.at), until: t.sun.until })),
        true
      )
    case 'switch':
      return (
        n2.on &&
          (t.sun || t.priorSuns.length) &&
          ((t.sun = null), (t.priorSuns = []), record(n2, 'sunOff', '关灯收起已放出的日光')),
        false
      )
    case 'cancel':
      return t.rulerPending
        ? ((t.rulerPending = null), record(n2, 'cancelRuler', '保留取水便道'), true)
        : false
    default:
      return false
  }
}
function waterPlot(n2, e, t) {
  let i = n2.water,
    r = i.plots[e],
    o = Math.min(t, 2 * waterUnit - r.water)
  o > 0 &&
    ((r.water += o),
    (r.assisted = true),
    r.water === 2 * waterUnit && record(n2, 'watered', '田地吸足两碗水', { plot: e }))
  t > o && (i.channel[0] += t - o)
}
function b5(n2) {
  let e = fn(or, n2)
  return Math.abs(e.x) <= 1.5 && Math.abs(e.z) <= 0.75
}
function d1(n2, e, t, i = false) {
  let r = n2.water
  if (!Hu(e)) {
    r.drained += t
    return
  }
  if (!i && r.held !== 'cap' && Qe(e, r.cap) <= 1.06) {
    let u = Math.min(2.5 * waterUnit - r.capLeft, t)
    u > 0 && (r.capAdded = n2.tick)
    r.capLeft += u
    u && r.capLeft === 2.5 * waterUnit && record(n2, 'fullCap', '瓶盖已满', { at: nn(r.cap) })
    t > u && d1(n2, _t(r.cap, 0, -1.17), t - u, true)
    return
  }
  let o = p1(e)
  if (o >= 0) {
    waterPlot(n2, o, t)
    return
  }
  if (b5(e)) {
    r.shoal += t
    return
  }
  if (Qe(e, _n) < 0.96 || xn(e)) {
    r.flood += t
    return
  }
  let s = e.x - _n.x + 6
  if (s >= 0 && s < 6 && Math.abs(e.z - _n.z) < 0.18) {
    r.channel[Math.floor(10 * s)] += t
    return
  }
  let a = Math.round(e.x * 10),
    c = Math.round(e.z * 10),
    l = (r.cells[g1(a, c)] ??= y5(a, c, a, c))
  l.amount += t
}
function v5(n2, e) {
  let t = n2.reduce((o, s) => o + s, 0)
  if (t <= e) return n2
  let i = n2.map((o) => Math.floor((o * e) / t)),
    r = e - i.reduce((o, s) => o + s, 0)
  for (let o = 0; r && o < i.length; o++) i[o] < n2[o] && (i[o]++, r--)
  return i
}
function WE(n2) {
  let e = n2.water,
    t = e.cells,
    i = /* @__PURE__ */ new Map(),
    r = (o, s) => i.set(o, (i.get(o) ?? 0) + s)
  for (let o of Object.values(t)) {
    if (o.amount < 2) continue
    let s = Math.round(o.x * 10),
      a = Math.round(o.z * 10),
      c = [],
      l = []
    for (let [u, f] of HE) {
      let h = s + u,
        d = a + f,
        p = g1(h, d)
      if ((h - o.ox) ** 2 + (d - o.oz) ** 2 > 100) continue
      let x = t[p] ?? y5(h, d, o.ox, o.oz),
        m = Math.floor((o.amount - x.amount) / 2)
      m < 1 || h1(n2, x, 0) || Ig(x) || Qe(x, e.cup) < 1.53 || ((t[p] = x), c.push(x), l.push(m))
    }
    v5(l, o.amount).forEach((u, f) => {
      r(o, -u)
      r(c[f], u)
    })
  }
  for (let [o, s] of i) o.amount += s
  for (let [o, s] of Object.entries(t)) {
    if (s.amount === 0) {
      delete t[o]
      continue
    }
    ;(!Hu(s) ||
      p1(s) >= 0 ||
      xn(s) ||
      b5(s) ||
      Qe(s, _n) < 0.96 ||
      (Math.abs(s.z - _n.z) < 0.18 && s.x >= _n.x - 6 && s.x < _n.x)) &&
      (d1(n2, s, s.amount, true), delete t[o])
  }
}
function f1(n2, e) {
  if (n2.held === 'paper' || !n2.paperLeft) return false
  let t = fn(n2.paper, e)
  return Math.abs(t.x) <= 1.275 && Math.abs(t.z) <= 1.05
}
function XE(n2) {
  if (n2.held === 'paper' || n2.paperLeft === 0) return
  let e = Math.min(3200, n2.paperLeft)
  function t(i) {
    let r = Math.min(i, e)
    e -= r
    n2.paperLeft -= r
    return i - r
  }
  if (
    (f1(n2, _n) && (n2.flood = t(n2.flood)),
    f1(n2, or) && (n2.shoal = t(n2.shoal)),
    e && Math.abs(n2.paper.z - _n.z) < 1.7)
  ) {
    for (let i = 0; i < n2.channel.length; i++)
      if (f1(n2, a1(0.1 * (i + 0.5)))) {
        n2.channel[i] = t(n2.channel[i])
        break
      }
  }
  for (let i of Object.values(n2.cells)) {
    if (!e) break
    f1(n2, i) && (i.amount = t(i.amount))
  }
}
function qE(n2) {
  let e = n2.water
  for (let [s, a, c] of [
    ['flood', 'heat', _n],
    ['shoal', 'shoalHeat', or],
  ]) {
    e[a] = e[s] > 0 && Ni(n2, c) ? Math.min(41, e[a] + 1) : 0
    let l = Math.min(e[s], e[a] > 40 ? 320 : 32)
    e[s] -= l
    e.evaporated += l
  }
  let t = Object.values(e.cells)
  if (!t.length) return
  let i = 0
  for (let s of t) ((s.heat = Ni(n2, s) ? Math.min(41, s.heat + 1) : 0), s.heat > 40 && i++)
  let r = 32 + (288 * i) / t.length + e.fractionalHeat
  e.fractionalHeat = r - Math.floor(r)
  let o = v5(
    t.map((s) => s.amount),
    Math.floor(r),
  )
  for (let s = 0; s < t.length; s++) {
    let a = t[s]
    a.amount -= o[s]
    e.evaporated += o[s]
    a.amount || delete e.cells[g1(Math.round(a.x * 10), Math.round(a.z * 10))]
  }
}
function flow(n2, e = 5) {
  let t = n2.water,
    i = t.flood
  if (t.rulerPending && !Qh(n2)) {
    let r = t.rulerPending
    t.rulerPending = null
    Wu(n2, 'ruler', r) ? g5(n2, 'ruler', r) : record(n2, 'rulerCancel', '尺子的新落点被挡住，保留原路')
  }
  t.sun &&
    n2.tick > t.sun.until &&
    ((t.sun = null), (n2.runtime.illuminated = null), record(n2, 'sunOff', '掌心日光熄灭'))
  t.priorSuns.some((r) => n2.tick > r.until) &&
    ((t.priorSuns = t.priorSuns.filter((r) => n2.tick <= r.until)), (n2.runtime.illuminated = null))
  t.flood += t.channel[59]
  for (let r = 59; r > 0; r--) t.channel[r] = t.channel[r - 1]
  t.channel[0] = 0
  for (let r of t.drops) r.left--
  for (; t.drops.length && t.drops[0].left <= 0; ) {
    let r = t.drops.shift()
    d1(n2, r.at, r.amount)
  }
  if (t.held === 'cup' && t.tilting) {
    let r = t.tilt >= 8
    t.tilt = Math.min(8, t.tilt + 1)
    t.stream = Math.min(t.cupLeft, r ? 1600 : 100 * (2 * t.tilt - 1))
    t.cupLeft -= t.stream
    t.stream &&
      (e ? t.drops.push({ at: nn(t.aim), amount: t.stream, left: e }) : d1(n2, t.aim, t.stream))
  } else t.stream = t.tilt = 0
  if (t.held === 'cup') ((t.still = 0), (t.refill = false))
  else if (t.cupLeft + t.capLeft < 2 * waterUnit || t.refill) {
    if (++t.still > 40) {
      t.refill = true
      let r = Math.min(400, 2 * waterUnit - t.cupLeft)
      t.condensed += r
      t.cupLeft += r
      t.cupLeft === 2 * waterUnit &&
        ((t.refill = false), (t.still = 0), record(n2, 'dew', '杯中重新凝出两碗水'))
    }
  } else t.still = 0
  n2.tick % 2 === 0 && WE(n2)
  XE(t)
  qE(n2)
  t.flood > 3.5 * waterUnit && ((t.drained += t.flood - 3.5 * waterUnit), (t.flood = 3.5 * waterUnit))
  t.rising = t.flood > i
  t.flood >= 3 * waterUnit &&
    !t.flooded &&
    ((t.flooded = true), record(n2, 'flooded', '水漫过低桥', { units: t.flood }))
  t.flooded &&
    t.flood <= 2.8 * waterUnit &&
    !t.rising &&
    ((t.flooded = false), record(n2, 'recede', '车辙重新露出', { units: t.flood }))
  t.danger = t.flooded || (t.rising && t.flood >= waterUnit)
}
function Dg(n2, e) {
  let t = e.x - n2.x,
    i = e.z - n2.z,
    r = Math.abs(Math.cos(n2.angle - e.angle)),
    o = Math.abs(Math.sin(n2.angle - e.angle))
  for (let [s, a] of [
    [n2, e],
    [e, n2],
  ]) {
    let c = Math.cos(s.angle),
      l = Math.sin(s.angle)
    if (
      Math.abs(t * c + i * l) >= s.w + a.w * r + a.d * o ||
      Math.abs(i * c - t * l) >= s.d + a.w * o + a.d * r
    )
      return false
  }
  return true
}
function kg(n2, e, t) {
  if (!w5(n2, e) || ![t.x, t.z, t.angle].every(Number.isFinite)) return false
  let i = n2.water,
    r = n2.night,
    o = ol(t, 1.18, 1.12),
    s = _5(t, e === 'station'),
    a = [
      bi(locations.book, 3.35, 2.2),
      bi({ x: 16.3, z: 9.2 }, 2, 1.9),
      bi($t, 2.92, 1.88),
      bi(locations.lamp, 1.45, 1.45),
      bi(locations.altar, 0.6, 0.5),
      bi(Qc, 0.31, 0.31),
      bi(Lt, 0.55, 0.47),
      bi(xr, 0.8, 0.14),
      bi({ x: -0.8, z: 1.6 }, 1.15, 0.61),
      ...fieldCenters.map((c) => bi(c, 1.12, 1.42)),
      ol(n2.pencil, 4, 0.55),
      ol(n2.eraser, 0.8, 0.7),
      ol(i.ruler, 2, 0.625),
      ol(i.paper, 1.275, 1.05),
      bi(i.cup, 1.7, 1.7),
      bi(i.cap, 1.03, 1.03),
      ol(n2.cart, 0.89, 0.38),
      ...Object.values(n2.people).map((c) => bi(c, 0.25, 0.25)),
      ...n2.lamps.map((c) => bi(c, 0.18, 0.18)),
      ...n2.gifts.map((c) => bi(c, 0.3, 0.3)),
      ...Object.values(i.cells).map((c) => bi(c, 0.05, 0.05)),
    ]
  for (let c of jE) {
    if (c === e || !YE(n2, c)) continue
    let l = el(r, c)
    if ((a.push(ol(l, 1.18, 1.12)), Dg(o, _5(l, c === 'station')))) return false
  }
  if (Dg(o, bi(dt(9), 10, 0.68, Tt))) return false
  for (let c of [o, s]) {
    if (a.some((l) => Dg(c, l))) return false
    for (let l of [-1, 0, 1])
      for (let u of [-1, 0, 1]) {
        let f = _t(c, c.w * l, c.d * u)
        if (Math.abs(f.x) > 18.97 || Math.abs(f.z) > 12.97 || xn(f, 0.08)) return false
      }
  }
  return true
}
function S5(n2, e) {
  let t = n2.night
  if (e.type === 'knock')
    return (
      (t.tapped = e.id),
      (t.tapTick = n2.tick),
      record(n2, 'knock', '轻叩屋门', { id: e.id }),
      true
    )
  if (e.type !== 'relocate') return false
  let i = e.id
  if (!kg(n2, i, e.pose)) return true
  let r = Ci(el(t, i)),
    o = Ci(e.pose)
  i === 'granary' || i === 'station' ? (t[i].pose = o) : (t.homes[Number(i.slice(-1))] = o)
  n2.runtime.illuminated = null
  record(n2, 'relocate', '整座搬好，粮食与工作保留', { id: i, from: r, to: Ci(o) })
  return true
}
function KE(n2, e) {
  return e.target === 0
    ? { x: -4.11, z: -5.38 }
    : e.target === 1
      ? { x: -3.44, z: -5.52 }
      : e.target === 4
        ? { x: -0.44, z: -7.53 }
        : e.target === 5
          ? { x: -3.06, z: -8.23 }
          : e.target === 6 && n2.night.wary
            ? { x: locations.altar.x - 0.75, z: locations.altar.z - 0.53 }
            : E5[e.target]
}
function x1(n2, e) {
  let t = 0,
    i = 1
  for (let r of ['x', 'z']) {
    let o = n2[r] - $t[r],
      s = e[r] - n2[r],
      a = r === 'x' ? 2.34 : 1.28
    if (Math.abs(s) < 1e-8) {
      if (Math.abs(o) >= a) return true
    } else {
      let c = (-a - o) / s,
        l = (a - o) / s
      t = Math.max(t, Math.min(c, l))
      i = Math.min(i, Math.max(c, l))
    }
  }
  return t >= i - 1e-8
}
function td(n2, e) {
  if (x1(n2, e)) return [n2, e]
  let t = [n2, e],
    i = 1 / 0
  for (let r of T5)
    if (x1(n2, r))
      for (let o of T5) {
        if (!x1(r, o) || !x1(o, e)) continue
        let s = Qe(n2, r) + Qe(r, o) + Qe(o, e)
        s >= i || ((t = r === o ? [n2, r, e] : [n2, r, o, e]), (i = s))
      }
  return t
}
function Ng(n2, e) {
  reserve(n2, e, 'meal')
  let t = mi[e],
    i = td(n2.people[e], t)[1]
  if (!walkTo(n2, e, i) || i !== t) return
  let r = n2.night.review >= 0 && n2.night.review < 100
  act(n2, e, r ? 'toast' : n2.night.served >= 0 ? 'eat' : 'sit', Ge(t, $t))
}
function ZE(n2, e, t, i) {
  let r = e.phase === 'out',
    o = e.edge,
    s = r ? t : i,
    a
  o === 2
    ? ((a = [y1[2], en(0.19, -1.86), en(0.36, -2.28), en(0.36, -3.94)]),
      s.z < -6
        ? (a.push(en(0.46, -6.62), en(0.42, -7.37)), s.z < -7.9 && a.push(en(0.03, -8.51)))
        : a.push(en(-0.32, -4.5)))
    : ((a =
        o === 0
          ? [y1[0], en(-2.88, -1.29), en(-3.92, -1.31), en(-4.32, -1.8), en(-4.32, -4.38)]
          : [y1[1], en(-3.52, -2), en(-3.68, -2.45), en(-3.68, -4.02)]),
      s.x < -4.7 || s.z < -7.9
        ? (a.push(en(-4.46, -4.87), en(-5.52, -4.99), en(-5.58, -5.61)),
          s.z < -7.9 && a.push(en(-5.58, -8.87), en(-3.86, -9.17), en(-2.37, -8.96)))
        : s.x > -1 && s.z < -6
          ? a.push(en(-3.36, -4.55), en(-1.59, -4.5), en(0.42, -4.7), en(0.56, -6.9), en(0.27, -7.54))
          : s.x > -2 && a.push(en(-3.48, -4.1), en(-2.1, -4.36)))
  !r &&
    e.target === 6 &&
    n2.night.wary &&
    (a = [y1[o], en(-3.81, -1.62), en(-3.85, -4.29), en(-2, -4.33)])
  a.push(...td(a[a.length - 1], s).slice(1))
  return r ? a.reverse() : a
}
function P5(n2, e) {
  let t = nn(n2.people[e.id]),
    i = e.phase === 'out' ? Lt : KE(n2, e)
  if (e.phase === 'out') {
    let c = n2.night.couriers.filter((l) => l !== e).map((l) => l.edge)
    e.edge = [e.target % 3, 0, 1, 2].find((l) => !c.includes(l)) ?? 0
  }
  let r = ZE(n2, e, t, i),
    o = td(e.phase === 'out' ? t : Lt, e.phase === 'out' ? Lt : e.target === 6 ? i : E5[e.target]),
    s = n2.runtime.town
  s.paths[e.id] = r
  let a = s.servingDistance ?? o.slice(1).reduce((c, l, u) => c + Qe(o[u], l), 0)
  s.tripSteps[e.id] = Math.max(1, Math.ceil(a / (e.phase === 'out' ? 0.075 : 0.06) - 1e-8))
}
function JE(n2, e) {
  let t = n2.runtime.town,
    i = t.paths[e.id],
    r = t.tripSteps[e.id],
    s = i.slice(1).reduce((c, l, u) => c + Qe(i[u], l), 0) * (++e.work / r)
  for (let c = 1; c < i.length; c++) {
    let l = i[c - 1],
      u = i[c],
      f = Qe(l, u)
    if (s <= f || c === i.length - 1) {
      Object.assign(n2.people[e.id], Xn(l, u, f ? Math.min(1, s / f) : 1))
      act(n2, e.id, e.phase === 'out' ? 'walk' : 'serve', Ge(l, u))
      break
    }
    s -= f
  }
  if (e.work < r) return
  e.phase = e.phase === 'out' ? 'pick' : 'set'
  e.work = 0
  let a = e.phase === 'pick' ? Lt : C5(n2, e)
  act(n2, e.id, e.phase === 'pick' ? 'load' : 'set', Ge(n2.people[e.id], a))
}
function $E(n2) {
  let e = n2.night,
    t = n2.runtime.town
  if (
    t.elapsed <= t.nextStart ||
    e.couriers.length >= 3 ||
    e.couriers.filter((a) => !a.food).length >= n2.stock
  )
    return
  let i = e.couriers.map((a) => a.target),
    r = [...e.plates, e.gift].findIndex((a, c) => !a && !i.includes(c))
  if (r < 0) return
  let o = t.standing.find((a) => !claimed(n2, a) && !e.couriers.some((c) => c.id === a))
  if (!o) return
  let s = { id: o, target: r, phase: 'out', food: null, work: 0 }
  e.couriers.push(s)
  P5(n2, s)
  t.nextStart = t.elapsed + 29
  record(n2, 'fetchMeal', '从桌边去取一份', { target: r, carrier: o, travel: t.tripSteps[o] })
}
function QE(n2) {
  let e = n2.night,
    t = n2.runtime.town,
    i = e.couriers.find((r) => r.phase === 'pick' && r.work > 0)?.id
  for (let r of [...e.couriers]) {
    if ((reserve(n2, r.id, 'serve'), r.phase === 'out' || r.phase === 'back')) {
      JE(n2, r)
      continue
    }
    let o = n2.people[r.id]
    if (r.phase === 'pick') {
      if ((i && i !== r.id) || !n2.stock) {
        act(n2, r.id, 'idle', Ge(o, Lt))
        continue
      }
      if (((i = r.id), act(n2, r.id, 'load', Ge(o, Lt)), ++r.work < 30)) continue
      r.food = l5(n2)
      r.phase = 'back'
      r.work = 0
      P5(n2, r)
      act(n2, r.id, 'serve', Ge(o, t.paths[r.id][1]))
      record(n2, 'tray', '端起一份，离开公共篮', {
        meal: r.food,
        carrier: r.id,
        target: r.target,
        travel: t.tripSteps[r.id],
      })
      continue
    }
    let s = r.food
    !s ||
      e.setup < 300 ||
      (act(n2, r.id, 'set', Ge(o, C5(n2, r))),
      !(++r.work < 30) &&
        (r.target === 6 ? ((e.gift = s), (t.offerer = r.id)) : (e.plates[r.target] = s),
        e.couriers.splice(e.couriers.indexOf(r), 1),
        delete t.paths[r.id],
        delete t.tripSteps[r.id],
        record(
          n2,
          r.target === 6 ? 'giftReady' : 'plate',
          r.target === 6 ? '把第七份放上蓝线碟' : '摆稳一份晚餐',
          { target: r.target, meal: s, carrier: r.id, plates: e.plates.filter(Boolean).length },
        )))
  }
}
function eC(n2, e) {
  let t = n2.people[e],
    i = t.z < b1.z ? b1 : t.x <= b1.x && t.z < A5.z ? A5 : Tg,
    r = td(t, i)[1]
  !walkTo(n2, e, r) ||
    r !== Tg ||
    (t.motion === 'point' || (t.motion === 'publicBasket' && n2.tick - t.since >= Ag)
      ? act(n2, e, 'point', Ge(t, n2.runtime.farm.active ? locations.field : locations.box))
      : act(n2, e, 'publicBasket', Ge(t, Lt)))
}
function tC(n2) {
  let e = n2.night,
    t = n2.runtime.town,
    i = e.couriers.find((l) => l.target === 6),
    r = n2.runtime.foodOnBack
      ? n2.people[n2.cart.driver]
      : n2.cart.food
        ? n2.cart
        : t.sites.granary.sack
          ? n2.people[n2.cart.driver === 'farmer' ? 'driver' : 'farmer']
          : null,
    o = i ? 'tray' : n2.stock ? 'store' : r ? 'cart' : 'empty',
    s = i ? n2.people[i.id] : n2.stock ? Lt : (r ?? Lt)
  t.lastNeed !== o &&
    ((t.lastNeed = o),
    record(
      n2,
      'lastMeal',
      o === 'empty' ? '还差一份，望向公共篮' : o === 'cart' ? '最后一份还在路上' : '等候端菜人',
      { need: o },
    ))
  let a = (l) => !claimed(n2, l) && n2.runtime.hand?.next !== l,
    c = $r(n2) ? void 0 : o === 'empty' && a('farmer') ? 'farmer' : ed.find(a)
  c && (reserve(n2, c, 'watch'), o === 'empty' ? eC(n2, c) : act(n2, c, 'point', Ge(n2.people[c], s)))
  act(n2, 'child', 'sit', Ge(n2.people.child, s))
}
function nC(n2) {
  let e = n2.night,
    i = n2.runtime.town.offerer
  e.offer++
  reserve(n2, i, 'offer')
  reserve(n2, 'child', 'pat')
  act(n2, i, 'offer', Ge(n2.people[i], tl(e)))
  let r = { x: Bn.x - 0.66, z: Bn.z }
  if (
    (e.offer < 20
      ? act(n2, 'child', 'sit', Ge(n2.people.child, Zr[6]))
      : walkTo(n2, 'child', r) && act(n2, 'child', e.offer <= 40 ? 'sit' : 'pat', 0),
    e.offer < 80)
  )
    return
  e.served = n2.tick
  let o = [...e.plates, e.gift],
    s = o.some((c) => c?.source === 'plot') && n2.runtime.farm.learned,
    a = o.some((c) => c?.source === 'trip') && n2.runtime.cartLearned
  e.story = s ? 'water' : a ? 'lamp' : null
  record(n2, 'feast', '满碟递到空位，首次夜宴达成', {
    story: e.story,
    meals: o.map((c) => c?.id),
    carrier: i,
  })
}
function feast(n2) {
  let e = n2.night,
    t = n2.runtime.town
  if (e.invited < 0) return
  if (
    (e.review >= 0 &&
      ++e.review >= e.reviewLength &&
      ((e.review = -1), (t.seated = true), record(n2, 'reviewEnd', '回到席间')),
    e.served >= 0)
  ) {
    if (!n2.on || e.review >= 0 || t.seated || n2.tick - e.served < 60)
      for (let r of ['child', ...ed]) claimed(n2, r) || Ng(n2, r)
    return
  }
  if (n2.on) {
    for (let r of ed) n2.people[r].motion === 'publicBasket' && act(n2, r, 'idle')
    for (let r of e.couriers) (reserve(n2, r.id, 'keep'), act(n2, r.id, r.food ? 'serve' : 'idle'))
    e.gift && t.offerer && (reserve(n2, t.offerer, 'keepGift'), act(n2, t.offerer, 'idle'))
    return
  }
  if (e.invited === n2.tick) return
  t.elapsed++ === 0 && record(n2, 'evening', '点起席边小灯')
  let i = !!e.gift && e.plates.every(Boolean)
  if (((e.setup = Math.min(300, e.setup + 1)), i)) nC(n2)
  else {
    t.standing = t.standing.filter((r) => !claimed(n2, r) || e.couriers.some((o) => o.id === r))
    for (let r of ed)
      t.standing.length < 3 && !claimed(n2, r) && !t.standing.includes(r) && t.standing.push(r)
    $E(n2)
    QE(n2)
    Ng(n2, 'child')
    e.plates.every(Boolean) && !e.gift && tC(n2)
  }
  for (let r of ed)
    if (!claimed(n2, r))
      if (e.setup < 300 && !t.standing.includes(r)) {
        reserve(n2, r, 'setup')
        let o = td(n2.people[r], mi[r])[1]
        walkTo(n2, r, o) && o === mi[r] && act(n2, r, 'inspect', Ge(mi[r], $t))
      } else Ng(n2, r)
}
function I5(n2, e) {
  let t = n2.night
  if (e.type === 'take') {
    if (t.served >= 0 && t.taken < 0 && t.gift) {
      t.taken = n2.tick
      t.review = 0
      let i = t.story === 'water' ? n2.water.held !== 'cap' : t.story === 'lamp' && !!n2.lamps.length
      t.reviewLength = t.story ? (i ? 300 : 200) : 140
      record(n2, 'take', '主动接过回礼', { story: t.story, reviewLength: t.reviewLength })
    }
    return true
  }
  return e.type === 'interrupt'
    ? (t.review >= 0 &&
        (record(n2, 'reviewStop', '主动接回操作', { elapsed: t.review }), (t.review = -1)),
      true)
    : false
}
function nd(n2) {
  let e = n2.runtime
  if (e.illuminated === null) {
    let t = Math.ceil(e.route.length / 0.05)
    e.illuminated = true
    for (let i = 0; i <= t; i++) {
      let r = (i * e.route.length) / t
      if (!Ui(n2, yi(e.route, r))) {
        e.darkAt = r
        e.illuminated = false
        break
      }
    }
  }
  return e.illuminated
}
function collectible(n2, e) {
  let t = qn(e)
  return (
    t.x <= 4.5 ||
    (!xn(e, 0.3) && (Math.abs(t.z) > 3.8 || (n2.bridge.foot && !n2.runtime.closed && nd(n2))))
  )
}
function z5(n2, e, t) {
  let i = n2.runtime,
    r = i.route,
    o = n2.cart.distance
  n2[e] = Ci(t)
  n2.bridge = Qo(n2, n2.pencil, n2.eraser)
  i.route = v1(n2.bridge)
  ;(o > r.exit || i.phase === 'load') &&
    (n2.cart.distance = Math.max(0, i.route.length - (r.length - o)))
  i.settledSince = n2.tick
  i.illuminated = null
  i.lastResult = n2.tick
  let s = n2.bridge
  record(n2, 'place', e === 'pencil' ? '放下黄铅笔' : '放下扁橡皮', {
    id: e,
    pose: Ci(t),
    bridge: { ...s },
    reason: s.reason,
  })
}
function L5(n2) {
  n2.pending &&
    (record(n2, 'cancel', '保留原桥，人车从当前位置继续', { id: n2.pending.id }),
    (n2.pending = null),
    (n2.runtime.evac = n2.runtime.lampEvac = null),
    (n2.runtime.town.bunBank = null))
}
function Xu(n2, e, t, i) {
  let r = n2.runtime.route,
    o = r.entry - t,
    s = r.exit + t
  return e < (o + s) / 2 - ct || (i && Math.abs(e * 2 - o - s) < ct) ? o : s
}
function iC(n2, e, t) {
  if (!ma(n2, e, t)) {
    record(n2, 'rejected', '落点冲突，保留原物', { id: e, pose: Ci(t) })
    return
  }
  let i = n2.cart,
    r = n2.runtime,
    o = Qo(n2, e === 'pencil' ? t : n2.pencil, e === 'eraser' ? t : n2.eraser)
  if (
    (e === 'pencil' ||
      n2.bridge.supported ||
      o.supported ||
      (n2.bridge.cart && !o.cart) ||
      (n2.bridge.foot && !o.foot)) &&
    n2.bridge.stable &&
    ((r.phase === 'out' || r.phase === 'back') &&
      xi(n2, i.distance, yr(n2)) &&
      (r.evac = Xu(n2, i.distance, yr(n2), r.phase === 'back')),
    r.relay > 160 && r.relay < 280 && (r.lampEvac = r.relay < 220 ? 160 : 280),
    r.town.bunReturn > 0 &&
      xi(n2, r.town.bunReturn, 1.45) &&
      (r.town.bunBank = Xu(n2, r.town.bunReturn, 1.45, true)),
    r.evac !== null || r.lampEvac !== null || r.town.bunBank !== null || sl(n2, 'pencil'))
  ) {
    n2.pending = { id: e, pose: Ci(t) }
    record(n2, 'pending', '拦住两岸，等桥面腾空', {
      id: e,
      pose: Ci(t),
      cartTarget: r.evac,
      lampTarget: r.lampEvac,
    })
    return
  }
  z5(n2, e, t)
}
function evacuate(n2) {
  if (!n2.pending) return
  let e = n2.runtime,
    t = n2.cart
  if ((act(n2, 'artisan', 'point', Tt), (n2.wait = '等人车离开桥面'), e.evac !== null)) {
    let o = e.evac - t.distance,
      s = Math.min(Math.abs(o), rc(n2))
    t.distance += Math.sign(o) * s
    t.moved += s
    ts(n2, oc(n2))
    Math.abs(t.distance - e.evac) < ct && ((t.distance = e.evac), (e.evac = null))
  }
  if (
    (e.lampEvac !== null &&
      ((e.relay += Math.sign(e.lampEvac - e.relay)),
      k5(n2),
      e.relay === e.lampEvac && (e.lampEvac = null)),
    e.evac !== null || e.lampEvac !== null || e.town.bunBank !== null || sl(n2, 'pencil'))
  )
    return
  let { id: i, pose: r } = n2.pending
  n2.pending = null
  ma(n2, i, r)
    ? (record(n2, 'evacuated', '桥面已清空，落点复查通过', { id: i }), z5(n2, i, r))
    : record(n2, 'rejected', '落点被占，恢复通行', { id: i })
}
function es(n2, e) {
  let t = qn(n2.bridge.from),
    i = qn(n2.bridge.to)
  if (e > 11 || !n2.bridge.stable) return dt(e, -0.92)
  let r = t.z + ((i.z - t.z) * (e - t.x)) / (i.x - t.x)
  return dt(e, r + (r < -0.6 ? 0.92 : -0.92))
}
function rC(n2) {
  let e = n2.runtime.relay
  return e <= 160
    ? Math.min(3.6, e * 0.06)
    : e <= 400
      ? Math.min(10.8, 3.6 + (e - 160) * 0.06)
      : Math.min(16.8, 10.8 + (e - 400) * 0.06)
}
function k5(n2) {
  let e = n2.runtime.relay,
    t = rC(n2),
    i = yi(n2.runtime.route, t),
    r = (e >= 60 && e <= 160) || (e >= 280 && e <= 400) || e >= 500,
    o = e > 160 && e < 280 ? -1.3 * Math.max(0, 1 - Math.min(e - 160, 280 - e) / 12) : -1.3
  Object.assign(n2.people.bun, e <= 60 ? Xn(dt(1.1, -1), dt(3.6, -1.3), e / 60) : _t(i, 0, o))
  act(n2, 'bun', r ? 'place' : 'lit', r ? i.angle + Math.PI / 2 : i.angle)
  e <= 160
    ? (Object.assign(
        n2.people.artisan,
        e <= 60 ? Xn(dt(0.6, 1.2), dt(3.6, 1.2), e / 60) : _t(i, 0, 1.2),
      ),
      act(n2, 'artisan', r ? 'place' : 'lit', r ? i.angle - Math.PI / 2 : i.angle))
    : !n2.runtime.town.builder &&
      !reserved(n2, 'artisan') &&
      walkTo(n2, 'artisan', dt(2.2, 1.55)) &&
      act(n2, 'artisan', 'point', Ge(n2.people.artisan, n2.people.bun))
}
function relay(n2) {
  let e = n2.runtime
  if (
    e.relay >= 600 ||
    e.signal < 0 ||
    n2.pending ||
    n2.station !== 'none' ||
    (!e.relay && n2.night.invited >= 0 && !n2.on && !needsFood(n2)) ||
    (!e.relay && (reserved(n2, 'bun') || reserved(n2, 'artisan')))
  )
    return
  if (!e.relay && nd(n2)) {
    !e.town.builder && n2.night.invited < 0 && act(n2, 'artisan', 'lit', Ge(n2.people.artisan, n2.light))
    return
  }
  if (!e.relay && n2.night.granary.done >= 0) {
    let i = dt(0.6, 1.2),
      r = dt(1.1, -1)
    if (
      (e.town.toRelay === 0 &&
        ((e.town.toRelay = Math.ceil(
          Math.max(6, Qe(n2.people.artisan, i), Qe(n2.people.bun, r)) / 0.075,
        )),
        record(n2, 'toRelay', '从仓门走到近岸，交接架灯', { duration: e.town.toRelay })),
      e.town.toRelay > 0)
    ) {
      reserve(n2, 'artisan', 'toRelay')
      reserve(n2, 'bun', 'toRelay')
      walkTo(n2, 'artisan', i) && act(n2, 'artisan', 'lit', Ge(i, r))
      walkTo(n2, 'bun', r) && act(n2, 'bun', 'inspect', Ge(r, i))
      --e.town.toRelay === 0 && (e.town.toRelay = -1)
      return
    }
  }
  if (
    (e.relay >= 160 && e.relay < 280 && (!n2.bridge.foot || e.closed)) ||
    (e.relay === 160 && (sl(n2, 'pencil') || xi(n2, n2.cart.distance, yr(n2))))
  )
    return
  e.relay++
  k5(n2)
  let t = [160, 400, 600].indexOf(e.relay)
  if (t >= 0) {
    let i = es(n2, [3.6, 10.8, 16.8][t])
    n2.lamps.push(i)
    e.illuminated = null
    record(n2, 'lamp', '第' + (t + 1) + '盏村灯架好', {
      at: i,
      index: t + 1,
      actor: t ? 'bun' : 'artisan',
    })
    t === 2 && act(n2, 'bun', 'point', Tt + Math.PI)
  }
}
function dispatchVillage(n2, e) {
  if (e.type === 'wonder') {
    inspectKeepsake(n2, e.item)
    return
  }
  let t = n2.log.length
  applyAction(n2, e)
  let i = n2.runtime.emergency,
    r = n2.log.length > t ? n2.log.at(-1) : null
  r?.kind === 'putTool' && r.id === 'paper' && (i.aidPaper = n2.tick)
  r?.kind === 'place' && r.id === 'pencil' && (i.aidPen = n2.tick)
  r?.kind === 'tilt' && r.on && (i.waterAction = n2.tick)
  n2.runtime.town.seated &&
    n2.log.length > t &&
    n2.log.at(-1)?.kind !== 'rejected' &&
    (n2.runtime.town.seated = false)
}
function applyAction(n2, e) {
  if (
    S5(n2, e) ||
    I5(n2, e) ||
    (((e.type === 'liftTool' && e.id === 'cup') || (e.type === 'dropTool' && n2.water.held === 'cup')) &&
      (n2.runtime.illuminated = null),
    x5(n2, e))
  )
    return
  let t = n2.runtime
  switch (e.type) {
    case 'place':
      ;(L5(n2), iC(n2, e.id, e.pose))
      break
    case 'cancel':
      L5(n2)
      break
    case 'aim':
      if (!Number.isFinite(e.at.x) || !Number.isFinite(e.at.z) || Qe(e.at, n2.light) < ct) return
      ;((n2.light = nn(e.at)),
        (t.illuminated = null),
        (t.lastResult = n2.tick),
        record(n2, 'aim', '转动灯头', { at: nn(e.at) }))
      break
    case 'switch':
      ;((n2.on = !n2.on),
        (t.illuminated = null),
        record(n2, 'switch', n2.on ? '开灯' : '关灯', { on: n2.on }))
      break
    case 'feed':
    case 'refeed':
      if (!ma(n2, 'cookie', { ...e.at, angle: 0 })) return
      e.type === 'feed'
        ? (n2.gifts.push(nn(e.at)),
          t.giftIds.push(++n2.pieces),
          record(n2, 'feed', '掰下一块饼干，等村民接取', { at: nn(e.at), piece: n2.pieces }))
        : e.type === 'refeed' &&
          n2.gifts[e.index] &&
          ((n2.gifts[e.index] = nn(e.at)),
          record(n2, 'refeed', '移动原饼干', { at: nn(e.at), piece: t.giftIds[e.index] }))
      break
    case 'pray':
      if (!n2.prayer || n2.tick - n2.replay < (n2.prayer === 8 ? 120 : 80)) return
      ;((n2.replay = n2.tick),
        (t.prompt = Math.min(t.prompt || 1 / 0, n2.tick + 160)),
        record(n2, 'pray', '重看尚未解决的求助', {
          prayer: n2.prayer,
          part: t.emergency.replay || 'single',
        }))
      break
    case 'handover': {
      if (
        n2.runtime.emergency.transfer >= 0 ||
        t.hand ||
        t.mode !== 'cart' ||
        n2.pending ||
        !['out', 'load', 'back', 'unload'].includes(t.phase) ||
        xi(n2, n2.cart.distance, 0.9)
      )
        return
      let i = n2.cart.driver === 'driver' ? 'farmer' : 'driver'
      if (reserved(n2, i) || n2.runtime.town.working[i] === 'granaryTrial') return
      t.hand = { next: i, elapsed: 0 }
      record(n2, 'handover', '原车停稳，等同伴接手', { next: i })
      break
    }
  }
}
function id(n2, e, t, i) {
  let r = Math.min(6 - n2.eaten, e)
  n2.eaten += r
  t === 'gift' ? (n2.aid += e - r) : c5(n2, t, i, e - r)
  record(
    n2,
    t === 'gift' ? 'collect' : t === 'plot' ? 'grain' : 'unload',
    t === 'gift' ? '接回救济粮' : t === 'plot' ? '谷粒入篮' : '放稳一份粮',
    { source: t, batch: i, portions: e, served: r, stored: e - r },
  )
  r && n2.eaten === 6 && ((n2.runtime.meal = n2.tick), record(n2, 'eat', '六人吃完第一餐'))
}
function sC(n2) {
  let e = n2.runtime,
    t = n2.cart,
    i = e.hand,
    r = n2.people[t.driver],
    o = n2.people[i.next]
  if (((n2.wait = '等同伴接稳车把'), act(n2, t.driver, 'point', Ge(r, o)), Qe(r, o) > 0.46)) {
    walkTo(n2, i.next, r)
    return
  }
  if ((act(n2, i.next, 'inspect', Ge(o, r)), ++i.elapsed < 40)) return
  let s = t.driver,
    a = nn(r)
  Object.assign(r, nn(o))
  Object.assign(o, a)
  act(n2, s, 'idle', Ge(r, o))
  t.driver = i.next
  e.hand = null
  ts(n2, e.phase === 'unload' ? 'unload' : e.phase === 'load' ? 'load' : 'push')
  record(n2, 'transferred', '同伴接稳原车', { old: s, work: e.work })
}
function aC(n2) {
  let e = n2.cart,
    t = n2.runtime
  if (n2.tick <= t.holdsUntil) return ((n2.wait = '车夫尚未到岗'), false)
  if (!n2.bridge.foot || !nd(n2))
    return (
      (t.obstructed = !n2.bridge.foot),
      (t.unlit = !t.obstructed),
      (n2.wait = t.obstructed ? n2.bridge.reason : '前路缺光'),
      false
    )
  if (n2.night.invited >= 0 || n2.seed === 'normal') {
    let i = yi(t.route, 0)
    if (
      (reserve(n2, e.driver, 'returnToCart'),
      !walkTo(n2, e.driver, n2.bridge.cart ? _t(n2.cart, -0.66) : i))
    )
      return false
  }
  t.mode = n2.bridge.cart ? 'cart' : 'foot'
  e.trip++
  e.distance = e.moved = t.localRun = 0
  e.borrowed = false
  t.lastBorrow = -1
  phase(n2, 'out')
  record(n2, 'leave', t.mode === 'cart' ? '推空车出发' : '入口只够背粮，一人出发', {
    fromStep: n2.tick - 1,
  })
  return true
}
function cC(n2, e, t, i, r) {
  let o = n2.cart,
    s = n2.runtime
  if (i) {
    s.localRun += Math.abs(t - e)
    s.lastBorrow = -1
    return
  }
  s.localRun = 0
  o.borrowed = true
  let a = n2.log[s.lastBorrow],
    c = r ? 'sunlight' : 'lamp'
  a?.kind === 'borrow' &&
  a.trip === o.trip &&
  a.driver === o.driver &&
  a.phase === s.phase &&
  a.source === c &&
  a.endStep === n2.tick - 1
    ? ((a.to = t), (a.endStep = n2.tick))
    : (r && record(n2, 'sunHelp', '掌心日光补上暗段', { from: e, to: t }),
      (s.lastBorrow = n2.log.length),
      record(n2, 'borrow', r ? '此段实际借用掌心日光' : '此段缺村灯，实际借用台灯', {
        source: c,
        from: e,
        to: t,
        endStep: n2.tick,
      }))
}
function lC(n2) {
  let e = n2.runtime,
    t = n2.cart,
    i = e.phase === 'out'
  phase(n2, i ? 'load' : 'unload')
  ts(n2, i ? 'load' : 'unload')
  record(n2, 'arrive', i ? '到达盒口' : '回到村口')
  !e.cartLearned &&
    e.localRun > ct &&
    n2.lamps.length &&
    ga(n2, yi(e.route, t.distance)) &&
    nd({ ...n2, on: false, runtime: { ...e, illuminated: null } }) &&
    (n2.learned || (n2.sun = true),
    (e.cartLearned = n2.learned = true),
    act(n2, 'bun', 'point', Ge(n2.people.bun, n2.people[t.driver])),
    record(n2, 'learned', '靠村灯通过原暗段，留下一束日光', { localRun: e.localRun }))
  !i &&
    e.signal < 0 &&
    t.borrowed &&
    ((e.signal = n2.tick),
    act(n2, 'artisan', 'lit', Ge(n2.people.artisan, n2.light)),
    record(n2, 'signal', '大胡子在开始卸货时举灯'))
}
function uC(n2) {
  let e = n2.cart,
    t = n2.runtime,
    i = t.phase === 'out',
    r = e.distance,
    o = wo(r + (i ? 1 : -1) * rc(n2), 0, t.route.length)
  if (!n2.bridge.stable) {
    let d = yr(n2) + 1.15,
      p = i ? t.route.entry - d : t.route.exit + d
    if (i ? r < t.route.entry && o > p : r > t.route.exit && o < p) {
      t.obstructed = true
      n2.wait = n2.bridge.reason
      let x = wo(p - r, -rc(n2), rc(n2))
      Math.abs(x) > ct
        ? ((e.distance += x), (e.moved += Math.abs(x)), ts(n2, oc(n2)))
        : act(n2, e.driver, 'wheel')
      return
    }
  }
  let s = xi(n2, o, yr(n2))
  if (s && sl(n2, 'pencil')) {
    n2.wait = '让端碗人先过桥'
    act(n2, e.driver, 'point')
    return
  }
  if (s && !(t.mode === 'cart' ? n2.bridge.cart : n2.bridge.foot)) {
    t.obstructed = true
    n2.wait = n2.bridge.reason
    act(n2, e.driver, 'wheel')
    return
  }
  if (s && t.relay >= 160 && t.relay < 280 && !xi(n2, r, yr(n2))) {
    n2.wait = '提灯人先过桥'
    act(n2, e.driver, 'idle')
    return
  }
  let a = yi(t.route, r),
    c = yi(t.route, (r + o) / 2),
    l = yi(t.route, o),
    u = i ? t.route.length : 0
  if (
    (t.relay > 0 && t.relay < 600 && !Ui(n2, yi(t.route, u))) ||
    !Ui(n2, a) ||
    !Ui(n2, c) ||
    !Ui(n2, l)
  ) {
    if (t.signal >= 0 && xi(n2, r, yr(n2))) {
      let d = Xu(n2, r, yr(n2), !i),
        p = Math.min(rc(n2), Math.abs(d - r))
      e.distance += Math.sign(d - r) * p
      e.moved += p
      t.localRun = 0
      ts(n2, oc(n2))
      n2.wait = '先让出桥面给提灯人'
      return
    }
    n2.wait = '前路缺光'
    t.unlit = true
    act(n2, e.driver, 'lamp')
    return
  }
  e.distance = Math.abs(o - t.route.length) < ct ? t.route.length : o < ct ? 0 : o
  e.moved += Math.abs(e.distance - r)
  s &&
    t.floodTrip === e.trip &&
    t.drained &&
    ((e.borrowed = true),
    (t.floodTrip = 0),
    record(n2, 'drainHelp', '退水后通行，保留临时帮助', { from: r, to: o }))
  let h = [a, c, l].some((d) => $o(n2, d) && !Ni(n2, d) && !ga(n2, d))
  cC(n2, r, e.distance, ga(n2, a) && ga(n2, c) && ga(n2, l), h)
  ts(n2, n2.tick - t.shade < 22 ? 'shade' : oc(n2))
  ;((i && e.distance === t.route.length) || (!i && e.distance === 0)) && lC(n2)
}
function fC(n2) {
  let e = n2.cart,
    t = n2.runtime,
    i = t.mode === 'foot'
  act(n2, e.driver, 'load')
  !(++t.work < (i ? 60 : 30)) &&
    ((t.work = 0),
    i ? t.foodOnBack++ : e.food++,
    record(n2, 'load', '取一份粮', { source: 'trip', batch: e.trip, ordinal: ic(n2) }),
    act(n2, e.driver, 'load', void 0, true),
    ic(n2) === (i ? 1 : 6) && (phase(n2, 'back'), (t.localRun = 0), ts(n2, oc(n2))))
}
function hC(n2) {
  let e = n2.cart,
    t = n2.runtime,
    i = t.mode === 'foot'
  if ((act(n2, e.driver, 'unload'), !(++t.work < (i ? 60 : 20)))) {
    if (((t.work = 0), i ? t.foodOnBack-- : e.food--, id(n2, 1, 'trip', e.trip), ic(n2))) {
      act(n2, e.driver, 'unload', void 0, true)
      return
    }
    record(n2, 'deliver', e.borrowed ? '整趟送达，曾借光' : '整趟送达，未借光')
    e.borrowed || (n2.sun = true)
    phase(n2, 'idle')
    !e.borrowed && !t.cartIndependent
      ? ((t.cartIndependent = n2.independent = n2.sun = true),
        (n2.station = 'mark'),
        (t.mode = 'cart'),
        act(n2, e.driver, 'point', Ge(n2.people[e.driver], locations.station)),
        record(n2, 'independent', '首次独立供粮，商量驿站入口'))
      : ((t.shade = n2.tick), act(n2, e.driver, 'shade', Tt))
  }
}
function haul(n2) {
  let e = n2.runtime
  if (e.hand) return sC(n2)
  ;(e.phase === 'idle' && !aC(n2)) ||
    (e.phase === 'out' || e.phase === 'back'
      ? uC(n2)
      : e.phase === 'load'
        ? fC(n2)
        : e.phase === 'unload' && hC(n2))
}
function F5(n2) {
  let e = dC
  return n2 <= 20
    ? { ...locations.village, angle: Tt + ((e - Tt) * n2) / 20 }
    : n2 <= 80
      ? { ...Xn(locations.village, locations.station, (n2 - 20) / 60), angle: e }
      : n2 <= 140
        ? { ...locations.station, angle: e + (Math.PI * (n2 - 80)) / 60 }
        : { ...Xn(locations.station, locations.village, (n2 - 140) / 60), angle: e + Math.PI }
}
function B5(n2) {
  let e = n2.runtime
  if (n2.station === 'passed') return
  let t = { x: locations.station.x + 0.69, z: locations.station.z + 1.73 }
  if (n2.station === 'mark') {
    if (
      (walkTo(n2, 'artisan', t) && act(n2, 'artisan', 'inspect', Ge(t, locations.station)),
      ++e.stationSteps < 160)
    )
      return
    phase(n2, 'trial')
    n2.station = 'trial'
    record(n2, 'trial', '用原空车试走入口')
    return
  }
  let i = e.stationSteps + 1 - 160,
    r = F5(i),
    o = F5(i - 0.5)
  if (Gu(n2, o) || Gu(n2, r)) {
    n2.station !== 'blocked' && record(n2, 'blocked', '车把受阻，等入口腾空', { at: Ci(r) })
    n2.station = 'blocked'
    n2.wait = '驿站车把受阻'
    act(n2, 'artisan', 'point', Ge(n2.people.artisan, n2.eraser))
    act(n2, n2.cart.driver, 'wheel')
    return
  }
  n2.station = 'trial'
  Ug(n2, r, 'push')
  act(n2, 'artisan', 'inspect', Ge(n2.people.artisan, n2.cart))
  ++e.stationSteps === 360 &&
    ((n2.station = 'passed'),
    phase(n2, 'passed'),
    act(n2, n2.cart.driver, 'point', Ge(n2.people[n2.cart.driver], n2.people.artisan)),
    act(n2, 'artisan', 'point', Ge(n2.people.artisan, n2.cart)),
    record(n2, 'passed', '原空车试走通过'))
}
function G5() {
  return {
    carrier: 'braids',
    claimed: {},
    phase: 'idle',
    work: 0,
    field: -1,
    path: null,
    source: null,
    routeHelp: false,
    moved: false,
    trip: 0,
    learned: false,
    independent: false,
    active: false,
    wait: '',
    stuck: 0,
    lastPour: -100,
    harvested: 0,
    supplied: [0, 0],
    lastSource: [null, null],
    supplyAt: [-1, -1],
    potential: [0, 0],
    lastFull: [0, 0],
  }
}
function ju(n2, e) {
  let t = Math.cos(e.angle - Tt) >= 0 ? 1 : -1
  for (let i of [-1, 1])
    for (let r of [-0.3, 0.3]) {
      let o = fn(or, _t(e, 1.6 * t * i, r))
      if (i * o.x < 1.5 - ct || Math.abs(o.z) > 0.75 + ct) return false
      let s = fn(or, _t(e, 2 * t * i, r))
      if (Math.abs(s.z) > 0.75 + ct) return false
    }
  return true
}
function sl(n2, e) {
  let t = n2.runtime.farm.path
  return !!(t?.crossing && t.lane === e)
}
function pC(n2) {
  let e = n2.water.cap,
    t = qn(e).x >= 9.5,
    i = { x: e.x, z: e.z - 1.2 }
  return i.z < -12.7 || (t && qn(i).x < 9.5) ? { x: e.x, z: e.z + 1.2 } : i
}
function W5(n2, e) {
  if (e === 'pencil') return [n2.runtime.route.a, n2.runtime.route.b]
  if (e === 'ruler') {
    let t = n2.water.ruler,
      i = Math.cos(t.angle - Tt) >= 0 ? 2 : -2
    return [_t(t, -i * 1.18), _t(t, i * 1.18)]
  }
  return [dt(5.1, -3.42), dt(8.9, -3.42)]
}
function Fg(n2, e) {
  let t = n2.water
  return e === 'pencil'
    ? !n2.pending && !n2.runtime.closed && n2.bridge.foot
    : e === 'ruler'
      ? !t.rulerPending && ju(n2, t.ruler)
      : e === 'shoal'
        ? t.shoal <= 0 && !ju(n2, t.ruler)
        : true
}
function Og(n2) {
  let e = n2.runtime
  return (
    (e.relay > 160 && e.relay < 280) ||
    ((e.phase === 'out' || e.phase === 'back') &&
      xi(n2, n2.cart.distance, e.mode === 'cart' ? 0.9 : 0.3))
  )
}
function V5(n2, e, t) {
  let i = qn(e).x > 7,
    r = qn(t).x > 7
  if (i === r) return { lane: 'dry', points: [t], leg: 0, crossing: false }
  let o = null,
    s = 1 / 0
  for (let a of ['pencil', 'ruler', 'shoal']) {
    if (!Fg(n2, a)) continue
    let [c, l] = W5(n2, a),
      [u, f] = i ? [l, c] : [c, l],
      h = a !== 'pencil' || !Og(n2),
      d = Ui(n2, u) && Ui(n2, f) && Ui(n2, Xn(u, f, 0.5)),
      p = Qe(e, u) + Qe(u, f) + Qe(f, t) + (h ? 0 : 20) + (d ? 0 : 30)
    p < s && ((o = { lane: a, points: [u, f, t], leg: 0, crossing: false }), (s = p))
  }
  return o
}
function qu(n2, e) {
  let t = n2.runtime.farm
  t.wait = e
  let i = e === '缺光' ? n2.light : e === '缺水' ? fieldCenters[Math.max(0, t.field)] : n2.water.cap
  act(n2, t.carrier, e === '缺水' ? 'dry' : 'blocked', Ge(n2.people[t.carrier], i))
}
function mC(n2, e) {
  let t = n2.runtime.farm,
    i = n2.water
  t.field = e
  t.phase = i.bowl ? 'back' : 'out'
  t.path = null
  t.work = 0
  t.source = nn(i.cap)
  i.bowl ||
    (t.trip++,
    (t.moved = t.routeHelp = false),
    record(n2, 'fetch', '出发取水', {
      worker: t.carrier,
      field: e,
      waterTrip: t.trip,
      source: t.source,
    }))
}
function gC(n2) {
  let e = n2.water,
    t = n2.runtime.farm,
    i = n2.people[t.carrier],
    r = t.field,
    o = rd(r),
    s = t.phase === 'back' ? o : pC(n2),
    a = e.bowl > 0,
    c = a ? 0.06 : 0.075,
    l = a ? 'water' : 'bowl',
    u = t.path
  if (
    u?.crossing &&
    (!Fg(n2, u.lane) || (!a && (e.held === 'cap' || (t.source && Qe(t.source, e.cap) > ct))))
  ) {
    let [p, x] = u.points,
      m = Qe(i, p) <= Qe(i, x) ? p : x
    walkTo(n2, t.carrier, m, l, c) &&
      (record(n2, 'waterClear', '端碗人已撤至岸边', { lane: u.lane, bowl: e.bowl, field: r }),
      (t.path = null))
    return
  }
  if (!a && (!e.capLeft || e.held === 'cap'))
    return ((t.path = null), qu(n2, e.held === 'cap' ? '瓶盖未放稳' : '缺水'))
  if (
    (!a &&
      t.source &&
      Qe(t.source, e.cap) > ct &&
      ((t.moved = true), (t.source = nn(e.cap)), (u = t.path = null)),
    u && !u.crossing && !Fg(n2, u.lane) && (u = t.path = null),
    u && u.lane !== 'dry' && !u.crossing && u.leg < 2)
  ) {
    let [p, x] = W5(n2, u.lane),
      m =
        Math.min(Qe(p, u.points[0]), Qe(x, u.points[0])) > ct ||
        Math.min(Qe(p, u.points[1]), Qe(x, u.points[1])) > ct
    if (m || (u.lane === 'pencil' && Og(n2)) || !Ui(n2, u.points[1])) {
      let g = V5(n2, i, s)
      ;(g?.lane !== u.lane || m) && (u = t.path = g)
    }
  }
  if ((u || (u = t.path = V5(n2, i, s)), !u)) return qu(n2, '取水路断了')
  let f = u.points[u.leg]
  if (u.lane !== 'dry' && u.leg === 1 && !u.crossing) {
    if (u.lane === 'pencil' && Og(n2)) return qu(n2, '等人车先过桥')
    if (!Ui(n2, f)) return qu(n2, '缺光')
  }
  let h = Qe(i, f),
    d = h < c ? f : Xn(i, f, c / h)
  if (!Ui(n2, d)) return qu(n2, '缺光')
  if (
    ($o(n2, d) && !ga(n2, d) && !Ni(n2, d) && (t.routeHelp = true),
    u.leg === 1 &&
      !u.crossing &&
      ((u.crossing = true),
      record(n2, 'waterCross', a ? '端水过桥' : '空碗过桥', {
        lane: u.lane,
        bowl: e.bowl,
        waterTrip: t.trip,
        cartOnBridge: xi(n2, n2.cart.distance, 0.9),
      })),
    !!walkTo(n2, t.carrier, f, l, c) && ((u.crossing = false), !(++u.leg < u.points.length)))
  ) {
    if (a && e.plots[r].water >= 2 * waterUnit) {
      t.phase = 'idle'
      t.path = null
      act(n2, t.carrier, 'water', Math.PI / 2)
      return
    }
    t.phase = a ? 'pour' : 'scoop'
    t.path = null
    t.work = 0
    act(n2, t.carrier, t.phase, Ge(i, a ? fieldCenters[r] : e.cap))
  }
}
function xC(n2) {
  let e = n2.water,
    t = n2.runtime.farm,
    i = t.field,
    r = e.plots[i]
  if (e.held === 'cap' || !t.source || Qe(e.cap, t.source) > ct || !e.capLeft)
    return ((t.phase = 'out'), (t.work = 0), (t.moved = true), qu(n2, '瓶盖未放稳'))
  if (++t.work < 40) return
  let o = Math.min(waterUnit, e.capLeft, 2 * waterUnit - r.water)
  if (o <= 0) {
    t.phase = 'idle'
    return
  }
  let s = t.lastSource[i]
  s &&
    (Qe(s, e.cap) > ct || (e.capAdded > t.supplyAt[i] && t.potential[i] < 2 * waterUnit)) &&
    (t.moved = true)
  s || (t.potential[i] = r.water + e.capLeft)
  t.lastSource[i] = nn(e.cap)
  t.supplyAt[i] = e.capAdded
  e.capLeft -= o
  e.bowl = o
  t.phase = 'back'
  t.work = 0
  act(n2, t.carrier, 'water', Ge(n2.people[t.carrier], rd(i)))
  record(n2, 'scoop', '水从瓶盖移入碗中', { waterTrip: t.trip, field: i, cap: e.capLeft, bowl: e.bowl })
}
function yC(n2) {
  let e = n2.water,
    t = n2.runtime.farm,
    i = t.field,
    r = e.plots[i]
  if (++t.work < 40) return
  let o = Math.max(0, Math.min(e.bowl, 2 * waterUnit - r.water))
  o &&
    ((r.water += o),
    (e.bowl -= o),
    (t.supplied[i] += o),
    (t.lastPour = n2.tick),
    (t.moved || t.routeHelp) && (r.assisted = true),
    record(n2, 'irrigate', '取来的水浇入田中', {
      waterTrip: t.trip,
      field: i,
      amount: o,
      moisture: r.water,
      cap: e.capLeft,
      bowl: e.bowl,
      worker: t.carrier,
      help: t.moved || t.routeHelp,
    }),
    !t.learned &&
      !t.routeHelp &&
      !t.moved &&
      ((t.learned = true),
      n2.learned || (n2.sun = true),
      (n2.learned = true),
      record(n2, 'waterLearned', '亲自送水浇田，掌握取水', {
        waterTrip: t.trip,
        field: i,
        worker: t.carrier,
      })),
    r.water === 2 * waterUnit && record(n2, 'irrigated', '田垄浇足', { field: i }))
  t.work = 0
  t.phase = 'idle'
  act(n2, t.carrier, 'thanks', Ge(n2.people[t.carrier], n2.people.farmer))
}
function bC(n2, e, t) {
  let i = n2.runtime.farm,
    r = n2.water,
    o = r.plots[e]
  if (
    ((i.claimed[t] = true),
    !walkTo(n2, t, H5(e)) ||
      (act(
        n2,
        t,
        o.harvest < 160 ? 'reap' : 'thresh',
        o.harvest < 160 ? Math.PI / 2 : Ge(n2.people[t], { x: -2.27, z: -2.22 }),
        o.harvest === 80,
      ),
      ++o.harvest < 300))
  )
    return
  let s = !o.assisted && i.supplied[e] >= 2 * waterUnit,
    a = ++o.cycles,
    c = ++i.harvested
  r.consumed += o.water
  id(n2, 7, 'plot', c)
  record(n2, 'harvest', s ? '独立收成七份' : '协作收成七份', {
    field: e,
    cycle: a,
    batch: c,
    worker: t,
    independent: s,
    delivered: i.supplied[e],
    consumed: o.water,
    assisted: o.assisted,
  })
  s &&
    (i.independent || record(n2, 'farmIndependent', '首次独立农耕供粮', { field: e, cycle: a }),
    (i.independent = n2.independent = n2.sun = true))
  Object.assign(o, {
    first: false,
    planted: false,
    water: 0,
    growth: 0,
    harvest: 0,
    sow: 0,
    assisted: false,
  })
  i.lastSource[e] = null
  i.supplied[e] = 0
  i.lastFull[e] = 0
  act(n2, t, 'thanks', Ge(n2.people[t], n2.people[i.carrier]))
}
function vC(n2) {
  let e = n2.water,
    t = n2.runtime.farm,
    i = n2.cart.driver === 'farmer' ? 'driver' : 'farmer',
    r =
      n2.runtime.hand?.next !== i &&
      !reserved(n2, i) &&
      !(n2.night.granary.start >= 0 && n2.night.granary.progress < 360),
    o = -1
  for (let [l, u] of e.plots.entries()) {
    if (!u.planted) continue
    let f = u.first ? 1200 : 1500
    if (u.growth >= f) {
      r && !t.claimed[i] && bC(n2, l, i)
      continue
    }
    if (
      ((o < 0 || u.growth > e.plots[o].growth) && (o = l),
      !(u.water < 2 * waterUnit || t.lastFull[l] === n2.tick))
    ) {
      if (!Ni(n2, fieldCenters[l]) && !$o(n2, fieldCenters[l])) {
        t.wait = '缺光'
        continue
      }
      Ni(n2, fieldCenters[l]) || (u.assisted = true)
      u.growth++
      u.growth === 1 && record(n2, 'growing', '幼苗恢复生长', { field: l })
      u.growth === f - 400 && record(n2, 'ear', '抽穗', { field: l })
      u.growth === f && record(n2, 'ripe', '作物成熟', { field: l })
    }
  }
  let s = t.stuck > 0 && t.stuck < 64,
    a =
      n2.tick - t.lastPour < 48 ||
      n2.tick - n2.replay < 50 ||
      (n2.tick - n2.runtime.lastPrayer < 48 && n2.prayer === 3),
    c = o >= 0 && e.plots[o].growth >= (e.plots[o].first ? 1136 : 1436)
  if (
    (s || a || c) &&
    r &&
    o >= 0 &&
    !t.claimed[i] &&
    !X5(n2) &&
    ((t.claimed[i] = true), walkTo(n2, i, H5(o)))
  ) {
    let l =
      n2.tick - t.lastPour < 36
        ? 'thanks'
        : t.wait === '缺光'
          ? 'point'
          : e.plots[o].water < 2 * waterUnit
            ? 'dry'
            : 'inspect'
    act(n2, i, l, l === 'thanks' ? Ge(n2.people[i], n2.people[t.carrier]) : Math.PI / 2)
  }
}
function X5(n2) {
  return n2.night.invited >= 0 && (!n2.on || n2.night.review >= 0 || n2.runtime.town.seated)
}
function MC(n2) {
  let e = n2.water.plots,
    t = n2.runtime.farm
  if (e.some((r) => !r.planted && r.sow > 0)) return e.findIndex((r) => !r.planted && r.sow > 0)
  let i = e.findIndex((r) => !r.planted && r.water > 0)
  return i >= 0
    ? i
    : !e[1].planted && !e[1].cycles && e[0].first && e[0].growth >= 800
      ? 1
      : !e.some((r) => r.planted) && (!t.independent || n2.water.capLeft >= 2 * waterUnit)
        ? e[0].cycles <= e[1].cycles
          ? 0
          : 1
        : -1
}
function _C(n2, e) {
  let t = n2.water,
    i = n2.runtime.farm,
    r = i.carrier
  if (!(n2.runtime.giftInHand || reserved(n2, r))) {
    if (i.phase === 'idle') {
      if (n2.gifts.some((s) => collectible(n2, s)) && !t.bowl) return
      if (e >= 0) {
        let s = t.plots[e]
        if (((i.claimed[r] = true), !walkTo(n2, r, rd(e)))) return
        act(n2, r, 'sow', Math.PI / 2)
        ++s.sow === 300 &&
          ((s.planted = true), record(n2, 'sown', '松土、下种、覆土完毕', { field: e, worker: r }))
        return
      }
      let o = t.plots.findIndex((s) => s.planted && s.water < 2 * waterUnit)
      if (o >= 0 && (t.bowl || (t.capLeft > 0 && t.held !== 'cap'))) mC(n2, o)
      else {
        if ((o >= 0 && !i.wait && (i.wait = '缺水'), t.bowl)) {
          i.claimed[r] = true
          act(n2, r, 'water', Math.PI / 2)
          return
        }
        t.plots[0].first &&
          t.plots[0].growth >= 720 &&
          !t.plots[1].planted &&
          ((i.claimed[r] = true), walkTo(n2, r, rd(1)) && act(n2, r, 'idle', Math.PI / 2))
        return
      }
    }
    if (
      ((i.claimed[r] = true), !t.bowl && t.plots[i.field].water >= 2 * waterUnit && !i.path?.crossing)
    ) {
      i.phase = 'idle'
      i.path = null
      i.work = 0
      return
    }
    i.phase === 'out' || i.phase === 'back'
      ? gC(n2)
      : i.phase === 'scoop'
        ? xC(n2)
        : i.phase === 'pour' && yC(n2)
  }
}
function farm(n2) {
  let e = n2.runtime.farm,
    t = n2.water
  if (((e.claimed = {}), !e.active && !t.capLeft && !t.plots.some((o) => o.water > 0))) return
  e.active = true
  let i = e.wait
  e.wait = ''
  let r = MC(n2)
  vC(n2)
  ;(!X5(n2) || e.phase !== 'idle' || t.bowl > 0) && _C(n2, r)
  e.wait &&
    e.wait !== i &&
    record(n2, 'farmWait', e.wait, { field: e.field, bowl: t.bowl, cap: t.capLeft })
  e.stuck = e.wait ? (i === e.wait ? e.stuck + 1 : 1) : 0
}
function createVillage(n2 = 'normal') {
  let e = {
    night: Kv(),
    hazard: Zv(),
    water: jv(),
    tick: 0,
    seed: n2,
    pencil: n2 === 'normal' ? { ...$v } : Jh(),
    eraser:
      n2 === 'normal' ? { ...Qv } : { ...(n2 === 'support' ? dt(3.8) : dt(1.95, -0.9)), angle: Tt },
    light: nn(locations.field),
    on: true,
    bridge: {},
    cart: {
      ...locations.village,
      angle: Tt,
      phase: 'idle',
      trip: 0,
      distance: 0,
      food: 0,
      driver: 'driver',
      borrowed: false,
      moved: 0,
    },
    people: {
      child: Yu('child', 'dish'),
      braids: Yu('braids', 'basket'),
      farmer: Yu('farmer', 'hungry'),
      artisan: Yu('artisan', 'hungry'),
      bun: Yu('bun', 'idle'),
      driver: Yu('driver', 'idle', Tt),
    },
    pending: null,
    gifts: [],
    pieces: 0,
    eaten: 0,
    aid: 0,
    stock: 0,
    lamps: [],
    learned: false,
    sun: false,
    independent: false,
    prayer: 1,
    replay: -100,
    station: 'none',
    wait: '',
    log: [],
    runtime: {
      ritual: { stopped: false, placed: false },
      town: a5(),
      emergency: f5(),
      farm: G5(),
      cartLearned: false,
      cartIndependent: false,
      closed: false,
      inspection: 0,
      drained: false,
      floodTrip: 0,
      roadRise: 0.26,
      mode: 'cart',
      phase: 'idle',
      work: 0,
      foodOnBack: 0,
      hand: null,
      holdsUntil: 0,
      relay: 0,
      signal: -1,
      shade: -100,
      stationSteps: 0,
      settledSince: 0,
      route: v1(),
      illuminated: null,
      darkAt: 0,
      localRun: 0,
      lastBorrow: -1,
      evac: null,
      lampEvac: null,
      giftIds: [],
      giftInHand: 0,
      meal: -100,
      blocked: 0,
      prompt: 0,
      lastPrayer: 0,
      guide: 0,
      lastResult: -100,
      guessed: -1e3,
      unlit: false,
      obstructed: false,
    },
  }
  e.bridge = Qo(e, e.pencil, e.eraser)
  e.runtime.route = v1(e.bridge)
  e.wait = e.bridge.foot ? '前路缺光' : e.bridge.reason
  j5(e)
  record(e, 'start', '黄帽子抱着空碟走向祭坛', { seed: n2 })
  return e
}
function record(n2, e, t, i = {}) {
  let r = n2.cart
  n2.log.push({
    kind: e,
    step: n2.tick,
    detail: t,
    trip: r.trip,
    cart: 1,
    driver: r.driver,
    phase: n2.runtime.phase,
    mode: n2.runtime.mode,
    distance: r.distance,
    food: r.food,
    back: n2.runtime.foodOnBack,
    eaten: n2.eaten,
    aid: n2.aid,
    stock: n2.stock,
    borrowed: r.borrowed,
    ...i,
  })
}
function phase(n2, e) {
  let t = n2.runtime
  t.phase = e
  t.work = 0
  n2.cart.phase = t.mode === 'foot' && e !== 'idle' ? 'foot' : e
}
function act(n2, e, t, i, r = false) {
  let o = n2.people[e]
  ;(t !== o.motion || r) && ((o.motion = t), (o.since = n2.tick))
  i !== void 0 && (o.angle = i)
}
function walkTo(n2, e, t, i = 'walk', r = 0.075) {
  let o = n2.people[e],
    s = Qe(o, t)
  return s < ct
    ? true
    : (act(n2, e, i, Ge(o, t)), Object.assign(o, s <= r + ct ? nn(t) : Xn(o, t, r / s)), s <= r + ct)
}
function v1(n2) {
  if (!n2?.stable) return { a: dt(2.85), b: dt(11.15), entry: 3.75, exit: 10.25, length: 18 }
  let e = Ge(n2.from, n2.to),
    t = _t({ ...n2.from, angle: e }, -0.9),
    i = _t({ ...n2.to, angle: e }, 0.9),
    r = Qe(locations.village, t) + 0.9,
    o = r + 6.5
  return { a: t, b: i, entry: r, exit: o, length: o + 0.9 + Qe(i, dt(18)) }
}
function yi(n2, e) {
  let t = n2.entry - 0.9,
    i = n2.exit + 0.9,
    [r, o, s] =
      e < t
        ? [locations.village, n2.a, e / t]
        : e < i
          ? [n2.a, n2.b, (e - t) / (i - t)]
          : [n2.b, dt(18), (e - i) / (n2.length - i)]
  return { ...Xn(r, o, s), angle: Ge(r, o) }
}
function Ug(n2, e, t) {
  let i = n2.cart
  Object.assign(i, e)
  let r = n2.people[i.driver]
  Object.assign(r, _t(e, -0.66))
  act(n2, i.driver, t, e.angle)
}
function ts(n2, e) {
  let t = n2.cart,
    i = n2.runtime,
    r = yi(i.route, t.distance)
  ;(i.phase === 'back' || i.phase === 'unload') && (r.angle += Math.PI)
  i.mode === 'cart'
    ? Ug(n2, r, e)
    : (Object.assign(n2.people[t.driver], nn(r)), act(n2, t.driver, e, r.angle))
}
function ic(n2) {
  return n2.runtime.mode === 'cart' ? n2.cart.food : n2.runtime.foodOnBack
}
function xi(n2, e, t) {
  let i = n2.runtime.route
  return e > i.entry - t + ct && e < i.exit + t - ct
}
function j5(n2) {
  n2.life = {
    mill: -9999,
    bell: -9999,
    storybook: -9999,
    target: 0,
    amount: 0,
    pump: 0,
    light: false,
    hint: '',
    last: -9999,
    remark: '',
    helper: '',
    signal: -9999,
    seen: -1,
    asked: -9999,
    lastGift: -9999,
  }
  let e = { farmer: 1, artisan: 0, driver: 0, bun: 1, braids: 0, child: 1 }
  for (let [t, i] of pi.entries()) {
    let r = n2.people[i],
      o = e[i]
    Object.assign(r, { job: '', doing: false, slot: o, rounds: 0, until: -1 })
    !(i === 'child' || n2.seed !== 'normal') &&
      Object.assign(r, K5(i, o), {
        job: i,
        doing: true,
        motion: 'idle',
        until: [0, 26, 53, 85, 37, 13][t],
      })
  }
}
function M1(n2, e, t = 0.24) {
  n2.angle += Math.max(-t, Math.min(t, J5(n2.angle, e)))
  n2.angle = Math.atan2(Math.sin(n2.angle), Math.cos(n2.angle))
}
function EC(n2, e, t) {
  if (n2 === 'child') {
    if (t.z < -4.5 && e.z > -3.9)
      return e.z > -2.67 && e.x < -0.45
        ? Ds(-0.33, -2.32)
        : e.z > -3.51
          ? Ds(-0.33, -3.54)
          : Ds(-1.35, -4.06)
    if (t === Z5 && e.z < -2.55)
      return e.x < -0.55 && e.z < -3.71
        ? Ds(-0.46, -3.83)
        : e.z < -3.05
          ? Ds(-0.36, -2.84)
          : Ds(-0.36, -2.38)
  }
  return n2 === 'braids' && e.x > -3.42 && t.x < -4 && e.z > -3.6
    ? Ds(-3.68, -2.75)
    : n2 === 'driver' && t.x > 1 && e.x < 0.36
      ? Ds(0.43, -4.83)
      : n2 === 'driver' && t.x < 0 && e.x > 0.43
        ? Ds(0.38, -4.85)
        : (n2 === 'bun' || n2 === 'artisan') && e.z < -1.1 && t.z > 0 && e.x > 1.9
          ? Ds(1.65, -0.87)
          : t
}
function cartView(t, a, e, l, n2, o, M) {
  const i = a.cart,
    f = a.people[e].motion,
    s =
      e === i.driver &&
      i.phase !== 'foot' &&
      Number.isFinite(l?.shaft) &&
      (f === 'push' || f === 'load' || f === 'unload' || (f === 'shade' && i.phase === 'out'))
  if (!s && !n2.rail) return
  const r = s ? 1 : 0,
    m = 1 - Math.exp(-M * 7.6),
    c = n2.rail ?? (t.arrival ? r : 0),
    u = c + (r - c) * m
  n2.rail = Math.abs(u - r) < 5e-4 ? r : u
  s && (n2.tool = l.shaft)
  const x = 0.67 * n2.rail,
    p = Math.cos(n2.tool) * x,
    d = Math.sin(n2.tool) * x
  o.x = o.foot.x + p + (o.x - o.foot.x) * (1 - n2.rail)
  o.z = o.foot.z + d + (o.z - o.foot.z) * (1 - n2.rail)
  o.foot.x += p
  o.foot.z += d
  o.y += 0.014 * n2.rail
}
function cartDistance(t) {
  const a = t.wanted,
    e = t.follow && t.stride?.rail
  if (!e) return a
  const l = THREE.MathUtils.clamp(4.68 / Math.max(0.2, t.camera.aspect) - 3.8, 0, 11)
  return a + e * l * Math.exp(-Math.max(0, a - 3.8) / (l + 5))
}
function $5(n2, e, t) {
  let i = n2.people[e],
    r = EC(e, i, t),
    o = i.angle,
    s = walkTo(n2, e, r, 'walk', sharedGrace.stride(n2, e, t)) && r === t,
    a = i.angle
  i.angle = o
  M1(i, a, 0.29)
  return s
}
function CC(n2, e) {
  let t = n2.people[e],
    i = n2.tick
  if (t.until >= 0 && i >= t.until) {
    t.rounds++
    let s = Y5[(t.rounds + pi.indexOf(e)) % Y5.length]
    t.slot = s === t.slot ? (s + 1) % 3 : s
    t.until = -1
  }
  let r = K5(e, t.slot),
    o = $5(n2, e, r)
  o
    ? (t.until < 0 &&
        (t.until = i + (t.slot === 2 ? 28 : AC[e]) + ((t.rounds * 13 + pi.indexOf(e) * 17) % 27)),
      M1(t, r.angle),
      act(n2, e, t.slot === 2 ? 'inspect' : 'idle'))
    : (t.until = -1)
  t.job = e
  t.doing = o && t.slot !== 2 && Math.abs(J5(t.angle, r.angle)) < 0.25
}
function PC(n2) {
  return !n2.prayer || n2.eaten < 6 || n2.night.invited >= 0
    ? ''
    : n2.prayer === 3 || n2.prayer === 4
      ? n2.prayer === 4
        ? n2.runtime.farm.carrier
        : 'farmer'
      : n2.prayer === 7
        ? 'artisan'
        : n2.cart.driver
}
function RC(n2, e) {
  let t = n2.people[e],
    i = n2.tick - n2.life.signal
  if (e !== n2.life.helper || i >= 67 || i < 0) return false
  if (e === n2.cart.driver) {
    let r = Ge(t, n2.bridge.foot ? n2.light : dt(5))
    M1(t, r)
    act(n2, e, n2.runtime.unlit ? 'lamp' : i < 40 ? 'wheel' : 'point')
  } else (M1(t, Ge(t, n2.prayer === 3 ? locations.field : locations.lamp)), act(n2, e, 'point'))
  return true
}
function Q5(n2, e) {
  let t = n2.runtime,
    i = n2.tick,
    r = n2.cart,
    o = n2.night,
    s = n2.life,
    a = n2.eaten < 6,
    c = i - t.meal < 64,
    l = t.giftInHand || n2.gifts.some((f) => collectible(n2, f))
  l && (s.lastGift = i)
  let u = $r(n2)
  ;(s.seen !== n2.prayer || i === n2.replay + 1) &&
    ((s.seen = n2.prayer), (s.helper = PC(n2)), s.helper && (s.signal = i))
  a && n2.prayer === 1 && i === n2.replay + 1 && t.ritual.placed && (s.asked = i)
  for (let f of pi) {
    let h = n2.people[f]
    if (!(claimed(n2, f) || reserved(n2, f) || t.hand?.next === f || (t.hand && f === r.driver))) {
      if (f === 'child' && i <= 100) {
        e(n2)
        continue
      }
      if (
        !(o.invited >= 0 && (!n2.on || o.setup || (o.served >= 0 && t.town.seated))) &&
        !(f === 'braids' && (l || i === t.meal)) &&
        !(
          f === r.driver &&
          (n2.pending || t.evac != null || (t.phase !== 'idle' && t.phase !== 'passed'))
        )
      ) {
        if (u || t.closed || t.emergency.transfer >= 0) {
          ;['pull', 'recover', 'rest', 'climb', 'drift', 'cling', 'walk'].includes(h.motion) ||
            act(n2, f, 'inspect', Ge(h, r))
          continue
        }
        if (c) {
          act(n2, f, 'eat', -Math.PI / 2)
          continue
        }
        if (f === 'child' && a && t.ritual.placed && (i < 211 || i - s.asked < 118 || l)) {
          $5(n2, f, Z5) && (i < 211 ? e(n2) : act(n2, f, 'dish', -Math.PI / 2))
          continue
        }
        if (f === 'artisan' || f === 'bun') {
          if (
            (t.signal >= 0 && t.relay === 0) ||
            (t.phase === 'back' && r.distance < 7.3 && t.signal < 0)
          ) {
            let d = f === 'artisan' ? dt(0.6, 1.2) : dt(1.1, -1)
            walkTo(n2, f, d) &&
              act(
                n2,
                f,
                f === 'artisan' && t.signal >= 0 ? 'lit' : 'inspect',
                Ge(h, t.signal >= 0 ? n2.light : r),
              )
            continue
          }
          if (
            f === 'bun' &&
            ((t.relay > 0 && t.relay < 600) || (t.relay === 600 && t.town.bunReturn !== 0))
          ) {
            t.relay === 600 && act(n2, f, 'inspect', Ge(h, r))
            continue
          }
          if (f === 'artisan' && (n2.pending || (t.relay > 0 && t.relay < 161))) continue
        }
        ;(t.emergency.salute === f &&
          t.emergency.saluteUntil > i &&
          o.invited < 0 &&
          !(f === 'artisan' && t.relay > 0 && t.relay < 600)) ||
          RC(n2, f) ||
          CC(n2, f)
      }
    }
  }
}
function tickDailyLife(n2, e) {
  let t = n2.life,
    i = n2.water
  if (
    (t.light &&
      (!n2.on || n2.tick - t.bell > 240) &&
      ((t.light = false), (n2.runtime.illuminated = null)),
    !t.pump)
  )
    return
  let r = i.plots[t.target]
  if (i.held === 'cup' || !i.cupLeft || r.water >= 64e3) {
    t.pump = 0
    return
  }
  if (n2.tick - t.mill < 14) return
  let o = Math.min(1e3, i.cupLeft, t.pump, 64e3 - r.water)
  i.cupLeft -= o
  t.pump -= o
  t.amount += o
  e(n2, t.target, o)
}
function inspectKeepsake(n2, e) {
  let t = n2.tick,
    i = n2.life,
    r = n2.runtime,
    o = n2.water
  if (!(n2.night.review >= 0 || t - i.last < 8)) {
    if (((i.last = t), e === 'mill')) {
      if (i.pump) {
        i.remark = '水正顺着风车流进麦田。'
        return
      }
      let s = o.plots.findIndex((a) => a.water < 64e3 && (a.planted || a.sow > 0))
      i.target = s >= 0 ? s : o.plots.findIndex((a) => a.water < 64e3)
      i.amount = 0
      i.mill = t
      i.target < 0
        ? (i.remark = '两畦都喝饱了。')
        : o.held === 'cup' || !o.cupLeft
          ? (i.remark = '杯里还没攒够露水。')
          : ((i.pump = Math.min(o.cupLeft, 32e3, 64e3 - o.plots[i.target].water)),
            (i.remark = '风车转起来了，杯里的水流向麦田。'))
    } else if (e === 'storybook')
      ((i.storybook = t),
        (i.hint =
          n2.night.invited >= 0
            ? n2.night.served >= 0
              ? 'seat'
              : 'switch'
            : n2.eaten < 6
              ? 'cookie'
              : r.farm.active && r.farm.wait === '缺水'
                ? 'cup'
                : r.farm.wait === '缺光'
                  ? 'field'
                  : n2.bridge.foot
                    ? r.unlit
                      ? 'lamp'
                      : 'child'
                    : 'pencil'),
        (i.remark = '跟着纸蝴蝶，看看它落在哪里。'))
    else if (e === 'bell') {
      if (t - i.bell < 520 && i.bell >= 0) {
        i.remark = i.light
          ? '萤火虫还在为小车引路。'
          : '铃铛歇一歇，再等 ' + Math.ceil((520 - t + i.bell) / 20) + ' 秒。'
        return
      }
      if (!n2.on) {
        i.remark = '等桌灯亮起，再叫醒萤火虫吧。'
        return
      }
      i.bell = t
      i.light = true
      for (let s of [3, 9, 15]) o.priorSuns.push({ at: dt(s), until: t + 240 })
      r.illuminated = null
      i.remark = n2.bridge.foot ? '听见铃声，萤火虫点亮了粮路。' : '萤火虫照亮了两岸，河上还缺一座桥。'
    }
    record(n2, 'wonder', i.remark, { item: e })
  }
}
function Vg(n2) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    zC[n2] +
    '"/></svg>'
  )
}
function OC(n2, e, t) {
  let i = e.hover,
    r = i4[i]
  if (i === 'mill') return ['pour', '风车', '轻点从杯里引水']
  if (i === 'storybook') return ['heart', '蘑菇绘本', '轻点放飞纸蝴蝶']
  if (i === 'bell') return ['light', '花铃', '轻点唤来萤火虫']
  if (!(!i || !r || n2.night.review >= 0))
    return LC.has(i)
      ? [
          'person',
          r + (n2.people[i].job ? ' · ' + _1(n2.people[i]) : ''),
          e.follow === i
            ? '轻点结束跟随'
            : handsFull(n2, i) === 'danger'
              ? '轻点跟随'
              : handsFull(n2, i)
                ? '轻点跟随，按住听听'
                : '轻点跟随，按住捧起',
        ]
      : i === 'switch'
        ? ['light', r, n2.on ? '轻点关灯' : '轻点开灯']
        : i === 'lamp'
          ? ['light', r, '轻点或拖动灯头']
          : i === 'altar'
            ? n2.prayer
              ? ['point', r, '轻点重看祈愿']
              : ['point', r]
            : i === 'sun'
              ? ['light', r, '拖出一束光']
              : i === 'gift'
                ? ['heart', '蓝边小碟', '轻点接礼']
                : i === 'cookie'
                  ? ['move', r, e.hoverGift == null ? '拖出一块或点取' : '拖动或点取']
                  : i === 'cup'
                    ? t.overLip
                      ? ['pour', '杯沿', '轻敲看涟漪']
                      : ['pour', r, '点取或拖起 · 按住空格倒水']
                    : i === 'paper' && !n2.water.paperLeft
                      ? ['move', r, '已吸饱水']
                      : i === 'granary' || i === 'station' || i.startsWith('house')
                        ? ['move', r, '轻点敲门，拖动搬屋']
                        : ['move', r, t.known(i) ? '拖动挪开' : '拖动或点取']
}
function t4(n2, e) {
  return Math.abs(e.x) > 19 || Math.abs(e.z) > 13
    ? -1
    : Math.hypot(e.x - n2.cap.x, e.z - n2.cap.z) <= 1.06
      ? 2
      : p1(e)
}
function o4(n2, e) {
  let t = t4(n2, e)
  if (t < 0) return null
  let i = t === 2,
    r = (i ? 2.5 : 2) * waterUnit,
    o = i ? n2.capLeft : n2.plots[t].water,
    s = 0
  for (let a of n2.drops) t4(n2, a.at) === t && (s += a.amount)
  return { into: t, fill: o / r, due: Math.min(1, (o + s) / r) }
}
function BC(n2, e, t, i, r) {
  if (!n2.cupLeft) return ['pour', '水杯空了', e.conflict ? '松手放回原处' : '松手放下', 'warn']
  let o = t && t.due >= 1,
    s = t && t.fill >= 1
  if (n2.tilting)
    return s
      ? ['warning', e.aim, '松开空格停水', 'warn']
      : o
        ? ['ok', '水够了', '松开空格停水', 'good']
        : ['pour', e.aim, '松开空格停水', 'water']
  let a = e.conflict ? '松手收回' : '松手放下',
    c = o && !s ? '水够了' : e.aim
  if (o) return ['ok', c, a, 'good']
  let l = r ? i : Vg('wheel') + ' 转杯'
  return ['pour', c, FC + '<i></i>' + l + '<i></i>' + a, 'water']
}
function VC(state, preview, controls, time) {
  const line = heldHint(state, preview, controls, time),
    hand = controls.active
  if (!hand?.free || !preview) return line
  if (preview.id === 'cup') return controls.cupWords(state, preview, line)
  const rotate = controls.turns()
  const where = controls.guide
  if (preview.id === 'cookie' && preview.giftIndex === -1) return line
  if (controls.nearStart(hand))
    return ['move', '已拿起', preview.id === 'pencil' ? kC + '<i></i>轻点放下' : '移到别处再点一下']
  if (where?.conflict) return ['stop', where.conflict, '换个位置', 'bad']
  if (preview.id === 'cookie' && line[0] === 'heart') return [line[0], line[1], '轻点放下', 'good']
  if (rotate) {
    const turn =
      time - controls.turnedAt < 1050
        ? (((Math.round((preview.pose.angle * 180) / Math.PI) % 360) + 360) % 360) + '°'
        : kC
    return [line[0], where.step || line[1], turn + '<i></i>轻点放下', line[3]]
  }
  return [line[0], preview.id === 'sun' ? '轻点落光' : '轻点放下', Ku, line[3]]
}
function heldHint(n2, e, t, i) {
  if (!e) return guideLight(n2, t.active, i)
  let r = t.guide,
    o = e.id,
    s = (((Math.round((e.pose.angle * 180) / Math.PI) % 360) + 360) % 360) + '°',
    a = i - t.turnedAt < 1050
  if (o === 'cup') return BC(n2.water, r, o4(n2.water, e.pose), s, a)
  let c = t.turns() ? (a ? s + '<i></i>' + UC : NC) : Ku
  if (o === 'cookie' && e.giftIndex === -1) return ['ok', r.conflict, '', 'good']
  if (r.conflict) return ['stop', r.conflict, t.turns() ? c : '松手收回', 'bad']
  if (r.step) {
    let l = r.step === '两端稳了' || r.step === '垫稳了'
    return [l ? 'ok' : 'warning', r.step, l ? '松手放下' : c, l ? 'good' : 'warn']
  }
  if (o === 'cookie') {
    let l = Is(e.pose)
    return l
      ? ['heart', l.key === 'plate' ? '放到碟里' : '放进掌纹篮', Ku, 'good']
      : ['land', '松手放下', Ku]
  }
  return o === 'sun' ? ['light', '松手落光', Ku] : [t.turns() ? 'turn' : 'land', i4[o], c]
}
export {
  $o,
  B5,
  Bu,
  Gu,
  Jh,
  Lg,
  Ni,
  OC,
  Pg,
  Q5,
  Qo,
  VC,
  Vg,
  Wu,
  Xu,
  act,
  beforeInspect,
  c1,
  cartDistance,
  cartView,
  collectible,
  createVillage,
  dispatchVillage,
  es,
  evacuate,
  farm,
  feast,
  flow,
  fn,
  ga,
  gi,
  haul,
  i5,
  ic,
  id,
  il,
  ju,
  kg,
  l1,
  m1,
  ma,
  needsFood,
  o4,
  o5,
  phase,
  record,
  relay,
  rescue,
  reserved,
  sl,
  tickDailyLife,
  ts,
  u1,
  walkTo,
  waterPlot,
  xa,
  xi,
  xn,
  yi,
}

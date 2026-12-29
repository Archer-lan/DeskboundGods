// Prepared scenarios for manual replay tests.
import * as THREE from 'three'
import { mc } from './villagers.js'
import { Wu, createVillage, dispatchVillage, ma, record, u1, xa, xn } from './economy.js'
import {
  $t,
  Ca,
  Qe,
  Tt,
  _n,
  _t,
  ai,
  fieldCenters,
  locations,
  qn,
  stepVillage,
  tL,
  waterUnit,
  wm,
} from './study.js'
import { dt } from './garden.js'

function vw(n2, e, t, i, r, o) {
  let s = mc(i, r),
    a = s.time,
    c = THREE.MathUtils.smoothstep,
    l = t.clone()
  function u(h, d, p, x, m, g) {
    let b = g * Math.cos(m)
    l.position.set(h + Math.sin(x) * b, d + Math.sin(m) * g, p + Math.cos(x) * b)
    l.lookAt(h, d, p)
    l.updateMatrixWorld()
  }
  if (o === 'basket') u(-2.57, 0.44, 2.94, 0.48, 0.4, 3.12)
  else if (o === 'eyes') u(-1.2, 0.52, 2.39, -0.28, 0.58, 2.68)
  else if (o === 'side') u(-1.2, 0.45, 2.65, 1.29, 0.42, 3.18)
  else if (o === 'wide') u(-1.45, 0.45, 2.62, -0.12, 0.54, 6.13)
  else if (o === 'walk') {
    let h = c(a, 0, 3.25)
    u(-1.39, 0.415, 0.35 + h * 2.24, 0.78 - 0.51 * h, 0.28 + 0.12 * h, 4.9 - 0.42 * h)
  } else if (o === 'stage') {
    let h = c(a, 1.24, 3.94),
      d = c(a, 4.3, 8.7),
      p = c(a, 8.1, 9.8),
      x = c(a, 10.1, 12.7),
      m = c(a, 12.8, 15.8)
    u(
      -2.28 + 1.07 * h - 1.23 * p + 0.56 * x + 0.23 * m,
      0.465 + 0.069 * d - 0.1 * p,
      2.83 - 0.23 * h + 1.32 * p - 1.11 * x,
      0.55 - 0.16 * h - 0.62 * d + 0.34 * p - 0.12 * x,
      0.51 + 0.056 * h + 0.082 * d + 0.017 * p - 0.19 * x,
      4.78 - 0.82 * h - 0.69 * d + 3.04 * p + 0.79 * x + 0.36 * m,
    )
  } else if (o !== 'desk') throw Error('Unknown inspection angle')
  e.render(n2, l)
  let f = []
  n2.traverseVisible((h) => {
    if (!h.name || !/rim|basket|altar|dish|eyes|pollen|empty|prayer|offering|ritual/i.test(h.name))
      return
    let d = null
    for (let p = h; p; p = p.parent)
      if (p.userData.pick) {
        d = p.userData.pick
        break
      }
    f.push({ name: h.name, at: h.getWorldPosition(new THREE.Vector3()).toArray(), owner: d })
  })
  return {
    visible: f,
    cues: s,
    at: l.position.toArray(),
    quaternion: l.quaternion.toArray(),
    calls: e.info.render.calls,
    triangles: e.info.render.triangles,
  }
}
function N3(n2 = 5400) {
  let e = createVillage()
  wm(e)
  ai(e, 2400)
  Ca(e)
  ai(e, 4200)
  Ca(e, locations.field)
  ai(e, n2)
  return e
}
function _w(n2) {
  n2.runtime.emergency.pair = true
  Object.assign(n2.people.artisan, dt(17.9, -1.9))
  Object.assign(n2.people.bun, dt(11.25, 1.9))
}
function QI(n2) {
  let e = N3(),
    t = e.water
  _w(e)
  e.runtime.emergency.isolated = n2 === 'nohelp'
  t.flood = 3.5 * waterUnit
  t.cupLeft -= t.flood
  t.danger = t.flooded = true
  record(e, 'fixture', '满车停靠对岸，最后一股水刚刚抵达', { kindName: n2, units: t.flood })
  n2 === 'heat' && Ca(e)
  u1(e)
  return e
}
function floodScenario() {
  let n2 = N3(),
    e = n2.water
  e.flood = 3.5 * waterUnit
  e.danger = e.flooded = true
  e.plots[0].water = 0.5 * waterUnit
  e.cupLeft -= 4 * waterUnit
  record(n2, 'fixture', '需要护粮的低桥与缺水幼苗', { units: e.flood })
  return n2
}
function Mw(n2) {
  let e = createVillage()
  wm(e)
  Ca(e)
  ai(e, 960)
  Ca(e, locations.field)
  ai(e, 2520)
  n2 && dispatchVillage(e, { type: 'place', id: 'pencil', pose: createVillage().pencil })
  ai(e, 4320)
  e.runtime.town.servingDistance = 6
  dispatchVillage(e, { type: 'switch' })
  ai(e, 5010)
  return e
}
function ww(n2) {
  switch (n2) {
    case 'withdraw':
    case 'withdrawFlood': {
      let e = createVillage('support')
      Ca(e)
      ai(e, 700)
      n2 === 'withdrawFlood' &&
        (dispatchVillage(e, { type: 'place', id: 'eraser', pose: createVillage().eraser }),
        dispatchVillage(e, { type: 'liftTool', id: 'cup' }),
        dispatchVillage(e, { type: 'tilt', at: _n, on: true }),
        ai(e, 774),
        dispatchVillage(e, { type: 'dropTool' }))
      return e
    }
    case 'offscreen': {
      let e = N3(5395)
      _w(e)
      let t = e.water
      t.flood = 2.98 * waterUnit
      t.cupLeft -= 3.5 * waterUnit
      t.drops.push({ at: { ..._n }, amount: 0.52 * waterUnit, left: 5 })
      record(e, 'fixture', '杯外最后一股水正流向低桥', { units: t.flood })
      dispatchVillage(e, { type: 'liftTool', id: 'cup' })
      dispatchVillage(e, { type: 'tilt', at: _n, on: true })
      return e
    }
    case 'natural':
    case 'heat':
    case 'nohelp':
      return QI(n2)
    case 'joint':
    case 'jointEarly': {
      let e = floodScenario()
      n2 === 'joint' && ai(e, 5500)
      return e
    }
    case 'short':
      return Mw(true)
    case 'shortAid': {
      let e = createVillage()
      wm(e)
      dispatchVillage(e, { type: 'place', id: 'eraser', pose: { ...dt(12.05, 0.9), angle: Tt } })
      Ca(e)
      ai(e, 660)
      dispatchVillage(e, { type: 'feed', at: locations.village })
      ai(e, 3960)
      Ca(e, locations.field)
      ai(e, 5220)
      dispatchVillage(e, { type: 'place', id: 'pencil', pose: createVillage().pencil })
      ai(e, 7020)
      e.runtime.town.servingDistance = 6
      dispatchVillage(e, { type: 'switch' })
      ai(e, 7710)
      return e
    }
    case 'seventh':
      return Mw(false)
    case 'seventhEmpty': {
      let e = createVillage()
      for (
        dispatchVillage(e, { type: 'feed', at: locations.village }),
          dispatchVillage(e, { type: 'liftTool', id: 'cup' }),
          dispatchVillage(e, { type: 'tilt', at: e.water.cap, on: true }),
          ai(e, 54),
          dispatchVillage(e, { type: 'dropTool' });
        e.tick < 5400 && e.night.invited < 0;

      )
        stepVillage(e)
      if (e.night.invited < 0) throw Error('The single harvest must trigger an invitation')
      e.runtime.town.servingDistance = 6
      dispatchVillage(e, { type: 'switch' })
      ai(e, e.night.invited + 690)
      return e
    }
    case 'sun': {
      let e = createVillage()
      for (let [t, i] of [
        [fieldCenters[0], 44],
        [e.water.cap, 54],
      ])
        (dispatchVillage(e, { type: 'liftTool', id: 'cup' }),
          dispatchVillage(e, { type: 'tilt', at: t, on: true }),
          ai(e, e.tick + i),
          dispatchVillage(e, { type: 'dropTool' }),
          ai(e, e.tick + 5))
      ai(e, 3469)
      wm(e)
      Ca(e, { x: 4, z: 0 })
      return e
    }
    default:
      return null
  }
}
function nL(n2) {
  return [-1, 1].every((e) =>
    [-1, 1].every((t) => {
      let i = _t(n2, 1.275 * e, 1.05 * t)
      return Math.abs(i.x - locations.book.x) < 3.33 && Math.abs(i.z - locations.book.z) < 2.18
    }),
  )
}
function Sw(n2) {
  let e = [],
    t = (i, r, o = -1) => {
      ;(Math.abs(r.x) > 19 || Math.abs(r.z) > 13 || (i === 'paper' && n2.water.paperTucked && nL(r))) &&
        e.push({ id: i, at: r, index: o, title: tL[i] })
    }
  n2.pending || t('pencil', n2.pencil)
  n2.pending || t('eraser', n2.eraser)
  for (let i of ['cup', 'cap', 'paper', 'ruler'])
    (i !== 'ruler' || !n2.water.rulerPending) && t(i, n2.water[i])
  n2.gifts.forEach((i, r) => t('cookie', { ...i, angle: 0 }, r))
  return e
}
function Tw(n2, e) {
  let { at: t, id: i } = e
  if (n2.hazard.victims.some((a) => a.stage === 'water' || a.stage === 'climb')) return null
  let r = { pencil: 4, eraser: 1, cookie: 0.38, cup: 1.75, cap: 1.07, ruler: 2.11, paper: 1.66 }[i],
    o = Math.max(-18.9, Math.min(t.x, 18.9)),
    s = Math.max(-12.9, Math.min(t.z, 12.9))
  for (let a = 1; a < 72; a++)
    for (let c = 0; c < 24; c++) {
      let l = {
          x: o + 0.25 * a * Math.cos((c * Math.PI) / 12),
          z: s + 0.25 * a * Math.sin((c * Math.PI) / 12),
          angle: t.angle,
        },
        u = qn(l)
      if (
        !(
          xn(l, r) ||
          Math.abs(l.x) > 19 - r ||
          Math.abs(l.z) > 13 - r ||
          Math.sign(u.x - 7) !== Math.sign(qn(t).x - 7) ||
          (u.x > -1 && u.x < 19 && Math.abs(u.z) < 1 + r) ||
          (l.x > _n.x - 6 - r && l.x < _n.x + r && Math.abs(l.z - _n.z) < r + 0.35) ||
          (Math.abs(l.x - locations.book.x) < 3.35 + r && Math.abs(l.z - locations.book.z) < 2.2 + r) ||
          Qe(l, $t) < r + 2.9 ||
          [
            n2.cart,
            locations.altar,
            locations.village,
            ...fieldCenters,
            ...n2.night.homes,
            n2.night.station.pose,
            n2.night.granary.pose,
          ].some((f) => Qe(l, f) < r + 1.65) ||
          Object.values(n2.people).some((f) => Qe(l, f) < r + 0.31) ||
          Object.values(n2.water.cells).some((f) => Qe(l, f) < r) ||
          [
            n2.pencil,
            n2.eraser,
            n2.water.cup,
            n2.water.cap,
            n2.water.paper,
            n2.water.ruler,
            n2.pending?.pose,
            n2.water.rulerPending,
          ].some((f) => f && f !== t && Qe(l, f) < r + 1.27)
        ) &&
        (xa(i) ? Wu(n2, i, l) : ma(n2, i, l))
      )
        return l
    }
  return null
}
export { Sw, Tw, vw, ww }

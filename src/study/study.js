// Runtime state and scene assembly. Only this module owns the animation loop and mutable bindings.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Clock } from '../clock'
import { createSchedule } from '../sim/schedule'
import { Wv, Za, bo, createGarden, dt, seededRandom } from './garden.js'
import { bindTableVisits, createCrafts, pixelDensity, uE } from './keepsakes.js'
import {
  $o,
  Jh,
  Lg,
  Ni,
  Qo,
  Vg,
  Wu,
  beforeInspect,
  cartDistance,
  cartView,
  collectible,
  createVillage,
  dispatchVillage,
  evacuate,
  farm,
  feast,
  flow,
  fn,
  ga,
  gi,
  haul,
  ic,
  kg,
  m1,
  ma,
  needsFood,
  o4,
  phase,
  record,
  relay,
  rescue,
  reserved,
  sl,
  tickDailyLife,
  waterPlot,
  xa,
} from './economy.js'
import { EP, Kg, Zg, createDirector, pictureAtWork, wr } from './director.js'
import { MI, XR, createVillagers, handsFull, jR, mc, qR, wI, warmPress } from './villagers.js'
import { ad, createDaylight, prepareMaterials, primeMaterials, qg, renderTable, sd } from './room.js'
import {
  $I,
  Cl,
  LM,
  LP,
  X4,
  aR,
  buildVillage,
  bw,
  createTableEffects,
  endOfTable,
  updateClay,
  yw,
  z3,
  zP,
} from './table.js'
import { Sw, Tw, vw, ww } from './fixtures.js'
import { createHandEffects, handLight, sunbeam } from './hands.js'
import {
  construct,
  eventProgress,
  gratitude,
  inspectRoad,
  returnHelper,
  village,
  waitAtFlood,
} from './settlement.js'

var gt = 2 * Math.PI
var Ne = Math.cos
var pe = Math.sin
var Tu = Math.atan2(11.9, 13.5)
var q0 = Ne(Tu)
var j0 = pe(Tu)
var gr = (n2, e = 0) => [q0 * n2 - j0 * e, 4 - j0 * n2 - q0 * e]
var Y0 = (n2, e) => [n2 * q0 + (4 - e) * j0, (4 - e) * q0 - n2 * j0]
var On = (n2, e = 0, t = 1) => Math.max(e, Math.min(n2, t))
var zh = new THREE.Color()
var X0 = new THREE.Vector3()
var J9 = new THREE.Euler()
var Dh = new THREE.Quaternion()
var $9 = new THREE.Vector3(0, 1, 0)
var tv = new THREE.Vector3()
var MeshBuilder = class {
  xyz = []
  rgb = []
  faces = []
  constructor(e) {
    this.rand = seededRandom(e)
  }
  v(e, t, i, r, o = 1) {
    r.isColor ? zh.copy(r) : zh.setHex(r)
    this.rgb.push(zh.r * o, zh.g * o, zh.b * o)
    this.xyz.push(e, t, i)
    return this.xyz.length / 3 - 1
  }
  join(e, t, i = false) {
    for (let r = 0; r < e.length; r++) {
      let o = (r + 1) % e.length
      i
        ? this.faces.push(e[r], e[o], t[r], t[r], e[o], t[o])
        : this.faces.push(e[r], t[r], e[o], t[r], t[o], e[o])
    }
  }
  cap(e, t, i = true) {
    for (let r = 0; r < e.length; r++) {
      let o = (r + 1) % e.length
      i ? this.faces.push(t, e[o], e[r]) : this.faces.push(t, e[r], e[o])
    }
  }
  form(e, t, i, r, o, s, a, c, l = 8, u = 0, f = 0, h = 0.09, d = null) {
    d ? Dh.copy(d) : Dh.setFromEuler(J9.set(0, u, f, 'YXZ'))
    let p = this.rand() * gt,
      x = (g, b, y, M) => (
        X0.set(g * o, b * s, y * a).applyQuaternion(Dh),
        this.v(t + X0.x, i + X0.y, r + X0.z, e, M)
      ),
      m
    for (let g = 0; g < c.length; g++) {
      let [b, y, M] = c[g],
        w = []
      for (let v = 0; v < l; v++) {
        let S = ((v + 0.13 * pe(p + g * 0.4)) * gt) / l,
          _ = y * (1 + h * (0.65 * pe(3 * S + p) + 0.38 * Ne(2 * S - 0.71 * p) + 0.28 * this.rand()))
        w.push(x(Ne(S) * _, b + h * 0.24 * pe(2 * S + p), pe(S) * _, M * (0.95 + 0.072 * this.rand())))
      }
      m ? this.join(m, w) : this.cap(w, x(0, -1, 0, 0.42), false)
      m = w
    }
    this.cap(m, x(0, 1, 0, 1.1))
  }
  pebble(e, t, i, r, o, s, a, c = 0, l = 8, u = 0.12) {
    this.form(
      e,
      t,
      i,
      r,
      o,
      s,
      a,
      [
        [-0.72, 0.75, 0.47],
        [0.04, 1, 0.84],
        [0.71, 0.807, 1],
      ],
      l,
      c,
      0,
      u,
    )
  }
  puff(e, t, i, r, o, s, a = o, c = 0, l = 0, u = 7, f = 0.077) {
    this.form(
      e,
      t,
      i,
      r,
      o,
      s,
      a,
      [
        [-0.57, 0.81, 0.55],
        [0.23, 1, 0.87],
        [0.773, 0.598, 1.055],
      ],
      u,
      c,
      l,
      f,
    )
  }
  bud(e, t, i, r, o, s, a = o, c = 0, l = 0, u = 6) {
    if (s < 0.115 || o < 0.076) {
      this.form(e, t, i, r, o, s, a, [[0.057, 1.079, 0.926]], u, c, l, 0.051)
      for (let f = 0; f < u; f++) (this.rand(), this.rand())
    } else
      this.form(
        e,
        t,
        i,
        r,
        o,
        s,
        a,
        [
          [-0.33, 1, 0.68],
          [0.55, 0.81, 1.012],
        ],
        u,
        c,
        l,
        0.064,
      )
  }
  rod(e, t, i, r, o = r, s = 8) {
    let a = tv.set(i[0] - t[0], i[1] - t[1], i[2] - t[2]).length()
    Dh.setFromUnitVectors($9, tv.normalize())
    this.form(
      e,
      (t[0] + i[0]) / 2,
      (t[1] + i[1]) / 2,
      (t[2] + i[2]) / 2,
      r,
      a / 2,
      r,
      [
        [-0.96, 0.88, 0.57],
        [-0.79, 1, 0.78],
        [0.87, o / r, 0.97],
        [0.982, (0.86 * o) / r, 1],
      ],
      s,
      0,
      0,
      0.045,
      Dh,
    )
  }
  geo() {
    let e = new THREE.BufferGeometry()
    e.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3))
    e.setAttribute('color', new THREE.Float32BufferAttribute(this.rgb, 3))
    e.setIndex(this.faces)
    e.computeVertexNormals()
    return e
  }
}
var yo = 15114560
var Cu = 16769959
var Eu = 10048561
var Nh = 6502187
var sg = [5406035, 7640388, 10071880, 8234326, 4160356]
var Q9 = [13454923, 16037962, 3704952, 16026199, 8413348, 16767878]
var eA = new THREE.Vector3(0, 1, 0)
var Ps = new THREE.Vector3()
var nv = new THREE.Quaternion()
var uA = {
  pencil: [4, 0.55],
  eraser: [0.8, 0.7],
  cup: [1.77, 1.77],
  cookie: [0.32, 0.27],
  cap: [1.07, 1.07],
  paper: [1.275, 1.05],
  ruler: [2, 0.625],
}
var Uh = new THREE.Vector3()
var Zo = class n extends THREE.BoxGeometry {
  constructor(e = 1, t = 1, i = 1, r = 2, o = 0.1) {
    let s = r * 2 + 1
    if (
      ((o = Math.min(e / 2, t / 2, i / 2, o)),
      super(1, 1, 1, s, s, s),
      (this.type = 'RoundedBoxGeometry'),
      (this.parameters = { width: e, height: t, depth: i, segments: r, radius: o }),
      s === 1)
    )
      return
    let a = this.toNonIndexed()
    this.index = null
    this.attributes.position = a.attributes.position
    this.attributes.normal = a.attributes.normal
    this.attributes.uv = a.attributes.uv
    let c = new THREE.Vector3(),
      l = new THREE.Vector3(),
      u = new THREE.Vector3(e, t, i).divideScalar(2).subScalar(o),
      f = this.attributes.position.array,
      h = this.attributes.normal.array,
      d = this.attributes.uv.array,
      p = f.length / 6,
      x = new THREE.Vector3(),
      m = 0.5 / s
    for (let g = 0, b = 0; g < f.length; g += 3, b += 2)
      switch (
        (c.fromArray(f, g),
        l.copy(c),
        (l.x -= Math.sign(l.x) * m),
        (l.y -= Math.sign(l.y) * m),
        (l.z -= Math.sign(l.z) * m),
        l.normalize(),
        (f[g + 0] = u.x * Math.sign(c.x) + l.x * o),
        (f[g + 1] = u.y * Math.sign(c.y) + l.y * o),
        (f[g + 2] = u.z * Math.sign(c.z) + l.z * o),
        (h[g + 0] = l.x),
        (h[g + 1] = l.y),
        (h[g + 2] = l.z),
        Math.floor(g / p))
      ) {
        case 0:
          ;(x.set(1, 0, 0),
            (d[b + 0] = bo(x, l, 'z', 'y', o, i)),
            (d[b + 1] = 1 - bo(x, l, 'y', 'z', o, t)))
          break
        case 1:
          ;(x.set(-1, 0, 0),
            (d[b + 0] = 1 - bo(x, l, 'z', 'y', o, i)),
            (d[b + 1] = 1 - bo(x, l, 'y', 'z', o, t)))
          break
        case 2:
          ;(x.set(0, 1, 0),
            (d[b + 0] = 1 - bo(x, l, 'x', 'z', o, e)),
            (d[b + 1] = bo(x, l, 'z', 'x', o, i)))
          break
        case 3:
          ;(x.set(0, -1, 0),
            (d[b + 0] = 1 - bo(x, l, 'x', 'z', o, e)),
            (d[b + 1] = 1 - bo(x, l, 'z', 'x', o, i)))
          break
        case 4:
          ;(x.set(0, 0, 1),
            (d[b + 0] = 1 - bo(x, l, 'x', 'y', o, e)),
            (d[b + 1] = 1 - bo(x, l, 'y', 'x', o, t)))
          break
        case 5:
          ;(x.set(0, 0, -1),
            (d[b + 0] = bo(x, l, 'x', 'y', o, e)),
            (d[b + 1] = 1 - bo(x, l, 'y', 'x', o, t)))
          break
      }
  }
  static fromJSON(e) {
    return new n(e.width, e.height, e.depth, e.segments, e.radius)
  }
}
var St = Math.PI * 2
var ClayBuilder = class {
  parts = []
  add(e, t, i = 0, r = 0, o = 0, s = 0, a = 0, c = 0) {
    e.index && (e = e.toNonIndexed())
    ;(s || a || c) &&
      e.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(s, a, c, 'YXZ')))
    e.translate(i, r, o)
    e.deleteAttribute('uv')
    let l = new THREE.Color(t),
      u = new Float32Array(e.getAttribute('position').count * 3)
    for (let f = 0; f < u.length; f += 3) l.toArray(u, f)
    e.setAttribute('color', new THREE.BufferAttribute(u, 3))
    this.parts.push(e)
  }
  box(e, t, i, r, o, s, a, c = 0, l = 0, u = 0, f = 0) {
    this.add(c ? new Zo(o, s, a, 1, c) : new THREE.BoxGeometry(o, s, a), e, t, i, r, l, u, f)
  }
  ball(e, t, i, r, o, s = o, a = o) {
    this.add(new THREE.SphereGeometry(1, 12, 8).scale(o, s, a), e, t, i, r)
  }
  cylinder(e, t, i, r, o, s, a, c = 24, l = 0, u = 0, f = 0) {
    this.add(new THREE.CylinderGeometry(o, s, a, c), e, t, i, r, l, u, f)
  }
  ring(e, t, i, r, o, s, a = St / 4, c = 0) {
    this.add(new THREE.TorusGeometry(o, s, 6, 24), e, t, i, r, a, c)
  }
  mesh(e, t, i = true) {
    let r = Za(this.parts)
    this.parts = []
    let o = new THREE.Mesh(r, t)
    o.name = e
    o.castShadow = i
    o.receiveShadow = true
    return o
  }
}
var { PI: ug, sin: qr, cos: Fh, atan2: ND } = Math
var Yc = ug / 2
var { lerp: UD, smoothstep: Ja, clamp: FD } = THREE.MathUtils
var lg = /* @__PURE__ */ new WeakMap()
var hA = { farmer: 0.45, artisan: 0.98, bun: 1.24, braids: 1.68, driver: 1.44 }
var hv = 0.5
var dv = -0.75
var zi = (n2, e, t, i, r) => Ja(n2, e, t) - Ja(n2, i, r)
var lv = (...n2) => new THREE.Vector3(...n2)
var uv = ['farmer', 'artisan', 'bun', 'braids', 'driver', 'child']
var Oh = 8537390
var Bh = 12811074
var Z0 = 15843186
var $a = 16772817
var mv = 2662045
var Pu = 5669272
var dA = 15028789
var fg = 16760118
var fv = () => {}
var sa = 12334389
var hg = 15554369
var J0 = 2701386
var Kc = 14785597
var Ru = 16766586
var Jo = 16769715
var Iu = 2782316
var Zc = 7748653
var $0 = 14128977
var dg = 7378255
var yt = 14917699
var Yt = 16766081
var hi = 11165737
var ir = 8930088
var rr = 13140035
var Qn = 13847865
var Jc = 10368064
var vo = 16244653
var Di = 2113113
var di = 2783609
var t1 = 6654521
var pg = 3616833
var ca = 16772040
var Gh = 4358489
var Hh = [Jc, Qn, 15308583, 16043602, 9285964, di, 2581146, 8537206]
var $c = 2646368
var zu = 14855272
var e1 = 11875391
var Rs = 5516842
var gn = 15248209
var ua = 16766069
var vg = 2377303
var jA = 2111307
var fa = 2912366
var Xh = 11810622
var Qa = 16769710
var Wh = 13602902
var qh = 14177600
var Ei = 7355177
var jh = 5124135
var la = [3828821, 5870168, 7707202, 4423270, 8892748, 10139486]
var Mg = (n2, e, t) => new THREE.Vector3(n2, e, t)
var bg = {
  cup: [1.79, 1.79],
  cap: [1.05, 1.05],
  pencil: [4, 0.55],
  paper: [1.28, 1.04],
  ruler: [2, 0.63],
  eraser: [0.804, 0.701],
}
const roomDetail = (t, o, s, g, v, peek) => {
  let n2 = peek ? null : t.outside
  if (!peek) t.outside = null
  if (
    n2 &&
    n2.target === t.target &&
    n2.zoom === t.wanted &&
    n2.pitch === t.pitch &&
    n2.yaw === t.yaw &&
    n2.aspect === t.camera.aspect &&
    Math.hypot(n2.x - o, n2.y - s) <= 10
  )
    return n2
  if (g || !v) return null
  let h = 1,
    i
  for (const [a, r, w, P, b] of [
    [-25.38, -2.09, -9.62, 4.77, 19],
    [-3, -17.75, -2.1, 4.1, 22],
    [10.6, -19.6, -6, 4.95, 18],
    [-4, 18, -11.6, 4.1, 19],
    [31, 24, -3.54, 4.92, 24],
    [-31, 23, -3.6, 4.5, 24],
    [-23.78, -19, -7.87, 4.8, 21],
    [24.9, -5.5, -6.4, 5.6, 21],
    [25, -20, -5, 5.8, 23],
    [35, 1.45, -0.6, 3.36, 15],
    [-35, 2.1, -1.2, 2.63, 14],
    [2.3, -29.9, 0, 3.35, 16],
    [-20.76, 25.28, 2.74, 3.84, 23],
    [-3.6, 25.25, -1.47, 4.28, 17],
    [3.92, 25.33, 0.43, 2.66, 14],
    [34.86, -6.72, 1.12, 3.88, 18],
    [35.08, 8.65, 1.12, 3.13, 19],
    [-34.81, -8.95, 0.56, 3.46, 17],
    [-35.14, 7.55, -0.85, 3.33, 15],
    [9.4, -29.94, 0.38, 3.88, 19],
  ]) {
    const y = t.ground(o, s, w),
      z = Math.hypot(y.x - a, y.z - r) / P
    z < h && ((i = [a, r, w, b]), (h = z))
  }
  if (!i) return null
  const [p, u, e, E] = i,
    l = t.pitch,
    c = t.yaw,
    d = t.camera.aspect,
    f = (t.y - e) / Math.tan((l * Math.PI) / 180),
    M = (c * Math.PI) / 180,
    I = Math.min(t.wanted, E / Math.min(1, d))
  return {
    x: o,
    y: s,
    yaw: c,
    pitch: l,
    aspect: d,
    limit: I,
    u: p,
    v: u,
    h: e,
    fx: THREE.MathUtils.clamp(p + f * Math.sin(M), -38, 38),
    fz: THREE.MathUtils.clamp(u - f * Math.cos(M), -33, 33),
  }
}
const cabinetLens = (n2, r, b, V, U, _) => {
  const C = (t) => document.getElementById(t),
    x = r.el,
    c = _.map(([t, e, o, s, u, l, f], h) => ({
      i: h,
      label: t,
      u: e,
      v: o,
      h: s,
      dist: u,
      yaw: l,
      pitch: f,
    })),
    $ = new Map(c.map((t) => [t.u, t])),
    w = (t, e, o = document.body) => {
      const s = document.createElement(t)
      s.id = e
      o.appendChild(s)
      return s
    },
    S = (t) =>
      '<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">' +
      t +
      '</svg>',
    I = (t, e, o, s) => (
      (t.type = 'button'),
      (t.innerHTML = e),
      t.setAttribute('aria-label', o),
      s && t.setAttribute('aria-keyshortcuts', s),
      (t.title = o),
      t
    ),
    M = I(
      w('button', 'shelfWalk'),
      S(
        '<path d="M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1ZM12 6v14M6 11h3m-1.5-1.5v3m7.5 1h3m-3-3h3"/>',
      ) + '逛书房',
      '逛书房 · 看看桌外的二十件小物',
    ),
    a = w('div', 'shelfNav')
  M.hidden = a.hidden = true
  a.setAttribute('role', 'group')
  a.setAttribute('aria-label', '书房漫游')
  const Z = I(w('button', 'shelfPrev', a), S('<path d="m14 5-7 7 7 7"/>'), '上一件', 'ArrowLeft'),
    P = w('span', 'cabinetBack', a)
  P.setAttribute('aria-live', 'polite')
  P.setAttribute('aria-atomic', 'true')
  const K = I(w('button', 'shelfNext', a), S('<path d="m10 5 7 7-7 7"/>'), '下一件', 'ArrowRight'),
    tt2 = I(
      w('button', 'shelfReturn', a),
      S('<path d="m8 4-5 5 5 5M3 9h12a5 5 0 0 1 0 10h-5"/>') + '返回',
      '回到刚才的机位 · C 或 Esc',
      'C Escape',
    )
  let i = null,
    v = null,
    R = false
  const g = () =>
    n2.atSurvey() &&
    !n2.roll &&
    !n2.follow &&
    !n2.returning &&
    !n2.flight?.() &&
    V.hidden &&
    (i || C('atlas').hidden) &&
    !r.isPaused() &&
    r.state().night.review < 0 &&
    !document.querySelector('dialog[open]')
  function q() {
    x.removeAttribute('data-shelf')
    M.hidden = true
    v = null
    R = false
  }
  function y() {
    q()
    a.hidden = true
    n2.cabinetMove = null
    i = null
    document.body.removeAttribute('data-shelf')
  }
  function F(t) {
    const e = (t.yaw * Math.PI) / 180,
      o = (n2.y - t.h) / Math.tan((t.pitch * Math.PI) / 180)
    return {
      focus: { x: t.u + o * Math.sin(e), z: t.v - o * Math.cos(e) },
      y: n2.y,
      zoom: t.dist / Math.min(n2.camera.aspect, 1),
      yaw: t.yaw,
      pitch: t.pitch,
      fov: 30,
    }
  }
  function G(t) {
    P.textContent = t.label
    P.dataset.folio = String(t.i + 1).padStart(2, '0') + ' / ' + c.length
    P.setAttribute('aria-label', t.label + '，第 ' + (t.i + 1) + ' 件，共 ' + c.length + ' 件')
    Z.title = '上一件 · ' + c[(t.i + c.length - 1) % c.length].label
    K.title = '下一件 · ' + c[(t.i + 1) % c.length].label
  }
  function W(t = false) {
    const e = i,
      o = n2.frame(),
      s = e.subject,
      u = t ? e.origin : F(s),
      l = Y(),
      f = t ? e.bias : O2(s, u.pitch),
      h = ((u.yaw - o.yaw + 540) % 360) - 180,
      d = Math.hypot(o.focus.x - u.focus.x, o.focus.z - u.focus.z),
      p = e.changed || Math.abs(h) > 105,
      A = (e.changed ? Math.min(1.14, 0.68 + d * 0.021) : 0.8) + Math.abs(h) / (p ? 204 : 345),
      D = e.changed && !t ? Math.min(24, d * 0.51 + Math.abs(h) * 0.046) : 0,
      lt = (p ? 12 : 5) * Math.min(1, Math.abs(h) / 90 + D / 20)
    let rt = 0
    e.back = t
    e.goal = u
    q()
    b.hidden = true
    r.lastBlank.time = -1e3
    document.body.dataset.shelf = 'moving'
    e.delta = l
    n2.outside = null
    n2.lensMoving = false
    n2.home = false
    n2.lensDetail = true
    n2.cabinetMove = (at) => {
      if (r.isPaused()) return true
      if (!g()) return (y(), false)
      const m = n2.calm ? 1 : Math.min(1, (rt += at) / A),
        T = m * m * m * (10 + m * (6 * m - 15)),
        Q = Math.sin(Math.PI * T),
        E = (L, ct2) => L + (ct2 - L) * T
      e.delta = E(l, f)
      const k = o,
        z = u
      if (
        (n2.take(
          m === 1
            ? z
            : {
                focus: { x: E(k.focus.x, z.focus.x), z: E(k.focus.z, z.focus.z) },
                zoom: E(k.zoom, z.zoom) + D * Q,
                yaw: ((k.yaw + h * T + 540) % 360) - 180,
                pitch: Math.min(80, E(k.pitch, z.pitch) + lt * Q),
                y: k.y,
                fov: 30,
              },
        ),
        m === 1)
      )
        if (((n2.cabinetMove = null), t)) {
          n2.lensDetail = e.detail
          const L = a.contains(document.activeElement) || e.key
          ;(y(), L && ((M.hidden = false), M.focus({ preventScroll: true })))
        } else
          (B(s, z),
            (document.body.dataset.shelf = 'view'),
            G(s),
            (a.hidden = false),
            e.key && !a.contains(document.activeElement) && K.focus({ preventScroll: true }))
      return true
    }
  }
  function B(t, e) {
    n2.outside = {
      ...t,
      aspect: n2.camera.aspect,
      x: r.mouse.x,
      y: r.mouse.y,
      limit: e.zoom,
      zoom: e.zoom,
      target: n2.target,
      fx: e.focus.x,
      fz: e.focus.z,
    }
  }
  function et2() {
    const t = i,
      e = n2.camera.aspect
    !t ||
      e === t.aspect ||
      ((t.aspect = e),
      (t.origin.zoom = THREE.MathUtils.clamp(
        t.fit * n2.surveyFit(t.origin.yaw, t.origin.pitch),
        40,
        280,
      )),
      !t.back &&
        ((t.goal.zoom = F(t.subject).zoom), n2.cabinetMove || (n2.take(t.goal), B(t.subject, t.goal))))
  }
  function N(t, e = false) {
    return !t || i || !g() || n2.zoom < 40
      ? false
      : ((i = {
          bias: Y(),
          origin: n2.frame(),
          fit: n2.zoom / n2.surveyFit(n2.yaw, n2.pitch),
          aspect: n2.camera.aspect,
          detail: !!n2.lensDetail,
          subject: t,
          back: false,
          changed: false,
          key: e,
        }),
        W(),
        true)
  }
  function J() {
    i && !i.back && W(true)
  }
  function X(t) {
    if (!i || i.back || !g() || r.active) return
    const e = c[(i.subject.i + t + c.length) % c.length]
    i.subject = e
    i.changed = true
    W()
  }
  function j(t, e) {
    if (i || n2.zoom < 40 || !g() || !C('edgeRibbon').hidden || !Sf(t, e)) return null
    const o = n2.ground(t, e)
    return Math.abs(o.x) <= 19 && Math.abs(o.z) <= 13
      ? null
      : $.get(roomDetail(n2, t, e, false, true, true)?.u) || null
  }
  function nt2(t, e, o) {
    const s = (e * Math.PI) / 180,
      u = Math.sin(s),
      l = Math.cos(s)
    let f = t.u === -3.6 ? 28 + (u > 0 ? 30 : 20) * u * u : 28
    if (t.h < -0.5) {
      const h = n2.y - t.h,
        d = (u > 0 ? 38 - t.u : 38 + t.u) / Math.max(1e-4, Math.abs(u)),
        p = (l < 0 ? 33 - t.v : 33 + t.v) / Math.max(1e-4, Math.abs(l))
      f = Math.max(f, (Math.atan(h / Math.min(d, p)) * 180) / Math.PI)
    }
    return Math.max(f, o)
  }
  const O2 = (t, e) => (n2.y - t.h) / Math.sin((e * Math.PI) / 180)
  function Y() {
    if (i && n2.cabinetMove) return i.delta || 0
    const t = n2.outside
    return !n2.atSurvey() || !t || t.target !== n2.target || t.limit !== n2.wanted
      ? 0
      : O2(t, n2.pitch) * THREE.MathUtils.smoothstep(t.limit / n2.zoom, 0.36, 1)
  }
  function ot() {
    q()
    b.hidden = true
    i && ((i.showAfterPause = !a.hidden || !!i.showAfterPause), (a.hidden = true))
  }
  function it() {
    if (i) {
      if (!g()) {
        y()
        return
      }
      ;(!n2.cabinetMove || i.showAfterPause) && (a.hidden = false)
      i.showAfterPause = false
    }
  }
  function st2() {
    if (!i || !n2.atSurvey() || n2.roll || n2.returning || n2.follow) return
    const { subject: t, origin: e, detail: o, back: s, fit: u, bias: l, changed: f } = i
    return { v: 1, item: t.i, origin: e, detail: o, back: s, fit: u, bias: l, changed: f }
  }
  function ut(t) {
    if (
      t?.v !== 1 ||
      !Number.isInteger(t.item) ||
      !c[t.item] ||
      !n2.atSurvey() ||
      n2.roll ||
      n2.returning ||
      n2.follow
    )
      return
    const { origin: e, fit: o, bias: s, detail: u, back: l, changed: f } = t
    if (
      !e?.focus ||
      ![e.focus.x, e.focus.z, e.pitch, e.yaw, e.y, e.zoom, o, s].every(Number.isFinite) ||
      ![u, l, f].every((D) => typeof D == 'boolean') ||
      e.fov !== 30 ||
      Math.abs(e.y - 0.48) > 1e-4 ||
      Math.abs(e.focus.x) > 38 ||
      Math.abs(e.focus.z) > 33 ||
      Math.abs(e.yaw) > 180 ||
      e.pitch < 27 ||
      e.pitch > 80 ||
      e.zoom < 1 ||
      e.zoom > 280 ||
      o <= 0 ||
      o > 4 ||
      Math.abs(s) > 40
    )
      return
    const h = n2.camera.aspect,
      d = {
        y: 0.48,
        fov: 30,
        focus: { x: e.focus.x, z: e.focus.z },
        yaw: e.yaw,
        pitch: e.pitch,
        zoom: THREE.MathUtils.clamp(o * n2.surveyFit(e.yaw, e.pitch), 40, 280),
      }
    if (l) {
      n2.take(d)
      n2.lensDetail = u
      return
    }
    const p = c[t.item],
      A = F(p)
    i = {
      bias: s,
      origin: d,
      detail: u,
      fit: o,
      changed: f,
      subject: p,
      aspect: h,
      back: false,
      goal: A,
      key: false,
      showAfterPause: true,
    }
    n2.take(A)
    n2.lensDetail = true
    B(p, A)
    document.body.dataset.shelf = 'view'
    G(p)
    a.hidden = true
  }
  let H = null
  window.addEventListener(
    'click',
    (t) => {
      t.button !== 0 ||
        !t.detail ||
        !t.target?.closest?.('#begin,#whole,#home,#atlas,#resume,#shelfReturn') ||
        (H = { x: t.clientX, y: t.clientY, at: t.timeStamp })
    },
    true,
  )
  window.addEventListener(
    'pointerdown',
    (t) => {
      const e = H
      if (((H = null), !e || t.button !== 0 || !t.isPrimary || t.target !== x)) return
      const o = t.timeStamp - e.at
      o >= 0 &&
        o <= 310 &&
        Math.hypot(t.clientX - e.x, t.clientY - e.y) <= 8 &&
        (t.preventDefault(), t.stopImmediatePropagation())
    },
    true,
  )
  n2.study = {
    hit: j,
    floor: nt2,
    shift: Y,
    reframe: et2,
    suspend: ot,
    resume: it,
    stash: st2,
    recall: ut,
    end: y,
    open: (t, e, o) => t === j(e, o) && N(t),
  }
  M.onclick = (t) => {
    r.active || N(c[0], t.detail === 0)
  }
  Z.onclick = () => X(-1)
  K.onclick = () => X(1)
  tt2.onclick = J
  window.addEventListener(
    'pointerdown',
    (t) => {
      if (!(!i || r.isPaused() || a.contains(t.target) || t.target?.closest?.('#pause,dialog'))) {
        if (t.button === 0 && t.target === x) {
          const e = t.clientX,
            o = t.clientY
          if (!n2.cabinetMove && n2.kitten?.(e, o)) return
          if (n2.cabinetMove || (!r.hit(e, o).target && !n2.visit?.hit(e, o))) {
            ;(t.preventDefault(), t.stopImmediatePropagation())
            return
          }
        }
        y()
      }
    },
    true,
  )
  window.addEventListener(
    'wheel',
    (t) => {
      i && t.target === x && y()
    },
    { capture: true, passive: true },
  )
  document.addEventListener(
    'keydown',
    (t) => {
      if (
        r.isPaused() ||
        t.ctrlKey ||
        t.metaKey ||
        t.altKey ||
        t.shiftKey ||
        t.isComposing ||
        t.target?.closest?.('input,select,textarea,[contenteditable=true]')
      )
        return
      const e = t.code
      if (i && g() && !r.active && ['KeyC', 'Escape', 'ArrowLeft', 'ArrowRight'].includes(e)) {
        ;(t.preventDefault(),
          t.stopImmediatePropagation(),
          t.repeat || (e === 'KeyC' || e === 'Escape' ? J() : X(e === 'ArrowRight' ? 1 : -1)))
        return
      }
      if (
        (i && !t.repeat && (e === 'KeyV' || e === 'Home') && y(),
        e !== 'KeyC' || t.repeat || r.active || !v || b.hidden)
      )
        return
      const { x: o, y: s } = r.mouse
      j(o, s) === v && N(v) && (t.preventDefault(), t.stopImmediatePropagation())
    },
    true,
  )
  return (t) => {
    if (r.isPaused()) return
    i && !g() && y()
    const e = !i && t && V.hidden
    U(e)
    const o = !i && g() && !r.active && n2.zoom >= 40 && !C('edgeWalk').hidden && C('edgeRibbon').hidden
    ;(M.hidden === o && (M.hidden = !o), (v = null))
    const { x: s, y: u } = r.mouse,
      l = e && Sf(s, u) && j(s, u)
    if (
      (!!l !== R && (x.toggleAttribute('data-shelf', !!l), (R = !!l)),
      !l || b.hidden || !b.textContent.startsWith(l.label))
    )
      return
    v = l
    const f = l.label === '橘猫' && n2.kitten?.(s, u),
      h = l.label + (f ? ' · 轻点摸摸' : ' · 轻点走近') + ' · C 看正面'
    h !== b.textContent && (b.textContent = h)
    const d = Math.min(142, innerWidth / 2)
    b.style.left = THREE.MathUtils.clamp(s, d, innerWidth - d) + 'px'
  }
}
const shelfTip = (o, c, r, w) => {
  let l = 0,
    i = false,
    n2 = '',
    h = 0,
    a = 0,
    d = -100,
    u = -1,
    x = -1
  const y = /* @__PURE__ */ new Map([
    [-25.38, '橘猫'],
    [-3, '布兔'],
    [10.6, '柠檬茶'],
    [-4, '卷图'],
    [31, '星球仪'],
    [-31, '望远镜'],
    [-23.78, '毛线篮'],
    [24.9, '书上的灯'],
    [25, '旅行箱'],
    [35, '颜料瓶'],
    [-35, '线轴'],
    [2.3, '待寄的包裹'],
    [-20.76, '月相钟'],
    [-3.6, '观星图册'],
    [3.92, '小沙漏'],
    [34.86, '山湖画架'],
    [35.08, '调色笔筒'],
    [-34.81, '玫瑰绣绷'],
    [-35.14, '草莓针插'],
    [9.4, '飞翼信箱'],
  ])
  return (M) => {
    let { x: t, y: e } = c.mouse,
      s = '',
      f = performance.now()
    if (M && w.hidden && t > 0 && e > 0 && Sf(t, e)) {
      if (u === t && x === e && f - d < 58 && (!n2 || i || f - l < 320)) return
      d = f
      u = t
      x = e
      const m = o.ground(t, e)
      if (Math.abs(m.x) > 19 || Math.abs(m.z) > 13) {
        const p = roomDetail(o, t, e, false, true, true)
        p && ((s = y.get(p.u)), s === '橘猫' && o.kitten(t, e) && (s += ' · 轻点摸摸，'))
      }
    }
    if (
      (s !== n2 && ((n2 = s), (l = f), i && ((r.hidden = true), (i = false))),
      !n2 || f - l < 320 || (i && t === h && e === a))
    )
      return
    i || (r.textContent = n2 + (n2.endsWith('，') ? '' : ' · ') + '滚轮推近')
    h = t
    a = e
    let g = n2.endsWith('，') ? 116 : 102
    r.style.left = THREE.MathUtils.clamp(t, g, innerWidth - g) + 'px'
    r.style.top =
      Math.min(innerHeight - 57, e < (innerHeight < 460 ? 100 : 128) ? e + 67 : e - 21) + 'px'
    r.hidden = false
    i = true
  }
}
const createStitchBook = (u, g, h, m, d, c, L, p) => {
  let l = 0
  const t = document.createElement('div')
  t.id = 'postSeal'
  t.setAttribute('aria-hidden', 'true')
  t.innerHTML =
    '<svg width="24" height="20" viewBox="0 0 26 20" aria-hidden="true"><path fill="#ffefb3" d="M1 5h24v14H1z"/><path d="M1 19l12-9 12 9M1 5l12 10L25 5" fill="none" stroke="#bb6535"/><path fill="#c34832" d="M13 0l2.2 5.5 5.8.6-4.5 4 1.4 5.9-4.9-3.3L8 16l1.4-6L5 6l5.8-.5z"/></svg>八颗星，都寄给你'
  t.hidden = true
  L.append(t)
  function o(a, s = -1) {
    l = Number.isInteger(a) && a >= 0 && a <= 255 ? a : 0
    let e = 0
    for (let i = 0; i < 8; i++) {
      const n2 = !!(l & (1 << i))
      e += Number(n2)
      const r = u[i],
        b = m[h[i]],
        v = i + 1 + ' ' + b.title
      r.classList.toggle('stitched', n2)
        ? (r.title = b.title + ' · ' + (i + 1) + ' · 已看过')
        : (r.title = b.title + ' · ' + (i + 1))
      r.setAttribute('aria-label', v)
      n2 ? r.setAttribute('aria-description', '已看过') : r.removeAttribute('aria-description')
      g[i].toggleAttribute('data-stitched', n2)
      d.querySelector('#pinTrail').children[i].toggleAttribute('data-seen', n2)
    }
    c.dataset.stars = e
    const f = e === 8 ? '八颗星，都寄给你' : '已到过 ' + e + ' 处'
    c.setAttribute('aria-label', (s < 0 ? '桌边八景' : '第 ' + (s + 1) + ' 处') + '，共八处，' + f)
    t.hidden = e !== 8
    d.classList.toggle('stitched', e === 8)
    d.setAttribute('aria-description', f)
  }
  o(0)
  function A(a) {
    const s = h.indexOf(a)
    if (s < 0) return
    const e = l | (1 << s)
    e !== l
      ? (o(e, s), e === 255 && !p.calm && t.classList.add('arrived'))
      : c.setAttribute(
          'aria-label',
          '第 ' + (s + 1) + ' 处，共八处，' + d.getAttribute('aria-description'),
        )
  }
  t.addEventListener('animationend', () => t.classList.remove('arrived'))
  return {
    land: A,
    read: () => l,
    restore: (a) => {
      ;(t.classList.remove('arrived'), o(a))
    },
  }
}
var { sin: ei, cos: Mo, PI: Du } = Math
var cE = (n2) => Math.max(0, Math.min(1, n2))
var ec = (n2) => ((n2 = cE(n2)), n2 * n2 * (3 - 2 * n2))
var _o = (n2, e, t) => n2 + (e - n2) * t
var Yh = (n2) => document.getElementById(n2)
var Rv = 'DeskboundGods-display-v1'
var ha = uE()
var motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
var fE = [
  [-9.36, -0.35],
  [-9.15, -1.7],
  [-8.32, -2.55],
  [-7.15, -2.76],
  [-6.65, -3.26],
  [-6.91, -4.55],
  [-6.34, -5.59],
  [-5.14, -6.21],
  [-4.76, -7.25],
  [-3.59, -7.85],
  [-1.88, -7.73],
  [-0.85, -8.28],
  [0.41, -8.28],
  [1.77, -7.86],
  [3.84, -7.91],
  [5.09, -7.4],
  [5.56, -6.4],
  [5.27, -5.54],
  ...[
    [9.32, 3.07],
    [8.5, 3.56],
    [7.48, 3.51],
    [6.35, 3.54],
    [5.65, 3.52],
    [4.69, 3.04],
    [4.37, 2.38],
    [3.58, 2.27],
    [3.07, 2.2],
    [3.12, 1.35],
    [3.13, 0],
    [3.15, -1.5],
    [3.06, -2.28],
    [3.72, -2.51],
    [4.36, -2.75],
    [4.72, -3.83],
  ].map((n2) => gr(...n2)),
  [5, 4.99],
  [4.11, 5.95],
  [2.66, 6.27],
  [1.33, 5.8],
  [0.11, 5.62],
  [-1.51, 5.84],
  [-3.02, 5.64],
  [-4.82, 5.42],
  [-6.61, 5.28],
  [-7.57, 4.44],
  [-7.81, 3.38],
  [-7.48, 2.06],
  [-7.93, 1.36],
  [-8.91, 0.88],
]
var hE = [
  [9.46, 2.31],
  [10.48, 2.29],
  [10.93, 2.11],
  [10.91, 0.85],
  [10.91, -1.39],
  [10.97, -2.31],
  [10.22, -2.33],
  [9.61, -2.45],
  [9.51, -3.16],
  [10.3, -3.86],
  [11.58, -3.58],
  [12.83, -2.95],
  [13.24, -2.27],
  [14.74, -2.45],
  [16.46, -1.96],
  [17.89, -1.08],
  [18.26, 0.07],
  [17.42, 1.08],
  [16.13, 1.48],
  [14.84, 1.29],
  [13.9, 1.72],
  [12.65, 1.72],
  [11.88, 2.26],
  [10.65, 2.96],
].map((n2) => gr(...n2))
var pE = String.raw`
vec2 groundUV=tablePos.xz;
vec2 rootUv=vec2(.5)+groundUV*vec2(1./32.,-1./22.4);
float drift=texture2D(lawnWool,groundUV/23.).r;
float rootShade=texture2D(rootMask,rootUv).g;
float tufts=texture2D(lawnWool,groundUV/62.).r;
float speck=texture2D(lawnWool,groundUV/5.1).r;
float hair=texture2D(lawnWool,groundUV/2.5).r;
float sward=smoothstep(.08,.93,.635*tufts+.248*drift+.117*speck);
float warm=texture2D(lawnWool,.182+groundUV/142.).r;
outgoingLight*=mix(vec3(.68,.731,.834),vec3(.99,1.048,1.19),sward)*(.931+.13*hair);
outgoingLight*=mix(vec3(.85,.93,1.16),vec3(1.11,1.03,.83),warm)*rootShade;
`
var o1 = [5403961, 6849084, 7902272, 9020230, 11123019, 9940035, 6915897]
var r1 = [8680551, 10983809, 11574660, 13085831, 10785411, 9928296, 9406588]
var vE = String.raw`
vec2 streamPoint=tablePos.xz;
vec2 reach=vec2(dot(streamPoint-vec2(0.,4.),vec2(.75015,-.66128))-7.,dot(streamPoint-vec2(0.,4.),vec2(.66128,.75015)));
float now=riverTime.x;
float spread=riverTime.y;
float soft=texture2D(pearl,streamPoint*.004+vec2(.0006,0.)*now).r;
float layer=texture2D(pearl,streamPoint*vec2(.007,.022)+vec2(.011*soft,.0017*now)).r;
float fine=texture2D(pearl,streamPoint*vec2(.014,.067)+vec2(.004*soft,.0024*now+.008*layer)).r;
vec2 wave=vec2(.072*layer+.034*fine,.105*soft+.109*layer+.025*fine);
vec2 h=abs(reach+wave-vec2(.05,.12));
float dark=smoothstep(1.72,2.59,h.x);
float deep=mix(1.,smoothstep(.1,1.6,h.y),.22);
float shimmer=smoothstep(.654,.841,.38*layer+.62*fine);
float line=smoothstep(.74,.836,.28*layer+.52*fine+.2*soft);
vec3 waterColor=vec3(.75,.88,.932)*(.655+.251*soft+.16*layer+.041*fine);
waterColor*=mix(vec3(1.),vec3(.38,.478,.546),dark*deep);
vec2 ellipse=max(h-vec2(1.19,2.17),vec2(0.));
float bank=length(ellipse);
float lip=1.-smoothstep(.004,.035,abs(bank-1.186));
float wash=smoothstep(1.06,1.28,bank);
vec2 shimmered=reach+wave-vec2(.1,.18);
float circles=0.;
for(int i=0;i<3;i++){
vec2 originR=i==0?vec2(-.84,-3.08):i==1?vec2(1.06,-3.16):vec2(.7,2.53);
float radius=length((shimmered-originR)*vec2(.85,1.));
float offset=(radius-.16)-.73*fract(now*.28+.3*float(i));
circles+=.85*(1.-smoothstep(.003,.037,abs(offset)))*(1.-smoothstep(.27,.92,radius));
}


if(roadFire.w>0.){
vec3 ray=normalize(tablePos-cameraPosition);
vec3 mirror=vec3(roadFire.x,2.*tablePos.y-roadFire.y,roadFire.z);
vec3 reachLamp=mirror-tablePos;
vec3 off=reachLamp-ray*dot(reachLamp,ray);
float d=length(off+vec3(.35*(layer-.5),.17*(soft-.5),.29*(fine-.5)));
float lightPath=1.-smoothstep(.06,.82,d);
outgoingLight+=roadFire.w*vec3(1.,.51,.084)*(.17+.74*shimmer+.83*line)*lightPath*lightPath;
}

float moon=(.31+.64*spread+.15*lit);
vec3 skyReflection=vec3(.157,.271,.264)*(.3+soft*.44+layer*.26);

vec3 surplus=max(outgoingLight-vec3(.069,.601,.72),vec3(0.));
outgoingLight-=surplus*(1.-.127/(.34+surplus));
outgoingLight=outgoingLight*waterColor+moon*(.31*skyReflection+vec3(.17,.28,.31)*(.18*wash+.32*lip));
outgoingLight+=moon*vec3(.59,.735,.62)*(.144*shimmer+.71*line+.532*circles);
`
var AE = `
uniform float pixelHeight;
attribute vec3 mote;
varying vec2 glow;
void main(){
vec4 view=modelViewMatrix*vec4(position,1.);
gl_Position=projectionMatrix*view;
float pixels=.5*pixelHeight*projectionMatrix[1][1]*mote.x/max(.1,-view.z);
float minSize=mote.z>.5?3.0:8.0;
gl_PointSize=clamp(pixels,minSize,56.);
glow=vec2(mote.y*min(1.,pixels/minSize),mote.z);
}
`
var EE = `
varying vec2 glow;
void main(){
vec2 xy=2.*gl_PointCoord-1.;
float r2=dot(xy,xy);
if(r2>1.)discard;
float halo=1.-smoothstep(.06,1.,r2);
vec3 colour;
float light;
if(glow.y>.5){
colour=vec3(1.,.846,.48);
light=.86*exp(-10.6*r2)+.087*halo;
}else{
float core=exp(-92.*r2);
colour=mix(vec3(.606,.982,.131),vec3(1.,.989,.541),core);
light=1.36*core+.321*exp(-15.*r2)+.062*halo;
}
gl_FragColor=vec4(colour,glow.x*light);
#include <colorspace_fragment>
}
`
var Nu = (n2, e, t) => {
  let i = On((t - n2) / (e - n2))
  return i * i * (3 - 2 * i)
}
var Uv = (n2, e, t) => Math.hypot(e - n2.x, t + n2.z)
var CE = new THREE.Vector3(0, -1, 0)
var Kh = { key: 'plate', x: -1.2, z: -3.05, top: 0.427, r: 0.43, stop: { x: -1.86, z: -3.58 } }
var Vv = {
  key: 'basket',
  x: -2.68,
  z: -3.47,
  top: 0.304,
  lip: 0.398,
  r: 0.396,
  stop: { x: -2.88, z: -2.8 },
}
var Gv = [Kh, Vv]
var Zh = (n2, e) => Math.hypot(n2.x - e.x, n2.z - e.z)
var Hv = (n2) => n2.prayer === 1 && n2.eaten < 6 && n2.runtime.ritual.placed && n2.night.setup === 0
var Is = (n2) => Gv.find((e) => Zh(e, n2) <= 0.109)
var tc = (n2, e) => {
  let t = Is(n2)
  return t === Kh && e && !Hv(e) ? 0.333 : t?.top
}
var RE = 9
var Bv = 8
var IE = 12
var pi = ['child', 'farmer', 'driver', 'artisan', 'braids', 'bun']
var locations = {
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
var Tt = Math.atan2(11.9, 13.5)
var Sn = 1 / 20
var waterUnit = 32e3
var fieldCenters = [
  { x: -4, z: 0.5 },
  { x: -6.5, z: 0.5 },
]
var _n = dt(4.5)
var or = { ...dt(7, -3.42), angle: Tt }
var Qc = { x: -0.15, z: -2.84 }
var a1 = (n2) => ({ x: _n.x - 6 + n2, z: _n.z })
var qv = (n2) => ({
  water: 0,
  assisted: false,
  planted: n2,
  first: n2,
  growth: 0,
  harvest: 0,
  sow: 0,
  cycles: 0,
})
var jv = () => ({
  cup: { ...locations.cup, angle: 0 },
  cap: { x: -12.5, z: 0.5, angle: 0 },
  paper: { x: 8.69, z: -3.9, angle: -0.4 },
  ruler: { x: 10.18, z: -5.8, angle: 0.12 },
  held: null,
  aim: { x: 0, z: 0 },
  tilting: false,
  tilt: 0,
  stream: 0,
  ripple: -100,
  cupLeft: 8 * waterUnit,
  capLeft: 0,
  paperLeft: 4 * waterUnit,
  bowl: 0,
  plots: [qv(true), qv(false)],
  drops: [],
  channel: Array(60).fill(0),
  cells: {},
  flood: 0,
  rising: false,
  flooded: false,
  danger: false,
  shoal: 3.6 * waterUnit,
  heat: 0,
  shoalHeat: 0,
  still: 0,
  refill: false,
  capAdded: -1,
  paperTucked: true,
  evaporated: 0,
  drained: 0,
  consumed: 0,
  condensed: 0,
  sun: null,
  priorSuns: [],
  fractionalHeat: 0,
  rulerPending: null,
})
var $t = { x: -2.8, z: -6.85 }
var Uu = 0.48
var Lt = { x: -2.27, z: -2.22 }
var Tg = { x: Lt.x + 0.6, z: Lt.z + 0.42 }
var Ag = 52
var Yv = { x: -5.9, z: -3.6 }
var xr = { x: -1.42, z: -2.44 }
var sr = (n2, e) => ({ x: $t.x + n2, z: $t.z + e })
var mi = {
  farmer: sr(-1.15, 1.54),
  artisan: sr(0, 1.54),
  bun: sr(1.15, 1.54),
  braids: sr(-2.53, 0),
  driver: sr(2.53, 0),
  child: sr(-0.96, -1.56),
}
var Zr = [
  sr(-1.15, 0.71),
  sr(0, 0.71),
  sr(1.15, 0.71),
  sr(-1.8, 0),
  sr(1.8, 0),
  sr(-0.96, -0.73),
  sr(0.29, -0.39),
]
var Ls = sr(0.29, -1.14)
var Bn = sr(0.29, -1.62)
var Eg = 0.525
var da = (n2) =>
  n2 === 'granary' || n2 === 'station' || n2 === 'house0' || n2 === 'house1' || n2 === 'house2'
var el = (n2, e) => (e === 'granary' || e === 'station' ? n2[e].pose : n2.homes[Number(e.slice(-1))])
var tl = (n2) => {
  let e = Math.max(0, Math.min(1, (n2.offer - 40) / 40)),
    t = n2.wary ? locations.altar : Ls,
    i = n2.wary ? { x: locations.altar.x - 0.35, z: locations.altar.z - 0.25 } : Zr[6]
  return { x: i.x + (t.x - i.x) * e, z: i.z + (t.z - i.z) * e }
}
var Zv = () => ({
  start: -1,
  end: -1,
  victims: [],
  helper: null,
  target: null,
  trust: 1,
  fear: 0,
  safeTrips: 0,
  remembered: [],
  joint: false,
  fieldResolved: false,
  roadResolved: false,
  mural: false,
})
var ct = 1e-8
var wo = (n2, e, t) => Math.max(e, Math.min(t, n2))
var Qe = (n2, e) => Math.hypot(e.x - n2.x, e.z - n2.z)
var Xn = (n2, e, t) => ({ x: n2.x + (e.x - n2.x) * t, z: n2.z + (e.z - n2.z) * t })
var Ge = (n2, e) => Math.atan2(e.z - n2.z, e.x - n2.x)
var nn = (n2) => ({ x: n2.x, z: n2.z })
var Ci = (n2) => ({ ...nn(n2), angle: n2.angle })
var _t = (n2, e, t = 0) => ({
  x: n2.x + e * Math.cos(n2.angle) - t * Math.sin(n2.angle),
  z: n2.z + e * Math.sin(n2.angle) + t * Math.cos(n2.angle),
})
var LE = { ...locations.village, angle: Tt }
var qn = (n2) => fn(LE, n2)
var Jv = (n2) => ({ ...dt(n2), angle: Tt })
var $v = { x: 3.4, z: -7.1, angle: 0 }
var Qv = { x: -6.6, z: 6.65, angle: 0 }
var ki = (n2, e, t) => ({ ...Ci(n2), hx: e, hz: t })
var nc = (n2, e, t) => ki({ ...n2, angle: 0 }, e, t)
var nl = (n2, e) => (n2 === 'pencil' ? ki(e, 4, 0.55) : ki(e, 0.8, 0.7))
var zE = (n2) => ki(n2, 0.7, 0.6)
var Ou = [ki(Jv(3.825), 0.675, 2.2), ki(Jv(10.175), 0.675, 2.2)]
var t5 = nc(locations.book, 3.35, 2.2)
var n5 = nc({ x: 16.3, z: 9.2 }, 2, 1.9)
var DE = [t5, n5]
var Vu = { x: 7.7, z: 6.4 }
var UE = [
  { area: t5, h: 1 },
  { area: n5, h: 1.6 },
  { area: nc(locations.lamp, 1.35, 1.35), h: 0.42 },
]
var Ui = (n2, e) => ga(n2, e) || Ni(n2, e) || $o(n2, e)
var s5 = () => ({ porter: null, journey: 0, stopped: 0, inspect: 0, sack: null })
var claimed = (n2, e) => !!n2.runtime.town.working[e] || !!n2.runtime.farm.claimed[e]
var reserve = (n2, e, t) => {
  n2.runtime.town.working[e] = t
}
var f5 = () => ({
  pair: false,
  isolated: false,
  trip: 0,
  cartBank: 0,
  grip: -1,
  climb: {},
  from: {},
  replacement: null,
  transfer: -1,
  faultTrip: 0,
  waterAction: -1,
  actualLoss: false,
  recovered: -1,
  safePending: false,
  safeCrossing: 0,
  fieldCycle: '',
  jointTrip: 0,
  jointField: -1,
  method: null,
  drain: null,
  fieldMethod: null,
  cursor: 0,
  thanked: [],
  prayers: [],
  replay: '',
  retreat: -1,
  salute: null,
  saluteUntil: -1,
  aidPaper: -1,
  aidPen: -1,
})
var $r = (n2) => n2.hazard.start >= 0 && n2.hazard.end < 0
var m5 = (n2) => Number.isFinite(n2.x) && Number.isFinite(n2.z)
var Hu = (n2, e = 0) => m5(n2) && Math.abs(n2.x) <= 19 - e && Math.abs(n2.z) <= 13 - e
var rl = (n2, e, t, i) => Math.abs(n2.x - e.x) <= t && Math.abs(n2.z - e.z) <= i
var p1 = (n2) => fieldCenters.findIndex((e) => rl(n2, e, 1.14, 1.42))
var Ig = (n2, e = 0) => rl(n2, locations.book, 3.35 + e, 2.2 + e)
var g1 = (n2, e) => n2 + ',' + e
var y5 = (n2, e, t, i) => ({ x: n2 / 10, z: e / 10, amount: 0, heat: 0, ox: t, oz: i })
var HE = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
]
var bi = (n2, e, t, i = 0) => ({ x: n2.x, z: n2.z, w: e, d: t, angle: i })
var ol = (n2, e, t) => bi(n2, e, t, n2.angle)
var jE = ['house0', 'house1', 'house2', 'station', 'granary']
var w5 = (n2, e) => (e !== 'station' && e !== 'granary') || n2.night[e].done >= 0
var _5 = (n2, e) => bi(_t(n2, 0, e ? -1.88 : -1.55), e ? 0.85 : 0.4, e ? 0.9 : 0.57, n2.angle)
var YE = (n2, e) => w5(n2, e) || ((e === 'station' || e === 'granary') && n2.night[e].start >= 0)
var ed = ['braids', 'farmer', 'bun', 'driver', 'artisan']
var E5 = [
  mi.farmer,
  mi.artisan,
  mi.bun,
  mi.braids,
  mi.driver,
  mi.child,
  { x: Ls.x + 0.58, z: Ls.z - 0.2 },
]
var C5 = (n2, e) => (e.target === 6 ? tl(n2.night) : Zr[e.target])
var T5 = [-1, 1].flatMap((n2) => [-1, 1].map((e) => ({ x: $t.x + n2 * 2.53, z: $t.z + e * 1.5 })))
var en = (n2, e) => ({ x: n2, z: e })
var y1 = [en(-2.27, -1.51), en(-3.035, -2.04), en(-1.52, -1.91)]
var b1 = { x: Lt.x - 1.22, z: Lt.z - 1.94 }
var A5 = { x: b1.x, z: Lt.z + 1.5 }
var yr = (n2) => (n2.runtime.mode === 'cart' ? 0.9 : 0.3)
var rc = (n2) => (n2.runtime.mode === 'cart' ? (ic(n2) ? 0.05 : 0.06) : ic(n2) ? 0.06 : 0.075)
var oc = (n2) => (n2.runtime.mode === 'cart' ? 'push' : ic(n2) ? 'carry' : 'walk')
var dC = Ge(locations.village, locations.station)
var Qh = (n2) => sl(n2, 'ruler')
var rd = (n2) => ({ x: fieldCenters[n2].x, z: fieldCenters[n2].z - 1.2 })
var H5 = (n2) => ({ ...rd(n2), x: fieldCenters[n2].x + 0.72 })
var wC = -Math.PI / 2
var sc = {
  child: { x: locations.altar.x, z: 0.155 },
  braids: { x: -2.88, z: -2.8 },
  farmer: { x: -3.86, z: -2.12 },
  artisan: { x: 0.72, z: -2.09 },
  bun: { x: -0.05, z: -0.9 },
  driver: dt(-0.66),
}
var Yu = (n2, e, t = wC) => ({ ...sc[n2], id: n2, angle: t, motion: e, since: 0 })
var SC = {
  farmer: [
    [-6.65, -1, 1.25],
    [-4.45, -1, 1.85],
    [-7.53, -0.46, 1.68],
  ],
  artisan: [
    [-1.84, 1.08, -0.03],
    [-1.67, 0.49, 0.99],
    [-2.31, 2.45, -0.8],
  ],
  bun: [
    [0.095, 1.14, -0.58],
    [0.89, 1.15, -2.12],
    [-0.17, 2.45, 1.2],
  ],
  braids: [
    [-5.5, -4.58, -2.38],
    [-6.69, -4.52, -0.71],
    [-7.22, -3.45, 2.45],
  ],
  child: [
    [-3.53, -4.94, -1.08],
    [-1.76, -5.08, -2.12],
    [-3.99, -3.88, 2.25],
  ],
  driver: [
    [-0.46, -4.58, 0.86],
    [0.47, -4.68, 2.15],
    [1.34, -4.1, 1.63],
  ],
}
var Y5 = [0, 1, 2, 1, 0, 2, 0, 1]
var TC = { farmer: 0.056, artisan: 0.063, bun: 0.051, braids: 0.061, driver: 0.05, child: 0.067 }
var AC = { farmer: 68, artisan: 79, bun: 66, braids: 60, driver: 58, child: 52 }
var K5 = (n2, e) => {
  let [t, i, r] = SC[n2][e]
  return { x: t, z: i, angle: r }
}
var Z5 = { x: -1.2, z: -2.245 }
var J5 = (n2, e) => Math.atan2(Math.sin(e - n2), Math.cos(e - n2))
var Ds = (n2, e) => ({ x: n2, z: e })
const sharedGrace = /* @__PURE__ */ (() => {
  function o(t, n2) {
    const c = t.people.child
    return t.prayer !== 1 ||
      t.replay < 211 ||
      !t.runtime.ritual.placed ||
      t.eaten ||
      c.motion !== 'dish' ||
      Qe(c, Z5) > 0.05 ||
      t.tick - t.replay >= 119
      ? -1
      : n2 - Math.max(c.since, t.replay) / 20
  }
  function a(t, n2, c) {
    let r = TC[n2]
    n2 === 'child' &&
      c === Z5 &&
      t.prayer === 1 &&
      t.replay >= 211 &&
      t.tick - t.replay < 100 &&
      !t.runtime.giftInHand &&
      !t.gifts.length &&
      (r += 0.031 * cl(t.tick - t.replay, 0, 6) * cl(Qe(t.people.child, c), 0.06, 0.84))
    return r
  }
  function s(t, n2, c, r, e) {
    const i = Math.max(1, 1.45 / n2)
    if (c) return wr(-1.66, -3.6, 0.51, 9.1 * i, 5, 34)
    const l = cl(r, 0.36, 1.84),
      u = wr(-1.66, -3.6, 0.51, 9.1 * i, 5, 34),
      p = wr(-1.19, -2.62, 0.586 + 0.045 * l, (4.76 - 0.48 * l) * i, 8 + 2.2 * l, 23 - 2 * l, 31),
      f = 1 - cl(Qe(t, Z5), 0.14, 2.52)
    return Zg(u, p, f * cl(e, 0, 0.62))
  }
  function h(t, n2, c) {
    const r = n2.angle
    if (c < 0 || c >= 0.32) {
      t.toDish = r
      return
    }
    const e = t.toDish
    e != null && (n2.angle = r + Math.atan2(Math.sin(e - r), Math.cos(e - r)) * (1 - cl(c, 0, 0.32)))
  }
  return { age: o, stride: a, portrait: s, face: h }
})()
const rimFlecks = (o, a, s, h) => {
  const t = document.body.classList.contains('still')
  for (let n2 = 1; n2 <= 4; n2++) {
    const c = n2 === 1 ? -0.36 : n2 === 2 ? 0.36 : n2 === 3 ? -0.235 : 0.204,
      r = n2 <= 2 ? 0.01 : 0.296
    let e = t ? 0.43 : cl(o, 0.08 + 0.13 * n2, 1.85 + 0.135 * n2)
    const i = t ? 0.6 : Math.sin(Math.PI * e),
      l = (n2 <= 2 ? 0.74 : 0.4) * e,
      u = (n2 <= 2 ? 0.111 : 0.076) * (0.63 + 0.5 * i)
    s.setXYZW(n2, c * (1 + 0.52 * e) + Math.sin(n2 + 4 * e) * 0.035, 0.455 + l, r - 0.17 * e, u)
    h.setXY(n2, i * a * (n2 <= 2 ? 1.12 : 0.88), 2)
  }
}
const railFocus = (t, h, i) => {
  const s = t.focus,
    n2 = t.target,
    f = t.stride
  if (!t.follow || !f || !t.sight || t.zoom >= 7) {
    f && (f.chase = null)
    s.x += (n2.x - s.x) * h
    s.z += (n2.z - s.z) * h
    return
  }
  if (i <= 0) return
  const o = (f.chase ??= { x: s.x, z: s.z })
  o.x += (n2.x - o.x) * h
  o.z += (n2.z - o.z) * h
  const e = ym(t.yaw),
    r = Math.sin(e),
    x = -Math.cos(e),
    d = t.sight.foot,
    p = 0.94 * (1 - THREE.MathUtils.smoothstep(t.zoom, 3.95, 7)),
    c = ((d.x - o.x) * r + (d.z - o.z) * x) * p
  s.x = o.x + r * c
  s.z = o.z + x * c
}
const railRaise = (t, h, i) => {
  if (t.calm) {
    t.handRate = 0
    t.nearHands && ((t.nearHands = 0), t.sync())
    return
  }
  if (i <= 0) return
  const s = t.handRate || 0,
    n2 = t.nearHands - h
  if (!n2 && !s) return
  const f = 18,
    o = Math.exp(-f * i),
    e = s + f * n2,
    r = (n2 + i * e) * o
  t.handRate = (s - i * f * e) * o
  t.nearHands = h + r
  Math.abs(r) < 16e-5 && Math.abs(t.handRate) < 4e-3 && ((t.handRate = 0), (t.nearHands = h))
  t.sync()
}
const railNotes = (t, h) => {
  const i = t.active,
    s = t.progress
  if (!i || (s.hidden && !i.words)) return
  const n2 = h.subject?.(i.target)
  if (!n2) return
  const f = n2.h + 0.63,
    o = h.project(n2, f)
  if (!s.hidden) {
    const { position: e, fov: r } = h.camera,
      x = Math.hypot(e.x - n2.x, e.y - f, e.z + n2.z),
      d = innerHeight / (2 * x * Math.tan((r * Math.PI) / 360)),
      p = Math.max(44, Math.min(180, innerHeight * 0.255, d * 0.6))
    s.style.left = o.x + 'px'
    s.style.top = o.y + 'px'
    s.style.width = s.style.height = p + 'px'
    warmPress(s, i.fill, p)
  }
  if (i.words) {
    const e = document.getElementById('greeting')
    if (e.hidden) return
    const r = e.offsetWidth * 0.5,
      x = e.offsetHeight,
      d = h.project(n2, n2.h + 1.25).y - x - 14,
      p = d < 57 ? h.project(n2, n2.h).y + 11 : d
    e.style.left = So(o.x, r + 10, innerWidth - r - 10) + 'px'
    e.style.top = So(p, 8, innerHeight - x - 9) + 'px'
  }
}
const bookNav = (r, y, h, u) => {
  const s = Array.from(r('mapTabs').children),
    a = r('mapGo'),
    o = r('mapCopy'),
    d = r('starThread'),
    n2 = () => o.classList.toggle('more', o.scrollHeight > o.scrollTop + o.clientHeight + 2)
  o.onscroll = n2
  new ResizeObserver(n2).observe(o)
  function g() {
    const t = d.querySelector('span'),
      e = d.querySelector('small')
    let i = 0,
      l = ''
    t.replaceChildren()
    for (const b of r('postmarks').querySelectorAll('button')) {
      const c = document.createElement('i'),
        m = b.getAttribute('aria-label'),
        f = b.classList.contains('stitched')
      c.textContent = f ? '✦' : '✧'
      c.title = m + (f ? ' · 已看过' : '')
      c.className = f ? 'lit' : ''
      t.append(c)
      f ? i++ : l || (l = m)
    }
    d.querySelector('strong').textContent = '本局足迹　' + i + ' / 8'
    e.textContent = l ? '在寻景图按 ' + l[0] + '，去看「' + l.slice(2) + '」。' : '八颗星，都寄给你。'
  }
  function p(t, e) {
    for (const i of s) {
      const l = i === t
      i.setAttribute('aria-selected', String(l))
      i.tabIndex = l ? 0 : -1
      r(i.getAttribute('aria-controls')).hidden = !l
    }
    a.hidden = t !== s[2] || !!u()
    r('mapBack').classList.toggle('main', a.hidden)
    t === s[2] && g()
    o.scrollTop = 0
    n2()
    e && t.focus({ preventScroll: true })
  }
  for (const [t, e] of s.entries()) e.onclick = () => p(e, true)
  r('manual').addEventListener('keydown', (t) => {
    if (t.altKey || t.ctrlKey || t.metaKey || t.shiftKey || t.isComposing) return
    if (t.key === 'PageDown' || t.key === 'PageUp') {
      ;(t.preventDefault(),
        (o.scrollTop += (t.key === 'PageDown' ? 1 : -1) * Math.max(36, o.clientHeight - 25)))
      return
    }
    let e = s.findIndex((i) => i.tabIndex === 0)
    if (t.key === 'ArrowRight') e = (e + 1) % 3
    else if (t.key === 'ArrowLeft') e = (e + 2) % 3
    else if (t.target.getAttribute('role') === 'tab' && t.key === 'Home') e = 0
    else if (t.target.getAttribute('role') === 'tab' && t.key === 'End') e = 2
    else return
    ;(t.preventDefault(), t.stopPropagation(), p(s[e], true))
  })
  r('guide').onclick = () => {
    ;(p(s[0], false), h(), (o.scrollTop = 0), n2())
  }
  a.onclick = () => {
    !u() && !a.hidden && y()
  }
}
var IC = {
  farmer: ['照料麦苗', '查看田垄'],
  artisan: ['打磨木料', '挑选木料'],
  bun: ['擦拭提灯', '检查灯芯'],
  braids: ['扎花束', '采花'],
  driver: ['检修车轮', '查看粮路'],
  child: ['玩纸风车', '追蝴蝶'],
}
var _1 = (n2) => IC[n2.id][n2.doing ? 0 : 1]
var i4 = {
  child: '黄帽子',
  braids: '双辫子',
  driver: '红头巾',
  bun: '高发髻',
  artisan: '工匠',
  farmer: '农人',
  cookie: '饼干',
  pencil: '黄铅笔',
  eraser: '橡皮',
  cup: '水杯',
  cap: '瓶盖',
  paper: '纸巾',
  ruler: '短尺',
  switch: '灯绳',
  lamp: '灯罩',
  altar: '祭坛',
  sun: '日光',
  gift: '回礼',
  house0: '小屋',
  house1: '小屋',
  house2: '小屋',
  granary: '粮仓',
  station: '驿站',
}
var LC = /* @__PURE__ */ new Set(['child', 'braids', 'driver', 'bun', 'artisan', 'farmer'])
var zC = {
  move: 'M11 4v16M4 12h16M8 7l3-3 3 3M8 17l3 3 3-3M7 9l-3 3 3 3M17 9l3 3-3 3',
  point:
    'M10 13V5a1.8 1.8 0 1 1 3.6 0v5l5 1.4q2 .6 2 2.6l-1 5q-.4 1.9-3 2H12q-2 0-3.6-2L5 14.7q-1.5-2.4.7-2.9Q7 11.6 10 15M5 4l1.6 1.4M18 4l-1 1m-10 3-3-.5',
  turn: 'M5 8a8 8 0 1 1-1 6M4 3v6h6M10 14l5-5',
  pour: 'M11.9 3C10 7 5 10.5 5 14.5a7 7 0 0 0 14 0c0-4-5-8-7.1-11.5ZM8.5 14.5q.1 2.8 2.8 3.3',
  wait: 'M6 3h12M6 21h12M7 4q0 6 5 8-5 2-5 8M17 4q0 6-5 8 5 2 5 8M10 17l2-2 2 2',
  land: 'M4 15v2q0 3 3 3h10q3 0 3-3v-2M12 3v12M7 10l5 5 5-5',
  ok: 'M4 12l5 5L20 6',
  warning: 'M12 5v9m0 4v1',
  stop: 'M6 6l12 12M6 18 18 6',
  person: 'M2 12C7 3 17 3 22 12 17 21 7 21 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  light: 'M16.7 11a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v1M3 11H2m19 0h-1m-2-6 1-1M4 4l1 1m3 14h7m-5 3h3',
  heart: 'M12 20C9 17 3 13 3 8.5A4.6 4.6 0 0 1 12 7 4.6 4.6 0 0 1 21 8.5C21 13 15 17 12 20Z',
  wheel: 'M5 10a7 7 0 1 1 14 0v4a7 7 0 1 1-14 0ZM12 7v4',
}
var Zu = (n2) => '<kbd>' + n2 + '</kbd>'
var DC = Zu('Q') + Zu('E') + ' 快转'
var kC = Vg('wheel') + ' 转向'
var NC = DC + '<i></i>' + kC
var UC = Zu('Shift') + ' + 滚轮微调'
var FC = '按住 ' + Zu('空格') + ' 倒水'
var Ku = Zu('Esc') + ' 取消'
var So = (n2, e, t) => Math.max(e, Math.min(t, n2))
var r4 = (n2) => n2.x >= 0 && n2.y >= 0 && n2.x < innerWidth && n2.y < innerHeight
let toastBoxes = []
var Bg = 'http://www.w3.org/2000/svg'
var n4 = Math.PI * 2
var HC = {
  wave: ['#064853', '#63f0f6'],
  warm: ['#784119', '#ffdf84'],
  ok: ['#126158', '#ccffe2'],
  water: ['#146a77', '#cdfaff'],
  bad: ['#922e20', '#ffb088'],
}
const daylightHand = { value: 0 }
var jC = `
varying vec2 at;
void main(){
at=uv;
gl_Position=vec4(position.xy,0.,1.);
}
`
var c4 = `
varying vec2 at;
uniform sampler2D plate;
uniform sampler2D depthMap;
uniform vec2 texel, slopes, planes;
float depthAt(vec2 uv){
float raw=texture2D(depthMap,uv).x;
return planes.x/(planes.y-raw);
}
vec3 pointAt(ivec2 pixel){
ivec2 pix=clamp(pixel,ivec2(0),textureSize(depthMap,0)-1);
vec2 uv=(vec2(pix)+.5)*texel;
float raw=texelFetch(depthMap,pix,0).x;
return vec3((2.*uv-1.)*slopes,-1.)*(planes.x/(planes.y-raw));
}
`
var YC =
  c4 +
  `
void main(){
ivec2 hi=textureSize(depthMap,0)-ivec2(1); ivec2 xy=min(ivec2(2.*gl_FragCoord.xy),hi);
vec3 p=pointAt(xy);
vec3 a=p-pointAt(xy-ivec2(1,0)),b=pointAt(xy+ivec2(1,0))-p;
vec3 c=p-pointAt(xy-ivec2(0,1)),d=pointAt(xy+ivec2(0,1))-p;
if(xy.x>=hi.x)b=a; if(xy.y>=hi.y)d=c; vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)+vec3(0.,0.,1.e-9));
vec2 viewScale=.5/(slopes*max(-p.z,5.));
float ao=0.;
vec2 dir=vec2(.89,.46);
for(int i=0;i<12;i++){
float radius=(float(i)+1.)/12.;
vec2 duv=dir*viewScale*(.048+radius*radius*.56);
vec3 delta=pointAt(xy+ivec2(round(duv/texel)))-p;
float span2=dot(delta,delta);
float opening=max(0.,(dot(n,delta)-.005)*inversesqrt(max(.0001,span2))-.085);
ao+=opening*max(0.,1.-span2*1.68);
dir=mat2(-.737,.675,-.675,-.737)*dir;
}
gl_FragColor=vec4(texture2D(plate,at).rgb,min(.54,ao*.20));
}`
var KC =
  c4 +
  `
uniform sampler2D soft,reveal;
uniform vec4 windowAt;
uniform vec2 windowSize;
uniform float focus,day,screenScale,aperture;
float lum(vec3 x){return dot(x,vec3(.3,.55,.15));}
vec3 hot(vec3 x){return x*smoothstep(.44,.90,lum(x));}
void main(){
vec3 mainColor=texture2D(plate,at).rgb;
float z=depthAt(at);
float overview=smoothstep(12.,31.,focus);
float dist=abs(z-focus)/max(focus,1.0);
float macro=(1.-smoothstep(3.,6.,focus))*step(focus,z)*aperture;
float coc=smoothstep(.24-.108*macro,1.12-.55*macro,dist)*mix(8.30+3.*macro,.76,smoothstep(5.,21.,focus))*screenScale*aperture;
vec2 dx=texel*.52;
vec3 a=texture2D(plate,at+dx).rgb;
vec3 b=texture2D(plate,at-dx).rgb;
vec3 c=texture2D(plate,at+dx*vec2(-1.,1.)).rgb;
vec3 d=texture2D(plate,at+dx*vec2(1.,-1.)).rgb;
float contrast=max(max(abs(lum(a-b)),abs(lum(c-d))),abs(lum(mainColor)-.25*lum(a+b+c+d)));
vec3 blurred=(a+b+c+d)*.25;
float weight=.48*smoothstep(.026,.20,contrast);
vec3 color=mix(mainColor,blurred,weight);
float haze=smoothstep(.03,1.60,coc);
if(coc>.04){
float lod=max(0.,log2(coc)-1.35);
vec3 blur=textureLod(soft,at,max(lod-.62,0.)).rgb*.65;
vec2 q=vec2(.73,.19);
float samples=.65;
for(int j=0;j<6;j++){
vec2 t=at+texel*q*coc;

float w=smoothstep(.17,.39,abs(depthAt(t)-focus)/max(focus,1.));
blur+=textureLod(soft,t,lod).rgb*w;
samples+=w;
q=mat2(.50,.866,-.866,.50)*q;
}
color=mix(color,blur/samples,haze);
color=mix(color,color*vec3(.77,.72,.70)+vec3(.062,.035,.022),haze*(1.-overview)*day);
}
vec2 tap=texel*1.37;
vec4 shade=texture2D(soft,at)*.4+.15*(
texture2D(soft,at+tap)+texture2D(soft,at-tap)+
texture2D(soft,at+tap*vec2(-1.,1.))+texture2D(soft,at+tap*vec2(1.,-1.)));
color*=1.-shade.a*vec3(.85,.99,1.10)*(1.-.78*haze);

vec2 ray=texel*(3.95*screenScale);
vec3 glow=.25*(hot(texture2D(soft,at+vec2(ray.x,0.)).rgb)+hot(texture2D(soft,at-vec2(ray.x,0.)).rgb)+
hot(texture2D(soft,at+vec2(0.,ray.y)).rgb)+hot(texture2D(soft,at-vec2(0.,ray.y)).rgb));


if(windowAt.w>0. && z<windowAt.z-.58){
vec2 offset=(at-windowAt.xy)*windowSize;
float mask=1.-smoothstep(.258,.489,length(offset*vec2(1.06,1.)));
float revealAmount=windowAt.w*mask*smoothstep(.58,.90,windowAt.z-z);
if(revealAmount>0.){
vec3 through=texture2D(reveal,offset+.5).rgb;
color=mix(color,through,.97*revealAmount);
}
}
vec2 q=at*2.-1.;
float vig=dot(q,q);
color*=1.-.125*smoothstep(.25,1.93,vig);
color+=mix(glow,hot(shade.rgb),.46)*mix(.27,.14,day)*(1.-.8*haze);
color+=mix(vec3(.002,.002,.006),vec3(.0),day);
gl_FragColor=vec4(color,1.);
#include <colorspace_fragment>
}`
var Hg = { value: new THREE.Vector4(0, 0, 0, 0) }
var lenses = /* @__PURE__ */ new WeakMap()
var preparedLenses = /* @__PURE__ */ new WeakMap()
var JC = `
{

vec3 streamP = cameraPosition-vViewPosition*mat3(viewMatrix);
vec3 streamN = normal*mat3(viewMatrix);
vec3 streamV = normalize(cameraPosition-streamP);
vec2 tableLight = streamP.xz-streamP.y*vec2(.68,-.49);
vec2 poolUV=vec2(dot(tableLight,vec2(.94,.34)),dot(tableLight,vec2(-.34,.94)));
float windowSun=texture2D(streamPanes,.51+poolUV/vec2(41.,39.)).r;
float litSide=smoothstep(-14.,16.,tableLight.x*.73-tableLight.y*.83);
float sash=windowSun*(.42+.58*litSide);
vec3 keyDir=normalize(vec3(.68,1.,-.49));
float wrap=clamp(.2+.81*dot(streamN,keyDir),0.,1.);
vec3 pastel=mix(vec3(.54,.59,.72),vec3(1.37,1.28,1.13),sash);
outgoingLight*=mix(vec3(1.),pastel,streamDay*(.12+.88*wrap));

float bounce=clamp(.22+dot(streamN,vec3(-.57,.32,.66)),0.,1.);
outgoingLight+=diffuseColor.rgb*bounce*mix(vec3(.091,.073,.10),vec3(.22,.176,.143),streamDay);


float facing=clamp(dot(streamV,streamN),0.,1.);
float rim=(1.-facing)*(1.-facing);
vec3 reflected=reflect(-streamV,streamN);
float edge=clamp(dot(reflected,keyDir),0.,1.);
edge*=edge;edge*=edge;
float sparkle=.19*rim*wrap+.038*edge*(.26+.74*sash);
sparkle*=1.-.73*smoothstep(.83,1.,streamN.y);
outgoingLight+=sparkle*mix(vec3(.42,.64,.91),vec3(1.,.81,.55),streamDay);
#ifdef ATELIER_PUPPET
float amber=max(0.,dot(normal,vec3(.90,.41,-.26)));
outgoingLight+=(.11*amber+.97*amber*amber)*vec3(.94,.53,.149)*mix(.13,1.,streamDay);
outgoingLight+=diffuseColor.rgb*vec3(.242,.208,.144)*(.5+.5*bounce);
#endif
if(streamDay<.5){
float hearth=0.;
for(int j=0;j<5;j++){
vec3 distanceToGlass=streamP-streamGlass[j];
float reach=clamp(1.-.266*dot(distanceToGlass,distanceToGlass),0.,1.);
hearth+=reach*reach*reach;
}
outgoingLight+=vec3(1.,.44,.111)*hearth*(.61*diffuseColor.rgb+.073);
}
if(roadFire.w>0.){
vec3 toWick=roadFire.xyz-streamP;
float rr=dot(toWick,toWick);
float lift=clamp(dot(streamN,toWick)*inversesqrt(.009+rr),0.,1.);
float fade=1.-smoothstep(.08,2.06,rr);
vec3 amberLight=vec3(1.,.485,.098)*(.076+.79*diffuseColor.rgb);
outgoingLight+=amberLight*roadFire.w*lift*fade*fade;
}

float neutralY=dot(outgoingLight,vec3(.299,.587,.114));
outgoingLight=max(vec3(0.),mix(vec3(neutralY),outgoingLight,1.075)-.006);
outgoingLight*=.92+.19*smoothstep(.048,.52,neutralY);


float hot=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
float excess=max(0.,hot-.65);
float raised=.65+.35*excess/(excess+.35);
vec3 compressed=outgoingLight*(raised/max(hot,.001));
outgoingLight=mix(outgoingLight,mix(compressed,vec3(raised),.14*excess/(excess+.95)),step(.65,hot));
outgoingLight+=vec3(.008,.0048,.005);
#ifdef ATELIER_DIRECT
float remote=smoothstep(1.08,1.88,vViewPosition.z/max(streamFocus,1.));
float veil=remote*(1.-smoothstep(5.,14.,streamFocus));
vec3 reflectedRoom=mix(vec3(.041,.052,.104),vec3(.265,.151,.081),streamDay);
outgoingLight=mix(outgoingLight,reflectedRoom,.44*veil);
#endif
}
`
var Ju = (n2, e, t) => ({ x: n2.x + (e.x - n2.x) * t, z: n2.z + (e.z - n2.z) * t })
var ks = (n2, e, t) => {
  let i = Math.min(1, Math.max(0, (n2 - e) / (t - e)))
  return i * i * (3 - 2 * i)
}
var $u = '#175951'
var Qr = '#fff2c9'
var ac = '#ffc35e'
var w1 = '#bede83'
var Yg = '#8fe2ee'
var x4 = '#ed7651'
var Mr = (n2, e = Qr) => '<path d="' + n2 + '" fill="' + e + '"/>'
var _r = (n2, e = Qr, t = 1.8) =>
  '<path d="' + n2 + '" fill="none" stroke="' + e + '" stroke-width="' + t + '"/>'
var ar = (n2, e, t, i = ac) => '<circle cx="' + n2 + '" cy="' + e + '" r="' + t + '" fill="' + i + '"/>'
var cd = Mr('M6 19Q17 22 28 19Q25 27 17 27T6 19', Qr) + _r('M7 21Q17 25 27 21', '#67afe4', 1.4)
var oP = _r('M11 12L9 16M17 12L15 16M23 12L21 16', Yg, 2.2)
var g4 = (n2) =>
  _r('M13 12C12 4 22 4 21 12M17 24V27') +
  Mr('M11 14L23 14L24 22L10 22Z', n2 ? ac : '#b7b0a3') +
  _r('M10 12H24M10 24H24', Qr, 2.1) +
  (n2 ? Mr('M17 14Q23 21 17 22Q12 21 17 14', '#fff6be') : _r('M14 18H20', $u))
var sP =
  Mr('M6 11H28V24H6Z') + _r('M6 11L17 19L28 11M6 24L14 17M28 24L20 17', $u, 1.4) + ar(17, 18, 2.7, x4)
var aP = {
  dish: cd + _r('M7 19C7 15 27 15 27 19M17 7V11M9 10L11 13M25 10L23 13', ac),
  sprout:
    _r('M17 23Q18 14 13 11', Qr) +
    Mr('M16 16Q7 17 6 9Q16 8 16 16', w1) +
    Mr('M18 17Q17 7 28 7Q28 17 18 17', w1) +
    cd,
  wilt:
    _r('M16 26Q13 7 22 13', w1) +
    Mr('M20 12Q29 11 26 21Q21 20 20 12M15 21Q7 21 7 14Q15 14 15 21', w1) +
    ar(22, 24, 1.8, Yg),
  water: cd + Mr('M17 4C16 8 12 10 12 14A5 5 0 0 0 22 14Q22 11 17 4', Yg) + ar(15, 14, 1.6, Qr),
  rain: oP + Mr('M7 11C6 7 11 6 13 7C15 3 21 4 22 8Q28 6 27 11Z', Qr) + cd,
  wheel:
    ar(17, 17, 11, Qr) +
    ar(17, 17, 8.6, $u) +
    _r('M17 8V26M8 17H26M11 11L23 23M11 23L23 11', ac) +
    ar(17, 17, 3.7, Qr) +
    ar(17, 17, 1.7, x4),
  cart:
    _r('M6 11L9 12L12 21H26') +
    Mr('M10 12H28L25 19H12Z', ac) +
    _r('M17 14V17M22 14V17', $u, 1.2) +
    ar(14, 24, 2.5, Qr) +
    ar(24, 24, 2.5, Qr),
  lamp: g4(true),
  dark: g4(false),
  letter: sP,
  crop:
    _r('M16 27V11', Qr) +
    Mr(
      'M16 13Q11 9 16 5Q21 9 16 13M15 19Q8 19 8 12Q15 12 15 19M17 19Q17 12 24 12Q24 19 17 19M15 25Q8 25 8 19Q15 19 15 25M17 25Q17 19 24 19Q24 25 17 25',
      ac,
    ),
  house:
    Mr('M9 16L17 9L25 16V26H9Z') +
    Mr('M5 16L17 6L29 16L27 18L17 10L7 18Z', ac) +
    Mr('M14 26V21A3 3 0 0 1 20 21V26', $u),
  sun:
    ar(17, 17, 6.5) +
    _r('M17 5V8M17 26V29M5 17H8M26 17H29M8 8L11 11M23 23L26 26M8 26L11 23M23 11L26 8', Qr),
  biscuit:
    cd +
    ar(17, 13, 7, ac) +
    ar(15, 11, 1.5, '#71351d') +
    ar(19.5, 13, 1.3, '#71351d') +
    ar(16, 16, 1.4, '#71351d'),
}
var cP = {
  serving: 'biscuit',
  feast: 'biscuit',
  snap: 'letter',
  invite: 'letter',
  crop: 'crop',
  water: 'water',
  crossing: 'cart',
  carrier: 'cart',
  dock: 'cart',
  sunmark: 'sun',
  shadow: 'dark',
  kindle: 'lamp',
  lanterns: 'lamp',
  timber: 'house',
  gate: 'house',
}
var eo = (n2) => document.getElementById(n2)
var T1 = {
  child: '黄帽子',
  braids: '双辫子',
  farmer: '宽檐帽',
  driver: '红头巾',
  artisan: '大胡子',
  bun: '高发髻',
}
var lP = {
  child:
    '<path fill="#bd6512" d="M8 25Q8 9 23 6Q39 5 42 20L38 24L26 17L12 26Z"/><path fill="#ffb539" d="M6 21Q10 4 24 5Q38 5 43 20Q21 11 6 21Z"/><path d="M8 21Q19 13 39 19" fill="none" stroke="#ef9423" stroke-width="5" stroke-linecap="round"/>',
  braids:
    '<g fill="#4f271c"><circle cx="9" cy="30" r="6"/><circle cx="7" cy="38" r="4"/><circle cx="39" cy="30" r="6"/><circle cx="42" cy="38" r="4"/></g><path fill="#68321d" d="M11 22Q10 10 19 9Q32 4 38 20Q22 15 21 13Q21 21 11 22"/><path stroke="#ffb343" stroke-width="3" d="M4 35l6 1m28-1 6-1"/>',
  farmer:
    '<ellipse fill="#bd761f" cx="24" cy="17" rx="23" ry="6"/><path fill="#ffd679" d="M11 15Q12 2 24 3Q36 2 37 15Z"/><path stroke="#a05e21" stroke-width="4" d="M11 13H37"/><ellipse fill="#ffbf3f" cx="24" cy="16" rx="23" ry="4"/>',
  driver:
    '<path fill="#cc4227" d="M7 19L4 9L15 13Q18 4 26 5Q39 4 41 24Q28 13 11 23L3 27Z"/><path d="M11 20Q23 12 39 20" stroke="#fc7142" stroke-width="4" fill="none"/>',
  artisan:
    '<path fill="#e3c7a0" d="M9 18Q9 6 24 8Q42 6 40 26Q35 14 29 18Q23 21 18 17L9 23L9 18M11 29Q23 39 37 28Q40 42 25 43Q10 43 11 29"/><path d="M14 34Q18 27 24 32Q29 27 34 34Q25 36 24 33Q20 36 14 34" fill="#fff0d4"/>',
  bun: '<circle cx="24" cy="9" r="8" fill="#45211d"/><path d="M16 13H32" stroke="#4dad9b" stroke-width="4" stroke-linecap="round"/><path d="M9 24Q11 11 24 12Q39 12 40 24Q28 24 23 16Q18 22 9 24" fill="#432219"/>',
}
var Qu = {
  signal: ['一大一小两盏灯', '大胡子举起小灯，抬头望着台灯。'],
  emptyDish: ['两声轻响', '孩子把空碟摆在了你面前。'],
  learned: ['第一盏村灯', '这一次，他们提着自己的灯走过了暗处。'],
  waterLearned: ['学会取水', '他们把水一碗一碗地送到了田边。'],
  farmIndependent: ['田里的第一餐', '这次收成，是他们自己照料出来的。'],
  independent: ['小车回来了', '这趟粮路，他们已经能自己走完了。'],
  jointMural: ['雨后的画', '村民把田里的事和路上的事，画在了同一块木板上。'],
  invite: ['月亮信', '灯绳上挂了一封邀请。'],
  feast: ['第七个位置', '那只蓝边小碟盛满了，正对着你的方向。'],
  allSafe: ['都回来了', '岸边的人终于松了口气。'],
  growing: ['新绿', '小苗重新长了起来。'],
  reviewEnd: ['桌边的客人', '“你也坐下吧。”'],
}
var A1 = (n2) => n2.hazard.victims.some((e) => e.stage === 'water' || e.stage === 'climb')
const bindWishLeaf = (r, f) => {
  const t = document.createElement('button')
  t.id = 'wishStory'
  t.type = 'button'
  t.tabIndex = -1
  t.hidden = true
  t.innerHTML =
    '<span class="sky"></span><strong></strong><span class="say"></span><span class="hear">走近听听　❯</span>'
  r.after(t)
  let h,
    c = false,
    n2 = false,
    u = '',
    m = '',
    p,
    i = false
  const l = () => {
      clearTimeout(h)
      clearTimeout(p)
      t.hidden = true
      c = false
    },
    v = () => {
      if (!c) return
      const e = r.getBoundingClientRect(),
        a = 10
      t.style.left = Math.max(a, Math.min(innerWidth - t.offsetWidth - a, e.left)) + 'px'
      t.classList.toggle('above', e.top > innerHeight / 2)
      t.style.top =
        Math.max(a, e.top > innerHeight / 2 ? e.top - t.offsetHeight - 9 : e.bottom + 9) + 'px'
    }
  function H() {
    !n2 ||
      r.hidden ||
      document.hidden ||
      (!i && !r.matches(':focus-visible')) ||
      ((c = true), (t.hidden = false), v())
  }
  function y() {
    clearTimeout(h)
    clearTimeout(p)
    p = setTimeout(H, 180)
  }
  r.addEventListener('pointerenter', (e) => {
    e.pointerType !== 'touch' && ((i = true), y())
  })
  const E = () => {
    i = false
    r.matches(':focus-visible') || (h = setTimeout(l, 95))
  }
  r.addEventListener('pointerleave', E)
  t.addEventListener('pointerenter', () => {
    ;((i = true), clearTimeout(h))
  })
  t.addEventListener('pointerleave', E)
  t.addEventListener('click', () => {
    n2 && c && !r.hidden && r.click()
  })
  r.addEventListener('focus', y)
  r.addEventListener('blur', () => {
    i || l()
  })
  r.addEventListener('pointerdown', l)
  r.addEventListener('click', () => {
    l()
    document.getElementById('desk').focus({ preventScroll: true })
  })
  window.addEventListener('blur', () => {
    ;((i = false), l())
  })
  window.addEventListener('resize', v)
  const x = (e) => {
    const a = e.runtime.closed || (e.hazard.joint && !e.hazard.roadResolved),
      d = e.cart.driver || 'driver'
    switch (e.prayer) {
      case 1:
        return [
          'child',
          'dish',
          `要是有一口，
能分给大家就好了。`,
        ]
      case 2:
        return [
          'farmer',
          'seed',
          `这粒小小的种子，
能长出一桌饭吗？`,
        ]
      case 3:
        return [
          'farmer',
          'seed',
          e.runtime.farm.wait === '缺光'
            ? `土已经湿了，
小苗还是冷得抬不起头。`
            : `你听，田里的土
渴得裂开了。`,
        ]
      case 4:
        return [
          e.runtime.farm.carrier || 'braids',
          'bowl',
          `碗在这头，水却没能
跟我一起回来。`,
        ]
      case 5:
        return [
          d,
          'wheel',
          a
            ? '连粮袋的底儿都湿透了。'
            : `两岸都有车辙，
中间这段路呢？`,
        ]
      case 6:
        return [
          d,
          'lamp',
          `我看得见脚边，
却看不清前面的路。`,
        ]
      case 7:
        return [
          'artisan',
          'hammer',
          `门做好了。可大家
怎么都挤在门外？`,
        ]
      case 8:
        return [
          'farmer',
          'seed',
          `这边的苗还渴着，
那边的粮袋却湿了。`,
        ]
    }
  }
  return (e, a, d, S, M) => {
    const s = e.runtime,
      w = e.prayer === 1,
      T =
        !a &&
        e.prayer > 0 &&
        (!d || d === 'wish') &&
        !s.giftInHand &&
        !e.gifts.length &&
        e.night.invited < 0 &&
        (!w || (s.ritual.placed && e.eaten === 0)) &&
        !f.returning &&
        !f.seated &&
        (f.visit?.state.place ?? -1) < 0 &&
        !f.visit?.state.travel &&
        eo('postmarks').hidden,
      o = T && (w ? M >= 32 : e.tick - s.lastPrayer >= 245) && (e.replay < 0 || e.tick - e.replay > 165)
    if (!(T && (o || (d === 'wish' && !S))))
      return (
        n2 &&
          ((n2 = false),
          (u = m = ''),
          r.removeAttribute('aria-describedby'),
          r.removeAttribute('aria-label'),
          delete r.dataset.folio,
          l()),
        false
      )
    const b = [
      e.prayer,
      s.lastPrayer,
      e.on,
      s.farm.wait,
      e.cart.driver,
      s.farm.carrier,
      s.closed,
      !!o,
    ].join('/')
    if (u !== b) {
      u = b
      const [g, k, q] = x(e),
        L = T1[g] + '的心愿',
        C = o ? '心愿' : w ? '听听黄帽子' : Kg(e)[0]
      r.dataset.folio = o ? 'quiet' : 'new'
      r.setAttribute('aria-label', C + ' · ' + L)
      r.setAttribute('aria-describedby', 'wishStory')
      t.classList.toggle('dusk', !e.on)
      t.setAttribute('aria-label', '走近听听' + L)
      t.querySelector('strong').textContent = L
      t.querySelector('.say').textContent = '「' + q + '」'
      const A = g + k + e.on
      m !== A &&
        ((t.firstChild.innerHTML = pictureAtWork(g, k, !e.on)
          .replaceAll('windowHills', 'wishHills')
          .replaceAll('almanacSky', 'wishSky')),
        (m = A))
      c && v()
      !n2 && (i || r.matches(':focus-visible')) && y()
      n2 = true
    }
    return o
  }
}
const returnToVillage = Object.assign(
  (o, c, t) => {
    const l = Math.hypot(o.focus.x - c.focus.x, o.focus.z - c.focus.z),
      M = Math.max(1.24 + 0.72 * cl(l, 4, 29), 0.87 + 0.0126 * Math.abs(qg(o.yaw)))
    if (t >= M) return { done: true, frame: c }
    const a = t / M,
      u = cl(a, 0.07, 1),
      f = cl(a, 0.025, 0.975),
      m = Math.max(o.zoom, c.zoom, Math.min(83, l * 2.04)),
      n2 = cl(a, 0, 0.57),
      s = cl(a, 0.53, 1),
      i = Math.exp(
        Math.log(o.zoom) + (Math.log(m) - Math.log(o.zoom)) * n2 + (Math.log(c.zoom) - Math.log(m)) * s,
      ),
      g = Math.max(o.pitch, 54),
      h = Zg(o, c, u)
    h.yaw = qg(o.yaw + qg(c.yaw - o.yaw) * f)
    h.zoom = i
    h.pitch = o.pitch + (g - o.pitch) * n2 + (c.pitch - g) * s
    return { done: false, frame: h }
  },
  { far: (o) => Math.hypot(o.focus.x, o.focus.z) > 11 || Math.abs(o.yaw) > 75 || o.zoom > 63 },
)
var cc = (n2) => document.getElementById(n2)
var al = { turn: 0, tilt: 0, blink: 0 }
var E1 = (n2) => document.getElementById(n2)
var cl = (n2, e, t) => ((n2 = Math.min(1, Math.max(0, (n2 - e) / (t - e)))), n2 * n2 * (3 - 2 * n2))
var { PI: lc, sin: ba, cos: ld, atan2: $g, sqrt: I4 } = Math
var { clamp: ul, smoothstep: Pi, lerp: ud } = THREE.MathUtils
var tn = (...n2) => new THREE.Vector3(...n2)
var gP = tn(1, 0, 0)
var fd = tn(0, 1, 0)
var xP = tn(0, 0, 1)
var ll = lc * 0.5
var { sin: ef, cos: tx, PI: I1, sqrt: ox, atan2: MP } = Math
var { clamp: Ns, lerp: nx, smoothstep: ix, euclideanModulo: _P } = THREE.MathUtils
var vi = (...n2) => new THREE.Vector3(...n2)
var rx = vi(1, 0, 0)
var z4 = vi(0, 1, 0)
var wP = vi(0, 0, 1)
var ax = Math.PI * 2
var W4 = 831
var hl = () => (W4 = (Math.imul(W4, 1664525) + 1013904223) >>> 0) / 4294967296
var CP = EP()
var q4 = { value: 0 }
var PP = `
uniform sampler2D fibers;
uniform float slowTime;
float nap(vec2 p){return texture2D(fibers,p/256.).r;}
float oval(vec2 q, vec2 c,vec2 dia){return length((q-c)/dia);}
`
var RP = `
vec2 w=tablePos.xz;
float macro=nap(w*.55);
vec2 v=vec2(w.x,w.y+.11*sin(.58*w.x+sin(w.y*.79))+.13*macro);
float drag=nap(v*vec2(.62,4.5));
float threads=nap(v*vec2(2.5,47.));
float n=nap(w*41.);
float band=sin(v.y*38.+4.*drag);
float striae=.74+.13*drag+.12*threads+.025*band+.09*n;
float cloud=nap(.31*w+.7);
vec3 timber=vec3(.76,.685,.64)*striae*(.965+.09*cloud);
float green=oval(w,vec2(-1.65,-5.19),vec2(5.29,2.46));
green=min(green,oval(w,vec2(2.8,-4.82),vec2(2.62,2.01)));
green=min(green,oval(w,vec2(-6.32,-1.16),vec2(2.93,2.12)));
green=min(green,oval(w,vec2(-1.72,-1.96),vec2(4.55,1.83)));
green=min(green,oval(w,vec2(-2.11,2.89),vec2(4.18,2.39)));
green=min(green,oval(w,vec2(7.36,-3.89),vec2(2.77,1.11)));
float flock=nap(2.65*w),edge=green+.125*(macro-.5)+.085*(flock-.5)+.02*(n-.5);
float soil=1.-smoothstep(.963,1.012,edge);
vec3 grass=mix(vec3(.23,.69,.324),vec3(.53,1.24,.66),.17+.46*cloud+.22*flock+.14*n);
grass*=.86+.23*n+.076*nap(16.*w);
grass*=.84+.16*(1.-smoothstep(.78,.993,edge));
vec3 field=mix(timber,grass,soil);
field*=1.-.24*exp(-abs(edge-1.014)*42.);
float shade=1.-.23*smoothstep(7.,20.,length(w*vec2(.87,1.3)));
float sunPatch=smoothstep(.29,.82,nap(w*.205)+.19*(macro-.5));
field*=shade*(.945+.086*sunPatch);
outgoingLight*=mix(vec3(.86,.79,.72),field,smoothstep(-.05,.0,tablePos.y));
`
  .replace('float shade=', 'float edgeShade=')
  .replace('field*=shade', 'field*=edgeShade')
var IP = `
vec2 w=tablePos.xz;
float ripple=nap(w*1.35+slowTime*vec2(.19,.11));
float r=nap(w*vec2(1.08,4.)+vec2(ripple,.17*slowTime));
float fine=nap(w*vec2(3.2,16.)+vec2(.1*slowTime,.7*ripple));
float sparkle=smoothstep(.739,.98,.53*fine+.47*r);
float sheen=.79+.14*ripple+.07*fine;
outgoingLight*=sheen*vec3(1.1,.98,.98);
outgoingLight+=vec3(.33,.49,.51)*(sparkle+.08*ripple);
`
var j4
function finishWood(n2) {
  let e = n2.getObjectByName('desk')
  X4(e, RP, 'wood')
  X4(n2.getObjectByName('channel · static water'), IP, 'pool')
  zP(n2)
  j4 = LP(n2)
}
var { lerp: dl, smoothstep: to } = THREE.MathUtils
var animateWafer
var pl = Math.PI / 2
var { smoothstep: q1 } = THREE.MathUtils
var { sin: dF, PI: pF } = Math
var Ro = (...n2) => new THREE.Vector3(...n2)
var j1 = Ro(1, 0, 0)
var Mx = Ro(0, 1, 0)
var yM = Ro(0, 0, 1)
var { sin: _x, cos: gF, PI: Y1, sqrt: KP } = Math
var { smoothstep: ZP } = THREE.MathUtils
var { atan2: Sx, sin: JP, cos: _M, hypot: MM, PI: $P } = Math
var { smoothstep: Z1 } = THREE.MathUtils
var An = (...n2) => new THREE.Vector3(...n2)
var Ar = An(1, 0, 0)
var bd = An(0, 1, 0)
var SM = An(0, 0, 1)
var { sin: Io, cos: Ax, PI: Ta, sqrt: AM, hypot: QP } = Math
var { smoothstep: Er, lerp: dc, clamp: Aa } = THREE.MathUtils
var { min: sf, max: yl, sin: PM, cos: Px, PI: eR } = Math
var { smoothstep: $1 } = THREE.MathUtils
var ro = 24
var tR = [
  [0.101, -0.07],
  [0.14, -0.053],
  [0.179, 0.014],
  [0.207, 0.105],
]
var rs = (...n2) => new THREE.Vector3(...n2)
var Rx = 1.26
var zM = LM()
var DM = zM.capacity(Rx)
var zo = (...n2) => new THREE.Vector3(...n2)
var im = () => new THREE.Quaternion()
var Q1 = zo(1, 0, 0)
var bl = zo(0, 1, 0)
var iR = zo(0, 0, 1)
var { sin: af, cos: em, PI: vl, sqrt: nm } = Math
var { lerp: UM, clamp: Ix, smoothstep: tm } = THREE.MathUtils
var Lo = (n2, e) => im().setFromAxisAngle(n2, e)
var FM = Lo(bl, vl / 2)
var sR = zo(0, 0.522, 0.368)
var cR = pi.map((n2, e) => aR(e))
var { PI: sm, sin: rm, cos: om, atan2: lR } = Math
var { smoothstep: Do } = THREE.MathUtils
var MR = { x: -2.68, z: -3.47 }
var o_ = [sc.braids, { x: -3.38, z: -3.47 }, { x: -2.12, z: -3.89 }]
var c_ = [
  { center: MR, radius: 0.66 },
  { center: Lt, radius: 0.74 },
  { center: locations.altar, radius: 0.845 },
]
var _R = [...c_, { center: sc.driver, radius: 0.68 }]
var wR = [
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
var AR = { x: locations.altar.x, z: -2.245 }
var Sd = { x: -0.8, z: 1.6 }
var h_ = ['granary', 'station']
var PR = (n2) => {
  let e = n2 === 'station' ? 2.45 : -4.6
  return { x: e, z: Sd.z - Math.sqrt(36 - (e - Sd.x) ** 2) }
}
var d_ = (n2, e) => {
  let t = n2.night[e].pose
  return { x: t.x + 0.69, z: t.z + 1.73 }
}
var l3 = (n2, e, t) => {
  let i = Math.max(0, Math.min(1, (t - n2) / (e - n2)))
  return i * i * (3 - 2 * i)
}
var Fs = [-1, 1]
var uf = 16762254
var d3 = 16377535
var DR = 5845285
var x_ = 15575605
var ln = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })
var kR = {
  child: [9536100, d3, 7421734, 7751727],
  farmer: [8422216, d3, 11955256, 6767652],
  driver: [3753320, 4675720, 5663109, 11426616],
  artisan: [13595709, 13595709, 7364952, 7619886],
  braids: [8757159, 8757159, 6570027, 15390380],
  bun: [11166579, 11166579, 5784896, 7288901],
}
var NR = new THREE.SphereGeometry(1, 12, 8)
var UR = new THREE.MeshStandardMaterial({ roughness: 0.94 })
var u3 = new THREE.Vector3()
var FR = new THREE.Vector3()
var f3 = new THREE.Vector3()
var h3 = new THREE.Quaternion()
var OR = new THREE.Matrix4()
var BR = new THREE.Color()
var VR = new THREE.Vector3(0, 1, 0)
var lm = class {
  mesh = new THREE.InstancedMesh(NR, UR, 20)
  constructor() {
    this.mesh.name = 'Joints'
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 1.35)
  }
  add(e, t, i, r) {
    let o = this.mesh.count++
    this.mesh.setMatrixAt(o, OR.compose(u3, h3, FR.set(t, i, r)))
    this.mesh.setColorAt(o, BR.setHex(e))
  }
  oval(e, t, i, r = i, o = i) {
    u3.copy(t)
    h3.identity()
    this.add(e, i, r, o)
  }
  segment(e, t, i, r) {
    u3.lerpVectors(t, i, 0.5)
    f3.subVectors(i, t)
    let o = f3.length()
    h3.setFromUnitVectors(VR, f3.normalize())
    this.add(e, r, o * 0.5 + r * 0.62, r)
  }
  finish() {
    this.mesh.instanceMatrix.needsUpdate = true
    this.mesh.instanceColor.needsUpdate = true
  }
}
var v_ = new Uint8Array(1024 * 4).fill(255)
for (let n2 = 0; n2 < 1024; n2++) {
  let e = Math.hypot((n2 % 32) - 15.5, Math.floor(n2 / 32) - 15.5) / 16
  v_[n2 * 4 + 3] = 255 * Math.pow(Math.max(0, 1 - e * e), 3)
}
var um = new THREE.DataTexture(v_, 32, 32)
um.magFilter = THREE.LinearFilter
um.needsUpdate = true
var GR = new THREE.MeshBasicMaterial({
  map: um,
  transparent: true,
  depthWrite: false,
  color: 4333331,
  opacity: 0.52,
})
var g3 = new THREE.Vector3(locations.altar.x, 0.389, -locations.altar.z)
var { cos: m3, sin: Os, PI: Sl } = Math
var { smoothstep: lr, lerp: HR } = THREE.MathUtils
var __ = (n2, e) => 1 - lr(Math.abs(n2 - e), 0, 0.134)
var WR = { child: 0, braids: 0.23, farmer: 0.41, bun: 0.59, artisan: 0.78, driver: 0.94 }
var Ad = 0.66
var Ed = -0.41
var dm = 0.435
var df = 0.185
var { sin: ss, cos: pf, PI: as } = Math
var rn = THREE.MathUtils.smoothstep
var Cd = THREE.MathUtils.lerp
var T_ = 2471886
var YR = XR()
var KR = qR()
var ZR = jR()
var b3 = new ClayBuilder()
b3.ball(16761165, 0, 0, 0, 0.068, 0.043, 0.047)
b3.ball(13860643, 0.037, 0.026, 0, 0.043, 0.016, 0.019)
var y3 = b3.mesh('Seed', ln)
var v3 = new ClayBuilder()
v3.ball(10178599, 0, 0, 0, 0.095, 0.069, 0.081)
v3.ball(12023874, -0.043, 0.043, 0.022, 0.055)
var JR = v3.mesh('Dry soil', ln)
var M3 = new ClayBuilder()
M3.cylinder(T_, 0, 0, 0, 1, 1, 6e-3, 24)
M3.ring(10090748, 0, 3e-3, 0, 0.95, 0.034)
var $R = M3.mesh('Bowl water', ln, false)
var QR = new THREE.MeshStandardMaterial({ color: T_, roughness: 0.4, emissive: 610917 })
var eI = new THREE.TubeGeometry(
  new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(),
    new THREE.Vector3(0.176, -0.16, 0),
    new THREE.Vector3(0.247, -1, 0),
  ),
  9,
  0.038,
  7,
  false,
)
var tI = new THREE.TorusGeometry(0.23, 0.013, 5, 24)
var nI = new THREE.MeshBasicMaterial({ color: 11926271 })
var gf
function Bs(n2, e = 16758347) {
  if (!gf) {
    let r = new Uint8Array(9216)
    for (let o = 0; o < 48; o++)
      for (let s = 0; s < 48; s++) {
        let a = (o * 48 + s) * 4,
          c = Math.hypot((s + 0.5) / 48 - 0.5, (o + 0.5) / 48 - 0.5) * 2
        r[a] = r[a + 1] = r[a + 2] = 255
        r[a + 3] = Math.floor(218 * Math.pow(Math.max(0, 1 - c), 2.4))
      }
    gf = new THREE.DataTexture(r, 48, 48)
    gf.magFilter = gf.minFilter = THREE.LinearFilter
    gf.needsUpdate = true
  }
  let t = new THREE.Sprite(
    new THREE.SpriteMaterial({
      color: e,
      map: gf,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  )
  t.scale.setScalar(n2)
  t.name = 'lamplight'
  t.raycast = () => {}
  return t
}
var w3 = { pencil: [8, 0.3, 1.1], eraser: [1.6, 0.2, 1.4], cookie: [0.64, 0.15, 0.54] }
var ur = [-1, 1]
var { sin: Ki, cos: yf, PI: pm } = Math
var Bi = THREE.MathUtils.smoothstep
var cs = THREE.MathUtils.lerp
var bI = THREE.MathUtils.clamp
var vI = new THREE.Vector3(0, 1, 0)
var _I = MI()
var { sin: Vs, cos: gm, PI: vf } = Math
var En = THREE.MathUtils.smoothstep
var Ea = THREE.MathUtils.clamp
var E3 = THREE.MathUtils.lerp
var mm = (n2) => Math.atan2(Vs(n2), gm(n2))
var C3 = (n2, e, t) => 1 - En(Math.abs(n2 - e), 0, t)
var Tl = wI()
var { sin: Gn, cos: ls, PI: us } = Math
var hn = THREE.MathUtils.smoothstep
var Mf = (n2) => THREE.MathUtils.clamp(n2, 0, 1)
var Gs = () => new THREE.Vector3()
const Cradle = { view: null, shape: null, bodies: {}, epoch: 0, veil: null }
var Pd = 4
var { sin: Rd, cos: P3 } = Math
var sw = { x: -2.68, z: -3.47 }
var _f = 3.8
var xm = 0.19
var Zi = 1.558
var R3 = 2471886
var Al = 32
var GI = new THREE.Color(5809470)
var HI = new THREE.Color(9546052)
var WI = new THREE.Color(15112741)
var wf = [
  [-0.67, 0.82],
  [0.04, 0.79],
  [0.67, 0.76],
  [-0.65, -0.17],
  [0.66, -0.14],
  [-0.06, -0.11],
  [-0.63, -0.9],
  [0.05, -0.88],
  [0.67, -0.92],
]
var Id = (n2) => ((n2 = Math.max(0, Math.min(1, n2))), n2 * n2 * (3 - 2 * n2))
var xc = (n2, e, t, i, r, o = 35) => ({
  focus: { x: n2.x, z: n2.z },
  y: e,
  zoom: t,
  yaw: i,
  pitch: r,
  fov: o,
})
var El = (n2, e, t = 0.5) => ({ x: n2.x + (e.x - n2.x) * t, z: n2.z + (e.z - n2.z) * t })
const CarvingVisit = { step: -1 }
var yc = (n2) => pi.includes(n2)
var ym = THREE.MathUtils.degToRad
var ZI = { target: null, y: 0 }
var DeskCamera = class {
  constructor(t, a = false) {
    this.scene = t
    this.compare32 = a
    this.resize()
    this.sync()
  }
  scene
  compare32
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120)
  ray = new THREE.Raycaster()
  plane = new THREE.Plane(new THREE.Vector3(0, 1, 0))
  p = new THREE.Vector3()
  ndc = new THREE.Vector2()
  yaw = 0
  pitch = 38
  target = { x: 0.45, z: 0.45 }
  focus = { ...this.target }
  y = 0.35
  zoom = 32
  wanted = 32
  home = true
  roll = null
  returning = null
  framed = false
  settle(t) {
    this.lensDetail = false
    this.take(t)
    this.framed = true
  }
  seated = false
  calm = false
  subframe = 0
  arrival = null
  stride = null
  sight = null
  track(t, a) {
    const i = this.follow
    if (!i) {
      this.stride = this.sight = null
      return
    }
    const h = this.subject?.(i),
      e = t.people[i],
      o = h?.x ?? e.x,
      r = h?.z ?? e.z,
      n2 = (t.tick + this.subframe) / 20
    let s = this.stride
    ;(!s || s.id !== i || n2 < s.t || n2 - s.t > 0.32 || Math.hypot(s.x - o, s.z - r) > 1.1) &&
      (s = this.stride = { id: i, x: o, z: r, t: n2, dx: 0, dz: 0, ax: 0, az: 0, travel: 0, still: 0 })
    const l = n2 - s.t,
      f = o - s.x,
      c = r - s.z,
      m = Math.hypot(f, c)
    if (l > 1e-6)
      if (((s.t = n2), (s.x = o), (s.z = r), m > l * 0.12)) {
        const w = f / m,
          x = c / m
        w * s.ax + x * s.az < 0.56 && ((s.travel = 0), (s.ax = w), (s.az = x))
        const E = 1 - Math.exp(-12 * l)
        s.travel += l
        s.still = 0
        s.ax += (w - s.ax) * E
        s.az += (x - s.az) * E
        s.travel >= 0.24 && ((s.dx = s.ax), (s.dz = s.az))
      } else (s.still += l) > 0.16 && (s.travel = s.ax = s.az = s.dx = s.dz = 0)
    const d = ym(this.arrival?.yaw ?? this.yaw),
      p = Math.cos(d),
      u = Math.sin(d),
      z = s.dz * p - s.dx * u,
      g = s.dx * p + s.dz * u,
      H = THREE.MathUtils.clamp(Math.min(this.zoom, this.wanted) * 0.132, 0.48, 1),
      y = this.calm ? 0 : H * Math.min(0.5, 0.29 * this.camera.aspect),
      M = y * g,
      v = y * z * 0.29,
      b = 1 - Math.exp(-a * 5.75)
    s.a = (s.a ?? 0) + (M * p - v * u - (s.a ?? 0)) * b
    s.b = (s.b ?? 0) + (M * u + v * p - (s.b ?? 0)) * b
    const k = THREE.MathUtils.clamp(h?.h ?? gi(t, { x: o, z: r }), -0.3, 1.25),
      j =
        (i === 'child' ? 0.435 : 0.525) * (0.77 + 0.23 * THREE.MathUtils.smoothstep(this.zoom, 3.8, 6.4))
    this.sight = { x: o + s.a, z: r + s.b, y: k + j, foot: { x: o, z: r, h: k } }
    cartView(this, t, i, h, s, this.sight, a)
  }
  arrivalFrame(t, a) {
    let i = this.arrival
    if (!i || !this.follow) return false
    let h = this.sight,
      e = i.from,
      o = this.calm ? 1 : Math.min(1, (i.age += a) / i.length),
      r = o * o * (3 - 2 * o),
      distance = cartDistance(this),
      n2 = e.zoom * Math.pow(distance / e.zoom, r),
      s = Math.abs(distance - e.zoom) < 1e-3 ? r : (n2 - e.zoom) / (distance - e.zoom),
      l = (d, p, u = r) => d + (p - d) * u,
      f = Math.sin(Math.PI * r) ** 2,
      c = Math.hypot(e.focus.x - h.x, e.focus.z - h.z),
      m = f * Math.min(6, Math.max(0, c - 3) * 0.48)
    this.focus = { x: l(e.focus.x, h.x, s), z: l(e.focus.z, h.z, s) }
    this.target = { x: h.x, z: h.z }
    this.zoom = n2 + m
    this.pitch = l(e.pitch, i.pitch) + m * 1.4
    this.yaw = qg(e.yaw + qg(i.yaw - e.yaw) * r)
    this.y = l(e.y, h.y)
    this.camera.fov = l(e.fov, 30)
    this.camera.updateProjectionMatrix()
    o >= 1 && (this.arrival = null)
    this.sync()
    return true
  }
  beginReview() {
    this.stop()
    this.returning = null
    this.seated = false
    this.roll = this.frame()
  }
  interrupt(t = true) {
    this.roll = null
    this.returning = null
    this.seated = t && this.zoom < 9
    this.stop()
  }
  frame() {
    return {
      focus: { ...this.focus },
      y: this.y,
      zoom: this.zoom,
      yaw: this.yaw,
      pitch: this.pitch,
      fov: this.camera.fov,
    }
  }
  take(t) {
    this.lensMoving = false
    this.focus = { ...t.focus }
    this.target = { ...t.focus }
    this.y = t.y
    this.zoom = this.wanted = t.zoom
    this.yaw = t.yaw
    this.pitch = t.pitch
    this.camera.fov !== t.fov && ((this.camera.fov = t.fov), this.camera.updateProjectionMatrix())
    this.sync()
  }
  overview() {
    return { focus: { x: 0.45, z: 0.45 }, y: 0.35, zoom: this.maxZoom(), yaw: 0, pitch: 38, fov: 30 }
  }
  rootTargets = []
  lastPickFrame = -1
  frames = 0
  follow = null
  bookmark() {
    return {
      stars: this.visit?.book.read() ?? 0,
      peek: this.visit?.save() ?? null,
      frame: this.frame(),
      target: { ...this.target },
      wanted: this.wanted,
      home: this.atTable(),
      follow: this.follow,
      framed: this.framed,
      lensDetail: !!this.lensDetail,
      lensMoving: !!this.lensMoving,
      seated: this.seated,
      roll: this.roll,
      returning: this.returning,
      flight: this.flight?.() ?? null,
      arrival: this.arrival,
    }
  }
  restore(t) {
    this.stride = this.sight = null
    this.take(t.frame)
    this.framed = t.framed
    this.lensDetail = t.lensDetail === true
    this.lensMoving = t.lensMoving === true
    this.follow = t.follow
    this.home = t.home
    this.target = { ...t.target }
    this.wanted = t.wanted
    this.seated = t.seated
    this.roll = t.roll
    this.returning = t.returning
    this.arrival = t.follow ? t.arrival : null
    t.home && this.reset(true)
    this.visit?.book.restore(t.stars)
    this.visit?.restore(t.peek)
  }
  attend(t) {
    this.interrupt()
    this.seated = false
    this.target = { ...t }
    this.wanted = 17.5
    this.yaw = 0
    this.pitch = 44
  }
  maxZoom() {
    return this.compare32 ? 32 : THREE.MathUtils.clamp(55.5 / this.camera.aspect, 32, 155)
  }
  portW = 0
  portH = 0
  viewportChanged() {
    return this.portW !== innerWidth || this.portH !== innerHeight
  }
  atTable() {
    return (
      this.home ||
      (!this.follow &&
        !this.returning &&
        !this.seated &&
        !this.framed &&
        !this.roll &&
        !this.flight?.() &&
        this.yaw === 0 &&
        this.pitch === 38 &&
        this.camera.fov === 30 &&
        Math.abs(this.y - 0.35) < 1e-4 &&
        Math.abs(this.zoom - this.maxZoom()) < 1e-4 &&
        Math.abs(this.wanted - this.maxZoom()) < 1e-4 &&
        Math.hypot(
          this.focus.x - 0.45,
          this.focus.z - 0.45,
          this.target.x - 0.45,
          this.target.z - 0.45,
        ) < 1e-4)
    )
  }
  resize() {
    const t =
        this.seated &&
        this.seatAnchor &&
        !this.returning &&
        !this.follow &&
        !this.roll &&
        endOfTable(this.seatAnchor, this.camera.aspect),
      a =
        t &&
        this.yaw === t.yaw &&
        this.camera.fov === t.fov &&
        Math.abs(this.pitch - t.pitch) +
          Math.abs(this.zoom - t.zoom) +
          Math.abs(this.wanted - t.zoom) +
          Math.hypot(this.focus.x - t.focus.x, this.focus.z - t.focus.z) +
          Math.hypot(this.target.x - t.focus.x, this.target.z - t.focus.z) <
          1e-4
    if (
      ((this.portW = innerWidth),
      (this.portH = innerHeight),
      (this.home = this.atTable()),
      (this.camera.aspect = innerWidth / innerHeight),
      this.camera.updateProjectionMatrix(),
      a)
    ) {
      this.take(endOfTable(this.seatAnchor, this.camera.aspect))
      return
    }
    this.home && (this.wanted = this.zoom = this.maxZoom())
    this.sync()
    this.study?.reframe()
  }
  reset(t = false) {
    if (
      (this.visit?.release(),
      (this.lensMoving = false),
      (this.framed = false),
      (this.arrival = null),
      !t && !this.calm)
    ) {
      this.stop()
      this.seated = false
      this.roll = null
      this.returning = { from: this.frame(), elapsed: 0 }
      return
    }
    t = true
    this.roll = null
    this.seated = false
    this.returning = null
    this.camera.fov = 30
    this.camera.updateProjectionMatrix()
    this.home = true
    this.follow = null
    this.yaw = 0
    this.pitch = 38
    this.target = { x: 0.45, z: 0.45 }
    this.wanted = this.maxZoom()
    t && ((this.focus = { ...this.target }), (this.y = 0.35), (this.zoom = this.wanted))
    this.sync()
  }
  stop() {
    this.visit?.release()
    this.lensMoving = false
    this.framed = false
    this.arrival = null
    this.returning = null
    this.follow = null
    this.home = false
    this.target = { ...this.focus }
    this.wanted = this.zoom
  }
  toggle(t, a = false) {
    if ((this.visit?.release(), (this.lensMoving = false), (this.framed = false), this.follow === t)) {
      this.stop()
      return
    }
    this.returning = null
    this.seated = false
    this.home = false
    this.stride = this.sight = null
    this.follow = t
    this.wanted = a ? 7.1 : 8.4
    this.arrival = {
      from: this.frame(),
      age: 0,
      length: Math.min(0.98, 0.61 + 0.18 * Math.abs(Math.log(this.zoom / this.wanted))),
      yaw:
        (a && Math.abs(this.yaw) <= 60) || Math.abs(this.yaw) < 0.01
          ? ({ farmer: 43, driver: 37, braids: -12, artisan: 23, bun: -17, child: 0 }[t] ?? 0)
          : this.yaw,
      pitch: a ? 30 : Math.max(30, this.pitch),
    }
  }
  spin(t, a) {
    this.visit?.release()
    this.arrival = null
    this.home = false
    this.yaw = THREE.MathUtils.euclideanModulo(this.yaw - t * 0.19 + 180, 360) - 180
    this.returning = null
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + a * 0.16,
      Math.min(this.pitch, this.seated ? 3 : 28),
      78,
    )
    const i = this.outside
    if (
      i &&
      i.target === this.target &&
      this.wanted === i.limit &&
      Math.abs(this.zoom - i.limit) < 0.04 &&
      this.atSurvey()
    ) {
      this.pitch = this.study?.floor(i, this.yaw, this.pitch) ?? this.pitch
      const h = (this.y - i.h) / Math.tan(ym(this.pitch)),
        e = ym(this.yaw)
      i.pitch = this.pitch
      i.yaw = this.yaw
      this.target.x = this.focus.x = i.fx = THREE.MathUtils.clamp(i.u + h * Math.sin(e), -38, 38)
      this.target.z = this.focus.z = i.fz = THREE.MathUtils.clamp(i.v - h * Math.cos(e), -33, 33)
    } else this.outside = null
    this.sync()
  }
  pan(t, a, i, h) {
    if ((this.visit?.release(), this.framed && this.pitch < 14)) {
      let f = ym(this.yaw),
        c = (2 * this.zoom * Math.tan(ym(this.camera.fov * 0.5))) / innerHeight,
        m = (t - i) * c,
        d = (h - a) * c
      this.focus.x = THREE.MathUtils.clamp(this.focus.x + m * Math.cos(f) - d * Math.sin(f), -17, 17)
      this.focus.z = THREE.MathUtils.clamp(this.focus.z + d * Math.cos(f) + m * Math.sin(f), -11, 11)
      this.target = { ...this.focus }
      this.sync()
      return
    }
    let e = this.ground(t, a),
      o = this.ground(i, h),
      r = this.framed,
      n2 = this.atSurvey(),
      s = n2 ? Math.max(32, Math.abs(this.focus.x)) : 17,
      l = n2 ? Math.max(27, Math.abs(this.focus.z)) : 11
    this.stop()
    this.framed = r
    this.focus.x = THREE.MathUtils.clamp(this.focus.x + e.x - o.x, -s, s)
    this.focus.z = THREE.MathUtils.clamp(this.focus.z + e.z - o.z, -l, l)
    this.target = { ...this.focus }
    this.sync()
  }
  atSurvey() {
    return (
      this.framed &&
      !this.seated &&
      !this.follow &&
      this.pitch >= 27 &&
      Math.abs(this.y - 0.48) < 1e-6 &&
      this.surveyFit != null
    )
  }
  holdObject() {
    if (this.atTable()) return
    const t = this.atSurvey()
    this.stop()
    t && (this.framed = true)
  }
  zoomStep(t, a) {
    if (!this.lensMoving || this.follow || this.seated) return a
    const i = Math.log(this.wanted / this.zoom)
    if (Math.abs(i) < 1e-4) return ((this.lensMoving = false), a)
    const h = Math.min(a, (4.5 * t) / Math.abs(i))
    return Math.expm1(i * h) / Math.expm1(i)
  }
  wheel(t, a, i) {
    if ((this.visit?.release(), !t || !Number.isFinite(t))) return
    const h = this.atSurvey()
    if (
      (!h && this.zoom >= 52.5 && this.framed && (this.framed = false),
      (this.arrival = null),
      (this.home = false),
      (this.returning = null),
      this.seated && t > 0)
    ) {
      this.seated = false
      this.returning = { from: this.frame(), elapsed: 0 }
      return
    }
    const e = h ? this.surveyFit(this.yaw, this.pitch) : this.maxZoom(),
      o = this.ground(a, i, this.y),
      r = this.ground(a, i, 0),
      n2 = Math.abs(r.x) <= 19 && Math.abs(r.z) <= 13,
      s = h && roomDetail(this, a, i, n2, t < 0),
      l = this.seated ? 1 : this.follow ? 3.8 : s ? s.limit : Math.min(h && !n2 ? 16 : 9, this.wanted),
      f = h && t > 0 ? e : Math.max(e, this.wanted)
    let c = THREE.MathUtils.clamp(this.wanted * Math.pow(0.85, -t), l, f)
    const m = h && t > 0 && c >= e - 1e-5
    if ((m && (c = e), !this.follow)) {
      const p = n2 || (h && Math.abs(o.x) < 39 && Math.abs(o.z) < 34) ? (this.wanted - c) / this.zoom : 0
      let u = this.target.x + (o.x - this.focus.x) * p,
        z = this.target.z + (o.z - this.focus.z) * p
      if (h && t > 0) {
        const g = m ? 0 : Math.min(1, (e - c) / Math.max(1e-3, e - this.wanted))
        u = this.target.x * g
        z = this.target.z * g
      } else if (s) {
        const g = (this.wanted - c) / Math.max(1e-5, this.wanted - s.limit)
        u = THREE.MathUtils.lerp(this.target.x, s.fx, g)
        z = THREE.MathUtils.lerp(this.target.z, s.fz, g)
      }
      this.outside = s && !m ? Object.assign(s, { target: this.target, zoom: c }) : null
      this.target.x = THREE.MathUtils.clamp(u, h ? -38 : -17, h ? 38 : 17)
      this.target.z = THREE.MathUtils.clamp(z, h ? -33 : -11, h ? 33 : 11)
    }
    this.lensDetail = h && !m
    this.lensMoving = !this.follow && !this.seated
    this.wanted = c
  }
  nearHands = 0
  frameHands(t, a) {
    const i = t && this.follow === t && !this.calm ? 0.248 * (1 - hn(this.zoom, 4, 8.4)) : 0
    railRaise(this, i, a)
  }
  sync() {
    let t = ym(this.yaw),
      a = ym(this.pitch),
      i = this.zoom * Math.cos(a),
      h = this.zoom > 25 ? 2.5 : this.zoom > 11 ? 0.5 : 0.1,
      e = Math.max(120, this.zoom + 68)
    ;(this.camera.near !== h || this.camera.far !== e) &&
      ((this.camera.near = h), (this.camera.far = e), this.camera.updateProjectionMatrix())
    this.camera.position.set(
      this.focus.x + i * Math.sin(t),
      this.y + this.nearHands + this.zoom * Math.sin(a),
      -this.focus.z + i * Math.cos(t),
    )
    this.camera.lookAt(this.focus.x, this.y + this.nearHands, -this.focus.z)
    this.camera.updateMatrixWorld()
  }
  update(t, a, i) {
    this.frames++
    let h = t.night
    if (this.roll) {
      h.review < 0
        ? t.tick >= h.taken + h.reviewLength
          ? (this.take(z3(t, this.roll, h.reviewLength, this.camera.aspect)),
            (this.seated = true),
            (this.seatAnchor = { x: t.people.child.x, z: t.people.child.z }),
            (this.roll = null))
          : this.interrupt()
        : this.calm || this.take(z3(t, this.roll, h.review + this.subframe, this.camera.aspect))
      return
    }
    if (i || (this.track(t, a), this.arrivalFrame(t, a))) return
    if (this.cabinetMove?.(a)) return
    if (this.returning) {
      if (this.calm) {
        this.reset(true)
        return
      }
      let r = this.returning,
        n2 = this.overview(),
        s = Math.min(1, (r.elapsed += a) / sd(r.from, n2, 0.6))
      s >= 1 ? this.reset(true) : this.take(ad(r.from, n2, s * s * (3 - 2 * s)))
      return
    }
    if (this.follow) {
      let r = this.sight
      this.target = { x: r.x, z: r.z }
    }
    let e = this.zoomStep(a, 1 - Math.exp(-a * (this.follow ? 7 : 11))),
      o = this.follow ? 1 - Math.exp(-a * 21) : e
    railFocus(this, o, a)
    this.zoom += (cartDistance(this) - this.zoom) * e
    !this.seated &&
      !this.framed &&
      ((this.y += ((this.follow ? this.sight.y : 0.35) - this.y) * e),
      this.pitch < 28 && (this.pitch += (28 - this.pitch) * e),
      this.camera.fov !== 30 &&
        ((this.camera.fov += (30 - this.camera.fov) * e),
        Math.abs(this.camera.fov - 30) < 0.01 && (this.camera.fov = 30),
        this.camera.updateProjectionMatrix()))
    this.sync()
  }
  ground(t, a, i = 0) {
    this.ndc.set((t / innerWidth) * 2 - 1, 1 - (a / innerHeight) * 2)
    this.ray.setFromCamera(this.ndc, this.camera)
    this.plane.constant = -i
    let h = this.ray.ray.intersectPlane(this.plane, this.p)
    return h ? { x: h.x, z: -h.z } : { x: -999, z: -999 }
  }
  project(t, a = 0) {
    this.p.set(t.x, a, -t.z).project(this.camera)
    return { x: (innerWidth * (this.p.x + 1)) / 2, y: (innerHeight * (1 - this.p.y)) / 2 }
  }
  anchors() {
    let t = {}
    this.scene.traverseVisible((a) => {
      let i = a.userData.pick
      if (!i || (!a.userData.anchor && !yc(i))) return
      let h = a.getWorldPosition(new THREE.Vector3())
      ;(yc(i) && (h.y += 0.63), (t[i] = { ...this.project({ x: h.x, z: -h.z }, h.y), height: h.y }))
    })
    return t
  }
  hit(t, a) {
    this.lastPickFrame !== this.frames &&
      ((this.rootTargets.length = 0),
      this.scene.traverseVisible((i) => {
        i.userData.pick && this.rootTargets.push(i)
      }),
      (this.lastPickFrame = this.frames))
    this.ground(t, a)
    for (let i of this.ray.intersectObjects(this.rootTargets, true)) {
      let h = null,
        e,
        o = false
      for (let r = i.object; r; r = r.parent) {
        if (!r.visible) {
          o = true
          break
        }
        h ??= r.userData.pick
        e ??= r.userData.giftIndex
      }
      if (!o && h) return { target: h, giftIndex: e, y: i.point.y }
    }
    return ZI
  }
  inspect() {
    return {
      ...this.frame(),
      follow: this.follow,
      seated: this.seated,
      review: !!this.roll,
      returning: !!this.returning,
    }
  }
}
var vm = (n2) =>
  n2 === 'pencil' || n2 === 'eraser' || n2 === 'ruler' || n2 === 'paper' || n2 === 'cup' || da(n2)
var D3 = (n2) => n2 === 'cookie' || vm(n2) || n2 === 'lamp' || xa(n2) || n2 === 'sun'
var Sf = (n2, e) => n2 >= 0 && e >= 0 && n2 < innerWidth && e < innerHeight
var Tf = () => performance.now()
var k3 = (n2, e, t) => {
  for (let i of [-e, e])
    for (let r of [-t, t]) {
      let o = _t(n2, i, r)
      if (Math.abs(o.x) > 19 || Math.abs(o.z) > 13) return false
    }
  return true
}
var JI = (n2) => k3({ ...n2, angle: 0 }, 0, 0)
var DeskControls = class {
  constructor(t, e, i, s, r, n2, a, h) {
    this.el = t
    this.view = e
    this.ui = i
    this.state = s
    this.command = r
    this.isPaused = n2
    this.pause = a
    this.event = h
    t.oncontextmenu = (o) => o.preventDefault()
    t.addEventListener('pointerdown', this.down)
    t.addEventListener('pointermove', this.move)
    t.addEventListener('pointerup', this.end)
    t.addEventListener('lostpointercapture', this.interrupt)
    t.addEventListener('pointercancel', this.interrupt)
    t.addEventListener('pointerleave', () => {
      ;(this.active?.id === -2 && this.cancel(), this.active || this.hover(-1, -1))
    })
    t.addEventListener('wheel', this.wheel, { passive: false })
    window.addEventListener('keydown', this.space)
    window.addEventListener('keyup', this.space)
  }
  el
  view
  ui
  state
  command
  isPaused
  pause
  event
  active = null
  guide = null
  stamp = null
  turnedAt = -1e4
  grabbedAt = -1e4
  checked = -1
  lastBlank = { x: 0, y: 0, time: -1e3 }
  mouse = { x: -1, y: -1 }
  overAt = 0
  hoverCheck = 0
  taught = /* @__PURE__ */ new Set()
  hint = document.querySelector('#hint')
  progress = document.querySelector('#hold')
  cover = document.getElementById('cover')
  wheelRest = 0
  wheelScale = 5
  get pointing() {
    return this.mouse
  }
  get hoverAge() {
    return Tf() - this.overAt
  }
  known(t) {
    return this.taught.has(t)
  }
  turns() {
    return vm(this.active?.target ?? null)
  }
  quietTransit() {
    !this.active && Sf(this.mouse.x, this.mouse.y) && this.hover(-1, -1)
  }
  isLip(t, e, i) {
    if (i.target !== 'cup') return false
    if (i.y >= 3.58) return true
    const s = this.view.ground(t, e, 3.8)
    return Qe(s, this.state().water.cup) < 1.62
  }
  steadyLip(t, e) {
    if (!t.free || t.aiming) return e
    const i = Math.hypot(t.x - t.cx, t.y0 - t.cy),
      s = So(innerHeight * 0.066, 18, 60)
    if (i >= s || this.state().water.tilting) return ((t.aiming = true), e)
    const r = THREE.MathUtils.smoothstep(i, 0, s)
    return {
      x: THREE.MathUtils.lerp(t.original.x + 1.65 * Math.sin(e.angle), e.x, r),
      z: THREE.MathUtils.lerp(t.original.z - 1.65 * Math.cos(e.angle), e.z, r),
      angle: e.angle,
    }
  }
  cupWords(t, e, i) {
    const s = this.active,
      r = this.guide,
      n2 = t.water,
      a = innerWidth < 550
    if (this.nearStart(s) && !s.aiming)
      return ['pour', '端稳了', a ? '移到落水处' : '移动杯口 · 按住空格倒水', 'water']
    if (n2.tilting && n2.cupLeft) return i
    const h = o4(n2, e.pose),
      o = !!h && h.due >= 1
    if (s.blocked > performance.now()) return ['stop', r.conflict || '杯底放不下', '右键收回', 'warn']
    const l = e.valid ? '轻点放下' : '右键收回'
    return n2.cupLeft
      ? o
        ? ['ok', h.fill < 1 ? '水够了' : r.aim, l, 'good']
        : r.aim === '桌外'
          ? ['stop', '伸出桌沿了', '右键收回', 'warn']
          : ['pour', r.aim, (a ? '按住空格' : FC) + '<i></i>' + l, 'water']
      : ['pour', '水杯空了', l, 'warn']
  }
  pickUp(t, e) {
    if (
      t.button !== 0 ||
      t.crossed ||
      t.lift ||
      e.pointerType === 'touch' ||
      t.lip ||
      !['cookie', 'pencil', 'eraser', 'cap', 'paper', 'ruler', 'sun', 'cup', 'lamp'].includes(t.target)
    )
      return false
    const i = this.state()
    return i.pending || i.water.rulerPending || i.water.held || i.night.review >= 0
      ? false
      : ((t.free = true),
        (t.pointer = t.id),
        (t.id = -2),
        (t.crossed = true),
        (this.grabbedAt = Tf()),
        (this.lastBlank.time = -1e3),
        this.view.holdObject(),
        this.el.toggleAttribute('data-drag', true),
        this.taught.add(t.target),
        xa(t.target) && this.command({ type: 'liftTool', id: t.target }),
        this.preview(t),
        this.event('carry', { target: t.target }),
        true)
  }
  putDown(t) {
    const e = this.active
    return !e?.free || e.id !== -2
      ? false
      : (t.preventDefault(),
        !t.isPrimary || e.pointer !== t.pointerId || t.button !== 0 || this.view.viewportChanged()
          ? (this.cancel(), true)
          : ((e.id = t.pointerId),
            t.isTrusted && this.el.setPointerCapture(t.pointerId),
            this.track(e, t.clientX, t.clientY, t.timeStamp),
            true))
  }
  glide(t, e) {
    return !t.free || t.id !== -2
      ? false
      : (t.pointer !== e.pointerId ||
          (e.buttons || this.view.viewportChanged() || !Sf(e.clientX, e.clientY)
            ? this.cancel()
            : this.track(t, e.clientX, e.clientY, e.timeStamp)),
        true)
  }
  nearStart(t) {
    return Math.hypot(t.x - t.cx, t.y0 - t.cy) < 6 && Math.abs(t.angle - t.original.angle) < 1e-3
  }
  get frozen() {
    return (
      this.active?.button === 0 &&
      !(this.view.follow && this.view.follow === this.active.target && !this.active.crossed)
    )
  }
  hit(t, e) {
    let i = this.view.hit(t, e)
    if (i.target) return i
    let s = Object.entries(this.view.anchors()).filter(
      ([r, n2]) =>
        (yc(r) || r === 'switch' || r === 'altar' || r === 'sun' || r === 'gift') &&
        Math.hypot(t - n2.x, e - n2.y) < 12,
    )
    s.sort(([, r], [, n2]) => Math.hypot(t - r.x, e - r.y) - Math.hypot(t - n2.x, e - n2.y))
    return s.length ? { target: s[0][0], y: s[0][1].height } : i
  }
  hover(t, e) {
    if (this.cover && !this.cover.hidden) return
    this.mouse = { x: t, y: e }
    let i = Sf(t, e) ? this.hit(t, e) : { target: null, giftIndex: void 0 }
    ;(i.target !== this.ui.hover || i.giftIndex !== this.ui.hoverGift) &&
      ((this.overAt = Tf()), (this.hint.hidden = true))
    this.view.visit?.hover(!i.target && Sf(t, e) ? this.view.visit.hit(t, e) : null)
    this.overLip = this.isLip(t, e, i)
    this.ui.hover = i.target
    this.ui.hoverGift = i.giftIndex
    this.el.toggleAttribute('data-grab', D3(i.target) && !this.overLip)
    this.el.toggleAttribute(
      'data-touch',
      i.target ? !D3(i.target) || this.overLip : Sf(t, e) && this.view.kitten?.(t, e),
    )
  }
  tick(t) {
    if (this.isPaused()) return
    let e = this.active
    if (e) {
      if (yc(e.target) && !e.crossed) {
        this.longPress(e, t)
        let i = (t - e.down) / 400
        if (!e.handled && i > 0.22) {
          this.progress.hidden = false
          e.fill = i
        }
      }
      if (e.lift && yc(e.target)) {
        let i = this.view.project(this.state().people[e.target], 0.6)
        Sf(i.x, i.y) || this.cancel()
      }
      e.crossed && this.ui.preview && this.checked !== this.state().tick && this.preview(e)
      return
    }
    t - this.hoverCheck > 100 &&
      Sf(this.mouse.x, this.mouse.y) &&
      ((this.hoverCheck = t), this.hover(this.mouse.x, this.mouse.y))
  }
  longPress(t, e) {
    if (t.crossed || !yc(t.target) || e - t.down < 400) return
    const i = t.target,
      s = this.state(),
      r = s.people[i],
      n2 = this.view.project(r, 0.6),
      a = document.getElementById('greeting'),
      h = () => {
        t.handled = true
        t.lift = false
        this.ui.lifted = null
        this.progress.hidden = true
        this.el.removeAttribute('data-lift')
        this.el.removeAttribute('data-grab')
      }
    if (!t.handled) {
      t.handled = true
      t.checkSight = 0
      this.progress.hidden = true
      const c = handsFull(s, i)
      c
        ? (h(),
          c !== 'danger' &&
            ((t.words = c),
            (a.textContent = c),
            this.event('occupied', { target: i, motion: r.motion })))
        : ((this.ui.lifted = i),
          (t.lift = true),
          this.el.toggleAttribute('data-lift', true),
          this.event('lift', { target: i, ms: e - t.down }))
    }
    const o = handsFull(s, i)
    if (!Sf(n2.x, n2.y) || o === 'danger' || (t.lift && o)) {
      h()
      t.words = null
      a.hidden = true
      return
    }
    if (t.words) {
      if (e - t.down >= 2420 || o !== t.words) {
        a.hidden = true
        t.words = null
        return
      }
      a.hidden = false
      return
    }
    if (!t.lift || e < t.checkSight) return
    t.checkSight = e + (t.covered ? 50 : 106)
    let l = false
    const d = Cradle.bodies[i]
    if (!d) return
    const u = d.position.y,
      g = { x: d.position.x, z: -d.position.z }
    for (const c of [0.61, 0.85, 0.38, 1.02, 0.22]) {
      const p = this.view.project(g, u + c)
      if (Sf(p.x, p.y) && this.view.hit(p.x, p.y).target === i) {
        l = true
        break
      }
    }
    l
      ? ((t.covered = 0), (Cradle.veil = null))
      : ((t.covered ||= e), (Cradle.veil = i), e - t.covered >= 200 && h())
  }
  down = (t) => {
    if (this.isPaused() || this.putDown(t) || this.active || !t.isPrimary || t.button > 2) return
    Cradle.epoch++
    Cradle.veil = null
    t.preventDefault()
    let e = t.clientX,
      i = t.clientY,
      s = t.button === 0 ? this.hit(e, i) : { target: null, y: 0 },
      r = this.state(),
      n2 = s.target
    r.night.review >= 0 && this.command({ type: 'interrupt' })
    let a =
      n2 === 'pencil' || n2 === 'eraser'
        ? { ...r[n2] }
        : xa(n2)
          ? { ...r.water[n2] }
          : da(n2)
            ? { ...el(r.night, n2) }
            : { x: 0, z: 0, angle: 0 }
    this.wheelRest = 0
    this.mouse = { x: e, y: i }
    this.hint.hidden = true
    this.stamp = null
    this.turnedAt = -1e4
    this.active = {
      study: !n2 && t.button === 0 ? this.view.study?.hit(e, i) : null,
      cat: !n2 && t.button === 0 && this.view.kitten?.(e, i),
      spot: !n2 && t.button === 0 ? this.view.visit?.hit(e, i)?.id : null,
      target: n2,
      lip: this.isLip(e, i, s),
      surfaceHeight: s.y,
      id: t.pointerId,
      button: t.button,
      down: t.timeStamp,
      x: e,
      y0: i,
      cx: e,
      cy: i,
      crossed: false,
      lift: false,
      angle: n2 === 'cup' ? (this.view.inspect().yaw * Math.PI) / 180 : a.angle,
      start: this.view.ground(e, i, s.y),
      original: a,
      light: { ...r.light },
      giftId: s.giftIndex === void 0 ? void 0 : r.runtime.giftIds[s.giftIndex],
    }
    this.ui.hover = n2
    this.ui.hoverGift = s.giftIndex
    ;(n2 || t.button !== 0) && (this.lastBlank.time = -1e3)
    this.event('down', { target: n2, x: e, y: i, button: t.button, index: s.giftIndex })
    t.isTrusted && this.el.setPointerCapture(t.pointerId)
  }
  move = (t) => {
    if (this.isPaused()) return
    let e = this.active,
      i = t.clientX,
      s = t.clientY
    if (!e) {
      this.hover(i, s)
      return
    }
    if (this.glide(e, t) || t.pointerId !== e.id) return
    if (this.view.viewportChanged() || !Sf(i, s)) {
      this.cancel()
      return
    }
    let r = [1, 4, 2][e.button]
    if (!(t.buttons & r)) {
      t.button === e.button ? this.end(t) : (this.cancel(), this.pause())
      return
    }
    this.track(e, i, s, t.timeStamp)
  }
  track(t, e, i, s) {
    this.mouse = { x: e, y: i }
    !t.handled &&
      !t.crossed &&
      Math.hypot(e - t.x, i - t.y0) >= 6 &&
      ((t.crossed = true),
      (this.progress.hidden = true),
      (this.lastBlank.time = -1e3),
      t.button === 0 &&
        D3(t.target) &&
        ((this.grabbedAt = Tf()),
        this.view.holdObject(),
        this.el.toggleAttribute('data-drag', true),
        this.taught.add(t.target),
        (this.state().pending || this.state().water.rulerPending) && this.command({ type: 'cancel' }),
        xa(t.target) && this.command({ type: 'liftTool', id: t.target })))
    this.longPress(t, s)
    t.button === 2 && this.view.spin(e - t.cx, i - t.cy)
    t.button === 1 && this.view.pan(t.cx, t.cy, e, i)
    t.cx = e
    t.cy = i
    t.button === 0 && t.crossed && this.preview(t)
    t.button !== 0 &&
      t.crossed &&
      !this.el.dataset.hand &&
      (this.el.dataset.hand = t.button === 2 ? 'spin' : 'pan')
  }
  display(t) {
    let e = this.state()
    this.checked = e.tick
    this.ui.preview = t
    this.guide = $I(e, t)
  }
  preview(t) {
    let e = t.target,
      i = this.state()
    if (e === 'sun' || xa(e)) {
      let s = t.angle,
        r = this.view.ground(t.cx, t.cy),
        n2 = { ...r, angle: s }
      if ((e === 'cup' && (n2 = this.steadyLip(t, n2)), e === 'ruler' || e === 'cap' || e === 'paper')) {
        let h = this.view.ground(t.cx, t.cy, e === 'cap' ? 0.42 : e === 'ruler' ? 0.05 : 0.075),
          o = t.start.x - t.original.x,
          l = t.start.z - t.original.z,
          d = Math.cos(s - t.original.angle),
          u = Math.sin(s - t.original.angle)
        n2 = { x: h.x - o * d + l * u, z: h.z - o * u - l * d, angle: s }
      }
      e === 'cup' &&
        i.water.tilting &&
        (i.water.aim.x !== n2.x || i.water.aim.z !== n2.z) &&
        this.command({ type: 'tilt', on: true, at: r })
      let a = e === 'sun' ? Lg(i, n2) : Wu(i, e, e === 'cup' ? m1(n2) : n2)
      this.display({ id: e, pose: n2, valid: a })
      return
    }
    if (e === 'lamp') {
      if (t.free && this.nearStart(t)) {
        t.draft = null
        return
      }
      let s = this.view.ground(t.cx, t.cy),
        r = { x: Math.max(-19, Math.min(19, s.x)), z: Math.max(-13, Math.min(13, s.z)) }
      if (t.free) {
        t.draft = r
        return
      }
      ;(r.x !== i.light.x || r.z !== i.light.z) && this.command({ type: 'aim', at: r })
    }
    if (e === 'pencil' || e === 'eraser' || e === 'cookie' || da(e)) {
      let s =
          e === 'cookie'
            ? Wv(
                i,
                this.view,
                t.cx,
                t.cy,
                t.giftId === void 0 ? void 0 : i.runtime.giftIds.indexOf(t.giftId),
              )
            : null,
        r = s?.at ?? this.view.ground(t.cx, t.cy, t.surfaceHeight),
        n2 = t.start.x - t.original.x,
        a = t.start.z - t.original.z,
        h = Math.cos(t.angle - t.original.angle),
        o = Math.sin(t.angle - t.original.angle),
        l = {
          x: e === 'cookie' ? r.x : r.x - n2 * h + a * o,
          z: e === 'cookie' ? r.z : r.z - n2 * o - a * h,
          angle: t.angle,
        }
      if (da(e)) {
        this.display({ id: e, pose: l, valid: kg(i, e, l) })
        return
      }
      let d =
          e === 'cookie' ? void 0 : Qo(i, e === 'pencil' ? l : i.pencil, e === 'eraser' ? l : i.eraser),
        u = t.giftId === void 0 ? void 0 : i.runtime.giftIds.indexOf(t.giftId),
        g = ma(i, e, l) && (u === void 0 || u >= 0)
      this.display({ id: e, pose: l, valid: g && !s?.reason, bridge: d, giftIndex: u })
      s?.reason && g && this.guide && (this.guide.conflict = s.reason)
    }
  }
  end = (t) => {
    let e = this.active
    if (!e || t.pointerId !== e.id) return
    if (this.view.viewportChanged() || !Sf(t.clientX, t.clientY)) {
      this.cancel()
      return
    }
    this.track(e, t.clientX, t.clientY, t.timeStamp)
    let i = this.ui.preview,
      s = e.target
    if (!this.pickUp(e, t)) {
      if (e.free) {
        if (this.nearStart(e) || i?.giftIndex === -1) {
          this.cancel()
          return
        }
        if (e.target === 'lamp' && e.draft) this.command({ type: 'aim', at: e.draft })
        else if (!i?.valid) {
          e.target === 'cup' &&
            (this.state().water.tilting && this.command({ type: 'tilt', on: false, at: i.pose }),
            (e.blocked = Tf() + 1150))
          e.id = -2
          return
        }
      }
      if (e.crossed && i && xa(i.id))
        i.valid
          ? this.command({ type: 'putTool', id: i.id, pose: i.id === 'cup' ? m1(i.pose) : i.pose })
          : this.command({ type: 'dropTool' })
      else if (e.crossed && i?.valid) {
        let r = { x: i.pose.x, z: i.pose.z }
        i.id === 'cookie'
          ? this.command(
              i.giftIndex === void 0
                ? { type: 'feed', at: r }
                : { type: 'refeed', index: i.giftIndex, at: r },
            )
          : i.id === 'sun'
            ? this.command({ type: 'sunlight', at: r })
            : da(i.id)
              ? this.command({ type: 'relocate', id: i.id, pose: i.pose })
              : (i.id === 'pencil' || i.id === 'eraser') &&
                this.command({ type: 'place', id: i.id, pose: i.pose })
      } else if (e.button === 0 && !e.crossed && !e.handled) {
        if (['mill', 'storybook', 'bell'].includes(s)) this.command({ type: 'wonder', item: s })
        else if (s === 'switch') this.command({ type: 'switch' })
        else if (s === 'cup') this.command({ type: 'cupTap' })
        else if (s === 'altar') this.command({ type: 'pray' })
        else if (s === 'gift') this.command({ type: 'take' })
        else if (da(s)) this.command({ type: 'knock', id: s })
        else if (yc(s)) this.view.toggle(s)
        else if (s === null && e.spot != null && this.view.visit?.hit(e.cx, e.cy)?.id === e.spot)
          this.view.visit.move(e.spot)
        else if (e.cat && this.view.kitten?.(e.cx, e.cy, true)) this.lastBlank.time = -1e3
        else if (s === null && e.study != null && this.view.study.open(e.study, e.cx, e.cy))
          this.lastBlank.time = -1e3
        else if (s === null) {
          let r = this.lastBlank
          t.timeStamp - r.time <= 300 && Math.hypot(r.x - e.x, r.y - e.y0) <= 6
            ? (this.view.reset(), (r.time = -1e3))
            : (this.lastBlank = { time: t.timeStamp, x: e.x, y: e.y0 })
        }
      }
      if (e.crossed && e.button === 0 && s && (i || s === 'lamp')) {
        let r = this.state(),
          n2 = !!(r.pending || r.water.rulerPending),
          a = this.guide?.base ?? i?.pose ?? r.light
        this.stamp = {
          at: Tf(),
          id: s,
          point: { x: a.x, z: a.z },
          x: e.cx,
          y: e.cy,
          conflict: this.guide?.conflict ?? '',
          pending: n2,
        }
      }
      this.event('release', {
        target: s,
        ms: t.timeStamp - e.down,
        drag: e.crossed,
        lifted: e.lift,
        x: t.clientX,
        y: t.clientY,
      })
      this.clear()
    }
  }
  wheel = (t) => {
    if (t.ctrlKey || t.metaKey || t.altKey || this.isPaused()) return
    t.preventDefault()
    let e = this.active,
      i = t.deltaMode,
      s = t.deltaY || (e && t.shiftKey ? t.deltaX : 0),
      r = Math.sign(s)
    if (!r || (e && (!e.crossed || !vm(e.target)))) return
    this.state().night.review >= 0 && this.command({ type: 'interrupt' })
    let n2 = e && t.shiftKey ? 1 : 5
    ;(this.wheelRest * s < 0 || this.wheelScale !== n2) && (this.wheelRest = 0)
    this.wheelScale = n2
    let a = i === 0 && Math.abs(s) % 120 === 0 ? 120 : 100
    const h = s / (i === 2 ? 1 : i === 1 ? 3 : a)
    if (!e) {
      this.wheelRest = 0
      this.view.wheel(r * Math.min(36, Math.abs(h)), t.clientX, t.clientY)
      return
    }
    this.wheelRest += h
    let o = Math.min(36, Math.floor(Math.abs(this.wheelRest) + 1e-7))
    if (((this.wheelRest -= r * o), !o)) return
    let l = r * o * n2
    this.turn(e, l)
    this.event('wheel', { target: e.target, dir: r, turns: o, angle: e.angle })
  }
  turn(t, e) {
    t.angle += (e * Math.PI) / 180
    this.turnedAt = Tf()
    this.taught.add('turn')
    this.preview(t)
  }
  space = (t) => {
    if (this.isPaused()) return
    let e = this.active
    if (
      t.type === 'keydown' &&
      (t.code === 'KeyQ' || t.code === 'KeyE') &&
      !t.ctrlKey &&
      !t.metaKey &&
      !t.altKey &&
      !t.isComposing &&
      e?.crossed &&
      e.button === 0 &&
      vm(e.target)
    ) {
      if ((t.preventDefault(), t.repeat)) return
      this.turn(e, t.code === 'KeyQ' ? -45 : 45)
      this.event('turnKey', { target: e.target, key: t.code, angle: e.angle })
      return
    }
    if (
      t.code !== 'Space' ||
      (!e?.crossed && t.target instanceof HTMLElement && t.target.closest('button')) ||
      (t.preventDefault(), !e?.crossed || e.target !== 'cup' || t.repeat)
    )
      return
    let i = t.type === 'keydown'
    i && e.free && ((e.aiming = true), (e.blocked = 0), this.preview(e))
    this.state().water.tilting !== i &&
      (this.command({ type: 'tilt', on: i, at: this.view.ground(e.cx, e.cy) }),
      i && this.taught.add('pour'))
  }
  interrupt = (t) => {
    if (t.type === 'pointercancel' && this.active?.pointer === t.pointerId) {
      this.cancel()
      return
    }
    this.active?.id === t.pointerId && (this.cancel(), this.pause())
  }
  clear() {
    document.getElementById('greeting').hidden = true
    let t = this.active
    this.active = null
    this.wheelRest = 0
    t && this.el.hasPointerCapture(t.id) && this.el.releasePointerCapture(t.id)
    this.ui.preview = null
    this.ui.hover = null
    this.ui.hoverGift = void 0
    this.ui.lifted = null
    this.guide = null
    this.progress.hidden = true
    this.hint.hidden = true
    this.overAt = Tf()
    this.el.removeAttribute('data-hand')
    for (let e of ['data-drag', 'data-touch', 'data-grab', 'data-lift']) this.el.removeAttribute(e)
  }
  cancel() {
    Cradle.epoch++
    let t = this.active
    this.state().water.held && this.command({ type: 'dropTool' })
    t?.target === 'lamp' && !t.free && t.crossed && this.command({ type: 'aim', at: t.light })
    t && this.event('cancel', { target: t.target })
    this.clear()
    this.stamp = null
    this.mouse = { x: -1, y: -1 }
    this.lastBlank.time = -1e3
  }
  bookmark() {
    return [...this.taught]
  }
  restore(t) {
    this.taught = new Set(t)
  }
  reset() {
    this.cancel()
    this.taught.clear()
  }
  escape() {
    this.active || this.state().water.held
      ? this.cancel()
      : this.state().pending || this.state().water.rulerPending
        ? this.command({ type: 'cancel' })
        : this.state().night.review >= 0
          ? this.command({ type: 'interrupt' })
          : this.view.follow
            ? this.view.stop()
            : this.pause()
  }
}
var bc = (n2) => pi.some((e) => e === n2)
var Vi = (n2, e, t) => Number.isSafeInteger(n2) && n2 >= e && n2 <= t
var DeskSession = class {
  run = crypto.randomUUID?.() ?? String(performance.timeOrigin)
  serial = 0
  action = 0
  unavailable = false
  unreadable = false
  stats = { bytes: 0, encode: 0, write: 0 }
  key
  first = true
  constructor(e, t) {
    this.key = 'DeskboundGods:' + e + ':' + location.pathname + ':' + t
  }
  read(e, t) {
    try {
      let i = performance.getEntriesByType('navigation')[0]
      if (i?.type !== 'reload' && (window.top === window || i?.type !== 'navigate'))
        return (sessionStorage.removeItem(this.key), null)
      let r = sessionStorage.getItem(this.key)
      if (!r) return null
      let o = null
      try {
        let s = JSON.parse(r),
          a = s.camera,
          c = (d) =>
            Cl(d, a.frame) &&
            d.zoom > 0 &&
            d.zoom < 281 &&
            d.fov > 1 &&
            d.fov < 90 &&
            Math.abs(d.focus.x) <= 45 &&
            Math.abs(d.focus.z) <= 45 &&
            Math.abs(d.y) < 45 &&
            Math.abs(d.pitch) <= 90 &&
            Math.abs(d.yaw) <= 180,
          l = a.flight,
          u = a.arrival,
          f =
            l === null ||
            (['look', 'intro', 'back'].includes(l.mode) &&
              c(l.origin) &&
              (l.mode !== 'look' || c(l.dest)) &&
              Number.isFinite(l.timeAtStart) &&
              Number.isFinite(l.age)),
          h =
            u === null ||
            (c(u.from) &&
              Number.isFinite(u.age) &&
              Number.isFinite(u.pitch) &&
              Number.isFinite(u.yaw) &&
              Number.isFinite(u.length) &&
              u.length > 0)
        f &&
          h &&
          s.schema === 4 &&
          s.key === this.key &&
          typeof s.run == 'string' &&
          Vi(s.serial, 1, 1e9) &&
          Vi(s.action, 0, 1e9) &&
          Vi(s.generation, 1, 1e9) &&
          Array.isArray(s.taught) &&
          s.taught.every((d) => typeof d == 'string') &&
          Cl(a, t.bookmark()) &&
          a.frame.zoom > 0 &&
          a.frame.zoom < 281 &&
          a.frame.fov > 1 &&
          a.frame.fov < 90 &&
          (!a.follow || bc(a.follow)) &&
          (!a.roll || Cl(a.roll, a.frame)) &&
          (!a.returning || (Cl(a.returning.from, a.frame) && Number.isFinite(a.returning.elapsed))) &&
          Cl(s.snapshot, e) &&
          s.snapshot.seed === e.seed &&
          yw(s.snapshot) &&
          (o = s)
      } catch {}
      return o
        ? ((this.run = o.run),
          (this.serial = o.serial),
          (this.action = o.action),
          (this.first = false),
          o)
        : ((this.unreadable = true), sessionStorage.removeItem(this.key), null)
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
      let e = sessionStorage.getItem(this.key)
      e && JSON.parse(e).run !== this.run && (this.unavailable = true)
    } catch {
      this.unavailable = true
    }
  }
  save(e, t, i, r) {
    if (!this.unavailable)
      try {
        let o = performance.now(),
          s = e.water,
          a = i.active,
          c = {
            ...e,
            water: { ...s, held: null, tilting: false, tilt: 0, stream: 0 },
            light: a?.target === 'lamp' && a.crossed ? a.light : e.light,
            runtime: { ...e.runtime, illuminated: null },
          }
        if (!yw(c)) return
        let l = {
            schema: 4,
            key: this.key,
            run: this.run,
            serial: this.serial + 1,
            action: this.action,
            generation: r,
            snapshot: c,
            camera: t.bookmark(),
            taught: i.bookmark(),
            alcove: t.study?.stash(),
          },
          u = JSON.stringify(l),
          f = performance.now()
        sessionStorage.setItem(this.key, u)
        this.stats = {
          encode: f - o,
          write: performance.now() - f,
          bytes: new TextEncoder().encode(u).length,
        }
        this.serial++
        this.first = false
      } catch {
        if (((this.unavailable = true), this.first))
          try {
            sessionStorage.removeItem(this.key)
          } catch {}
      }
  }
}
var ai = (n2, e) => {
  for (; n2.tick < e; ) stepVillage(n2)
}
var Ca = (n2, e = locations.aim) => dispatchVillage(n2, { type: 'aim', at: e })
var wm = (n2) => dispatchVillage(n2, { type: 'place', id: 'pencil', pose: Jh() })
var tL = {
  pencil: '黄铅笔',
  eraser: '扁橡皮',
  cup: '水杯',
  cap: '瓶盖',
  paper: '纸巾',
  ruler: '短尺',
  cookie: '饼干块',
}
function Aw(n2, e, t) {
  let i = n2.id
  xa(i)
    ? (t({ type: 'liftTool', id: i }), t({ type: 'putTool', id: i, pose: e }))
    : t(i === 'cookie' ? { type: 'refeed', index: n2.index, at: e } : { type: 'place', id: i, pose: e })
}
var Ew = (n2) =>
  n2.x > 7 ? '书本附近的干地' : n2.x < -6 ? '田边的干地' : n2.z > 0 ? '村庄后方的空地' : '村庄前方的空地'
var vc = (n2) => document.getElementById(n2)
function createRescueMenu(n2, e, t, i) {
  let r = vc('rescue')
  function o() {
    let s = e()
    return s.hazard.victims
      .filter((a) => a.stage === 'water' || a.stage === 'climb')
      .find((a) => {
        let c = n2.project(s.people[a.id], 0.48)
        return c.x < 10 || c.x > innerWidth - 10 || c.y < 10 || c.y > innerHeight - 10
      })
  }
  r.onclick = () => {
    if (i() || t.active) return
    let s = o()
    if (!s) return
    let a = e().people[s.id]
    ;(n2.attend({
      x: a.x * 0.5 + s.bank.x * 0.23 + 5.15 * 0.27,
      z: a.z * 0.5 + s.bank.z * 0.23 + 0.35 * 0.27,
    }),
      (r.hidden = true))
  }
  return () => {
    let s = o()
    if (((r.hidden = !s), !s)) return
    let a = n2.project(e().people[s.id], 0.48),
      c = a.x - innerWidth / 2,
      l = a.y - innerHeight / 2,
      u = Math.min((innerWidth / 2 - 38) / Math.abs(c), (innerHeight / 2 - 38) / Math.abs(l))
    ;((r.style.left = Math.max(9, innerWidth / 2 - 29 + c * u) + 'px'),
      (r.style.top = Math.max(9, innerHeight / 2 - 29 + l * u) + 'px'),
      parseFloat(r.style.left) < 72 && parseFloat(r.style.top) < 72 && (r.style.top = '80px'),
      (vc('scarf').style.display = s.id === 'driver' ? '' : 'none'),
      (vc('bun').style.display = s.id === 'driver' ? 'none' : ''))
  }
}
function U3(n2, e, t) {
  let i = vc('options'),
    r = vc('findText'),
    o = Sw(n2)
  i.replaceChildren()
  r.textContent = o.length
    ? '选中物件，看看可以放在哪里。'
    : '物件都还在桌上。继续后双击空白处看全桌，或转动视角找找被挡住的部分。'
  for (let s of o) {
    let a = document.createElement('button')
    a.textContent = s.title
    i.append(a)
    a.onclick = () => {
      let c = Tw(n2, s)
      if (!c) {
        r.textContent = n2.hazard.victims.some((f) => f.stage === 'water' || f.stage === 'climb')
          ? '等岸边的人安全了再挪动。'
          : '附近没有空位，先挪开一点东西。'
        return
      }
      let l = Ew(c)
      r.textContent = '将原来的' + s.title + '放到' + l + '。'
      let u = document.createElement('button')
      ;((u.textContent = '确认找回'),
        i.replaceChildren(u),
        (u.onclick = () => {
          i.contains(u) &&
            ((u.disabled = true),
            Aw(s, c, e),
            t(),
            U3(n2, e, t),
            (r.textContent =
              n2.pending || n2.water.rulerPending
                ? '等桥上人车离开后放回。'
                : s.title + '已放在' + l + '。'))
        }))
    }
  }
}
function restoreSession(n2, e, t, i) {
  let r = n2.read(e, t)
  if (r) {
    let o = r.snapshot.night
    t.restore(r.camera)
    t.study?.recall(r.alcove)
    t.seated &&
      o.taken >= 0 &&
      (t.seatAnchor = { x: r.snapshot.people.child.x, z: r.snapshot.people.child.z })
    i.restore(r.taught)
    o.review >= 0 && !r.camera.roll && (o.review = -1)
    vc('pausedTitle').textContent = '已找回进度'
    vc('pausedCopy').textContent = bw(r.snapshot)
  } else if (n2.unreadable) {
    let o = vc('status')
    o.textContent = '上次进度无法读取，已重新开局。'
    o.hidden = false
    setTimeout(() => (o.hidden = true), 3800)
  }
  return r
}
var elementById = (n2) => document.getElementById(n2)
var buildName = 'Open · 空碟'
var loadingScreen = elementById('boot')
var Mc = elementById('note')
var gameCanvas = elementById('desk')
var Rw = elementById('debug')
var ao = new URLSearchParams(location.search)
var labMode = ao.get('lab') === '1'
var fs = !labMode && ao.has('observe')
var manualMode = labMode && ao.get('manual') === '1'
var F3 = labMode && ao.get('case')?.startsWith('withdraw') ? 'support' : ao.get('seed')
var O3 = labMode && (F3 === 'support' || F3 === 'narrow') ? F3 : 'normal'
var uiFrame = {
  time: 0,
  hover: null,
  lifted: null,
  follow: null,
  preview: null,
  debug: labMode && ao.has('debug'),
}
var Sm = {
  build: buildName,
  browser: navigator.userAgent,
  viewport: [innerWidth, innerHeight],
  renderer: '',
  glb: false,
}
var zd = (labMode && ao.get('case')) || ''
var saveSession = new DeskSession(
  buildName,
  [O3, zd, labMode ? 'lab' : fs ? 'observe' : 'game'].join('/'),
)
var villageState = createVillage(O3)
var clock = new Clock()
var Rl = 1
var Il = () => {}
var Am = []
var Em = []
function traceAction(n2, e) {
  n2 === 'down' && saveSession.action++
  ;(labMode || fs) && Am.push({ tick: villageState.tick, kind: n2, ...e })
}
var deskView
function dispatchInput(n2) {
  ;(labMode || fs) && Em.push({ tick: villageState.tick, intent: structuredClone(n2) })
  saveSession.action++
  let e = !!villageState.pending,
    t = villageState.night.review >= 0
  dispatchVillage(villageState, n2)
  villageState.night.review >= 0 && !t && deskView.beginReview()
  t && villageState.night.review < 0 && deskView.interrupt()
  ;(!!villageState.pending !== e ||
    n2.type === 'take' ||
    n2.type === 'interrupt' ||
    n2.type === 'switch') &&
    Il()
}
function debugText() {
  let n2 = uiFrame.preview?.bridge ?? villageState.bridge,
    e = villageState.cart,
    t = villageState.water,
    i = villageState.runtime.farm,
    r = (o) => Number(o).toFixed(2)
  return [
    buildName +
      '  #' +
      Rl +
      ' / ' +
      villageState.tick +
      ' · ' +
      r(villageState.tick / 20) +
      's  ' +
      villageState.seed +
      '  舍去 ' +
      clock.skipped +
      ' ms',
    '搭接 ' +
      r(n2.near) +
      ' / ' +
      r(n2.far) +
      ' | 净宽 ' +
      r(n2.width) +
      ' | 台阶 ' +
      r(n2.step) +
      ' | ' +
      (n2.cart ? '通车' : n2.foot ? '步行' : n2.reason),
    '灯心 ' +
      r(villageState.light.x) +
      ' ' +
      r(villageState.light.z) +
      ' | 村灯 ' +
      villageState.lamps.length +
      ' | 太阳纹 ' +
      (villageState.sun ? '亮' : '暗') +
      ' | ' +
      villageState.wait,
    '车次 ' +
      e.trip +
      ' ' +
      e.driver +
      ' ' +
      e.phase +
      '  ' +
      r(e.distance) +
      'H  车内 ' +
      e.food +
      '  借光 ' +
      Number(e.borrowed),
    '分食 ' +
      villageState.eaten +
      '　救济 ' +
      villageState.aid +
      '　公粮 ' +
      villageState.stock +
      '　站口 ' +
      villageState.station +
      '　 ' +
      (villageState.pending ? '撤离中' : ''),
    '杯 ' +
      r(t.cupLeft / waterUnit) +
      '  盖 ' +
      r(t.capLeft / waterUnit) +
      '  碗 ' +
      r(t.bowl / waterUnit) +
      '  纸可吸 ' +
      r(t.paperLeft / waterUnit) +
      '  积水 ' +
      r(t.flood / waterUnit) +
      '  滩 ' +
      r(t.shoal / waterUnit),
    t.plots
      .map((o, s) => '田' + (s + 1) + ' ' + r(o.water / waterUnit) + '碗 ' + r(o.growth / 20) + 's')
      .join('  ') +
      '  ' +
      i.phase +
      ' ' +
      i.wait +
      '  ' +
      (i.independent ? '独立收成' : i.learned ? '已取水' : ''),
    ...villageState.log.slice(-3).map((o) => o.step + '  ' + o.detail),
  ].join(`
`)
}
async function startGame() {
  const entry = window.firstBell
  entry.stage = 'webgl'
  let scene = new THREE.Scene(),
    renderer = new THREE.WebGLRenderer({
      canvas: gameCanvas,
      antialias: ao.has('low'),
      powerPreference: 'high-performance',
      preserveDrawingBuffer: manualMode,
    }),
    gl = renderer.getContext(),
    i = gl.getExtension('WEBGL_debug_renderer_info')
  entry.stage = 'scene'
  Sm.renderer = gl.getParameter(i?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
  let lowDetail =
    ao.has('low') || (/SwiftShader|llvmpipe/i.test(Sm.renderer) && !(manualMode && ao.has('shadows')))
  renderer.shadowMap.enabled = !lowDetail
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 0.92
  function o() {
    let B = pixelDensity(lowDetail)
    ;(gameCanvas.width !== Math.floor(innerWidth * B) ||
      gameCanvas.height !== Math.floor(innerHeight * B) ||
      renderer.getPixelRatio() !== B) &&
      renderer.setDrawingBufferSize(innerWidth, innerHeight, B)
    gameCanvas.style.width = innerWidth + 'px'
    gameCanvas.style.height = innerHeight + 'px'
  }
  o()
  let s = document.createElement('canvas')
  s.width = 2
  s.height = 512
  let a = s.getContext('2d'),
    c = a.createLinearGradient(0, 0, 0, 512)
  c.addColorStop(0, '#314952')
  c.addColorStop(0.26, '#9a7360')
  c.addColorStop(1, '#583626')
  a.fillStyle = c
  a.fillRect(0, 0, 2, 512)
  scene.background = new THREE.CanvasTexture(s)
  scene.background.colorSpace = THREE.SRGBColorSpace
  let ambient = new THREE.HemisphereLight(16772306, 14663842, 1.78),
    sun = new THREE.DirectionalLight(16774107, 1.95)
  sun.position.set(6, 18, -8)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -25e-5
  sun.shadow.normalBias = 0.017
  sun.shadow.radius = 3
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 19, bottom: -19, near: 1, far: 56 })
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(ambient, sun)
  deskView = new DeskCamera(scene, labMode && ao.has('compare32'))
  let tableEffects = createTableEffects(scene)
  loadingScreen.dataset.phase = 'village'
  elementById('worklight').textContent = '摆好小村庄'
  let lightRay = sunbeam(scene),
    village = buildVillage(scene),
    villagers = createVillagers(scene, village.paint)
  finishWood(scene)
  let garden = createGarden({
      scene: scene,
      desk: deskView,
      renderer: renderer,
      sun: sun,
      ambient: ambient,
      low: lowDetail,
      manual: manualMode,
      lab: labMode,
      observe: fs,
      controls: {
        get active() {
          return controls.active
        },
      },
      canvas: gameCanvas,
      state: () => villageState,
      command: dispatchInput,
      pause: pauseGame,
      resume: resumeGame,
      resize: resize,
      paused: () => paused,
      ui: uiFrame,
    }),
    releaseMaterials = primeMaterials(scene, renderer, deskView, lowDetail)
  entry.stage = 'model'
  entry.part(3)
  const stack = await new GLTFLoader().loadAsync(new URL('assets/offcuts.glb', document.baseURI).href)
  stack.scene.position.set(-0.8, 0, -1.6)
  stack.scene.traverse((mesh) => {
    if (mesh.isMesh) {
      mesh.receiveShadow = true
      mesh.castShadow = true
    }
  })
  scene.add(stack.scene)
  Sm.glb = true
  entry.stage = 'render'
  entry.part(4)
  const sky = createDaylight({
    scene: scene,
    desk: deskView,
    renderer: renderer,
    sun: sun,
    ambient: ambient,
    low: lowDetail,
  })
  let craftScene
  if (loadingScreen.dataset.step === '4') {
    elementById('worklight').textContent = '摆好书房里的物件'
    if (!lowDetail && /^https?:/.test(location.protocol) && !gl.isContextLost()) {
      craftScene = createCrafts(scene, village.paint, lowDetail, deskView)
      lenses.get(renderer)?.queue(renderer, scene, deskView.camera)
      for (const program of renderer.info.programs) {
        program.getUniforms()
        program.getAttributes()
      }
    }
  }
  if (!(await entry.assets) || entry.stopped) return
  loadingScreen.dataset.phase = 'lamp'
  elementById('worklight').textContent = '点亮桌灯'
  let paused = false,
    b = '',
    y = performance.now(),
    M = y,
    controls = new DeskControls(
      gameCanvas,
      deskView,
      uiFrame,
      () => villageState,
      dispatchInput,
      () => paused,
      () => pauseGame('blur'),
      traceAction,
    ),
    handEffects = createHandEffects({
      scene: scene,
      desk: deskView,
      renderer: renderer,
      sun: sun,
      ambient: ambient,
      low: lowDetail,
      manual: manualMode,
      lab: labMode,
      observe: fs,
      controls: controls,
      canvas: gameCanvas,
      state: () => villageState,
      command: dispatchInput,
      pause: pauseGame,
      resume: resumeGame,
      resize: resize,
      paused: () => paused,
      ui: uiFrame,
    }),
    updateDaylight = sky,
    director = createDirector({
      scene: scene,
      desk: deskView,
      renderer: renderer,
      sun: sun,
      ambient: ambient,
      low: lowDetail,
      manual: manualMode,
      lab: labMode,
      observe: fs,
      controls: controls,
      canvas: gameCanvas,
      state: () => villageState,
      command: dispatchInput,
      pause: pauseGame,
      resume: resumeGame,
      resize: resize,
      paused: () => paused,
      ui: uiFrame,
    }),
    updateCrafts = craftScene ?? createCrafts(scene, village.paint, lowDetail, deskView, controls),
    updateRescue = createRescueMenu(
      deskView,
      () => villageState,
      controls,
      () => paused,
    )
  bindTableVisits(deskView, controls, gameCanvas, director)
  Cradle.view = deskView
  Il = () => !director.title() && saveSession.save(villageState, deskView, controls, Rl)
  function resize() {
    deskView.viewportChanged() && controls.active && controls.cancel()
    o()
    deskView.resize()
    paused &&
      loadingScreen.hidden &&
      !gl.isContextLost() &&
      renderTable(renderer, scene, deskView.camera)
  }
  function tick() {
    let B = villageState.log.length,
      I = villageState.night.review >= 0
    stepVillage(villageState)
    let X =
      villageState.log.length > B &&
      villageState.log
        .slice(B)
        .some(
          (Z) =>
            [
              'learned',
              'waterLearned',
              'invite',
              'giftReady',
              'feast',
              'reviewEnd',
              'evacuated',
              'cancel',
              'landed',
            ].includes(Z.kind) ||
            (Z.kind === 'tray' && Z.target === 6),
        )
    I && villageState.night.review < 0 && deskView.update(villageState, 0, false)
    ;(X || (saveSession.action && villageState.tick % 100 === 0)) && Il()
  }
  let presented = false,
    D = false
  function drawFrame(B, I) {
    director.filming() && controls.quietTransit()
    controls.tick(B)
    uiFrame.follow = deskView.follow
    uiFrame.time = (villageState.tick + clock.rest / 50) / 20
    director.camera(villageState, uiFrame, I)
    deskView.subframe = clock.rest / 50
    deskView.visit?.update(I)
    villagers.stage(villageState, uiFrame)
    deskView.subject = villagers.subject
    deskView.update(
      villageState,
      I,
      controls.frozen || director.filming() || !!deskView.visit?.state.travel,
    )
    deskView.frameHands(uiFrame.lifted, I)
    railNotes(controls, deskView)
    ambient.color.setHex(villageState.on ? 16119807 : 11783657)
    ambient.groundColor.setHex(villageState.on ? 14603208 : 9859715)
    ambient.intensity = villageState.on ? 1.68 : 1.1
    sun.color.setHex(villageState.on ? 16774374 : 11913727)
    sun.intensity = villageState.on ? 1.88 : 0.92
    uiFrame.eye = { x: deskView.camera.position.x, z: -deskView.camera.position.z }
    let X =
      villageState.night.review < 0
        ? villageState
        : {
            ...villageState,
            night: { ...villageState.night, review: villageState.night.review + deskView.subframe },
          }
    const aimed = handLight(X, controls.active)
    lightRay(aimed, controls, uiFrame, B)
    village.update(aimed, uiFrame)
    villagers.update(villageState, uiFrame)
    tableEffects(X)
    updateRescue()
    updateClay(uiFrame.time)
    garden(villageState, uiFrame, I)
    handEffects(villageState, uiFrame, I)
    updateDaylight(villageState, uiFrame, I)
    director(villageState, uiFrame, I)
    updateCrafts(villageState, uiFrame)
    deskView.visit?.ui()
    !presented && lowDetail && renderer.compile(scene, deskView.camera)
    renderTable(renderer, scene, deskView.camera)
    presented || ((presented = true), entry.part(6), performance.mark?.('desk-presented'))
    !D && uiFrame.preview?.id === 'cookie' && ((D = true), performance.mark?.('cookie-presented'))
    Rw.hidden = !uiFrame.debug
    uiFrame.debug && (Rw.textContent = debugText())
  }
  function animate(B) {
    if (
      ((B = Math.max(B, y)),
      requestAnimationFrame(animate),
      !paused && !document.hidden && !gl.isContextLost())
    ) {
      let I = Math.min(0.12, (B - M) / 1e3)
      !manualMode && !director.title() && clock.advance(B - y, tick)
      drawFrame(B, Math.max(I, 0))
      M = B
    }
    y = B
  }
  let R = (B) => {
    let fromGuide = b === 'manual' && B === 'menu'
    b = B
    director.page(B, villageState)
    elementById('sunGuide').hidden = !villageState.learned
    elementById('storageHint').hidden = !saveSession.unavailable
    for (let I of ['menu', 'manual', 'confirm', 'lost', 'card', 'settings', 'memories'])
      elementById(I).hidden = B !== I
    if (B === 'memories') elementById('historyList').scrollTop = 0
    ;(B === 'memories'
      ? elementById('fromHistory')
      : elementById(B).querySelector('button:not([hidden])')
    )?.focus({ preventScroll: true })
    Mc.scrollTop = 0
    fromGuide && elementById('guide').focus()
  }
  function pauseGame(B = 'menu') {
    if (!director.title()) {
      if (paused) {
        B === 'blur' && (b === 'confirm' || b === 'lost') && R('menu')
        return
      }
      controls.cancel()
      paused = true
      deskView.study?.suspend()
      Il()
      elementById('pausedTitle').textContent = B === 'blur' ? '等你回来' : '稍歇片刻'
      elementById('pausedCopy').textContent = villageState.pending
        ? '等人和车离开再挪动。继续后按 Esc 可以撤销。'
        : B === 'blur'
          ? '离开窗口时已暂停。准备好再继续。'
          : '村庄停在你离开的那一刻。'
      Mc.showModal()
      R('menu')
      traceAction('pause', { reason: B })
    }
  }
  function resumeGame() {
    !paused ||
      gl.isContextLost() ||
      ((paused = false),
      Mc.close(),
      deskView.study?.resume(),
      (y = M = performance.now()),
      traceAction('resume'),
      gameCanvas.focus({ preventScroll: true }))
  }
  function W() {
    deskView.study?.end()
    director.stop()
    controls.reset()
    deskView.reset(true)
    deskView.visit?.book.restore(0)
    saveSession.newRun()
    villageState = createVillage(O3)
    Rl++
    Am = []
    Em = []
    clock = new Clock()
    Il()
    resumeGame()
    drawFrame(performance.now(), 0)
  }
  director.photo(
    () => renderTable(renderer, scene, deskView.camera),
    () => R('card'),
  )
  elementById('build').textContent = labMode || fs ? buildName : '第一章 · 空碟'
  elementById('turnPages').onclick = () => R('memories')
  elementById('settingsButton').onclick = () => R('settings')
  bookNav(
    elementById,
    () => {
      resumeGame()
      if (!paused) elementById('atlas').click()
    },
    () => R('manual'),
    () =>
      !paused ||
      villageState.night.review >= 0 ||
      deskView.seated ||
      deskView.returning ||
      deskView.visit?.state.travel ||
      deskView.visit?.state.place >= 0 ||
      !elementById('postmarks').hidden ||
      !director.showStudy(),
  )
  elementById('find').onclick = () => {
    ;(U3(villageState, dispatchInput, Il), R('lost'))
  }
  elementById('restart').onclick = () => R('confirm')
  elementById('pause').onclick = () => pauseGame()
  elementById('resume').onclick = resumeGame
  elementById('reset').onclick = W
  for (let B of document.querySelectorAll('[data-return]')) B.onclick = () => R('menu')
  Mc.oncancel = (B) => B.preventDefault()
  window.addEventListener('keydown', (B) => {
    if (B.repeat && (B.code === 'Enter' || B.code === 'Space')) {
      B.preventDefault()
      return
    }
    if (B.code === 'F8' && paused && fs && !B.repeat) {
      B.preventDefault()
      let I = {
          build: buildName,
          source: 'local observation',
          viewport: [innerWidth, innerHeight],
          generation: Rl,
          tick: villageState.tick,
          skipped: clock.skipped,
          trace: Am,
          inputs: Em,
          events: villageState.log,
        },
        X = document.createElement('a')
      ;((X.href = URL.createObjectURL(
        new Blob([JSON.stringify(I, null, 2)], { type: 'application/json' }),
      )),
        (X.download = 'DeskboundGods-Open-' + Rl + '-' + villageState.tick + '.json'),
        X.click(),
        setTimeout(() => URL.revokeObjectURL(X.href), 5e3))
      return
    }
    if (B.key === 'Escape') {
      if ((B.preventDefault(), B.repeat)) return
      paused
        ? b === 'menu'
          ? resumeGame()
          : R('menu')
        : deskView.visit?.back() || director.escape() || controls.escape()
    } else
      !paused && labMode && B.key.toLowerCase() === 'd' && !B.repeat && (uiFrame.debug = !uiFrame.debug)
  })
  window.addEventListener('resize', resize)
  window.addEventListener('blur', () => pauseGame('blur'))
  window.addEventListener('pagehide', () => {
    paused ? Il() : pauseGame('blur')
  })
  window.addEventListener('pageshow', (B) => {
    B.persisted && (saveSession.checkOwner(), pauseGame('blur'))
  })
  document.addEventListener('visibilitychange', () => {
    document.hidden && pauseGame('blur')
  })
  gameCanvas.addEventListener('webglcontextlost', (B) => {
    ;(B.preventDefault(),
      pauseGame('blur'),
      document.body.classList.add('lostContext'),
      (loadingScreen.hidden = false),
      (loadingScreen.innerHTML =
        '<section><h1>画面暂时中断</h1><p>正在等待显卡恢复。</p><button id="retry">重新载入</button></section>'),
      (elementById('retry').onclick = () => location.reload()),
      Mc.open && Mc.close())
  })
  gameCanvas.addEventListener('webglcontextrestored', () => {
    document.body.classList.contains('lostContext') &&
      (document.body.classList.remove('lostContext'),
      resize(),
      drawFrame(performance.now(), 0),
      (loadingScreen.hidden = true),
      paused && (Mc.showModal(), R('menu')))
  })
  resize()
  let restored = restoreSession(saveSession, villageState, deskView, controls)
  restored
    ? ((villageState = restored.snapshot),
      (Rl = restored.generation),
      (paused = true),
      Mc.showModal(),
      R('menu'),
      traceAction('restore', { serial: restored.serial }))
    : zd === 'tucked'
      ? ((villageState.water.paper = { x: 11.7, z: -5.9, angle: 0 }),
        (villageState.water.paperLeft = 2 * waterUnit))
      : zd && (villageState = ww(zd) ?? villageState)
  director.open(
    !restored && !zd,
    () => {
      M = y = performance.mark?.('desk-start')?.startTime ?? performance.now()
    },
    restored?.camera,
  )
  drawFrame(y, 0)
  {
    let B = /* @__PURE__ */ new Map()
    scene.traverse((I) => {
      if (!I.isSkinnedMesh || I.customDepthMaterial || Array.isArray(I.material)) return
      let X = I.material
      if (X.displacementMap || X.alphaTest || X.alphaToCoverage || X.clippingPlanes) return
      let Z = X.shadowSide ?? X.side
      B.has(Z) || B.set(Z, new THREE.MeshDepthMaterial())
      I.customDepthMaterial = B.get(Z)
    })
  }
  await prepareMaterials(renderer, scene, deskView.camera)
  releaseMaterials()
  for (let program of renderer.info.programs) {
    program.getUniforms()
    program.getAttributes()
  }
  if (director.title()) {
    let B = deskView.bookmark()
    try {
      deskView.reset(true)
      renderTable(renderer, scene, deskView.camera)
    } finally {
      deskView.restore(B)
    }
  }
  if (!manualMode && !restored && !document.hidden) {
    loadingScreen.classList.add('set')
    let B = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    gl.flush()
    let I = performance.now()
    try {
      for (
        let X = 0;
        X < 160 &&
        !document.hidden &&
        performance.now() - I < 550 &&
        (await new Promise(requestAnimationFrame),
        X <= 3 && drawFrame(performance.now(), 0),
        X === 0 &&
          director.title() &&
          (loadingScreen.classList.add('dawn'), document.body.classList.add('ready')),
        !(
          !(
            X >= 3 &&
            loadingScreen
              .getAnimations?.()
              .some((Z) => Z.animationName === 'unveil' && Z.playState === 'running')
          ) &&
          X >= 3 &&
          (!B || gl.clientWaitSync(B, 0, 0) !== gl.TIMEOUT_EXPIRED)
        ));
        X++
      );
    } finally {
      B && gl.deleteSync(B)
    }
  }
  y = M = performance.now()
  drawFrame(y, 0)
  entry.finish()
  loadingScreen.hidden = true
  document.body.classList.add('ready')
  y = M = performance.now()
  performance.mark?.('desk-ready')
  document.hidden && pauseGame('blur')
  labMode &&
    Object.assign(window, {
      __desk: {
        art: () => Object.keys(scene.userData),
        visibleArt: () => {
          let B = /* @__PURE__ */ new Set()
          return (
            scene.traverseVisible((I) => {
              let { tripo: X, parts: Z } = I.userData
              if ((X && B.add(X), Array.isArray(Z))) for (let q of Z) typeof q == 'string' && B.add(q)
            }),
            [...B].sort()
          )
        },
        info: () => ({ ...Sm, low: lowDetail, manual: manualMode, draw: { ...renderer.info.render } }),
        prayer: () => mc(villageState, uiFrame),
        study: (B, I = 0) => {
          if (!manualMode || paused || !(I >= 0 && I < 1)) return null
          let X = clock.rest
          try {
            return (
              (clock.rest = 50 * I),
              drawFrame(performance.now(), 0),
              vw(scene, renderer, deskView.camera, villageState, uiFrame, B)
            )
          } finally {
            clock.rest = X
          }
        },
        saveInfo: () => ({
          ...saveSession.stats,
          unavailable: saveSession.unavailable,
          unreadable: saveSession.unreadable,
          action: saveSession.action,
        }),
        snapshot: () =>
          structuredClone({
            build: buildName,
            generation: Rl,
            phase: b,
            paused: paused,
            skipped: clock.skipped,
            s: villageState,
            ui: uiFrame,
            camera: deskView.inspect(),
            trace: Am,
            inputs: Em,
          }),
        pick: (B, I) => deskView.hit(B, I),
        screen: (B, I = 0) => deskView.project(B, I),
        anchors: () => deskView.anchors(),
        debug: (B) => {
          uiFrame.debug = B
        },
        handover: () => {
          paused || dispatchInput({ type: 'handover' })
        },
        subframe: (B) => {
          if (!manualMode || paused || !(B >= 0 && B < 1)) return null
          let I = clock.rest
          try {
            return ((clock.rest = B * 50), drawFrame(performance.now(), 0), deskView.inspect())
          } finally {
            clock.rest = I
          }
        },
        advance: (B) => {
          if (!manualMode || paused || !Number.isInteger(B) || B < 0 || B > 36e3) return false
          for (let I = 0; I < B; I++) tick()
          return (drawFrame(performance.now(), Math.min(0.1, B / 20)), true)
        },
      },
    })
  requestAnimationFrame(animate)
}
// Keep production-specific work and gesture state out of the reference village.
const applyTick = createSchedule({
  collectible,
  evacuate,
  relay,
  haul,
  phase,
  record,
  village,
  flow: (state) => {
    tickDailyLife(state, waterPlot)
    flow(state)
  },
  farm,
  inspectRoad,
  waitAtFlood,
  construct,
  returnHelper,
  feast,
  claimed,
  needsFood,
  reserve,
  reserved,
  beforeInspect,
  rescue,
  eventProgress,
  gratitude,
})

function stepVillage(state) {
  for (const villager of Object.values(state.people)) {
    villager.job = ''
    villager.doing = false
  }
  applyTick(state)
  for (const villager of Object.values(state.people)) {
    if (!villager.job) {
      villager.doing = false
      villager.until = -1
    }
  }
}

startGame().catch((n2) => {
  const b = window.firstBell
  if (!b?.stopped) console.error(n2)
  b?.fail(b.stage)
})
export {
  $0,
  $R,
  $a,
  $c,
  $r,
  $t,
  $u,
  $v,
  A1,
  A5,
  AC,
  AE,
  AR,
  Ad,
  Ag,
  Al,
  Bg,
  Bh,
  Bi,
  Bn,
  Bs,
  Bv,
  C3,
  C5,
  CE,
  CP,
  Ca,
  CarvingVisit,
  Cd,
  Ci,
  ClayBuilder,
  Cradle,
  Cu,
  D3,
  DE,
  DR,
  Di,
  Ds,
  Du,
  E1,
  E3,
  E5,
  EE,
  Ea,
  Ed,
  Eg,
  Ei,
  El,
  En,
  Eu,
  FC,
  Fh,
  Fs,
  GI,
  GR,
  Ge,
  Gh,
  Gn,
  Gs,
  Gv,
  H5,
  HC,
  HE,
  HI,
  HR,
  Hg,
  Hh,
  Hu,
  Hv,
  IE,
  Id,
  Ig,
  Is,
  Iu,
  J0,
  J5,
  JC,
  JI,
  JR,
  Ja,
  Jc,
  Jo,
  Ju,
  K5,
  KC,
  KR,
  Kc,
  Kh,
  Ki,
  Ku,
  LC,
  Ls,
  Lt,
  MeshBuilder,
  Mf,
  Mg,
  Mo,
  NC,
  Ne,
  Nh,
  Nu,
  Oh,
  On,
  Os,
  Ou,
  P3,
  PM,
  PP,
  PR,
  Pd,
  Ps,
  Pu,
  Px,
  Q9,
  QR,
  Qa,
  Qc,
  Qe,
  Qh,
  Qn,
  Qu,
  Qv,
  R3,
  RE,
  Rd,
  Rs,
  Ru,
  Rv,
  Sd,
  Sf,
  Sl,
  Sn,
  So,
  St,
  T1,
  T5,
  Tg,
  Tl,
  Tt,
  Tu,
  UC,
  UE,
  Uh,
  Ui,
  Uu,
  Uv,
  Vi,
  Vs,
  Vu,
  Vv,
  WI,
  WR,
  Wh,
  Xh,
  Xn,
  Y0,
  Y5,
  YC,
  YE,
  YR,
  Yc,
  Yh,
  Yt,
  Yu,
  Yv,
  Z0,
  Z5,
  ZR,
  Zc,
  Zh,
  Zi,
  Zr,
  Zv,
  _1,
  _5,
  _I,
  _R,
  __,
  _f,
  _n,
  _o,
  _t,
  a1,
  aP,
  ai,
  al,
  animateWafer,
  ar,
  as,
  ax,
  b1,
  bI,
  bc,
  bg,
  bi,
  bindWishLeaf,
  cP,
  cR,
  c_,
  ca,
  cabinetLens,
  cc,
  cl,
  claimed,
  createStitchBook,
  cs,
  ct,
  d3,
  dA,
  dC,
  d_,
  da,
  daylightHand,
  df,
  dg,
  di,
  dm,
  dv,
  e1,
  eA,
  eI,
  eR,
  ec,
  ed,
  ei,
  el,
  en,
  eo,
  f5,
  fE,
  fa,
  fg,
  fieldCenters,
  fv,
  g1,
  g3,
  gm,
  gn,
  gr,
  gt,
  hA,
  hE,
  h_,
  ha,
  hg,
  hi,
  hl,
  hn,
  hv,
  i4,
  ir,
  j4,
  jA,
  jC,
  jE,
  jh,
  jv,
  k3,
  kC,
  kR,
  ki,
  ks,
  l3,
  lP,
  la,
  lenses,
  lg,
  lm,
  ln,
  locations,
  lr,
  ls,
  lv,
  m3,
  m5,
  mi,
  mm,
  motionPreference,
  mv,
  n4,
  nI,
  nc,
  nl,
  nn,
  nv,
  o1,
  o_,
  oc,
  ol,
  or,
  p1,
  pE,
  pe,
  pf,
  pg,
  pi,
  pm,
  preparedLenses,
  q4,
  qh,
  qn,
  qr,
  r1,
  r4,
  rc,
  rd,
  reserve,
  returnToVillage,
  rimFlecks,
  rl,
  rn,
  ro,
  rr,
  rs,
  s5,
  sa,
  sc,
  sf,
  sg,
  sharedGrace,
  shelfTip,
  ss,
  stepVillage,
  sw,
  t1,
  tI,
  tL,
  tR,
  tc,
  tl,
  toastBoxes,
  uA,
  ua,
  uf,
  ug,
  um,
  ur,
  us,
  uv,
  vE,
  vI,
  vf,
  vg,
  vo,
  w3,
  w5,
  wR,
  waterUnit,
  wf,
  wm,
  wo,
  x_,
  xc,
  xm,
  xr,
  y1,
  y3,
  y5,
  yf,
  yl,
  ym,
  yo,
  yr,
  yt,
  zC,
  zE,
  zi,
  zu,
}

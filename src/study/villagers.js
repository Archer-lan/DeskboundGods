import palmMesh from './hand.b64?raw'
// Procedural figures, poses, lifting and actor interpolation.
import * as THREE from 'three'
import {
  $R,
  $t,
  Ad,
  Bi,
  Bn,
  Bs,
  C3,
  CarvingVisit,
  Cd,
  ClayBuilder,
  Cradle,
  E3,
  Ea,
  Ed,
  En,
  Fs,
  GR,
  Gn,
  Gs,
  HR,
  JR,
  KR,
  Ki,
  Lt,
  Mf,
  Os,
  QR,
  Qe,
  Sl,
  Sn,
  St,
  Tl,
  Tt,
  Uu,
  Vs,
  WR,
  YR,
  ZR,
  Zr,
  _I,
  __,
  _t,
  a1,
  as,
  bI,
  cs,
  d3,
  df,
  dm,
  eI,
  el,
  g3,
  gm,
  hn,
  kR,
  lm,
  ln,
  locations,
  lr,
  ls,
  m3,
  mi,
  mm,
  nI,
  or,
  pf,
  pi,
  pm,
  qn,
  rn,
  sharedGrace,
  ss,
  tI,
  tc,
  uf,
  um,
  ur,
  us,
  vI,
  vf,
  w3,
  waterUnit,
  xr,
  y3,
  yf,
  ym,
} from './study.js'
import { Li, dt, nt } from './garden.js'
import { Qo, c1, es, gi, l1, xn } from './economy.js'
import { ns, updateActorProps } from './table.js'
import { g_, y_ } from './settlement.js'
import { pv } from './keepsakes.js'

function b_(n2) {
  let [e, t, i, r] = kR[n2],
    o = new ClayBuilder()
  if (
    (o.ball(i, 0, 0.246, 0, 0.126, 0.084, 0.157),
    o.ball(e, 0, 0.385, 0, 0.151, 0.187, 0.178),
    o.ball(r, 0, 0.309, 0, 0.154, 0.052, 0.186),
    o.ball(d3, 0, 0.53, 0, 0.137, 0.053, 0.156),
    n2 === 'artisan' || n2 === 'braids')
  )
    o.ball(r, 0.134, 0.362, 0, 0.043, 0.145, 0.14)
  else for (let s of [0.387, 0.464]) o.ball(16302952, 0.143, s, 0, 0.019)
  return { coat: o.mesh('Coat', ln), sleeve: t, pants: i }
}
function fm(n2, e) {
  let t = new THREE.Mesh(new THREE.PlaneGeometry(n2, e), GR)
  t.rotation.x = -Math.PI / 2
  t.position.y = 0.022
  t.raycast = () => {}
  return t
}
function hm() {
  let n2 = new ClayBuilder()
  n2.cylinder(10044972, 0, 0.046, 0, 0.153, 0.18, 0.092)
  n2.cylinder(10044972, 0, 0.336, 0, 0.099, 0.214, 0.105)
  n2.ring(16231480, 0, 0.282, 0, 0.178, 0.019)
  n2.ring(6175017, 0, 0.425, 0, 0.095, 0.021, 0, Math.PI / 2)
  for (let r of Fs) n2.cylinder(9453610, 0, 0.18, r * 0.151, 0.015, 0.015, 0.27, 8)
  let e = n2.mesh('Lantern', ln),
    t = new THREE.Mesh(new THREE.SphereGeometry(0.157, 14, 10), new THREE.MeshStandardMaterial())
  t.position.y = 0.186
  let i = new THREE.Sprite(
    new THREE.SpriteMaterial({
      color: 16760368,
      map: um,
      blending: THREE.AdditiveBlending,
      opacity: 0.65,
      depthWrite: false,
      transparent: true,
      toneMapped: false,
    }),
  )
  i.position.copy(t.position)
  i.raycast = () => {}
  e.add(t, i)
  return {
    lamp: e,
    light(r, o) {
      ;((i.visible = r),
        i.scale.setScalar(1.3 + 0.08 * Math.sin(o * 5)),
        t.material.color.setHex(r ? 16767585 : 3952737),
        t.material.emissive.setHex(r ? 16760626 : 0),
        (t.material.emissiveIntensity = 2.7))
    },
  }
}
function ff(n2 = ln) {
  let e = new ClayBuilder()
  e.cylinder(16774876, 0, 0, 0, 0.425, 0.318, 0.076, 36)
  e.ring(1859758, 0, 0.041, 0, 0.357, 0.035)
  e.ring(16776432, 0, 0.04, 0, 0.402, 0.023)
  e.ring(14734780, 0, -0.042, 0, 0.206, 0.018)
  return e.mesh('Blue rim', n2)
}
function wl() {
  let n2 = new ClayBuilder()
  n2.ring(6631453, 0, 0, 0, 0.14, 0.033, 0)
  n2.box(13470022, 0, 0, 0, 0.28, 0.035, 0.04)
  n2.box(13470022, 0, 0, 0, 0.035, 0.28, 0.04)
  n2.cylinder(13929278, 0, 0, 0, 0.045, 0.045, 0.08, 12, Math.PI / 2)
  return n2.mesh('Spoked wheel', ln)
}
function M_() {
  let n2 = new ClayBuilder()
  n2.ball(15967014, 0, 0, 0, 0.133, 0.122, 0.113)
  n2.ball(16766814, -0.05, 0.08, 0.025, 0.09)
  n2.ball(16761395, 0.054, 0.067, -0.048, 0.084)
  n2.ball(16769676, 0.054, 0.083, 0.05, 0.052)
  return n2.mesh('One portion', ln)
}
function p3(n2, e, t) {
  let i = Math.max(0, Math.min(1, (n2 - e) / (t - e)))
  return i * i * (3 - 2 * i)
}
function hf(n2, e, t, i, r) {
  return p3(n2, e, t) - p3(n2, i, r)
}
function mc(n2, e) {
  let t = e.time,
    i = n2.prayer === 1 && n2.eaten < 6 && n2.night.setup === 0,
    { stopped: r, placed: o } = n2.runtime.ritual,
    s = i && o,
    arrival = n2.people.child,
    returning = s && n2.replay * Sn >= 9.15 && n2.tick - n2.replay < 119,
    delay = returning ? Math.max(0, arrival.since - n2.replay) * Sn : 0,
    a = t - n2.replay * Sn - delay,
    c =
      n2.replay >= 0 &&
      n2.replay >= n2.runtime.lastPrayer &&
      a >= 0 &&
      a <= 5 &&
      (!returning || arrival.motion === 'dish')
        ? a
        : -1,
    u =
      s && n2.replay * Sn >= 9.15 && c >= 0
        ? Math.min(11.3, 5 + c * Math.max(1.37, 6.15 / Math.max(1.3, 5.85 - delay)))
        : t,
    f = n2.runtime.meal,
    h = f < 0 ? 0 : hf(t - f * Sn, 1.25, 1.68, 2.02, 2.65)
  return {
    time: t,
    active: i,
    stopped: r,
    seated: s,
    replay: c,
    bless: sharedGrace.age(n2, t),
    thanks: h,
    check: i ? hf(t, 0.3, 1.08, 1.55, 2.2) : 0,
    lower: s ? 1 : i && !r ? p3(t, 4, 4.65) : 0,
    palms: s ? hf(u, 5, 5.65, 8.45, 9.15) : 0,
    bow: s ? hf(u, 5.42, 6.22, 6.75, 7.35) : 0,
    gaze: s ? hf(u, 7, 7.75, 9.8, 11.2) : 0,
    glow: s ? hf(u, 5.15, 6.9, 7.8, 9.45) : 0,
  }
}
function w_(n2) {
  let e = new THREE.Vector3()
  return function (i, r, o, s, a, c, l, u, f, h) {
    let d = i.people[n2],
      p = d.motion,
      x = r.time,
      m = 0,
      g = f,
      b = 0.38 + 0.037 * h,
      y = 0.08 * h,
      M = 0,
      w = 0,
      v = 0,
      S = 0
    if (r.thanks > 0 && p === 'eat' && i.night.setup === 0) {
      let N = r.thanks,
        R = Os(Sl * lr(x - i.runtime.meal * Sn, 1.31, 2.15))
      l.lerp(e.set(0.214, 0.437, -0.048), N)
      u.lerp(e.set(0.153, 0.69 + 0.114 * N, 0.348 + 0.062 * h), N)
      m = 0.102 * R
      g = -0.071 + 0.061 * N - 0.026 * R
      b = HR(-0.221 + 0.183 * h, 0.72 - 0.93 * R, N)
      y = 0.06 * h
      v = lr(R, 0.51, 0.95)
      w = N
      return { lean: m, bob: g, look: b, turn: y, palms: M, open: w, eyes: v, over: S }
    }
    if (!r.active || n2 !== 'child') return
    let _ = n2 === 'child'
    if (_) {
      if ((p !== 'dish' && p !== 'tap') || (r.stopped && !r.seated)) return
    } else if (
      n2 === 'driver' ||
      (p !== 'basket' && p !== 'hungry' && p !== 'idle') ||
      Math.hypot(d.x - locations.altar.x, d.z - locations.altar.z) > 3.25 ||
      i.runtime.town.working[n2]
    )
      return
    if (_ && (!r.seated || x < 5.01)) {
      let N = lr(x, 2.2, 2.95),
        R = lr(x, 3, 3.125) - lr(x, 3.82, 4),
        k = __(x, 3.25) + __(x, 3.72),
        F = lr(x, 4.65, 5.03),
        W = o.position.y + s.position.y,
        H = o.rotation.y,
        B = 0.657 + 0.022 * N
      r.seated ||
        ((a.visible = true),
        a.position
          .set(
            o.position.x + B * m3(H),
            W + 0.407 + 0.051 * N + 0.76 * f - 0.012 * k + 0.032 * Os(Sl * r.lower),
            o.position.z - B * Os(H),
          )
          .lerp(g3, r.lower))
      let I = a.position.x - o.position.x,
        X = a.position.z - o.position.z,
        Z = I * m3(H) - X * Os(H),
        q = I * Os(H) + X * m3(H),
        J = a.position.y - W,
        Y = 1 / s.scale.y
      if (
        (l.set(Z - 0.366, J + 0.032, q - 0.247).multiplyScalar(Y),
        u.set(Z - 0.366, J + 0.032, q + 0.247).multiplyScalar(Y),
        R > 0)
      ) {
        let Me = 0.11 + 0.207 * (1 - k)
        u.lerp(e.set(Z - 0.313, J + Me, q + 0.239).multiplyScalar(Y), R)
        c.position.set(Z - 0.313, J + 0.14, q + 0.239).multiplyScalar(Y)
        c.visible = k > 0.47
        c.scale.setScalar(0.74 + 0.83 * k)
      }
      l.lerp(e.set(0.19, 0.354, -0.212), F)
      u.lerp(e.set(0.19, 0.354, 0.212), F)
      let Q = 0.104 * Os(Sl * F)
      l.y += Q
      u.y += Q
      S = N * (1 - F)
      m = 0.015 + 0.023 * N + 0.076 * r.lower - 0.098 * F
      g = f - 0.024 * r.lower * (1 - F)
      b = 0.312 - 0.3 * N - 0.083 * k - 0.148 * r.lower + 0.46 * F
      y = -0.268 * R
      return { lean: m, bob: g, look: b, turn: y, palms: M, open: w, eyes: v, over: S }
    }
    if (n2 === 'braids' && p === 'basket' && x < 4.95) {
      let N = lr(r.check, 0, 0.71),
        R = lr(r.check, 0.6, 1),
        k = lr(x, 1.62, 2.27) - lr(x, 3.86, 4.91),
        F = lr(x, 2.3, 3.38),
        W = Os(Sl * 2 * F),
        H = Os(Sl * 2 * lr(x, 1.04, 1.61))
      S = N
      w = k
      g = f - 0.07 * r.check
      m = 0.016 + 0.072 * r.check
      b = 0.24 - 0.542 * r.check + 0.349 * k
      s.rotation.y = Math.atan2(0.2, 0.67) * N + 0.057 * H
      y = 0.457 * W + 0.068 * H
      for (let [B, I] of [
        [l, -1],
        [u, 1],
      ])
        (B.set(
          0.109 + 0.452 * N + 0.011 * H * I,
          0.315 + 0.192 * N + 0.108 * Os(Sl * N) - 0.162 * R + 9e-3 * H * I,
          0.191 * I - 0.092 * N * I,
        ),
          B.lerp(e.set(0.325, 0.571 + 0.044 * W * I, 0.335 * I), k))
      return { lean: m, bob: g, look: b, turn: y, palms: M, open: w, eyes: v, over: S }
    }
    let T = WR[n2],
      A = (N) => (_ ? N : lr(N, T * 0.8, 1))
    M = A(r.palms)
    let E = A(r.bow),
      C = A(r.gaze)
    if (!_ && !r.seated && n2 !== 'braids') return
    v = lr(E, 0.04, 0.6)
    let L = 9e-3 * h
    g = f - 0.034 * E + 0.031 * C
    m = 0.016 + 0.077 * E - 0.037 * C
    b = 0.343 + 0.037 * h - 0.645 * E + 0.572 * C
    y = 0.084 * h * (1 - M)
    let D = 0.363 + 0.04 * E - 0.034 * C,
      P = n2 === 'braids' ? 0.593 : _ ? 0.496 : 0.508
    for (let [N, R] of [
      [l, -1],
      [u, 1],
    ])
      (N.set(0.157, 0.337 + L, 0.218 * R),
        N.lerp(e.set(D, P + g - 0.016 * E + 0.036 * C, 0.058 * R), M),
        (N.y += 0.064 * Os(Sl * M)))
    return { lean: m, bob: g, look: b, turn: y, palms: M, open: w, eyes: v, over: S }
  }
}
function x3(n2, e) {
  return n2.set(0.722 - Math.floor(e / 2) * 0.264, 0.43, e % 2 ? -0.118 : 0.118)
}
function S_(n2) {
  let e = new ClayBuilder()
  e.box(8144168, 0.45, 0.255, 0, 0.88, 0.089, 0.526, 0.03)
  for (let l of Fs)
    (e.box(12286010, 0.45, 0.36, l * 0.245, 0.88, 0.21, 0.052, 0.021),
      e.box(15840353, 0.45, 0.47, l * 0.245, 0.88, 0.048, 0.06, 0.02),
      e.box(8800042, -0.12, 0.407, l * df, 0.66, 0.061, 0.065, 0.024, 0, 0, -0.1),
      e.box(14985293, Ed, 0.435, l * df, 0.136, 0.074, 0.074, 0.024),
      e.box(7618858, 0.45 + 0.417 * l, 0.34, 0, 0.057, 0.16, 0.479, 0.018),
      e.box(12152889, 0.45 + 0.417 * l, 0.427, 0, 0.062, 0.048, 0.48, 0.018))
  e.cylinder(7026982, 0.45, 0.173, 0, 0.044, 0.044, 0.65, 12, Math.PI / 2)
  let t = e.mesh('Handcart', ln),
    i = [wl(), wl()],
    r = fm(1.62, 1.05)
  r.position.x = 0.45
  i[0].position.set(0.45, 0.173, -0.31)
  i[1].position.set(0.45, 0.173, 0.31)
  let o = new THREE.InstancedMesh(n2.geometry, ln, 6)
  o.name = 'Cargo'
  o.castShadow = o.receiveShadow = true
  let s = new THREE.Vector3(),
    a = new THREE.Matrix4()
  for (let l = 0; l < 6; l++) o.setMatrixAt(l, a.makeTranslation(x3(s, l)))
  o.computeBoundingSphere()
  t.add(...i, r, o)
  function c(l, u) {
    for (let h of i) h.rotation.z = -u / 0.173
    let f = l.cart.phase === 'unload' && l.people[l.cart.driver].motion === 'unload'
    o.count = Math.max(0, l.cart.food - Number(f))
    o.visible = o.count > 0
  }
  return { model: t, update: c }
}
function XR() {
  let n2 = new ClayBuilder(),
    e = [
      [0, -0.112],
      [0.107, -0.112],
      [0.171, -0.071],
      [0.219, 0.018],
      [0.24, 0.105],
    ],
    t = [
      [0.24, 0.105],
      [0.207, 0.105],
      [0.179, 0.014],
      [0.14, -0.053],
      [0.101, -0.07],
      [0, -0.07],
    ]
  n2.add(
    new THREE.LatheGeometry(
      e.map(([i, r]) => new THREE.Vector2(i, r)),
      24,
    ),
    12145972,
  )
  n2.add(
    new THREE.LatheGeometry(
      t.map(([i, r]) => new THREE.Vector2(i, r)),
      24,
    ),
    16773588,
  )
  n2.ring(16768937, 0, 0.098, 0, 0.227, 0.018)
  n2.ball(3836834, -9e-3, -0.113, 0, 0.055, 6e-3, 0.046)
  n2.cylinder(3836834, 0.039, -0.113, 0, 0, 0.046, 0.083, 10, 0, 0, -as / 2)
  return n2.mesh('Water bowl', ln)
}
function qR() {
  let n2 = new ClayBuilder()
  n2.cylinder(8929313, 0, 0.088, 0, 0.042, 0.046, 0.347, 10)
  n2.cylinder(16037448, 0, 0.212, 0, 0.05, 0.05, 0.065, 10)
  n2.add(new THREE.TorusGeometry(0.214, 0.041, 7, 17, as * 1.21), 13553341, 0.128, 0.384, 0, 0, 0, 0.24)
  return n2.mesh('Sickle', ln)
}
function jR() {
  let n2 = new ClayBuilder()
  for (let e = -1; e <= 1; e++) {
    n2.cylinder(14650394, 0.042 * e, 0.094, 0, 0.024, 0.02, 0.598, 8, 0, 0, -e * 0.161)
    for (let t = 0; t < 3; t++) {
      let i = (0.07 + 0.019 * t) * e
      n2.ball(t % 2 ? 16757537 : 16764736, i, 0.284 + 0.054 * t, 0, 0.064, 0.057, 0.065)
    }
  }
  n2.cylinder(11291950, 0, 0.018, 0, 0.102, 0.098, 0.083, 12)
  return n2.mesh('Cut wheat', ln)
}
function A_() {
  let n2 = new THREE.Group(),
    e = YR.clone(),
    t = $R.clone(),
    i = KR.clone(),
    r = ZR.clone(),
    o = JR.clone(),
    s = new THREE.Mesh(eI, QR),
    a = new THREE.Mesh(tI, nI)
  s.name = 'Pouring'
  a.name = 'Ripple'
  a.rotation.x = as / 2
  a.raycast = s.raycast = () => {}
  let c = [y3.clone(), y3.clone(), y3.clone()]
  e.add(t)
  n2.add(e, i, r, o, s, a, ...c)
  n2.visible = false
  function l(f, h) {
    f.set(-0.036, -0.019, 0.207 * h)
      .applyQuaternion(e.quaternion)
      .add(e.position)
  }
  function u(f, h, d, p, x, m, g, b) {
    let y = f.people[h].motion
    n2.visible = true
    for (let H of n2.children) H.visible = false
    let M = p,
      w = 0,
      v = 0.047,
      S = 0,
      _ = 0,
      T = 0,
      A = null,
      E = ss(4 * d),
      { carrier: C, wait: L, field: D } = f.runtime.farm,
      P = C === h ? f.water.bowl / waterUnit : 0,
      N = -as / 2 - f.people[h].angle,
      R = Math.atan2(ss(N), pf(N)),
      k = P > 0
    t.visible = k
    let F = Cd(-0.055, 0.084, P),
      W = Cd(0.133, 0.197, P)
    switch (
      (t.position.set(0, F, 0),
      t.scale.set(W, 1, W),
      e.rotation.set(0, 0, 0, 'YXZ'),
      (y === 'blocked' || y === 'dry') &&
        (f.prayer === 3 || f.prayer === 4 || f.prayer === 8) &&
        f.replay >= f.people[h].since &&
        (d = (f.tick - f.replay) * Sn),
      y)
    ) {
      case 'bowl':
        ;((e.visible = true),
          e.position.set(0.108 + 0.098 * x, 0.308 + p, 0.422),
          (e.rotation.z = 0.24 - 0.14 * x),
          l(g, -1))
        break
      case 'scoop': {
        e.visible = true
        let H = rn(d, 0, 0.71),
          B = rn(d, 0.4, 1.34) - rn(d, 1.53, 2),
          I = rn(d, 0.76, 1.38) - rn(d, 1.64, 2),
          X = 0.095 + (0.33 * f.water.capLeft) / (2.5 * waterUnit),
          Z = 1.31 * I,
          q = 0.105 * pf(Z) - 0.23 * ss(Z),
          J = Cd(0.32, 0.64, H)
        e.position.set(0.132 + 0.345 * H + 0.128 * I, Cd(J, X - 0.046 - q, I), 0.422 - 0.243 * H)
        e.rotation.z = -Z
        M = -0.126 * B
        w = 0.098 * H + 0.105 * B
        v = -0.16 - 0.24 * I
        l(m, -1)
        l(g, 1)
        e.position.y + q < X &&
          f.water.held !== 'cap' &&
          ((a.visible = true),
          a.position.set(e.position.x + 0.122, X + 8e-3, e.position.z),
          a.scale.setScalar(0.71 + 0.65 * ((d * 2) % 1)))
        break
      }
      case 'walk':
      case 'water':
      case 'pour': {
        let H = D >= 0 ? Math.max(0, 2 * waterUnit - f.water.plots[D].water) : 0,
          B = Math.min(P, H / waterUnit)
        if (
          ((e.visible = true),
          e.position.set(0.388, 0.514, 0.15),
          l(m, -1),
          l(g, 1),
          (w = 0.024),
          (v = 0.098 - 0.097 * ss(d * 2)),
          y !== 'pour' || B === 0)
        )
          break
        let I = rn(d, 0.03, 0.52),
          X = rn(d, 0.46, 1.87),
          Z = rn(d, 0.27, 0.97)
        if (
          ((M = -0.101 * I),
          (w = 0.122 * Z),
          (v = -0.12 - 0.223 * I),
          e.position.set(0.388 - 0.028 * Z, 0.514 - 0.099 * I + 0.202 * Z, 0.15 + 0.138 * Z),
          (e.rotation.y = -1.23 * Z),
          (e.rotation.z = -1.66 * X),
          (S = -0.381 * Z),
          l(m, -1),
          l(g, 1),
          k && X > 0.17)
        ) {
          s.visible = a.visible = true
          s.position.set(0.23, 0.104, 0).applyQuaternion(e.quaternion).add(e.position)
          s.rotation.y = e.rotation.y
          let q = (0.59 + 0.41 * B) * rn(X, 0.17, 0.32) * (1 - 0.65 * rn(d, 1.83, 2))
          s.scale.set(q, Math.max(0.02, s.position.y - 0.22), q)
          a.position.copy(s.position)
          a.position.x += 0.247 * q * pf(e.rotation.y)
          a.position.z -= 0.247 * q * ss(e.rotation.y)
          a.position.y = 0.232
          a.scale.setScalar(0.303 + 0.32 * ((d * 4) % 1))
          t.scale.multiplyScalar(1 - (0.94 * X * B) / P)
        }
        break
      }
      case 'dry': {
        let H = d % 5.4,
          B = rn(H, 0, 0.45) - rn(H, 0.75, 1.18),
          I = rn(H, 1.25, 2.25) - rn(H, 4.7, 5.35),
          X = rn(H, 2.94, 3.55) - rn(H, 4, 4.56)
        M = -0.132 * B
        w = 0.112 * B
        v = -0.23 + 0.81 * I
        T = 0.78 * R * I
        H < 1.25
          ? (g.set(0.315, 0.476 - 0.321 * B, 0.154),
            m.set(0.264, 0.403 - 0.222 * B, -0.094),
            (o.visible = true),
            o.position.copy(g),
            (o.position.y += 0.073),
            o.scale.setScalar(1 - 0.89 * rn(H, 1.04, 1.25)))
          : h === C ||
              (!f.water.bowl &&
                f.tick !== f.runtime.farm.lastPour &&
                !['bowl', 'scoop', 'water', 'pour', 'dry', 'blocked'].includes(f.people[C].motion))
            ? ((e.visible = true),
              e.position.set(0.408, 0.324 + 0.271 * I, 0),
              (e.rotation.z = -0.204 - as * X),
              l(m, -1),
              l(g, 1))
            : (m.set(0.274, 0.364 + 0.264 * I, -0.225), g.set(0.274, 0.364 + 0.264 * I, 0.225))
        break
      }
      case 'blocked': {
        let H = d % 4.2
        _ = ss(as * rn(H, 0.14, 1.57))
        let B = rn(H, 0.28, 0.69) - rn(H, 1.52, 2.02),
          I = rn(H, 1.8, 2.43) - rn(H, 3.71, 4.2),
          X = L === '缺光'
        e.visible = true
        T = 0.78 * R * I
        e.position.set(0.328, 0.395 + 0.174 * I, -0.236 + 0.193 * I)
        !k && !X && (e.rotation.z = -as * I)
        l(m, -1)
        l(g, 1)
        g.lerp(b.set(0.458, 0.611, 0.211), B)
        B > 0.45 && (b.set(0.608, 0.663, 0.203), (A = g))
        X && I > 0.2 && (g.set(0.253, 0.885, 0.132), b.set(0.267, 0.885, -0.096), (A = g))
        w = 0.068 * _
        v = -0.235 * _ + 0.45 * I
        S = 0.22 * I
        break
      }
      case 'sow': {
        k && ((e.visible = true), e.position.set(0.013, 0.114, -0.456))
        let H = d >= 5 && d < 10,
          B = d >= 10,
          I = d % 1
        if (
          ((M = -0.104 + 0.021 * E),
          (w = 0.122),
          (v = -0.42),
          (S = 0.22 * ss(1.26 * d)),
          g.set(0.382 + 0.121 * E, 0.312 + 0.038 * pf(4 * d), 0.139 + 0.075 * E),
          m.set(0.382 - 0.121 * E, 0.312 - 0.038 * pf(4 * d), -0.139 + 0.075 * E),
          H)
        ) {
          let X = ss(I * as)
          m.set(0.203, 0.395, -0.175)
          g.set(0.204 + 0.236 * X, 0.403 + 0.138 * X, 0.172 * E)
          let Z = c[0]
          Z.visible = I < 0.84
          let q = rn(I, 0.38, 0.84)
          Z.position.copy(g)
          Z.position.x += q * 0.147
          Z.position.y = Cd(g.y + 0.06, 0.246, q)
        } else
          B
            ? ((m.z = -0.258 + 0.158 * E), (g.z = -m.z))
            : ((o.visible = true), o.scale.setScalar(0.785), o.position.set(g.x + 0.046, 0.248, g.z))
        break
      }
      case 'reap': {
        let H = rn(d, 0.11, 1.46),
          B = rn(d, 1.22, 2.07),
          I = rn(d, 2.18, 2.97),
          X = rn(d, 3, 3.89)
        w = 0.137 * H - 0.104 * I
        M = -0.086 * (H - I)
        v = -0.31 + 0.26 * I
        S = 0.291 * X
        m.set(0.188 + 0.264 * H - 0.208 * I, 0.406 + 0.202 * I - 0.264 * X, -0.112 - 0.178 * X)
        g.set(0.192 + 0.237 * H - 0.216 * I, 0.535 - 0.232 * H + 0.166 * I, 0.306 - 0.186 * B + 0.16 * I)
        i.visible = true
        i.position.copy(g)
        i.rotation.set(0.41 + 1.15 * (H - I), 0.28 - 0.76 * B, -0.193 - 0.59 * (H - I), 'YXZ')
        r.visible = B > 0.84
        r.position.copy(m)
        r.rotation.set(-0.08 - 0.95 * X, 0.18, -0.17)
        break
      }
      case 'thresh': {
        let H = 0.5 - 0.5 * pf(d * as * 2),
          B = rn(d, 6.09, 7)
        M = -0.052 * H
        w = 0.067 * H
        v = -0.294 + 0.445 * B
        r.visible = true
        r.position.set(0.277 + 0.108 * H, 0.578 - 0.194 * H, 0.03)
        r.rotation.set(-0.086, 0.064, -0.32 - 1.36 * H)
        m.copy(r.position)
        g.copy(r.position)
        m.z -= 0.099
        g.z += 0.099
        c.forEach((I, X) => {
          let Z = (d + 0.093 * X) % 1
          ;((I.visible = Z > 0.408 && Z < 0.84 && d < 6.6),
            I.position.set(0.654, 0.244 + 0.227 * ss(((Z - 0.408) * as) / 0.432), 0.12 * (X - 1)))
        })
        break
      }
      case 'thanks': {
        if (k || (h === C && f.tick === f.runtime.farm.lastPour)) {
          e.visible = true
          e.position.set(0.388, 0.514, 0.15)
          k || (e.rotation.z = -1.66)
          l(m, -1)
          l(g, 1)
          v = 0.31
          break
        }
        let H = ss(as * rn(d, 0, 0.81)),
          B = rn(d, 0.06, 0.42) - rn(d, 1.26, 1.88)
        w = 0.098 * H
        v = 0.395 - 0.592 * H
        g.set(0.154, 0.313 + 0.627 * B, 0.243 + B * (0.127 + 0.099 * ss(d * 13)))
        m.set(0.152, 0.432, -0.075)
        break
      }
    }
    return { bob: M, lean: w, look: v, turn: S, probe: _, pointer: A, pivot: T }
  }
  return { props: n2, pose: u }
}
function E_(n2) {
  let e = new ClayBuilder()
  e.box(11305829, 0, 0.15, 0, 2.42, 0.3, 2.42, 0.13)
  e.box(16772038, 0, 0.96, 0, 2.34, 1.6, 2.31, 0.16)
  let t = new THREE.Shape([
    new THREE.Vector2(-1.14, 1.62),
    new THREE.Vector2(1.14, 1.62),
    new THREE.Vector2(0, 2.45),
  ])
  e.add(
    new THREE.ExtrudeGeometry(t, {
      depth: 2.2,
      bevelSize: 0.045,
      bevelThickness: 0.045,
      bevelSegments: 1,
    }),
    16772038,
    0,
    0,
    -1.1,
  )
  for (let i of [-1, 1]) {
    e.box(12865336, 0.7 * i, 2.05, 0, 1.8, 0.23, 2.78, 0.11, 0, 0, -0.57 * i)
    for (let r = -2; r <= 2; r++)
      e.box(
        r % 2 ? 16217684 : 15360582,
        0.72 * i,
        2.15,
        r * 0.537,
        1.77,
        0.27,
        0.57,
        0.13,
        0,
        0,
        -0.57 * i,
      )
  }
  e.box(15162683, 0, 2.6, 0, 0.42, 0.32, 2.8, 0.15)
  e.box(16768172, 0.72, 2.36, -0.65, 0.43, 0.92, 0.43, 0.07)
  e.box(16770235, 0.72, 2.83, -0.65, 0.57, 0.21, 0.57, 0.075)
  e.box(7685942, 0.72, 2.94, -0.65, 0.32, 0.04, 0.32)
  e.box(8472113, -0.41, 0.76, 1.155, 0.85, 1.24, 0.15, 0.07)
  e.cylinder(8472113, -0.41, 1.32, 1.155, 0.426, 0.426, 0.15, 16, St / 4)
  e.box(11957833, -0.41, 0.76, 1.22, 0.68, 1.2, 0.08, 0.04)
  e.cylinder(11957833, -0.41, 1.32, 1.22, 0.34, 0.34, 0.08, 16, St / 4)
  e.ball(5058594, -0.19, 0.83, 1.28, 0.073)
  e.box(9064758, 0.57, 0.96, 1.16, 0.65, 0.76, 0.14, 0.07)
  e.box(16761946, 0.57, 0.96, 1.238, 0.52, 0.63, 0.04, 0.02)
  e.box(8866095, 0.57, 0.96, 1.268, 0.058, 0.65, 0.048)
  e.box(8866095, 0.57, 0.96, 1.268, 0.56, 0.062, 0.048)
  e.box(14203793, -0.41, 0.08, 1.36, 1.09, 0.15, 0.46, 0.06)
  return e.mesh('cottage', n2())
}
function iI(n2, e) {
  let t = new ClayBuilder()
  for (let [i, r] of locations.houses.entries()) {
    t.ball(i === 1 ? 9940307 : 11124065, r.x, -0.096, -r.z, 2.04, 0.135, 1.96)
    for (let o of [-1, 1])
      (t.ball(9218372, r.x + o * 1.25, 0.17, -r.z + 1.03, 0.41, 0.4, 0.45),
        t.ball(11913302, r.x + o * 1.4, 0.11, -r.z + 1.25, 0.23, 0.23, 0.28))
  }
  for (let [i, r, o] of [
    [-2.36, 6.6, 1.9],
    [1.47, 6.48, 1.65],
    [3.65, 6.61, 1.29],
  ])
    (t.cylinder(9855294, i, 0.55 * o, -r, 0.18, 0.28, o, 8),
      t.ball(7903558, i, o, -r, 0.89, 0.91, 0.88),
      t.ball(9613643, i - 0.39, o - 0.05, -r + 0.34, 0.59, 0.56, 0.58),
      t.ball(10532947, i + 0.4, o + 0.1, -r + 0.27, 0.57, 0.66, 0.63))
  n2.add(t.mesh('yards', e()))
}
function rI(n2, e) {
  let t = new ClayBuilder()
  for (let i = 0; i < 6; i++) {
    let r = -8.05 + i * 0.84
    t.cylinder(11368778, r, 0.273, -2.08, 0.094, 0.106, 0.55, 8)
  }
  t.box(12947804, -5.95, 0.313, -2.1, 4.45, 0.17, 0.095, 0.037)
  n2.add(t.mesh('field fence', e()))
}
function oI(n2, e) {
  let t = new ClayBuilder()
  for (let r of [0.185, 0.906]) t.box(3958910, 0, r, 0, 6.7, 0.178, 4.4, 0.086)
  t.box(16047545, 0.03, 0.54, 0, 6.41, 0.62, 4.12, 0.13)
  t.box(3298924, -3.22, 0.536, 0, 0.27, 0.88, 4.35, 0.13)
  t.box(12276292, 0.64, 0.515, 2.33, 0.46, 0.06, 1, 0.027)
  n2.add(nt(t.mesh('book · fixed', e()), locations.book))
  let i = new ClayBuilder()
  i.box(11225400, 0, 0.75, 0, 4, 1.5, 3.8, 0.3)
  i.box(16765571, 0, 1.437, 0, 4.02, 0.17, 3.82, 0.085)
  i.box(7353907, 0, 1.5, 0, 3.82, 0.07, 3.61, 0.034)
  i.box(16761998, 0, 0.39, 0, 4.01, 0.14, 3.812, 0.066)
  for (let r = 0; r < 3; r++)
    for (let o = 0; o < 3; o++) {
      let s = (r - 1) * 1.14,
        a = (o - 1) * 1.095
      i.cylinder(16100691, s, 1.57, a, 0.554, 0.54, 0.23, 14)
      i.cylinder(16763766, s, 1.696, a, 0.47, 0.49, 0.055, 14)
      for (let c = 0; c < 3; c++)
        i.ball(
          9983289,
          s + 0.25 * Math.cos(2 * c + r),
          1.72,
          a + 0.25 * Math.sin(2 * c + r),
          0.078,
          0.047,
          0.076,
        )
    }
  i.box(12143933, 0, 2.03, -1.76, 4.02, 1.41, 0.21, 0.098, -0.24)
  i.box(16767640, 0, 2.03, -1.64, 3.74, 1.15, 0.074, 0.034, -0.24)
  n2.add(nt(i.mesh('open biscuit tin · fixed', e()), { x: 16.3, z: 9.2 }))
}
function C_(n2, e) {
  iI(n2, e)
  rI(n2, e)
  oI(n2, e)
}
function mf(n2, e) {
  let t = new ClayBuilder()
  if (n2 === 'trip') {
    t.cylinder(11819559, 0, 0.056, 0, 0.241, 0.244, 0.103, 16)
    t.cylinder(15571001, 0, 0.109, 0, 0.227, 0.247, 0.049, 16)
    t.cylinder(16760664, 0, 0.139, 0, 0.192, 0.207, 0.017, 16)
    for (let i = 0; i < 5; i++) {
      let r = (i * St) / 5
      t.ball(7616288, 0.135 * Math.cos(r), 0.146, 0.135 * Math.sin(r), 0.03, 0.021, 0.033)
    }
    t.ball(9192739, 0, 0.146, 0, 0.039, 0.027, 0.036)
  } else {
    t.ball(16031272, 0, 0.089, 0, 0.247, 0.091, 0.223)
    for (let i = 0; i < 7; i++) {
      let r = (i * St) / 7
      t.ball(
        i % 2 ? 14845726 : 16759086,
        0.144 * Math.cos(r),
        0.104,
        0.14 * Math.sin(r),
        0.098,
        0.078,
        0.098,
      )
    }
    for (let i = 0; i < 4; i++)
      t.ball(
        i % 2 ? 16772246 : 16764242,
        0.072 * Math.cos(i * 1.57),
        0.16,
        0.078 * Math.sin(i * 1.57),
        0.089,
        0.062,
        0.078,
      )
    t.ball(10137911, 0.085, 0.205, 0.098, 0.055, 0.021, 0.069)
  }
  return t.mesh(n2 + ' portion', e)
}
function _3(n2) {
  let e = new THREE.Shape()
  e.moveTo(-n2, 0)
  e.bezierCurveTo(-n2, -1.24 * n2, n2, -1.24 * n2, n2, 0)
  e.bezierCurveTo(0.68 * n2, -0.6 * n2, -0.68 * n2, -0.6 * n2, -n2, 0)
  return e
}
function P_(n2) {
  let e = new ClayBuilder(),
    t = [
      [0, -0.042],
      [0.235, -0.042],
      [0.354, -3e-3],
      [0.386, 0.043],
      [0.356, 0.062],
      [0.321, 0.034],
      [0.223, 4e-3],
      [0, 4e-3],
    ]
  e.add(
    new THREE.LatheGeometry(
      t.map(([i, r]) => new THREE.Vector2(i, r)),
      28,
    ),
    16773076,
  )
  e.ring(13794111, 0, 0.054, 0, 0.356, 0.013)
  e.add(new THREE.ShapeGeometry(_3(0.155)).rotateX(-Math.PI / 2), 9851691, 0, 8e-3, -0.059)
  return e.mesh('moon plate', n2)
}
function R_(n2, e) {
  let t = new THREE.Group(),
    i = new ClayBuilder()
  i.cylinder(13673325, -0.31, -0.045, 0, 0.036, 0.036, 0.65, 9, 0, 0, -1.27)
  i.ring(16100413, -0.64, -0.072, 0, 0.096, 0.025, 0)
  t.add(i.mesh('brass knot', e()))
  let r = new ClayBuilder(),
    o = new THREE.Shape()
  o.moveTo(-0.52, -0.62)
  o.lineTo(0.52, -0.62)
  o.quadraticCurveTo(0.59, -0.62, 0.59, -0.55)
  o.lineTo(0.59, 0.37)
  o.lineTo(0.32, 0.67)
  o.lineTo(-0.32, 0.67)
  o.lineTo(-0.59, 0.37)
  o.lineTo(-0.59, -0.55)
  o.quadraticCurveTo(-0.59, -0.62, -0.52, -0.62)
  let s = _3(0.366).getPoints(24),
    a = new THREE.Vector2()
  s.forEach((d) => {
    ;((d.y += 0.12), d.rotateAround(a, -0.91))
  })
  o.holes = [new THREE.Path(s)]
  let c = new THREE.ExtrudeGeometry(o, {
    depth: 0.047,
    bevelSize: 0.014,
    bevelThickness: 0.014,
    bevelSegments: 1,
  })
  r.add(c, 16770223)
  let l = new THREE.Shape()
  l.absarc(0, 0, 0.429, 0, St, false)
  l.holes = [new THREE.Path(s)]
  r.add(new THREE.ShapeGeometry(l), 3164008, 0, 0, 0.064)
  r.box(14115124, 0, -0.528, 0.062, 1.1, 0.069, 0.032, 0.015)
  r.ring(12548921, 0, 0.505, 0.076, 0.068, 0.019, 0)
  for (let [d, p] of [
    [0.345, 0.19],
    [-0.359, -0.251],
    [0.067, 0.304],
  ])
    r.ball(15568694, d, p, 0.071, 0.044)
  let u = r.mesh('moon invitation', e())
  u.position.set(-0.648, -0.54, 0.248)
  u.rotation.x = -0.465
  let f = new ClayBuilder()
  f.add(new THREE.ShapeGeometry(new THREE.Shape(s)), 16758080)
  let h = f.mesh('lit crescent', e(), false)
  h.material.side = THREE.DoubleSide
  h.material.emissive.setHex(16763726)
  h.position.z = 0.04
  u.add(h)
  t.add(u)
  n2.add(t)
  return (d, p) => {
    let x = d.night
    if (((t.visible = x.invited >= 0), !t.visible)) return
    let m = Math.max(0, d.tick - x.invited) / 20,
      g = p.hover === 'switch'
    ;((t.rotation.z = (x.served >= 0 ? 0.13 : -0.07) + 0.23 * Math.sin(6 * m) * Math.exp(-m)),
      (t.rotation.y = 0.14 + (g ? 0.34 : 0) + 0.67 * Math.exp(-1.9 * m)),
      u.material.emissive.setHex(g ? 9325846 : d.on ? 0 : 5320731))
  }
}
function I_(V, z) {
  const g = new THREE.Group()
  nt(g, { x: xr.x, z: xr.z - 0.475 }, 0.827)
  g.scale.set(0.9, 0.82, 1)
  const C = 8009512,
    S = 11953719,
    i = 15969608,
    j = 16772527,
    b = 16774870,
    H = 1648706,
    J = 2520187,
    K = 1200218,
    E = 13320491,
    X = 2187152,
    N = 9824724,
    m = new ClayBuilder()
  m.box(C, 0, -0.603, -0.032, 1.2, 0.175, 0.27, 0.051)
  m.box(S, 0, -0.65, -0.013, 1.31, 0.079, 0.31, 0.031)
  m.box(i, 0, -0.596, 0.112, 1.166, 0.021, 0.014)
  m.box(C, 0, 0, 0, 1.678, 1.066, 0.195, 0.073)
  m.box(S, 0, 0, 0.058, 1.646, 1.035, 0.123, 0.054)
  m.box(i, 0, 0, 0.106, 1.566, 0.965, 0.05, 0.024)
  m.box(4597555, 0, 0, 0.115, 1.538, 0.933, 0.044, 0.021)
  const B = m.mesh('walnut frame and brass rim', z())
  g.add(B)
  V.add(g)
  const L = (x) => {
      const f = new ClayBuilder(),
        M = new ClayBuilder()
      let y = f
      const r = (e, t, s, o, a, l, n2 = 0, h = 4e-3) => y.box(l, e, t, a, s, o, 0.012, h, 0, 0, n2)
      function d(e, t, s, o = 3e-3, a = 7e-3) {
        let l = new THREE.Shape(s.map(([h, v]) => new THREE.Vector2(h, v)))
        const n2 = new THREE.ExtrudeGeometry(l, {
          depth: a,
          steps: 1,
          bevelEnabled: o > 0,
          bevelThickness: o,
          bevelSize: o,
          bevelSegments: 1,
          curveSegments: 3,
        })
        y.add(n2, e, 0, 0, t)
      }
      const R = (e, t) => Array.from({ length: e }, (s, o) => t((o * 2 * Math.PI) / e, o)),
        c = (e, t, s, o, a, l, n2 = 0, h = 12, v = 2e-3) =>
          d(
            l,
            a,
            R(h, (q) => [
              e + s * Math.cos(q) * Math.cos(n2) - o * Math.sin(q) * Math.sin(n2),
              t + s * Math.cos(q) * Math.sin(n2) + o * Math.sin(q) * Math.cos(n2),
            ]),
            v,
          ),
        p = (e, t, s, o, a, l = 4, n2 = 0.021) =>
          d(
            a,
            o,
            R(l * 2, (h, v) => [
              e + s * (v % 2 ? 0.36 : 1) * Math.sin(h + n2),
              t + s * (v % 2 ? 0.36 : 1) * Math.cos(h + n2),
            ]),
            1e-3,
          ),
        T = (e, t, s, o, a, l = 0.174) =>
          d(
            a,
            l,
            [
              [0, 0],
              [-0.21, 0.42],
              [-0.17, 0.7],
              [0, 1],
              [0.18, 0.65],
              [0.19, 0.4],
            ].map(([n2, h]) => [
              e + o * (n2 * Math.cos(s) + h * Math.sin(s)),
              t + o * (h * Math.cos(s) - n2 * Math.sin(s)),
            ]),
            2e-3,
          ),
        _ = (e, t, s) =>
          d(
            e,
            t,
            [
              [-0.72, -0.407],
              [0.72, -0.407],
              [0.72, s.at(-1)],
              ...s
                .map((o, a) => [-0.72 + (1.44 * a) / (s.length - 1), o])
                .reverse()
                .slice(1),
            ],
            2e-3,
          )
      r(0, 0, 1.49, 0.89, 0.141, x ? 1656400 : 1516613, 0, 5e-3)
      _(
        x ? 2189171 : 3686507,
        0.148,
        [-0.067, -0.032, -0.096, -0.12, -0.07, -0.01, 0.025, -0.031, -0.064, -0.042, 0.048, 0.016],
      )
      _(
        x ? 4165745 : 2447210,
        0.157,
        [-0.19, -0.14, -0.153, -0.117, -0.142, -0.234, -0.09, -0.046, -0.094, -0.025],
      )
      _(
        x ? 2185045 : 1324363,
        0.166,
        [-0.248, -0.245, -0.222, -0.24, -0.209, -0.235, -0.205, -0.175, -0.16],
      )
      for (const e of [-0.763, 0.763])
        for (const t of [-0.454, 0.454])
          (c(e, t, 0.047, 0.047, 0.142, C), p(e, t, 0.038, 0.157, i, 4, 0))
      for (const [e, t, s] of [
        [-0.644, 0.182, 0.024],
        [-0.581, 0.33, 0.013],
        [-0.297, 0.279, 0.025],
        [-0.203, 0.356, 0.015],
        [0.14, 0.331, 0.026],
        [0.385, 0.295, 0.017],
        [0.632, 0.146, 0.022],
        [0.683, 0.261, 0.011],
        [0.093, 0.075, 0.014],
        [-0.206, 0.058, 0.012],
      ])
        p(e, t, s, 0.151, b)
      c(-0.449, 0.252, 0.071, 0.071, 0.155, i, 0, 21)
      r(-0.45, 0.199, 0.239, 0.016, 0.172, b)
      r(-0.449, 0.174, 0.16, 9e-3, 0.174, i, 0, 0)
      for (let e = -2; e <= 2; e++) {
        const t = e * 0.477
        r(-0.449 + 0.108 * Math.sin(t), 0.252 + 0.108 * Math.cos(t), 9e-3, 0.032, 0.167, j, -t, 0)
      }
      r(-0.449, -0.233, 0.144, 0.127, 0.19, 15045707, 0, 5e-3)
      for (let e = 0; e < 4; e++) {
        let t = [0.28, 0.1, -0.075, -0.224][e],
          s = -0.564 + e * 0.06,
          o = [-0.06, -0.028, -0.016, -0.045][e]
        const a = 0.144 + o,
          l = s - 0.5 * a * Math.sin(t),
          n2 = o - 0.5 * a * Math.cos(t)
        r(l, n2, 0.046, a + 0.027, 0.195, 16761709, t)
        c(s, o + 9e-3, 0.023, 0.026, 0.19, 16761709, t)
      }
      c(-0.303, -0.135, 0.042, 0.092, 0.192, 16761709, -0.91, 16)
      c(-0.468, -0.149, 0.121, 0.106, 0.201, 16759651, 0, 24)
      r(-0.45, -0.325, 0.16, 0.147, 0.205, E)
      r(-0.45, -0.263, 0.184, 0.047, 0.216, i)
      r(-0.45, -0.25, 0.187, 0.016, 0.228, j)
      p(-0.45, -0.332, 0.044, 0.219, b)
      c(-0.461, 0.069, 0.178, 0.046, 0.175, b, 0, 24)
      c(-0.461, 0.069, 0.163, 0.033, 0.187, X, 0, 24)
      c(-0.461, 0.069, 0.131, 0.022, 0.199, b, 0, 22)
      for (const e of [-1, 1]) {
        for (let t = 0; t < 3; t++)
          T(
            0.645 * e,
            -0.394,
            (t - 1) * 0.65 * e,
            [0.106, 0.161, 0.09][t],
            t === 1 ? 8367195 : 6465153,
            0.185 + t * 9e-3,
          )
        c(0.633 * e, -0.345, 0.017, 0.017, 0.218, i, 0, 9)
      }
      for (let e = 0; e < 7; e++) {
        const t = e / 6,
          s = -0.263 + t * 0.455,
          o = -0.053 + 0.067 * Math.sin(t * Math.PI) - t * 0.125
        c(s, o, 0.011, 0.011, 0.188, j, 0, 8, 1e-3)
      }
      if (x) {
        const e = (o, a) => [-0.048 + 0.854 * o + 0.52 * a, 0.205 - 0.52 * o + 0.854 * a]
        let [t, s] = e(-0.133, 0)
        y.add(new THREE.TorusGeometry(0.055, 0.015, 5, 18), b, t, s, 0.173)
        d(b, 0.167, [e(-0.121, 0.099), e(0.121, 0.099), e(0.09, -0.107), e(-0.09, -0.107)], 6e-3)
        for (const o of [0.044, -0.056]) {
          const a = 0.105 + 0.14 * o
          d(3247281, 0.181, [e(-a, o + 0.021), e(a, o + 0.021), e(a, o - 0.021), e(-a, o - 0.021)], 2e-3)
        }
        ;[t, s] = e(0, 0.09)
        c(t, s, 0.124, 0.035, 0.189, b, -0.547, 20)
        c(t, s, 0.102, 0.022, 0.202, 4179663, -0.547, 18)
        d(5298386, 0.211, [
          e(0.08, 0.097),
          [0.117, 0.227],
          [0.159, 0.193],
          [0.166, 0.127],
          [0.148, 0.155],
          [0.116, 0.188],
          e(0.09, 0.08),
        ])
        for (let o = 0; o < 3; o++)
          r(0.315, -0.303 - o * 0.036, 0.463 - o * 0.078, 0.017, 0.186, 9947028, -0.09)
        for (const [o, a, l] of [
          [0.328, 0.036, 0.23],
          [0.446, 0.113, -0.05],
          [0.57, 0.026, -0.25],
        ]) {
          r(o, -0.119 + a * 0.5, 0.014, 0.24 + a, 0.185, 12506463, l, 0)
          for (const n2 of [-1, 1]) T(o, -0.207, n2 * 0.63, 0.132, n2 === 1 ? 8500809 : 10013797, 0.192)
        }
      } else {
        r(-0.078, 0.317, 0.027, 0.178, 0.161, i)
        d(
          10211518,
          0.17,
          [
            [-0.145, 0.306],
            [-0.012, 0.306],
            [0.087, 0.155],
            [-0.238, 0.155],
          ],
          5e-3,
        )
        r(-0.077, 0.155, 0.345, 0.037, 0.189, i)
        r(-0.078, 0.309, 0.148, 0.021, 0.186, 15171645)
        d(11429440, 0.176, [
          [-0.244, -0.402],
          [0.198, -0.402],
          [0.341, -0.329],
          [0.424, -0.211],
          [0.532, -0.167],
          [0.491, -0.161],
          [0.362, -0.195],
          [0.228, -0.292],
        ])
        for (const e of [-1, 1]) {
          const t = e * 0.04
          d(
            15973474,
            0.188,
            [
              [-0.024 + 2 * t, -0.402],
              [0.01 + 2 * t, -0.402],
              [0.314 + t, -0.288],
              [0.422 + 0.35 * t, -0.203],
              [0.499, -0.173],
              [0.408 + 0.35 * t, -0.199],
              [0.291 + t, -0.281],
            ],
            1e-3,
          )
        }
        for (let e = 0; e < 3; e++) {
          const t = 0.224 + e * 0.15,
            s = -0.014 + e * 0.058
          r(t, s - 0.134, 0.021, 0.148, 0.187, i)
          r(t, s - 0.212, 0.077, 0.025, 0.198, S)
          d(
            E,
            0.183,
            [
              [t - 0.083, s + 0.037],
              [t, s + 0.126],
              [t + 0.083, s + 0.037],
            ],
            4e-3,
          )
          r(t, s + 0.03, 0.156, 0.019, 0.203, i)
          c(t, s + 0.124, 0.014, 0.018, 0.196, i)
        }
      }
      if (
        ((y = M),
        p(-0.464, -0.143, 0.051, 0.218, 16774572, 5, 0.05),
        p(-0.206, 0.112, 0.033, 0.221, j),
        p(0.261, 0.21, 0.044, 0.181, i),
        x)
      ) {
        for (const [e, t, s] of [
          [0.163, 0.059, 0.85],
          [0.165, -0.082, 1.16],
          [0.221, -0.147, 0.55],
        ])
          (d(
            2734810,
            0.197,
            [
              [0, 0.062],
              [0.024, 0.019],
              [0.032, -4e-3],
              [0.023, -0.023],
              [0, -0.032],
              [-0.022, -0.023],
              [-0.031, -2e-3],
              [-0.023, 0.021],
            ].map(([o, a]) => [e + s * o, t + s * a]),
          ),
            c(e - 9e-3, t - 2e-3, 6e-3, 0.013, 0.211, b, -0.37, 9))
        for (const [e, t, s] of [
          [0.31, 0.036, 0.23],
          [0.451, 0.113, -0.05],
          [0.589, 0.026, -0.25],
        ]) {
          for (let o = -1; o <= 1; o += 2)
            for (let a = 0; a < 3; a++)
              c(
                e + 0.019 * o + s * (1 - a) * 0.042,
                t - 0.049 + a * 0.049,
                0.019,
                0.033,
                0.21,
                a === 0 ? 15771187 : 16764235,
                s - o * 0.61,
              )
          T(e - s * 0.062, t + 0.042, -s, 0.084, 16772227, 0.212)
        }
      } else {
        c(-0.078, 0.105, 0.052, 0.044, 0.191, 16767861, 0, 18)
        for (let e = -1; e <= 1; e++)
          r(-0.078 + 0.081 * e, 0.026 + 0.02 * Math.abs(e), 0.012, 0.043, 0.192, i, e * 0.56, 0)
        for (let e = 0; e < 3; e++) {
          const t = 0.224 + e * 0.15,
            s = -0.014 + e * 0.058
          c(t, s - 0.018, 0.053, 0.051, 0.193, 16755772, 0, 16)
          c(t, s - 0.012, 0.035, 0.044, 0.204, j, 0, 15)
        }
      }
      const F = f.mesh(x ? 'cup to wheat' : 'shade to three lamps', z(), false),
        A = M.mesh('carved enamel highlights', z(), false),
        w = A.geometry.attributes.color,
        I = w.array.slice(),
        G = A.geometry.attributes.position.array
      let U = -2
      return {
        parts: [F, A],
        trace: (e) => {
          if (e !== U) {
            U = e
            for (let t = 0; t < I.length; t += 3) {
              let s = 1.14
              if (e >= 0) {
                const o = Math.max(0, 1 - Math.abs(G[t] - (1.68 * e - 0.795)) / 0.262)
                s += o * o * 2.24
              }
              w.array[t] = I[t] * s
              w.array[t + 1] = I[t + 1] * s
              w.array[t + 2] = I[t + 2] * s
            }
            w.needsUpdate = true
          }
        },
      }
    },
    u = /* @__PURE__ */ new Map()
  let k,
    P = false
  const D = (x) => {
    if (P || x.night.invited < 0 || !globalThis.requestIdleCallback) return
    const f = x.runtime.farm.learned ? 'water' : 'lamp'
    u.has(f) ||
      ((P = true),
      requestIdleCallback((M) => {
        P = false
        !u.has(f) && M.timeRemaining() > 10 && u.set(f, L(f === 'water'))
      }))
  }
  return (x) => {
    const { story: f, review: M } = x.night
    if (((g.visible = !!f), !f)) {
      D(x)
      return
    }
    k !== f &&
      (k && g.remove(...u.get(k).parts),
      u.has(f) || u.set(f, L(f === 'water')),
      g.add(...u.get(f).parts),
      (k = f))
    const y = M >= 70 && M <= 119 ? (M - 70) / 49 : CarvingVisit.step
    u.get(f).trace(document.body.classList.contains('still') ? -1 : y)
  }
}
function sI(n2) {
  let e = new ClayBuilder(),
    t = new THREE.Shape(
      [
        [-0.45, 0.15],
        [0.45, 0.15],
        [0.55, 0],
        [0.45, -0.15],
        [-0.45, -0.15],
        [-0.55, 0],
      ].map(([r, o]) => new THREE.Vector2(r, o)),
    )
  e.add(
    new THREE.ExtrudeGeometry(t, { depth: 6.5, bevelEnabled: false }).rotateY(Math.PI / 2),
    16760344,
    -3,
  )
  let i = (r, o, s, a, c) => {
    let l = new THREE.CylinderGeometry(s, a, o, 12).scale(0.147, 1, 0.535).rotateZ(Math.PI / 2)
    e.add(l, c, r + o / 2)
  }
  i(-4, 0.27, 0, 0.27, 3814206)
  i(-3.73, 0.73, 0.27, 1, 16306586)
  e.box(12632776, 3.625, 0, 0, 0.25, 0.3, 1.1, 0.066)
  for (let r of [3.55, 3.7]) e.box(15328991, r, 0, 0, 0.036, 0.311, 1.117, 0.016)
  e.box(15889784, 3.87, 0, 0, 0.26, 0.3, 1.095, 0.09)
  return Li(e.mesh('yellow pencil', n2()), 'pencil')
}
function aI(n2) {
  let e = new ClayBuilder()
  e.box(16218232, 0, 0, 0, 1.6, 0.2, 1.4, 0.094)
  e.box(16772302, -0.26, 0, 0, 0.59, 0.208, 1.406, 0.075)
  e.box(5875355, -0.28, 0, 0, 0.29, 0.212, 1.411, 0.058)
  return Li(e.mesh('eraser', n2()), 'eraser')
}
function cI(n2) {
  let e = new ClayBuilder()
  e.cylinder(13266477, 0, -0.026, 0, 0.306, 0.312, 0.097, 14)
  e.cylinder(16760665, 0, 0.035, 0, 0.295, 0.321, 0.079, 14)
  for (let [i, r, o] of [
    [0.025, 0.04, 0.044],
    [-0.16, 0.104, 0.055],
    [0.17, -0.06, 0.046],
    [-0.08, -0.13, 0.043],
    [0.066, 0.17, 0.036],
  ])
    e.ball(8143404, i, 0.079, r, o, 0.027, o)
  let t = e.mesh('biscuit edge', n2())
  t.material.emissive.setHex(4792329)
  t.scale.set(2.75, 2.4, 2.55)
  nt(t, { x: 13.85, z: 7.5 }, 1.58)
  t.rotation.z = 0.24
  return Li(t, 'cookie')
}
function gc([n2, e, t]) {
  let i = new THREE.EdgesGeometry(new THREE.BoxGeometry(n2 + 0.05, e + 0.04, t + 0.05)),
    r = new THREE.LineSegments(
      i,
      new THREE.LineDashedMaterial({
        color: 16737080,
        dashSize: 0.13,
        gapSize: 0.075,
        depthTest: false,
        transparent: true,
        opacity: 0.98,
      }),
    )
  r.computeLineDistances()
  r.name = 'conflict'
  r.renderOrder = 12
  return r
}
function S3(n2, e) {
  if (xn(e)) return -0.32
  let t = qn(e)
  if (Math.abs(t.z) <= 2.2) {
    if (t.x >= 3.15 && t.x <= 4.5) return -n2.runtime.roadRise - (n2.seed === 'support' ? 0.2 : 0)
    if (t.x >= 9.5 && t.x <= 10.85) return -n2.runtime.roadRise
  }
  return 0.012
}
function L_(n2, e) {
  let t = { pencil: sI(e), eraser: aI(e), cookie: cI(e) },
    i = /* @__PURE__ */ new Map()
  for (let o of ['pencil', 'eraser', 'cookie']) {
    let s = t[o],
      a = e()
    a.transparent = true
    a.opacity = 0.75
    a.depthWrite = false
    let c = new THREE.Mesh(s.geometry, a)
    c.renderOrder = 6
    c.add(gc(w3[o]))
    c.name = o + ' preview'
    i.set(o, c)
    n2.add(s, c)
  }
  let r = []
  return (o, s) => {
    let a = s.preview,
      c = a ?? (o.pending && { ...o.pending, valid: true })
    for (let x of ['pencil', 'eraser']) {
      let m = t[x],
        g = o[x],
        b = l1(o, x)
      nt(m, g, b.bottom + w3[x][1] / 2, g.angle)
      m.rotation.set(0, g.angle, b.tilt, 'YXZ')
      let y = x === 'pencil' ? o.bridge.stable : o.bridge.supported
      m.visible = a?.id !== x || y
      m.material.emissive.setHex(s.hover === x && !a ? 9983265 : 0)
    }
    let l = a?.id === 'cookie'
    for (
      t.cookie.visible = !l || a.giftIndex !== void 0,
        t.cookie.material.emissive.setHex(
          s.hover === 'cookie' && s.hoverGift === void 0 ? 11563052 : 4792329,
        );
      r.length < o.gifts.length;

    ) {
      let x = new THREE.Mesh(t.cookie.geometry, e())
      x.name = 'relief biscuit'
      x.userData = { pick: 'cookie', giftIndex: r.length }
      x.castShadow = true
      n2.add(x)
      r.push(x)
    }
    if (
      (r.forEach((x, m) => {
        let g = o.gifts[m]
        x.visible = !!g && !(l && a.giftIndex === m)
        x.visible &&
          (nt(x, g, (tc(g, o) ?? S3(o, g) + 2e-3) + 0.078),
          x.material.emissive.setHex(s.hoverGift === m ? 10245925 : 3151620))
      }),
      i.forEach((x) => {
        x.visible = false
      }),
      !c)
    )
      return
    let { id: u, pose: f, valid: h } = c
    if (u !== 'pencil' && u !== 'eraser' && u !== 'cookie') return
    let d = i.get(u)
    d.visible = true
    d.children[0].visible = !h
    d.material.opacity = a ? 0.83 : 0.47
    d.material.emissive.setHex(h ? 4861200 : 9250327)
    let p = u === 'cookie' ? (tc(f, o) ?? S3(o, f)) : S3(o, f)
    u === 'pencil' && (a?.bridge ?? Qo(o, f, o.eraser)).stable && (p = -o.runtime.roadRise)
    nt(
      d,
      f,
      Math.max(0.03, p + w3[u][1] / 2) +
        (u === 'cookie' && tc(f) != null ? 0.069 : a?.id === u ? 0.26 : 0.07),
      f.angle,
    )
  }
}
function lI(n2, e) {
  let t = new ClayBuilder()
  for (let i of ur)
    (t.cylinder(11296820, 0.835 * i, 0.226, 1.17, 0.074, 0.088, 0.46, 10),
      t.ring(16372102, 0.835 * i, 0.361, 1.17, 0.079, 0.018),
      t.box(16771002, i * 1.18, 0.018, 0, 0.071, 0.035, 2.4),
      t.box(16771002, i * 0.994, 0.018, 1.17, 0.37, 0.035, 0.072))
  if ((t.box(16771002, 0, 0.018, -1.17, 2.4, 0.035, 0.071), n2))
    for (let i = 0; i < 24; i++) {
      let r = (i * St) / 24
      t.box(16774356, 1.13 * Math.sin(r), 0.016, 1.13 * Math.cos(r), 0.195, 0.025, 0.06, 0, r)
    }
  return t.mesh('foundations · test entrance', e(), false)
}
function T3(n2) {
  let e = new ClayBuilder()
  for (let t = 0; t < 3; t++)
    e.box(
      t === 1 ? 12349755 : 14523733,
      0,
      0.069 + t * 0.115,
      0,
      0.94 - t * 0.033,
      0.118,
      0.29,
      0.024,
      0,
      t * 0.033,
    )
  for (let t of ur) e.box(7947826, t * 0.258, 0.19, 0, 0.047, 0.371, 0.333, 0.022)
  return e.mesh('timber', n2())
}
function uI(n2, e) {
  let t = n2 === 'station',
    i = 8536619,
    r = new ClayBuilder()
  r.box(11105618, 0, 0.085, 0, 2.42, 0.174, 2.35, 0.078)
  r.box(14128473, 0, 0.196, 0, 2.39, 0.086, 2.35, 0.032)
  r.box(13938045, 0, 0.074, 1.3, t ? 1.54 : 1.01, 0.15, 0.52, 0.051)
  for (let m of ur)
    for (let g of ur) r.box(9793881, m * 1.024, 0.184, g * 0.962, 0.295, 0.283, 0.282, 0.043)
  let o = new ClayBuilder()
  for (let m of ur)
    for (let g of ur)
      (o.box(i, m * 1.024, 0.738, g * 0.962, 0.198, 1.47, 0.204, 0.047),
        o.box(12944721, m * 1.024, 0.25, g * 0.962, 0.23, 0.082, 0.24, 0.032))
  for (let m of ur) o.box(10049078, 0, 1.378, m * 0.962, 2.345, 0.206, 0.232, 0.054)
  let s = new ClayBuilder(),
    a = t ? 16771526 : 14459490,
    c = t ? 0.81 : 1.3
  for (let m of ur) {
    s.box(a, m * 1.012, c / 2, 0, 0.153, c, 1.88, 0.055)
    let g = t ? 0.199 : 0.5
    s.box(a, m * (0.99 - g * 0.5), 0.65, 0.954, g, 1.3, 0.146, 0.044)
  }
  if ((s.box(a, 0, 0.65, -0.954, 2.05, 1.3, 0.15, 0.051), t)) {
    for (let m of ur) {
      s.ring(7225899, 1.12 * m, 0.63, 0.07, 0.411, 0.074, 0, St / 4)
      for (let g = 0; g < 4; g++)
        s.box(8933935, 1.12 * m, 0.63, 0.07, 0.057, 0.804, 0.053, 0.019, (g * St) / 8)
      s.cylinder(15048274, 1.12 * m, 0.63, 0.07, 0.121, 0.13, 0.12, 12, 0, 0, St / 4)
      s.box(i, 0.906 * m, 0.68, 0.977, 0.141, 1.38, 0.202, 0.048)
    }
    s.box(14724964, 0, 0.256, -0.626, 1.53, 0.512, 0.436, 0.057)
    s.box(13006914, 0, 0.506, -0.621, 1.66, 0.105, 0.5, 0.041)
  } else {
    s.box(7750961, 0, 0.656, 0.94, 0.978, 1.28, 0.12, 0.044)
    s.box(11100984, 0, 0.65, 1.008, 0.851, 1.19, 0.069, 0.033)
    for (let m of ur) {
      s.box(7878177, 0, 0.64, 1.073, 0.077, 1.32, 0.065, 0.026, 0, 0, m * 0.583)
      s.box(10704174, m * 1.11, 0.66, 0, 0.069, 0.096, 2.035, 0.028)
      s.cylinder(7683882, m * 1.15, 0.709, 0, 0.462, 0.462, 0.082, 20, 0, 0, St / 4)
      s.cylinder(5664836, m * 1.2, 0.709, 0, 0.397, 0.397, 0.035, 20, 0, 0, St / 4)
      s.box(15644483, m * 1.23, 0.665, 0, 0.042, 0.625, 0.041, 0.016)
      for (let g = 0; g < 3; g++)
        for (let b of ur)
          s.box(16764756, m * 1.235, 0.556 + g * 0.139, b * 0.09, 0.054, 0.194, 0.089, 0.024, b * 0.934)
      s.ball(16771492, m * 1.236, 0.976, 0, 0.034, 0.076, 0.05)
      s.ball(15779452, 0.795 * m, 0.27, 1.168, 0.244, 0.29, 0.217)
      s.ring(9259560, 0.795 * m, 0.52, 1.168, 0.113, 0.023)
      s.cylinder(14726508, 0.795 * m, 0.581, 1.168, 0.14, 0.096, 0.093, 10)
    }
  }
  let l = new ClayBuilder(),
    u = t ? 3571585 : 14513712,
    f = new THREE.Shape([
      new THREE.Vector2(-1.15, 0),
      new THREE.Vector2(1.15, 0),
      new THREE.Vector2(0, 0.619),
    ])
  l.add(new THREE.ExtrudeGeometry(f, { depth: 2.03, bevelEnabled: false }), 16768682, 0, -0.028, -1.02)
  for (let m of ur) {
    l.box(t ? 2248793 : 11160868, 0.655 * m, 0.221, 0, 1.527, 0.157, 2.59, 0.077, 0, 0, -0.48 * m)
    for (let g = -2; g <= 2; g++)
      l.box(u, 0.676 * m, 0.299, 0.504 * g, 1.509, 0.175, 0.536, 0.086, 0, 0, -0.48 * m)
  }
  if ((l.box(t ? 4427656 : 16427844, 0, 0.645, 0, 0.308, 0.252, 2.59, 0.117), t)) {
    l.ring(7487016, 0, 0.146, 1.142, 0.243, 0.039, 0)
    for (let m = 0; m < 3; m++)
      l.box(8406568, 0, 0.146, 1.144, 0.449, 0.028, 0.042, 0.013, 0, 0, (m * St) / 6)
    l.ball(15175988, 0, 0.146, 1.146, 0.068)
  } else {
    l.box(8471334, 0, 0.182, 1.104, 0.031, 0.548, 0.041)
    for (let m = 0; m < 5; m++) {
      let g = m % 2 === 0 ? 1 : -1
      l.box(11951641, 0.052 * g, 0.05 + m * 0.073, 1.122, 0.073, 0.154, 0.053, 0.026, 0, 0, -g * 0.67)
    }
  }
  let h = r.mesh(n2 + ' · base', e),
    d = o.mesh(n2 + ' · posts', e),
    p = s.mesh(n2 + ' · walls', e),
    x = l.mesh(n2 + ' · roof', e)
  d.position.y = p.position.y = 0.236
  x.position.y = 1.638
  return [h, d, p, x]
}
function fI(n2) {
  let e = new ClayBuilder(),
    t = n2.startsWith('house') ? -0.41 : 0,
    i = n2 === 'station' ? 1.56 : 0.91
  e.box(16764792, 0, 0.024, 0, 2.42, 0.047, 2.42, 0.02)
  e.box(16769698, t, 0.039, 1.568, i, 0.059, 0.684, 0.027)
  for (let o of [1.35, 1.57, 1.79]) e.box(13336643, t, 0.075, o, i, 0.018, 0.029)
  if (n2 === 'station')
    for (let o = -6; o <= 6; o++) {
      let s = o * 0.23
      e.box(16765586, 1.16 * Math.sin(s), 0.02, 1.42 + 1.16 * Math.cos(s), 0.18, 0.027, 0.043, 0, 0, s)
    }
  let r = new THREE.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.77,
    depthWrite: false,
  })
  return e.mesh('doorstep preview', r, false)
}
function D_(n2, e, t, i) {
  let r = new THREE.Group(),
    o = new THREE.Group(),
    s = t[0].material
  r.name = e
  o.position.y = -1.13
  o.add(...t)
  r.add(o)
  n2.add(r)
  let a = e.startsWith('house'),
    c = new ClayBuilder()
  if (a)
    for (let x of [-1, 1])
      for (let m of [-1, 1])
        c.box(16760919, 0.57 + x * 0.139, 0.96 + m * 0.173, 1.258, 0.193, 0.253, 0.015)
  else c.ball(16760915, 0.762, 1.384, 1.114, 0.112, 0.151, 0.124)
  let l = c.mesh(e + ' · window', i(), false),
    u = Bs(1.36)
  u.position.set(a ? 0.57 : 0.762, a ? 0.96 : 1.38, 1.39)
  o.add(l, u)
  let f = []
  if (a)
    for (let x of ur) {
      let m = new THREE.Group(),
        g = new ClayBuilder()
      g.box(9981999, x * 0.116, 0, 0, 0.231, 0.662, 0.072, 0.035)
      for (let b of [-0.214, 0.214]) g.box(13599816, x * 0.116, b, 0.051, 0.248, 0.06, 0.077, 0.024)
      m.add(g.mesh('shutter', s))
      m.position.set(0.57 + x * 0.321, 0.96, 1.25)
      f.push(m)
      o.add(m)
    }
  let h = new THREE.Group(),
    d = i()
  d.transparent = true
  d.opacity = 0.412
  d.depthWrite = false
  for (let x of t) {
    let m = new THREE.Mesh(x.geometry, d)
    m.position.copy(x.position)
    m.position.y += 0.34
    m.renderOrder = 4
    h.add(m)
  }
  let p = gc([2.42, 0.083, 2.42])
  p.position.y = 0.071
  h.add(fI(e), p)
  h.name = e + ' · move'
  n2.add(h)
  return (x, m, g) => {
    let b = el(x.night, e)
    ;(nt(r, b, 1.13, b.angle),
      (r.userData.pick = g ? e : void 0),
      (r.userData.anchor = g),
      (r.visible = g || t.some((v) => v.visible)),
      (l.visible = u.visible = g && !x.on),
      l.material.emissive.setHex(15699748))
    let y = x.tick - x.night.tapTick,
      M = x.night.tapped === e && y >= 0 && y < 40 ? Math.sin((y * Math.PI) / 40) : 0
    ;(f.forEach((v, S) => {
      v.rotation.y = (S ? 1 : -1) * (0.08 + M * 1.4)
    }),
      s.emissive.setHex(m.hover === e && !m.preview ? 7422241 : M > 0 ? 6699029 : 0))
    let w = m.preview?.id === e ? m.preview : null
    ;((h.visible = !!w),
      w &&
        (nt(h, w.pose, 0.031, w.pose.angle),
        (p.visible = !w.valid),
        d.emissive.setHex(w.valid ? 4072468 : 8790803)))
  }
}
function z_(n2, e, t, i) {
  let r = lI(e === 'station', t)
  n2.add(r)
  let o = uI(e, t()),
    s = D_(n2, e, o, t),
    a = new ClayBuilder()
  for (let u of ur)
    for (let f of ur) a.cylinder(12093015, u * 1.018, 0.053, f * 0.967, 0.163, 0.201, 0.106, 12)
  let c = a.mesh(e + ' · marked post feet', t()),
    l = Array.from({ length: 4 }, () => i.clone())
  n2.add(c, ...l)
  return (u, f) => {
    let h = u.night[e],
      d = h.pose,
      p = h.progress,
      x = h.done >= 0
    ;((r.visible = h.start >= 0 && !x),
      nt(r, d, 0, d.angle),
      r.material.emissive.setHex(h.blocked ? 9247755 : 0),
      (c.visible = p > 360 && p < 900 && !x),
      nt(c, d, 0, d.angle),
      (c.scale.y = THREE.MathUtils.smoothstep(p, 360, 600)))
    let m = 0,
      g = [600, 900, 1200, 1500, 1700]
    for (let b = 0; b < o.length; b++) {
      let y = o[b],
        M = THREE.MathUtils.clamp((p - g[b]) / (g[b + 1] - g[b]), 0, 1)
      if (((y.visible = x || (M > 0 && h.materials > b)), b === 3)) {
        let w = x ? 1 : THREE.MathUtils.smoothstep(M, 0, 1)
        ;((y.scale.x = 0.16 + 0.84 * w), (y.position.x = (e === 'station' ? 1 : -1) * 1.28 * (1 - w)))
      } else y.scale.y = x ? 1 : Math.max(0.047, M)
      y.visible && m++
    }
    ;(l.forEach((b, y) => {
      if (((b.visible = h.materials - m > y && !x), !b.visible)) return
      let M = e === 'granary' ? -1.47 : 1.47,
        w = M * Math.cos(d.angle),
        v = M * Math.sin(d.angle)
      nt(b, { x: d.x + w, z: d.z + v }, 0.018 + y * 0.369, d.angle + Math.PI / 2)
    }),
      s(u, f, x))
  }
}
function k_(n2, e) {
  let t = T3(e),
    i = z_(n2, 'station', e, t),
    r = z_(n2, 'granary', e, t),
    o = ['house0', 'house1', 'house2'].map((a) => D_(n2, a, [E_(e)], e)),
    s = Array.from({ length: 8 }, (a, c) => {
      let l = t.clone()
      l.userData.stock = true
      l.position.set(
        -0.8 + (c % 2 ? 1 : -1) * 0.496,
        0.029 + Math.floor(c / 4) * 0.362,
        -1.79 + (Math.floor(c / 2) % 2 ? 1 : -1) * 0.19,
      )
      n2.add(l)
      return l
    })
  return (a, c) => {
    let l = a.runtime.town.sites,
      u =
        a.night.granary.materials +
        a.night.station.materials +
        +(l.granary.journey >= 80) +
        +(l.station.journey >= 80)
    s.forEach((f, h) => {
      f.visible = h < 8 - u
    })
    o.forEach((f) => f(a, c, true))
    r(a, c)
    i(a, c)
  }
}
function hI(n2, e) {
  let t = new ClayBuilder()
  t.box(11828038, -4.85, 0.011, 0.739, 5.56, 0.048, 0.52, 0.024)
  t.box(8998962, -4.69, 0.036, 0.858, 4.26, 0.023, 0.128, 0.011)
  for (let d of [-6.5, -4]) t.box(8998962, d, 0.036, 0.656, 0.17, 0.024, 0.449, 0.011)
  for (let d = 0; d < 24; d++) {
    let p = -7.5 + 0.214 * d
    t.ball(d % 3 === 0 ? 12946766 : 11301694, p, 0.027, 0.997 + 0.026 * Math.sin(d), 0.17, 0.045, 0.09)
  }
  t.ball(11630659, -2.66, 0.024, 0.896, 0.321, 0.021, 0.284)
  n2.add(t.mesh('furrow outlet', e(), false))
  let i = new ClayBuilder()
  i.box(8869168, 0, 5e-3, 0, 1, 0.024, 0.24, 0.011)
  for (let d of [-1, 1]) i.box(12749645, 0, 0.022, d * 0.153, 1, 0.053, 0.077, 0.026)
  let r = e(),
    o = i.mesh('overflow groove', r, false),
    s = o.clone()
  n2.add(o, s)
  let a = new ClayBuilder()
  a.box(2669260, 0, 0.029, 0, 1, 0.02, 0.219, 0.01)
  a.box(9955566, 0, 0.041, 0.075, 1, 9e-3, 0.038)
  let c = a.mesh('water front', e(), false),
    l = new THREE.InstancedMesh(c.geometry, c.material, 32)
  l.frustumCulled = false
  l.name = 'channel flow'
  let u = new THREE.Object3D()
  n2.add(l)
  let f = 6 - 1.35 / Math.cos(Tt)
  function h(d, p, x, m) {
    let g = (-Math.max(0, p - f) * m) / (6 - f),
      b = (-Math.max(0, x - f) * m) / (6 - f)
    nt(d, a1((p + x) / 2), (g + b) / 2)
    d.rotation.z = Math.atan2(b - g, x - p)
    d.scale.x = Math.hypot(x - p, b - g)
    d.updateMatrix()
  }
  h(o, 0, f, 0)
  return (d) => {
    let p = d.runtime.roadRise + (d.seed === 'support' ? 0.2 : 0)
    h(s, f, 6, p)
    let x = d.water.channel,
      m = 0,
      g = 0
    function b(y, M) {
      M <= y || (h(u, y, M, p), l.setMatrixAt(g++, u.matrix))
    }
    for (; m < x.length; ) {
      if (x[m] <= 0) {
        m++
        continue
      }
      let y = m
      for (; m < x.length && x[m] > 0; ) m++
      ;(b(0.1 * y, Math.min(f, 0.1 * m)), b(Math.max(f, 0.1 * y), 0.1 * m))
    }
    ;((l.instanceMatrix.needsUpdate = true), (l.count = g))
  }
}
function dI(n2, e) {
  let t = new ClayBuilder()
  for (let o of [-1, 1]) {
    t.box(13739127, 2 * o, -0.164, 0, 1, 0.338, 1.5, 0.076)
    t.box(15056519, 2 * o, -0.016, 0, 0.986, 0.061, 1.48, 0.029)
    for (let s of [-0.31, 0.04, 0.36]) t.ball(12092764, 2 * o + s, 0.017, o * 0.598, 0.095, 0.046, 0.085)
  }
  t.box(13345651, 0, -0.086, 0, 3.06, 0.19, 1.52, 0.087)
  for (let o = 0; o < 6; o++) {
    let s = o * 0.458 - 1.146
    t.ball(15717538, s, 7e-3, Math.sin(o) * 0.224, 0.268, 0.019, 0.235)
  }
  n2.add(nt(t.mesh('ford · 3H', e(), false), or, 0, Tt))
  let i = new ClayBuilder()
  i.box(3588811, 0, 0, 0, 3, 0.07, 1.5, 0.034)
  i.ball(12710888, -0.86, 0.036, 0.28, 0.239, 0.011, 0.038)
  i.ball(12710888, 0.94, 0.036, -0.36, 0.38, 0.011, 0.042)
  let r = i.mesh('shallow crossing', e(), false)
  r.material.transparent = true
  r.material.depthWrite = false
  r.renderOrder = 1
  n2.add(nt(r, or, 0.026, Tt))
  return (o) => {
    let s = Math.min(1, o.water.shoal / (3.6 * waterUnit))
    ;((r.visible = s > 0),
      (r.scale.x = 0.08 + 0.92 * Math.sqrt(s)),
      (r.scale.y = 0.05 + 0.45 * s),
      (r.material.opacity = 0.51 + 0.4 * s))
  }
}
function xf(n2) {
  let e = n2.water.flood / waterUnit
  return e <= 1 ? -0.32 + 0.325 * e : e < 3 ? 5e-3 + 0.0175 * (e - 1) : 0.041 + 0.095 * (e - 3)
}
function pI(n2, e) {
  let t = new ClayBuilder()
  t.box(2473683, 0, 0, 0, 1.48, 0.035, 1.56, 0.017)
  t.box(9498848, -0.713, 0.02, 0, 0.035, 9e-3, 1.45)
  let i = t.mesh('flood · wheel marks', e(), false)
  i.material.transparent = true
  i.material.depthWrite = false
  i.material.opacity = 0.74
  i.renderOrder = 2
  n2.add(nt(i, dt(3.23), 0.025, Tt))
  let r = new ClayBuilder(),
    o = [
      [3.85, 2.19],
      [2.5, 2.19],
      [2.22, 2.62],
      [-2.22, 2.62],
      [-2.5, 2.19],
      [-3.85, 2.19],
    ],
    s = [...o, ...o.map(([l, u]) => [-l, -u])],
    a = new THREE.Shape(s.map(([l, u]) => new THREE.Vector2(l, u)))
  r.add(new THREE.ShapeGeometry(a).rotateX(-Math.PI / 2), 2802129, 0, 0.0165)
  for (let l of [-1, 1])
    (r.box(11073510, l * 3.169, 0.017, 2.15, 1.31, 0.01, 0.06),
      r.box(11727853, l * 3.169, 0.017, -2.15, 1.31, 0.01, 0.06),
      r.ball(10612460, l * 1.41, 0.019, 2.53 * l, 0.626, 7e-3, 0.047))
  r.ball(10153703, -2.87, 0.017, 0.63, 0.21, 0.01, 0.029)
  r.ball(10153703, 0.67, 0.017, -1.15, 0.33, 0.01, 0.039)
  let c = r.mesh('flood · bridge', e(), false)
  c.material.transparent = true
  c.material.opacity = 0.57
  c.material.depthWrite = false
  c.renderOrder = 1
  n2.add(nt(c, dt(7), 0, Tt))
  return (l) => {
    let u = l.water.flood / waterUnit
    c.visible = u > 0
    let f = xf(l)
    ;((c.position.y = f - 0.0165),
      (c.scale.z = Math.min(1, 0.42 + u * 0.29)),
      (i.visible = u >= 1),
      (i.scale.x = Math.min(1, 0.11 + (u - 1) * 0.54)),
      (i.scale.z = Math.min(1, 0.35 + u * 0.26)),
      nt(i, dt(3.17 - i.scale.x * 0.74), Math.max(0.011, f - 0.015), Tt))
  }
}
function mI(n2, e) {
  let t = new ClayBuilder()
  t.add(new THREE.CylinderGeometry(0.079, 0.069, 0.018, 8), 3128011)
  let i = t.mesh('spilled water', e(), false),
    r = new THREE.InstancedMesh(i.geometry, i.material, 512)
  n2.add(r)
  let o = new THREE.Object3D()
  return (s) => {
    let a = Object.values(s.water.cells)
    a.length > r.instanceMatrix.count &&
      (n2.remove(r),
      r.dispose(),
      (r = new THREE.InstancedMesh(i.geometry, i.material, a.length * 2)),
      n2.add(r))
    r.count = a.length
    r.frustumCulled = false
    r.name = 'water · 0.1H cells'
    for (let c = 0; c < a.length; c++) {
      let l = a[c],
        u = Math.min(1, 0.33 + 0.14 * Math.sqrt(l.amount))
      nt(o, l, 0.016)
      o.scale.set(u, Math.min(4, 0.6 + l.amount / 300), u)
      o.updateMatrix()
      r.setMatrixAt(c, o.matrix)
    }
    a.length && (r.instanceMatrix.needsUpdate = true)
  }
}
function N_(n2, e) {
  let t = [hI(n2, e), dI(n2, e), pI(n2, e), mI(n2, e)]
  return (i) => t.forEach((r) => r(i))
}
function A3(n2, e) {
  let t = xf(n2),
    i = e.motion === 'drift' ? 0.015 * Math.sin((n2.tick - n2.hazard.start) * 0.31) : 0
  return { ..._t(e, 0.215), y: t + 0.135 + i, surface: t }
}
function gI(n2) {
  let e = new ClayBuilder()
  e.box(10111015, 0, -0.085, 0, 0.21, 0.136, 0.86, 0.042)
  e.box(15636811, 0, -0.028, 0, 0.205, 0.056, 0.849, 0.027)
  e.box(16765064, 0.049, 1e-3, 0.124, 0.029, 6e-3, 0.391)
  e.box(12214318, -0.039, 1e-3, -0.127, 0.018, 6e-3, 0.343)
  for (let t of [-1, 1])
    (e.box(7813666, 0, -0.068, t * 0.316, 0.216, 0.154, 0.059, 0.023),
      e.ball(16767371, 0, -0.061, t * 0.427, 0.045, 0.032, 9e-3))
  return e.mesh('drift · wooden float', n2())
}
function xI(n2) {
  let e = new ClayBuilder(),
    t = new ClayBuilder()
  e.box(13869163, 0, -0.06, 0, 0.127, 0.12, 0.8, 0.036)
  for (let r of [-1, 1])
    (e.box(6765358, 0, -0.064, 0.31 * r, 0.156, 0.143, 0.075, 0.028),
      t.box(8934206, 0, -0.281, 0.309 * r, 0.141, 0.451, 0.134, 0.031),
      t.cylinder(12482373, 0, -0.012, 0.31 * r, 0.086, 0.086, 0.04, 10),
      t.ring(15252601, 0, -0.164, 0.31 * r, 0.089, 0.012))
  t.box(7950914, 0, -0.107, 0, 0.129, 0.088, 0.708, 0.028)
  let i = new ClayBuilder()
  for (let r of [-1, 1]) i.box(11165753, 0.5, 0, 0.31 * r, 1, 0.091, 0.096, 0.023)
  return {
    grip: e.mesh('shore · handhold', n2()),
    post: t.mesh('shore · landing posts', n2()),
    braces: i.mesh('shore · braces', n2()),
  }
}
function U_(n2) {
  let e = new ClayBuilder()
  for (let r = 0; r < 3; r++) {
    let o = new THREE.TorusGeometry(0.54, 0.029, 5, 17, 1.48)
    e.add(o, 13172721, 0, 0, 0, St / 4, (r * St) / 3)
  }
  let t = e.mesh('rescue · ripples', n2(), false)
  t.material.transparent = true
  t.material.depthWrite = false
  t.renderOrder = 3
  t.material.emissive.setHex(3633783)
  let i = new ClayBuilder()
  for (let r = 0; r < 8; r++) {
    let o = 0.25 + (St * r) / 8
    i.ball(
      r % 2 ? 7726313 : 13956330,
      0.339 * Math.cos(o),
      0.033 + (r % 3) * 0.021,
      0.392 * Math.sin(o),
      0.038,
      0.043 + (r % 3) * 0.017,
      0.043,
    )
  }
  return { circle: t, bubbles: i.mesh('rescue · splash', n2(), false) }
}
function F_(n2, e, t) {
  let i = new THREE.Group()
  i.name = t + ' · rescue'
  n2.add(i)
  let r = t === 'drift' ? gI(e) : null,
    o = t === 'cling' ? xI(e) : null
  r && i.add(r)
  o && i.add(o.grip, o.braces, o.post)
  let s = [U_(e), U_(e)]
  for (let f of s) i.add(f.circle, f.bubbles)
  let a = new ClayBuilder()
  for (let f = -2; f <= 2; f++)
    (a.ball(f % 2 ? 13866583 : 15382643, -0.335, 0.017, 0.216 * f, 0.121, 0.034, 0.146),
      a.ball(16373139, -0.371, 0.039, 0.213 * f, 0.072, 0.017, 0.08))
  let c = a.mesh('dry bank · landing', e(), false),
    l = new ClayBuilder()
  for (let f = 0; f < 5; f++)
    l.ball(3979726, 0.075 - f * 0.151, 9e-3, 0.089 * (f % 2 ? 1 : -1), 0.12, 0.014, 0.082)
  let u = l.mesh('dry bank · wet footprints', e(), false)
  i.add(c, u)
  return (f) => {
    let h = f.hazard.victims.find((b) => b.kind === t)
    if (((i.visible = !!h && (h.stage !== 'safe' || f.tick - h.landed < 50)), !h || !i.visible)) return
    let d = f.people[h.id],
      p = h.stage === 'water',
      x = A3(f, d),
      m = Math.atan2(h.bank.z - h.start.z, h.bank.x - h.start.x)
    if (
      (nt(c, h.bank, 0, m),
      (u.visible = h.landed >= 0 && f.tick - h.landed < 50),
      u.visible &&
        (nt(u, h.bank, 0, m), (u.scale.y = 1 - THREE.MathUtils.smoothstep(f.tick - h.landed, 25, 50))),
      r && ((r.visible = p), nt(r, x, x.y, d.angle)),
      o && ((o.grip.visible = o.post.visible = o.braces.visible = p), p))
    ) {
      nt(o.grip, x, x.y, d.angle)
      let b = _t({ ...h.bank, angle: m }, -0.29)
      ;(nt(o.post, b, 0.242, m), nt(o.braces, x, x.y - 0.075))
      let y = Math.atan2(b.z - x.z, b.x - x.x),
        M = Qe(x, b),
        w = 0.197 - x.y
      ;(o.braces.rotation.set(0, y, Math.atan2(w, M), 'YXZ'), (o.braces.scale.x = Math.hypot(M, w)))
    }
    let g = p ? 1 : h.stage === 'climb' ? 1 - THREE.MathUtils.smoothstep(h.progress, 0.34, 0.84) : 0
    s.forEach(({ circle: b, bubbles: y }, M) => {
      if (((b.visible = y.visible = g > 0), !b.visible)) return
      let w = ((f.tick - f.hazard.start) / 29 + M * 0.5) % 1
      ;(nt(b, d, x.surface + 0.023, -w * 0.73 + M * 0.81),
        (b.material.opacity = 0.98 * g * (1 - w * w)),
        b.scale.set(0.51 + w * 0.88, 0.43, 0.49 + w * 0.93),
        nt(y, d, x.surface + 0.026, d.angle + M * 2),
        y.scale.setScalar(0.36 + g * 0.8 * Math.sin(w * Math.PI)))
    })
  }
}
function yI(n2, e) {
  let t = new ClayBuilder()
  t.cylinder(9721139, 0, -0.036, 0, 0.068, 0.093, 0.734, 9)
  t.cylinder(15116374, 0, 0.331, 0, 0.061, 0.071, 0.094, 10)
  for (let f = 0; f < 4; f++) t.ring(16768915, 0, 0.012 + f * 0.083, 0, 0.075, 0.013)
  let i = t.mesh('bridge · water gauge', e()),
    r = new ClayBuilder()
  r.ring(4222322, 0, 0.09, 0, 0.081, 0.022)
  r.box(6459540, 0.074, 0.058, 5e-3, 0.032, 0.064, 0.077, 0.016)
  let o = r.mesh('bridge · old water mark', e(), false),
    s = new ClayBuilder()
  s.cylinder(6895909, 0, 0.514, 0, 0.042, 0.049, 0.497, 9)
  s.box(12924958, 0, 0.619, 0.21, 0.044, 0.29, 0.422, 0.022)
  s.box(16757565, 0, 0.698, 0.425, 0.043, 0.128, 0.083, 0.02)
  s.box(15747098, 0, 0.519, 0.433, 0.043, 0.096, 0.093, 0.02)
  s.box(16772284, 0, 0.619, 0.198, 0.059, 0.076, 0.207, 0.023)
  let a = s.mesh('bridge · no entry', e(), false)
  a.material.emissive.setHex(6690052)
  let c = new ClayBuilder()
  c.ring(11794657, 0, 0, 0, 0.128, 0.031)
  let l = c.mesh('bridge · water line', e(), false),
    u = [i, i.clone()].map((f, h) => {
      let d = new THREE.Group(),
        p = o.clone(),
        x = l.clone(),
        m = a.clone()
      nt(d, dt(h === 0 ? 3.34 : 10.66, 1.079), 0, Tt)
      d.add(f, p, m, x)
      n2.add(d)
      return { group: d, high: p, band: x, stop: m }
    })
  return (f) => {
    let h = f.hazard,
      d = f.runtime,
      p =
        !!f.pending ||
        d.closed ||
        f.water.danger ||
        h.victims.some((m) => m.stage === 'water' || m.stage === 'climb'),
      x = h.start >= 0 || h.fear > 0 || d.floodTrip > 0
    u.forEach(({ group: m, high: g, band: b, stop: y }) => {
      m.visible = x || p || f.water.flood > 0
      g.visible = x
      b.visible = f.water.flood > 0
      b.position.y = xf(f) + 0.018
      y.visible = p || (h.fear >= 2 && f.water.rising)
      y.rotation.y = 0.14 * Math.sin(f.tick * 0.37)
    })
  }
}
function O_(n2, e) {
  let t = F_(n2, e, 'drift'),
    i = F_(n2, e, 'cling'),
    r = yI(n2, e)
  return (o) => {
    t(o)
    i(o)
    r(o)
  }
}
function bf(n2, e, t, i = 0, r = 0) {
  let o = n2 === 'driver',
    s = n2 === 'bun'
  e.x = cs(e.x, r + (o ? 0.037 : s ? 0.024 : 0.172), t)
  e.y = cs(e.y, i + (o ? 0.915 : s ? 0.985 : 0.526), t)
  e.z = cs(e.z, o ? 0.361 : s ? 0.155 : 0.047, t)
}
function MI() {
  let n2 = new ClayBuilder()
  n2.cylinder(12411946, 0, 0.5, 0, 0.047, 0.054, 1, 10)
  for (let e of [0.058, 0.942])
    (n2.cylinder(16763997, 0, e, 0, 0.061, 0.061, 0.094, 10),
      n2.cylinder(11614240, 0, e, 0, 0.064, 0.064, 0.039, 10))
  return n2.mesh('Rescue pole', ln)
}
function V_(n2, e, t) {
  let i = n2.hazard,
    r = n2.runtime.emergency
  if (r.saluteUntil <= n2.tick || (i.start >= 0 && i.end < 0) || n2.night.invited >= 0) return
  let o = r.saluteUntil - 40,
    s = false
  if (i.mural && (e === 'farmer' || e === n2.cart.driver)) {
    for (let l = n2.log.length - 1; l >= 0 && n2.log[l].step >= o; l--)
      if (n2.log[l].kind === 'jointMural') {
        s = true
        break
      }
  }
  if (!s && r.salute !== e) return
  let a = t - o * Sn,
    c = Bi(a, 0, 0.23) - Bi(a, 1.08, 1.62)
  return { joint: s, t: a, rise: c, nod: Ki(pm * bI(a / 0.57, 0, 1)) }
}
function B_(n2, e) {
  let t = n2.hazard.victims.find((u) => u.id === e.id),
    i = e.motion === 'climb' ? (t?.progress ?? 0) : 0,
    r = Bi(i, 0.07, 0.99),
    o = A3(n2, e),
    s = gi(n2, e),
    a = 0.162 * Ki(pm * i),
    c = o.x + yf(e.angle) * a,
    l = o.z + Ki(e.angle) * a
  return {
    x: c,
    z: l,
    climb: i,
    rise: r,
    surface: o.surface,
    base: cs(o.surface - 0.328, s, r),
    y: cs(o.y + 0.02, s + 0.371, r) + 0.102 * Ki(pm * i),
  }
}
function G_() {
  let n2 = _I.clone()
  n2.raycast = () => {}
  let e = new THREE.Vector3(),
    t = new THREE.Vector3()
  function i(r, o, s, a, c, l) {
    let u = r.people[o],
      f = r.hazard,
      h = f.victims.find((A) => A.id === o),
      d = s.rotation.y,
      p = (A) => {
        let E = Math.atan2(A.z + s.position.z, A.x - s.position.x) - d
        return Math.atan2(Ki(E), yf(E))
      },
      x = (A, E, C, L) => {
        let D = E - s.position.x,
          P = L + s.position.z
        return A.set(D * yf(d) + P * Ki(d), C - s.position.y, D * Ki(d) - P * yf(d))
      },
      m = 0,
      g = 0,
      b = 0,
      y = 0,
      M = 0,
      w = 0,
      v = 0,
      S = 0,
      _ = 0.035,
      T = Ki(a * 3.11)
    switch (u.motion) {
      case 'drift':
      case 'cling':
      case 'climb': {
        let A = B_(r, u),
          E = h?.kind === 'drift',
          C = Ki(a * 9),
          L = f.target === o && f.helper && r.people[f.helper].motion === 'pull'
        if (
          ((M = A.base - s.position.y),
          (_ = Math.max(0.035, A.surface + 0.052 - s.position.y)),
          x(c, A.x, A.y, A.z),
          (c.y -= M),
          l.copy(c),
          (c.z -= 0.16),
          (l.z += 0.16),
          (v = C * (1 - A.rise)),
          u.motion === 'climb')
        ) {
          let D = Ki(A.climb * pm)
          g = 0.06 + 0.146 * D - 0.06 * A.rise
          m = -0.072 * D
          y = 0.149 - 0.593 * D + 0.12 * A.rise
          l.y += 0.092 * Math.max(0, C) * D
          l.x += 0.061 * C * D
          c.x -= 0.057 * D * +!L
          break
        }
        if (
          ((g = E ? -0.049 : 0.071),
          (m = 0.029 * T),
          (b = 0.22 * Ki(a * 2.45)),
          (y = (E ? 0.398 : 0.201) + 0.126 * T),
          !L)
        ) {
          let D = E
            ? Bi(a % 2.65, 0.02, 0.36) - Bi(a % 2.65, 1.77, 2.21)
            : Bi(a % 3.6, 1.84, 2.38) - Bi(a % 3.6, 2.69, 3.14)
          l.x = cs(l.x, E ? 0.084 : 0.46, D)
          l.y = cs(l.y, E ? 0.972 + 0.082 * C : 0.702, D)
          l.z = cs(l.z, E ? 0.373 + 0.126 * C : 0.139, D)
        }
        break
      }
      case 'pull': {
        if (!f.target) break
        let A = r.people[f.target],
          E = B_(r, A),
          C = Bi(a, 0.06, 0.76),
          L = (0.5 - 0.5 * yf(a * 6.7)) * C
        g = 0.186 * C - 0.119 * L
        m = -0.083 * C + 0.041 * L
        y = -0.291 + 0.121 * L
        let D = l.set(0.163 + 0.118 * C - 0.082 * L, 0.365 - 0.123 * C + 0.081 * L, 0.116),
          P = E.x - 0.16 * Ki(A.angle),
          N = E.z + 0.16 * yf(A.angle)
        x(t, P, E.y, N)
        e.subVectors(t, D)
        let R = e.length()
        if (R < 0.018) break
        e.divideScalar(R)
        let k = R * cs(0.41, 1, C)
        c.copy(D).addScaledVector(e, Math.min(0.236, 0.68 * k))
        n2.visible = true
        n2.position.copy(D).addScaledVector(e, -0.074)
        n2.quaternion.setFromUnitVectors(vI, e)
        n2.scale.y = k + 0.1
        break
      }
      case 'rest':
      case 'recover': {
        let A = u.motion === 'rest',
          E = !!h && h.restUntil - h.landed > 40,
          C = h && h.landed >= 0 ? (r.tick - h.landed) * Sn : a
        w = A ? Bi(C, 0, 0.35) : E ? 1 - Bi(a, 0, 0.58) : 0
        m = -0.162 * w + 8e-3 * T
        g = 0.082 * w
        y = -0.296 * w + 0.038 * T
        c.set(0.138, 0.413 + m, -0.136)
        l.set(0.168, 0.412 + m, 0.097)
        let L = f.victims.find((R) => R.stage === 'water' || R.stage === 'climb')
        if (L) {
          S = p(r.people[L.id])
          l.set(0.47, 0.479 + 0.052 * T, 0.169)
          y = 0.136
          break
        }
        if (A) {
          c.set(-0.105, 0.076, -0.244)
          l.set(0.194, 0.192, 0.102)
          b = -0.114 * Ki(a * 1.7)
          break
        }
        let D = E ? 0.43 : 0,
          P = Bi(a, D, D + 0.24) - Bi(a, 1.03, 1.42)
        c.x += 0.068 * P
        c.y += P * (0.112 + 0.033 * Ki(17 * a))
        l.y += P * (0.086 - 0.036 * Ki(17 * a))
        c.z += 0.074 * P
        l.z -= 0.054 * P
        y -= 0.25 * P
        let N = Bi(a, 1.18, 1.43) - Bi(a, 1.73, 1.99)
        h?.rescuedBy &&
          h.rescuedBy !== 'self' &&
          (h.rescuedBy !== 'player'
            ? (S = p(r.people[h.rescuedBy]) * Bi(a, 0.87, 1.31))
            : bf(o, l, Bi(a, 0.53, 0.81) - Bi(a, 1.09, 1.36), m, g),
          (l.y = cs(l.y, 0.934, N)),
          (l.z = cs(l.z, 0.358 + 0.099 * Ki(17 * a), N)),
          (y += (h.rescuedBy === 'player' ? 0.601 : 0.219) * N))
        break
      }
    }
    return { bob: m, lean: g, turn: b, look: y, sink: M, sit: w, kick: v, pivot: S, focusY: _ }
  }
  return { pole: n2, pose: i }
}
function wI() {
  let n2 = new ClayBuilder()
  n2.cylinder(7680801, 0, 0.085, 0, 0.037, 0.047, 0.419, 10)
  n2.box(13929794, 0, 0.315, 0, 0.364, 0.182, 0.192, 0.045)
  for (let o of Fs) n2.cylinder(16763772, 0.177 * o, 0.315, 0, 0.086, 0.086, 0.021, 12, 0, 0, vf / 2)
  let e = T3(() => ln)
  e.rotation.y = vf / 2
  let t = new ClayBuilder()
  t.ball(13341529, 0, 0, 0, 0.133, 0.19, 0.171)
  t.cylinder(14792830, 0, 0.171, 0, 0.1, 0.063, 0.092, 12)
  t.ring(9917489, 0, 0.143, 0, 0.079, 0.014)
  for (let o = -1; o <= 1; o++) t.ball(15445300, 0, 0.215, 0.048 * o, 0.041, 0.036, 0.031)
  let i = new ClayBuilder()
  i.cylinder(11686447, 0, 0, 0, 0.253, 0.159, 0.115, 22)
  i.ring(16768934, 0, 0.061, 0, 0.249, 0.022)
  let r = new ClayBuilder()
  r.ball(13003567, 0, 0, 0, 0.104, 0.103, 0.103)
  r.cylinder(16101463, 0, 0.075, 0, 0.097, 0.087, 0.066, 16)
  r.ring(16770730, 0, 0.11, 0, 0.09, 0.012)
  r.cylinder(7946274, 0, 0.11, 0, 0.08, 0.079, 5e-3, 16)
  return {
    hammer: n2.mesh('Mallet', ln),
    timber: e,
    sack: t.mesh('Trial sack', ln),
    tray: i.mesh('Serving bowl', ln),
    cup: r.mesh('Toast', ln),
    plot: mf('plot', ln),
    trip: mf('trip', ln),
  }
}
function H_() {
  let n2 = new THREE.Group(),
    e = Tl.hammer.clone(),
    t = Tl.timber.clone(),
    i = Tl.sack.clone(),
    r = Tl.tray.clone(),
    o = Tl.cup.clone(),
    s = { plot: Tl.plot.clone(), trip: Tl.trip.clone() }
  n2.add(e, t, i, r, o, s.plot, s.trip)
  n2.visible = false
  let a = new THREE.Vector3()
  function c(l, u, f, h, d, p, x, m, g) {
    let b = l.people[f],
      y = l.night,
      M = f === 'child',
      w = M ? 0.76 : 1,
      v = y.couriers.find((R) => R.id === f),
      S = h.rotation.y,
      _ = (R) => mm(Math.atan2(R.z + h.position.z, R.x - h.position.x) - S),
      T = (R) => Math.hypot(R.x - h.position.x, R.z + h.position.z)
    function A(R, k, F) {
      let W = k.x - h.position.x,
        H = k.z + h.position.z
      return R.set(W * gm(S) + H * Vs(S), F - h.position.y, W * Vs(S) - H * gm(S))
    }
    let E = p,
      C = 0,
      L = 0,
      D = 0.055,
      P = 0,
      N = 0
    n2.visible = true
    for (let R of n2.children) R.visible = false
    switch (b.motion) {
      case 'hammer': {
        e.visible = true
        let R = d % 1.32,
          k = En(R, 0.41, 0.74) - En(R, 0.81, 1.24),
          F = Vs(vf * En(R, 0, 0.47))
        C = 0.044 + 0.094 * k
        E = -0.076 * k + 0.024 * F
        D = -0.13 - 0.259 * k + 0.18 * F
        m.set(0.186 + 0.128 * k, 0.536 + 0.19 * F - 0.218 * k, 0.242)
        x.set(0.399, 0.265 - 0.095 * k, -0.175)
        e.position.copy(m)
        e.rotation.z = 0.26 * F - 1.75 * k
        break
      }
      case 'timber': {
        let { granary: R, station: k } = l.runtime.town.sites,
          F = (R.porter === f ? R : k).journey
        t.visible = F > 0
        let W = En(F, 80, 103) - En(F, 210, 239),
          H = 0.05 + 0.177 * W + 0.61 * p
        t.position.set(0.334, H, 0)
        x.set(0.297, H, -0.244)
        m.set(0.297, H, 0.244)
        C = 0.032 + 0.055 * (1 - W)
        D = 0.015 - 0.261 * (1 - W)
        break
      }
      case 'point':
      case 'carry':
        ;((i.visible = true),
          i.position.set(-0.192, 0.414 + p, 0),
          (C = 0.078),
          x.set(0.07, 0.431 + p, -0.147),
          m.set(0.07, 0.431 + p, 0.147),
          b.motion === 'point' && (m.set(0.481, 0.527 + 0.07 * Vs(4 * d), 0.212), (D = 0.32)))
        break
      case 'invite': {
        let R = En(d, 0.15, 0.91),
          k = l.on ? En(d, 0.77, 1.39) - En(d, 2.46, 2.97) : 0,
          F = En(d, 1.48, 2.16)
        D = -0.189 + 0.852 * R
        N = _($t) * (1 - R)
        m.set(0.126 + 0.113 * k, 0.32 + (0.69 - 0.291 * F) * k, 0.263)
        x.set(0.217, 0.391 + 0.165 * k, -0.271)
        break
      }
      case 'inspect':
      case 'load':
      case 'serve':
      case 'set': {
        if (!v?.food) {
          let q = v?.phase === 'pick',
            J = q ? Vs(vf * Ea(v.work / 30, 0, 1)) : 0.5 - 0.5 * gm(4 * d),
            Y = q ? 0.521 - 0.156 * J : 0.55 * En(y.setup, 0, 100) + 0.034
          x.set(0.239 + 0.145 * J, Y, -0.201)
          m.set(0.312, Y + 0.082 * J, 0.237)
          C = 0.039 + 0.068 * J
          D = -0.174 - 0.128 * J
          break
        }
        let R = s[v.food.source]
        r.visible = R.visible = true
        let k = v.phase === 'set' ? Ea(v.work / 30, 0, 1) : 0,
          F = En(k, 0.04, 0.53),
          W = En(k, 0.38, 29 / 30),
          H = Vs(vf * W),
          B = l.on && v.phase !== 'set' ? 0.13 : 0,
          I = v.target === 6 ? ns(l) : null,
          X = I ?? Zr[v.target],
          Z = Ea((T(X) - 0.62) * 0.37, 0, 0.16) * F
        if (
          (r.position.set(0.354 + 0.093 * F + Z, 0.524 + 0.142 * F - B, 0),
          (r.rotation.z = -0.27 * H),
          R.position.copy(r.position),
          (R.position.y += 0.058),
          v.phase === 'set')
        ) {
          let q = I ? I.y + 0.043 : Uu + 0.055
          R.position.lerp(A(a, X, q), W)
          R.position.y += 0.076 * H
        }
        x.set(r.position.x - 0.04, r.position.y - 0.041, -0.217)
        m.set(r.position.x - 0.04, r.position.y - 0.041, 0.217)
        m.x += 0.154 * H
        m.y += 0.139 * H
        C = 0.029 + 0.093 * F + 0.55 * Z
        D = -0.266 * F
        break
      }
      case 'offer': {
        let R = ns(l),
          k = T(R),
          F = y.offer * Sn,
          W = Vs(vf * Ea(F, 0, 1))
        N = _(R)
        D = -0.176 + 0.29 * En(F, 0.98, 1.9)
        L = Ea(mm(_(Bn) - N), -0.71, 0.71) * En(F, 1, 2)
        C = Ea((k - 0.61) * 0.474, 0, 0.241)
        let H = (B, I) => {
          let X = k - Math.sqrt(0.16402500000000003 - I * I)
          B.set(Ea(X, 0.072, 0.755), R.y + 0.014 - h.position.y, I)
        }
        H(x, -0.157)
        H(m, 0.164 - 0.133 * W)
        l.hazard.remembered.includes(f) && bf(f, m, En(F, 0, 0.26) - En(F, 0.57, 0.88), E, C)
        break
      }
      case 'pat': {
        let R = (y.offer - 40) * Sn,
          k = C3(R, 0.9, 0.222) + C3(R, 1.6, 0.222),
          F = En(R, 0.056, 0.689),
          W = Ea((T(Bn) - 0.232) / w, 0.194, 0.622)
        N = _(Bn)
        C = 0.105 * F + 0.079 * k
        E = -0.062 * k
        D = -0.29 + 0.69 * En(R, 0.99, 1.48)
        m.set(E3(0.166, W, F), E3(0.621, 0.223 / w + 0.072, k), 0.105)
        x.set(0.243, 0.451, -0.276)
        g.visible = k > 0.51
        g.position.copy(m)
        g.position.y += 0.056
        g.scale.setScalar(0.57 + k)
        break
      }
      case 'eat':
      case 'sit':
      case 'toast': {
        let R = T(mi[f]) < 0.29,
          k = y.review - (y.reviewLength - 80),
          F = y.review >= 0 && R && k >= 0 && k < 60 && l.hazard.remembered.includes(f),
          W = b.motion === 'toast' || F
        P = R ? En(y.setup, 74, 111) * (b.motion === 'sit' ? En(d, 0, 0.44) : 1) : 0
        let H = P * ((M ? 0.32 : 0.22) - 0.164 * w),
          B = (Uu + 0.064 - H) / w,
          I = y.served >= 0 ? C3((u.time + mi[f].x) % 4, 1.66, 0.749) : 0
        if (
          (x.set(0.237, B, -0.177),
          m.set(0.263, B + 0.129 * I, 0.156 - 0.124 * I),
          (E = 6e-3 * Vs(2 * d)),
          (D = -0.058 - 0.159 * I),
          (L = 0.196 * Vs(1.42 * d + mi[f].x)),
          M && y.served < 0)
        ) {
          let X = y.couriers.find((Z) => Z.target === 6)
          X && (L = Ea(_(l.people[X.id]), -0.942, 0.942))
        }
        if (M && R && y.served >= 0 && !W) {
          let X = u.eye,
            Z = y.review,
            q =
              Z >= 0 && y.reviewLength > 0
                ? En(Z, y.reviewLength - 11, y.reviewLength - 1)
                : +(y.taken >= 0 && !!X && T(X) < 2.7),
            J = _(ns(l)),
            Y = _(X || Bn),
            Q = mm(J + mm(Y - J) * q)
          N = Q * 0.48
          L = Q - N
          D = E3(-0.153, 0.188, q)
        }
        if (W) {
          let X = F ? k * Sn : d,
            Z = F ? 0.77 : 0,
            q = En(X - Z, 0.17, 0.87) - En(X, 2.19, 2.91)
          m.set(0.297, B + 0.313 * q, 0.214 + 0.129 * q)
          F && bf(f, m, En(X, 0, 0.24) - En(X, 0.46, Z), E)
          o.visible = X >= Z
          o.position.copy(m)
          o.position.y += 0.094
          o.rotation.z = 0.099 * q
          D = 0.14 + 0.193 * q
          L = -0.151
        }
        break
      }
    }
    return { bob: E, lean: C, turn: L, look: D, seat: P, pivot: N }
  }
  return { props: n2, pose: c }
}
function warmPress(el2, f, size) {
  const brush = el2.getContext('2d', { willReadFrequently: true })
  const ratio = el2.width / 44
  brush.setTransform(ratio, 0, 0, ratio, 22 * ratio, 22 * ratio)
  brush.clearRect(-22, -22, 44, 44)
  const time = THREE.MathUtils.clamp((f - 0.2) / 0.8, 0, 1)
  brush.globalAlpha = Math.min(time * 7, 1)
  brush.lineCap = 'round'
  for (let side of [0, Math.PI]) {
    const delta = (0.084 + 0.372 * time) * Math.PI
    for (const [width, color] of [
      [5.6, '#703817bc'],
      [3.4, '#ffd777'],
      [1.5, '#fff5c6'],
    ]) {
      brush.beginPath()
      brush.strokeStyle = color
      brush.lineWidth = width * Math.pow(44 / size, 0.74)
      brush.arc(0, 0, 18, side - delta, side + delta)
      brush.stroke()
    }
  }
}
function handsFull(s, id2) {
  const who = s.people[id2],
    motion = who.motion
  if (['drift', 'cling', 'climb', 'pull', 'rest', 'recover'].includes(motion)) return 'danger'
  const work = s.runtime.town.working[id2]
  if (
    motion === 'inspect' &&
    s.runtime.emergency.replacement === id2 &&
    s.runtime.emergency.transfer >= 0
  )
    return '我去接把手。'
  if (work === 'granaryTrial' && s.runtime.town.sites.granary.sack) return '这袋麦子得扶稳。'
  if (id2 === 'child' && (motion === 'tap' || motion === 'dish') && s.tick < 101)
    return '等我把碟子放好。'
  switch (motion) {
    case 'publicBasket':
      return '咱们一起抬。'
    case 'push':
      return '让我先把车推稳。'
    case 'load':
      return '装完这袋就好。'
    case 'unload':
      return '来，接一下！'
    case 'place':
      return '小心，灯还烫呢。'
    case 'scoop':
    case 'pour':
      return '等我倒完这碗水。'
    case 'reap':
    case 'thresh':
      return '麦穗都熟了！'
    case 'sow':
      return '等我播下这几颗。'
    case 'offer':
    case 'pat':
      return '给你留了个座。'
    case 'set':
      return '碟子还没放稳呢。'
    case 'hammer':
      return '小心锤子！'
    case 'toast':
      return '碰个杯吧！'
    case 'eat':
      return s.night.served < 0 ? '慢点儿，还热着呢。' : '坐我旁边吧。'
    case 'sit':
      return '坐我旁边吧。'
  }
  return ''
}
function welcome(id2, l, r, hand, time, amount, cautious, spare) {
  const age = Math.max(0, time - (hand.userData.started ?? time))
  const wave = Cradle.view?.calm ? 0 : Math.sin(age * 9.8) * Math.exp(-0.46 * age)
  const bend = Cradle.view?.calm ? 0 : Math.sin(age * 5.5)
  const reach = (out, x, y, z) => out.lerp(spare.set(x, y, z), amount)
  if (cautious) {
    reach(l, 0.15, 0.587, -0.175)
    reach(r, 0.098, 0.744, 0.234)
  } else if (id2 === 'child') {
    reach(l, 0.171, 0.802 + 0.075 * wave, -0.352 + 0.074 * wave)
    reach(r, 0.097, 0.523 + 0.043 * bend, 0.405)
  } else if (id2 === 'driver') {
    reach(l, 0.124, 0.497, -0.254)
    reach(r, 0.233, 0.809 + 0.024 * bend, 0.188)
  } else if (id2 === 'farmer') {
    reach(l, 0.125, 0.859 + 0.017 * bend, -0.255)
    reach(r, 0.115, 0.846, 0.25)
  } else if (id2 === 'braids') {
    reach(l, 0.154, 0.681 - 0.102 * wave, -0.301)
    reach(r, 0.124, 0.685 + 0.102 * wave, 0.301)
  } else if (id2 === 'artisan') {
    reach(l, 0.257, 0.632, -0.089)
    reach(r, 0.108, 0.55 - 0.04 * bend, 0.383)
  } else {
    reach(l, 0.246, 0.608, -0.068)
    reach(r, 0.246, 0.615, 0.068)
  }
}
function honeySculpt() {
  if (Cradle.shape) return Cradle.shape
  // tools/hand.py stores two counts, signed positions and four indices per quad.
  const I = Uint8Array.from(atob(palmMesh.trim()), (c) => c.charCodeAt(0)),
    Q = new DataView(I.buffer),
    M = Q.getUint16(0, true),
    R = Q.getUint16(2, true)
  let B = 4
  const g = new Float32Array(3 * M),
    C = []
  for (let A = 0; A < g.length; A++, B += 2) g[A] = Q.getInt16(B, true) / 16e3
  for (let A = 0; A < R; A++, B += 8) {
    const D = Q.getUint16(B, true),
      U = Q.getUint16(B + 2, true),
      E = Q.getUint16(B + 4, true),
      k = Q.getUint16(B + 6, true)
    C.push(D, U, E, D, E, k)
  }
  const w = new THREE.BufferGeometry()
  w.setAttribute('position', new THREE.Float32BufferAttribute(g, 3))
  w.setIndex(C)
  w.computeVertexNormals()
  return (Cradle.shape = w)
}
function SI() {
  const a = new THREE.Group(),
    h = new THREE.Group()
  a.name = 'A gentle hold'
  const u = new THREE.MeshStandardMaterial({
      color: 16764281,
      roughness: 0.48,
      metalness: 0.04,
      transparent: true,
      depthWrite: true,
      emissive: 16750130,
      emissiveIntensity: 0.35,
    }),
    P = { value: 0 },
    S = { value: 0 }
  u.customProgramCacheKey = () => 'warm hold 1'
  u.onBeforeCompile = (e) => {
    ;((e.vertexShader =
      `varying vec3 warmPos; uniform float palmClose;
` +
      e.vertexShader.replace(
        '#include <begin_vertex>',
        `
#include <begin_vertex>
warmPos=position;
float freeTip = (1.-smoothstep(.01,.42,position.y)) * (1.-palmClose);
transformed.x+=freeTip*.093*sign(position.x);
transformed.y+=freeTip*.031;`,
      )),
      (e.fragmentShader =
        `varying vec3 warmPos; uniform float palmTime;
` +
        e.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.15);
float glint=1.-smoothstep(.01,.076,abs(warmPos.x*.6+warmPos.y*.46-palmTime));
float palm=smoothstep(.14,.56,warmPos.y);
float fade=1.-smoothstep(1.02,1.57,warmPos.x+.42*warmPos.y);
float seam=1.-smoothstep(.016,.027,abs(warmPos.x+.53*warmPos.y-1.27));
outgoingLight=mix(outgoingLight,vec3(1.6,.93,.23),.18)+vec3(1.,.79,.34)*(.94*edge+.34*glint+.62*seam);
diffuseColor.a*=fade*(.87-.195*palm+.31*edge+.22*seam);
if(diffuseColor.a<.01)discard;
#include <opaque_fragment>`,
        )),
      (e.uniforms.palmClose = P),
      (e.uniforms.palmTime = S))
  }
  const w = new THREE.Mesh(honeySculpt(), u)
  w.name = 'Warm wax, collar pinch'
  w.raycast = () => {}
  w.renderOrder = 4
  const v = new ClayBuilder()
  function T(e, o, t, r, l, f) {
    const i = [
      [0, 1],
      [0.245, 0.287],
      [0.755, 0],
      [0.245, -0.287],
      [0, -1],
      [-0.245, -0.287],
      [-0.755, 0],
      [-0.245, 0.287],
    ]
    e.add(
      new THREE.ExtrudeGeometry(new THREE.Shape(i.map(([m, s]) => new THREE.Vector2(m * l, s * l))), {
        depth: 4e-3,
        steps: 1,
        bevelEnabled: false,
      }),
      f,
      o,
      t,
      r,
    )
  }
  T(v, 0.612, 0.718, -0.157, 0.109, 16775851)
  for (const [e, o] of [
    [0.48, 0.699],
    [0.573, 0.563],
    [0.703, 0.802],
  ])
    v.ball(16771729, e, o, -0.176, 0.016)
  const y = new THREE.MeshStandardMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      emissive: 16764511,
      emissiveIntensity: 1.23,
    }),
    g = v.mesh('Cuff stars', y, false)
  g.renderOrder = 5
  g.receiveShadow = false
  g.raycast = () => {}
  h.add(w, g)
  a.add(h)
  const x = []
  for (let e = 0; e < 3; e++) {
    const o = new ClayBuilder()
    T(o, 0, 0, 0, e === 0 ? 0.059 : 0.036, 16774820)
    const t = o.mesh('Gleam', y, false)
    t.renderOrder = 5
    t.receiveShadow = false
    t.raycast = () => {}
    x.push(t)
    a.add(t)
  }
  let d = -1,
    z = 1
  a.visible = false
  let c = 0,
    W = -1
  a.turn = (e, o) => {
    const t = Cradle.view
    if (
      ((!t || W !== Cradle.epoch || e.urgent) && ((W = Cradle.epoch), (c = 0)), !t || t.calm || e.urgent)
    )
      return
    const r =
        !e.held.visible &&
        !e.lamp.visible &&
        !e.wheel.visible &&
        !e.farm.props.visible &&
        !e.feast.props.visible &&
        ['idle', 'walk', 'hungry', 'rejoice', 'dish', 'tap'].includes(e.motion),
      l = ym(t.yaw) - Math.PI / 2 - e.root.rotation.y - e.figure.rotation.y,
      f = Math.atan2(Math.sin(l), Math.cos(l)),
      i = r && e.lift > 0 && e.ui.lifted === e.id ? f : 0,
      m = (i === 0 ? 6.5 : 4.9) * o
    let s = i - c
    ;(i !== 0 && (s = Math.atan2(Math.sin(s), Math.cos(s))),
      !r || Math.abs(s) > 3.2
        ? (c = 0)
        : (c += THREE.MathUtils.clamp(s * (1 - Math.exp(-o * 11)), -m, m)),
      Math.abs(c) < 1e-3 && (c = 0),
      (e.figure.rotation.y += c))
  }
  a.place = (e, o) => {
    const t = Cradle.view,
      r = e.lift,
      l = e.id === 'child',
      f = e.figure.scale.y
    if (((a.visible = !!(o > 0 && t && Cradle.veil !== e.id)), !a.visible)) {
      ;((d = -1), (a.userData.started = null))
      return
    }
    if (d < 0 || d > e.now) {
      a.userData.started = d = e.now
      const n2 = t.project(e.p, 0.55),
        p = Math.cos(e.root.rotation.y - ym(t.yaw))
      z = n2.x > innerWidth * 0.73 ? -1 : n2.x < innerWidth * 0.27 ? 1 : p > 0.26 ? -1 : 1
    }
    const i = Math.max(0, e.now - d),
      m = t.calm ? 1 : r,
      s = t.calm ? 1 : hn(o, 0, 1),
      j = t.calm ? 0 : hn(i, 0.75, 1.43),
      k = t.calm ? 0 : 0.04 * Math.sin(i * 3.7) * r,
      q = ym(t.yaw) - e.root.rotation.y - e.figure.rotation.y,
      b = (l ? 0.814 : 0.965) / f
    ;(a.scale.set(z * b, b, b),
      (a.rotation.y = q),
      a.position.set(0, ((l ? 0.38 : 0.498) + e.bob * f + 0.011) / f, 0),
      h.position.set(0.159 * (1 - s), 0.166 * (1 - s), 0.012 - 0.069 * (1 - s)),
      (h.rotation.z = 0.14 * (1 - m) + k),
      (P.value = hn(r, 0, 0.78)),
      (S.value = t.calm ? -2 : i * 1.23 - 0.17),
      (u.opacity = s * (1 - 0.46 * j)),
      (y.opacity = s * (1 - 0.72 * j)))
    for (let n2 = 0; n2 < x.length; n2++) {
      const p = x[n2],
        M = t.calm ? 0 : (i * 0.8 + n2 * 0.3) % 1,
        C = 0.68 * Math.sin(3.1416 * M)
      ;(p.position.set([-0.54, 0.58, -0.45][n2] + 0.037 * C, 0.03 + M * 0.47 - n2 * 0.085, 0.017),
        (p.rotation.z = 0.41 * M),
        p.scale.setScalar(Math.max(2e-3, C * 1.37)),
        (p.visible = !t.calm && C > 0.04 && i < 2.3))
    }
  }
  return a
}
function TI() {
  let n2 = new ClayBuilder()
  for (let t = -1; t <= 1; t++)
    n2.box(16774585, 0, 0.13 - 0.03 * Math.abs(t), t * 0.105, 0.026, 0.12, 0.036, 0.012, -t * 0.58)
  let e = n2.mesh(
    'Tap',
    new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 16767043, emissiveIntensity: 2 }),
    false,
  )
  e.raycast = () => {}
  return e
}
function makeVillager(i, te, Be) {
  let R = i === 'child',
    l = Li(new THREE.Group(), i)
  l.name = i
  Cradle.bodies[i] = l
  let Te = 0,
    d = new THREE.Group(),
    { coat: ke2, sleeve: We, pants: O2 } = b_(i),
    $ = y_(i),
    G = new lm()
  R && (d.scale.setScalar(0.76), $.scale.set(1.18, 1.08, 1.16))
  let se = fm(0.9, 0.82),
    D = new THREE.Mesh(
      new THREE.TorusGeometry(0.37, 0.023, 6, 36),
      new THREE.MeshBasicMaterial({ color: 16768617, toneMapped: false }),
    )
  D.rotation.x = Math.PI / 2
  D.position.y = 0.035
  D.raycast = () => {}
  let Ne2 = Fs.map((t) => {
      let S = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.019, 5, 18, 1.67), D.material)
      S.rotation.set(us / 2, 0, (t * us) / 2 - 0.835)
      S.position.set(0, 0.492, t * 0.082)
      S.raycast = () => {}
      return S
    }),
    ie2 = SI(),
    oe = A_(),
    ae = H_(),
    xe = G_(),
    w = Be.clone(),
    Je = w_(i),
    J = TI(),
    C = wl(),
    { lamp: r, light: Me } = hm()
  C.scale.setScalar(1.38)
  d.add(ke2, $, G.mesh, w, J, C, r, ie2, oe.props, ...Ne2)
  d.add(ae.props, xe.pole)
  l.add(d, se, D)
  let n2 = Gs(),
    a = Gs(),
    L = Gs(),
    Ue = Gs(),
    P = Gs(),
    N = Gs(),
    k = Gs(),
    Se = Gs(),
    u = Gs(),
    _e = { x: 0, z: 0 },
    B = Gs(),
    M = 0,
    le = 0,
    Ce2 = -1
  function Qe2(t, S, Ve, ne, Ze2, Q, De) {
    let E = t.people[i],
      s = E.motion,
      ze = t.runtime.town.working[i],
      Ye = ze === 'setup' && s === 'inspect',
      re = s === 'inspect' && t.runtime.emergency.replacement === i && t.runtime.emergency.transfer >= 0,
      Xe = s === 'load' && t.night.couriers.some((e) => e.id === i),
      qe2 = s === 'eat' && ze === 'meal',
      He2 = ze === 'granaryTrial' && !!t.runtime.town.sites.granary.sack,
      Fe = s === 'walk' && i === t.runtime.farm.carrier && t.water.bowl > 0,
      pe2 = s === 'drift' || s === 'cling' || s === 'climb',
      ce = pe2 || s === 'pull' || s === 'rest' || s === 'recover',
      f = S.time,
      y = Math.max(0, f - E.since * Sn)
    ;(f < Ce2 || (t.tick === 0 && !S.lifted) || Te !== Cradle.epoch) &&
      ((M = le = 0), (Te = Cradle.epoch))
    let he = Math.max(0, Math.min(0.1, f - Ce2))
    Ce2 = f
    let Ge2 =
        ce ||
        re ||
        s === 'publicBasket' ||
        s === 'push' ||
        s === 'load' ||
        s === 'unload' ||
        s === 'place' ||
        s === 'scoop' ||
        s === 'pour' ||
        s === 'reap' ||
        s === 'thresh' ||
        s === 'sow' ||
        s === 'offer' ||
        s === 'pat' ||
        s === 'set' ||
        s === 'hammer' ||
        s === 'toast' ||
        He2,
      Ae2 = S.lifted === i && !Ge2 && !handsFull(t, i)
    le = Ge2 ? 0 : Mf(le + (Ae2 ? he / 0.12 : M > 0 ? 0 : -he / 0.12))
    M = Ge2 ? 0 : Mf(M + (Ae2 ? he / 0.18 : -he / 0.15))
    d.position.y = 0.2 * hn(M, 0, 1)
    let Y =
      R &&
      Q.seated &&
      (s === 'tap' || s === 'dish' || s === 'point' || s === 'hungry') &&
      Math.hypot(E.x - locations.altar.x, E.z - locations.altar.z - 0.805) < 0.1
        ? hn(f, 4.98, 5.55)
        : 0
    d.position.x = 0.184 * Y * Gn(l.rotation.y)
    d.position.z = -0.184 * Y * ls(l.rotation.y)
    se.position.x = D.position.x = d.position.x
    se.position.z = D.position.z = d.position.z
    d.rotation.y = 0
    se.scale.setScalar(1 - 0.2 * M)
    se.visible = !pe2
    ie2.visible = le > 0 && Cradle.veil !== i
    let Ie = S.hover === i && !S.preview && t.night.review < 0 && t.night.served < 0
    D.visible = S.follow === i
    D.position.y = 0.035
    for (let e of Ne2) e.visible = Ie && !Ae2
    let Ke = s === 'water' || Fe ? 0.269 : 0.325,
      Le = (Ve * us) / Ke,
      tt2 = R && Q.active && !Q.stopped && (s === 'dish' || s === 'tap'),
      j = ne && !ce ? Gn(Le) * (tt2 ? 1 - hn(f, 2.8, 3.03) : 1) : 0,
      Oe = (Ke * Math.asin(j)) / us,
      T = Gn(3.1 * f + te * 0.96),
      me = ne ? 0.036 * Math.abs(j) : 9e-3 * T,
      p = me,
      x = 0,
      m = 0.25 + 0.04 * T,
      v = 0.17 * Gn(1.3 * f + te),
      V = 0,
      H = 0,
      be = 0,
      we = 0,
      F = null
    n2.set(0.02 + 0.145 * j, 0.294 + p, -0.216)
    a.set(0.02 - 0.145 * j, 0.294 + p, 0.216)
    r.scale.setScalar(1)
    w.visible = r.visible = C.visible = J.visible = false
    J.rotation.y = s === 'pat' ? us / 2 : 0
    oe.props.visible = ae.props.visible = xe.pole.visible = false
    let _ = He2 ? 'trial' : Fe ? 'water' : re ? 'push' : Ye || Xe ? 'set' : qe2 ? 'sit' : s
    switch (_) {
      case 'drift':
      case 'cling':
      case 'climb':
      case 'pull':
      case 'rest':
      case 'recover': {
        let e = xe.pose(t, i, l, y, n2, a)
        p = e.bob
        x = e.lean
        m = e.look
        v = e.turn
        be = e.sit
        we = e.kick
        d.position.y += e.sink
        d.rotation.y = e.pivot
        D.position.y = e.focusY
        break
      }
      case 'trial':
      case 'hammer':
      case 'timber':
      case 'invite':
      case 'serve':
      case 'set':
      case 'offer':
      case 'pat':
      case 'sit':
      case 'toast': {
        let e = ae.pose(t, S, i, l, y, me, n2, a, J)
        p = e.bob
        x = e.lean
        v = e.turn
        m = e.look
        H = e.seat
        d.position.y += H * ((R ? 0.32 : 0.22) - 0.164 * d.scale.y)
        d.rotation.y = e.pivot
        break
      }
      case 'sow':
      case 'reap':
      case 'thresh':
      case 'bowl':
      case 'scoop':
      case 'water':
      case 'pour':
      case 'dry':
      case 'blocked':
      case 'thanks': {
        let e = oe.pose(t, i, y, me, j, n2, a, P)
        p = e.bob
        x = e.lean
        m = e.look
        v = e.turn
        V = e.probe
        F = e.pointer
        d.rotation.y = e.pivot
        break
      }
      case 'dish':
      case 'tap':
      case 'basket':
        break
      case 'publicBasket': {
        let e = c1(t, f)
        if (e?.id !== i) break
        let o = Math.hypot(E.x - Lt.x, E.z - Lt.z) - 0.3 * ls(e.tilt),
          b = e.y - 0.3 * Gn(e.tilt)
        n2.set(o, b, -0.37)
        a.set(o, b, 0.37)
        x = 0.11 - 0.07 * e.lift
        p = -0.093 * (1 - e.lift)
        m = 0.6 - 0.55 * e.lift
        v = 0
        break
      }
      case 'hungry':
        ;(a.set(0.175, 0.358 + 0.035 * Gn(6 * y), 0.028 + 0.075 * ls(6 * y)),
          n2.set(0.165, 0.314, -0.063),
          (m = 0.12 + 0.3 * T))
        break
      case 'eat': {
        let e = 0.5 + 0.5 * Gn(y * 5.3)
        p = -0.071
        w.visible = true
        w.position.set(0.303, 0.38 + 0.219 * e, 0)
        w.scale.setScalar(0.86 - 0.47 * hn(y, 0.5, 1.95))
        a.set(0.257, w.position.y - 0.05, 0.101)
        n2.set(0.257, w.position.y - 0.05, -0.101)
        m = -0.221 + 0.183 * e
        break
      }
      case 'push':
        ;(n2.lerp(u.set(Ed + Ad, dm + Ze2, -df), re ? hn(y, 0.09, 0.42) : 1),
          a.lerp(u.set(Ed + Ad, dm + Ze2, df), re ? hn(y, 0.01, 0.29) : 1),
          (x = 0.056),
          (v = 0),
          (m = 0.026 - (re ? 0.39 * (1 - hn(y, 0.57, 1.29)) : 0)))
        break
      case 'carry':
        ;((w.visible = true),
          w.position.set(-0.216, 0.435 + p, 0),
          w.scale.setScalar(1.53),
          (x = 0.072),
          n2.set(0.095, 0.454 + p, -0.143),
          a.set(0.095, 0.454 + p, 0.143))
        break
      case 'load':
      case 'unload': {
        let e = s === 'load',
          o = t.cart.phase === 'foot',
          b = Mf(y / (o ? 3 : e ? 1.5 : 1)),
          c = e ? b : 1 - b,
          g = hn(c, 0.055, 0.649),
          h = Gn(g * us)
        w.visible = true
        w.scale.setScalar(o ? 1.42 : 1)
        u.set(0.197 + 0.331 * g, 0.322 + 0.277 * g + 0.16 * h, 0.373 * (1 - g))
        o ? Se.set(-0.216, 0.435, 0) : (x3(Se, t.cart.food - (e ? 0 : 1)).x += Ad)
        w.position.copy(u).lerp(Se, hn(c, 0.65, 0.975))
        n2.copy(u)
        a.copy(u)
        n2.z -= 0.13
        a.z += 0.13
        p = -0.08 * (1 - g)
        x = 0.06 + 0.089 * g
        m = -0.27 + 0.146 * h
        v = -0.56 * (1 - g)
        break
      }
      case 'inspect':
        ;((V = Gn(us * Mf((y % 3) / 1.45))),
          (p = -0.096 + 0.084 * V),
          (m = -0.42),
          (x = 0.103),
          a.set(0.41, 0.142 + 0.158 * V, 0.143),
          n2.set(0.075, 0.299, -0.267))
        break
      case 'wheel': {
        C.visible = true
        let e = hn(y % 3.8, 0.3, 1.35) - hn(y % 3.8, 2.48, 3.1)
        C.position.set(0.34 + 0.152 * e, 0.63 + 0.025 * Gn(4 * y), 0.327)
        C.rotation.set(-0.43, -0.466, -2.17 * e, 'YXZ')
        a.set(C.position.x - 0.043, C.position.y - 0.201, 0.335)
        n2.set(0.36, 0.547, -0.046)
        P.set(C.position.x, 0.607, 0.167)
        F = n2
        m = -0.243 + 0.56 * e
        v = 0.29 * (1 - e)
        break
      }
      case 'point':
        if (
          ((m = 0.06),
          (v = 0),
          a.set(0.438, 0.58 + 0.058 * T, 0.215),
          P.set(0.594, a.y + 0.023, 0.19),
          (F = a),
          t.runtime.farm.claimed[i] && t.runtime.farm.wait === '缺光')
        ) {
          let e = ((t.tick - Math.max(E.since, t.replay)) * Sn) % 4.5,
            o = hn(e, 0, 0.49) - hn(e, 1.46, 2.21),
            b = Math.atan2(t.light.z - E.z, t.light.x - E.x) - E.angle
          d.rotation.y = Math.atan2(Gn(b), ls(b)) * o
          m = 0.41 * o - 0.217 * (1 - o)
          a.lerp(u.set(0.264, 0.84, 0.125), o)
          P.lerp(u.set(0.288, 0.846, -0.083), o)
          n2.set(0.283, 0.366 + 0.184 * o, -0.231)
        }
        break
      case 'shade':
        ;(a.set(0.24, 0.883 + 0.022 * T, 0.102),
          P.set(0.272, a.y, -0.084),
          t.cart.phase === 'out' && n2.set(Ed + Ad, dm + Ze2, -df),
          (F = a),
          (m = 0.256),
          (v = 0.38 * Gn(y * 3)))
        break
      case 'lamp':
      case 'lit':
      case 'place': {
        r.visible = true
        let e = s === 'lamp',
          o = s === 'place'
        if (i === 'bun' && !e && t.runtime.relay > 160 && t.runtime.relay < 600) {
          let h = t.runtime.relay + Mf(f / Sn - t.tick),
            z = t.runtime.relay <= 400 ? 280 : 500,
            U = hn(h, z - 12, z + 7),
            K = hn(h, z + 16, z + (z === 280 ? 110 : 91)),
            ge = hn(h, z === 280 ? 161 : 403, z === 280 ? 184 : 422),
            ye = es(t, z === 280 ? 10.8 : 16.8),
            de = ye.x - l.position.x,
            ue2 = ye.z + l.position.z,
            fe = de * ls(l.rotation.y) + ue2 * Gn(l.rotation.y),
            I = de * Gn(l.rotation.y) - ue2 * ls(l.rotation.y),
            Re = (1 - hn(Math.hypot(fe - 0.446, I), 0.27, 0.69)) * K,
            ee = ge * (1 - U),
            $e = z === 280 ? hn(h, 161, 171) : hn(h, 404, 415)
          r.scale.setScalar(0.06 + 0.94 * $e)
          r.visible = $e > 0 && t.runtime.relay !== 400
          r.position.set(
            0.41 + 0.022 * ee + Re * (fe - 0.41),
            0.47 + 0.22 * ee + 0.036 * U + 0.443 * K + p * (1 - K) - Re * l.position.y,
            0.035 + 0.162 * ee + Re * (I - 0.035),
          )
          r.rotation.z = -0.068 * ee
          Me(true, f)
          a.copy(r.position)
          n2.copy(r.position)
          a.z += 0.1
          n2.z -= 0.113
          m = -0.12 + 0.25 * ee + 0.425 * K
          v = -0.22 * ee
          break
        }
        let b = !e && t.people.artisan.motion === s && t.people.bun.motion === s
        if (b && (i === 'bun' ? !o : o)) {
          if (((r.visible = false), o)) {
            let h = hn(y, 0.05, 0.77)
            a.set(0.45 - 0.13 * h, 0.779 - 0.294 * h, -0.24 + 0.44 * h)
            n2.set(0.323, 0.526 + 0.06 * T, -0.218)
          } else (n2.set(0.24, 0.776 + p, -0.45), (v = 0.47))
          break
        }
        if (o) {
          let h = b ? 1 - hn(y, 0.06, 1.75) : 0,
            z = hn(y, b ? 1.7 : 0.1, t.lamps.length === 1 ? 5.76 : 4.76)
          if (
            ((r.visible = !t.lamps.some((U) => Math.hypot(U.x - E.x, U.z - E.z) < 0.6)),
            r.position.set(0.49 - 0.94 * h, 0.43 + 0.35 * h + 0.47 * z, -0.24 * h - 0.35 * Gn(us * h)),
            i === 'bun' && t.runtime.relay >= 105 && t.runtime.relay <= 160)
          ) {
            let U = es(t, 3.6),
              K = U.x - l.position.x,
              ge = U.z + l.position.z,
              ye = ls(l.rotation.y),
              de = Gn(l.rotation.y),
              ue2 = ye * K + de * ge,
              fe = de * K - ye * ge,
              I =
                hn(t.runtime.relay + Mf(f / Sn - t.tick), 111, 154) *
                (1 - hn(Math.hypot(ue2 - 0.42, fe), 0.29, 0.67))
            r.position.x += (ue2 - r.position.x) * I
            r.position.y += (0.949 - l.position.y - r.position.y) * I
            r.position.z += (fe - r.position.z) * I
            t.runtime.relay === 160 && (r.visible = false)
          }
          r.rotation.z = -0.09 * h
          Me(true, f)
          n2.copy(r.position)
          a.set(0.319, 0.516, 0.186).lerp(r.position, 1 - h)
          a.z += 0.112 * (1 - h)
          m = 0.32 * z
          v = 0.64 * h
          break
        }
        let c = hn(y, 0.1, 1.16),
          g = e ? 0.388 + 0.11 * c : 0.39 + 0.403 * c
        r.position.set(b ? 0.24 : 0.344, g + p, b ? 0.45 : 0.327 + 0.086 * c)
        r.rotation.z = e ? 0 : -0.08 - 0.116 * c
        Me(!e, f)
        a.copy(r.position)
        a.y += 0.021
        e
          ? n2.set(0.374, g + 0.031, 0.179)
          : (n2.set(0.413, 0.618 + 0.069 * T, -0.234), P.set(0.532, n2.y + 0.066, -0.221), (F = n2))
        v = -0.48 + 0.265 * c
        m = -0.139 + 0.443 * c
        break
      }
      case 'walk':
        ;((m = 0.051), (v = 0))
        break
      case 'idle':
      case 'rejoice':
        break
    }
    let A = Ge2 ? null : Je(t, Q, l, d, De, J, n2, a, me, T)
    A && ((x = A.lean), (p = A.bob), (m = A.look), (v = A.turn))
    let X = 0
    if (i === 'braids' && (_ === 'walk' || _ === 'carry')) {
      let e = t.people.driver,
        o = e.x - l.position.x,
        b = e.z + l.position.z,
        c = 1 - hn(Math.hypot(o, b), 0.77, 1.14),
        g = Math.atan2(b, o) - l.rotation.y
      if (
        ((v = THREE.MathUtils.lerp(v, THREE.MathUtils.clamp(Math.atan2(Gn(g), ls(g)), -1.22, 1.22), c)),
        _ === 'walk')
      ) {
        let h = Math.hypot(l.position.x + 2.68, l.position.z - 3.47),
          z = Math.hypot(l.position.x - locations.altar.x, l.position.z + locations.altar.z)
        X = 1 - hn(Math.min(h, z - 0.2), 0.704, 0.924)
        n2.lerp(u.set(0.166 + 0.044 * j, 0.477 + p, -0.109), X)
        a.lerp(u.set(0.166 - 0.044 * j, 0.477 + p, 0.109), X)
      }
    }
    $.close(A?.eyes ?? 0)
    let Pe = V_(t, i, f)
    if (Pe && !ce) {
      let { t: e, rise: o, nod: b, joint: c } = Pe,
        g = _ === 'rejoice' || _ === 'idle' || _ === 'walk' || _ === 'inspect',
        h = _ === 'shade' && !t.runtime.unlit
      if (g || h) {
        let z = Math.abs(Gn(us * e * 1.56)),
          U = _ === 'rejoice' ? 1 : o
        a.lerp(u.set(0.147, 0.318 + o * (0.54 + 0.123 * z), 0.21 + o * (0.122 + 0.117 * Gn(12 * e))), U)
        g
          ? (n2.lerp(
              c ? u.set(0.158, 0.313 + o * (0.54 + 0.123 * z), -a.z) : u.set(0.172, 0.43, -0.061),
              U,
            ),
            (V *= 1 - U),
            (x = THREE.MathUtils.lerp(x, 0.129 * b, U)),
            (p = THREE.MathUtils.lerp(p, c ? 0.062 * o * z : -0.028 * b, U)))
          : U > 0.01 && (F = null)
      }
      m = THREE.MathUtils.lerp(m, 0.48 - 0.66 * b, o)
    }
    if (i === t.runtime.farm.carrier && !Fe && (s === 'bowl' || s === 'walk' || s === 'idle')) {
      let e = t.tick - t.runtime.farm.lastPour
      if (e >= 0 && e < 23) {
        let o = Gn((e / 23) * us)
        n2.set(0.131, 0.284 + 0.537 * o, -0.326)
        m = 0.31 * o
      }
    }
    M > 0 &&
      ((m += M * 0.326),
      (v += M * (Cradle.view?.calm ? 0 : 0.055 * Gn(4.2 * f + te))),
      !w.visible &&
        !r.visible &&
        !C.visible &&
        !(R && De.visible && !Q.seated) &&
        !oe.props.visible &&
        !ae.props.visible &&
        ((F = null),
        welcome(i, n2, a, ie2, f, M, t.hazard.remembered.includes(i), P),
        t.hazard.remembered.includes(i) && bf(i, a, M, p, x)))
    ke2.position.set(x * 0.55, p, 0)
    ke2.rotation.z = -x * 0.8
    $.position.set(x, (R ? 0.708 : 0.74) + p, 0)
    $.rotation.set(0.032 * j, v, m, 'YXZ')
    G.mesh.count = 0
    let Z = (A?.palms ?? 0) * (1 - M),
      W = (A?.open ?? 0) * (1 - M),
      je2 = (A?.over ?? 0) * (1 - M)
    for (let e of Fs) {
      let o = e === 1 ? a : n2
      if (
        (Ue.set(x, 0.472 + p, 0.136 * e),
        L.lerpVectors(Ue, o, 0.483),
        (L.z += (0.049 + 0.075 * Z) * e),
        (L.y -= 0.051 + 0.045 * Z),
        R ? (L.y += 0.132 * je2) : je2 > 0 && L.lerp(u.set(0.347, 0.509, e * 0.179), je2),
        X > 0 && L.lerp(u.set(0.07, 0.455 + p, 0.161 * e), X),
        i === 'braids' && (L.y += 0.079 * Z),
        G.segment(We, Ue, L, 0.072),
        G.segment(We, L, o, 0.063),
        G.oval(
          uf,
          o,
          0.068 + 0.011 * Z + 0.036 * W,
          0.072 + 0.043 * Z - 0.025 * W,
          0.068 - 8e-3 * Z + 0.015 * W,
        ),
        Z + W > 0.01)
      ) {
        let c = Z + W
        u.copy(o)
        u.x += 0.063 * Z + 8e-3 * W
        u.y += 0.012 * Z + 0.019 * W
        u.z -= e * (0.017 * Z + 0.069 * W)
        G.oval(16759162, u, 0.032 * c, 0.046 * c, 0.031 * c)
      }
      N.set(x * 0.5, 0.24 + p, 0.089 * e)
      let b = e === 1 ? V : 0
      if (
        (k.set(
          0.033 + e * Oe + 0.217 * b,
          0.062 + 0.084 * (ne && !ce ? Math.max(0, e * ls(Le)) : 0) + 0.126 * b,
          0.096 * e,
        ),
        Y > 0 && Y < 1)
      ) {
        let c = e < 0 ? hn(f, 4.98, 5.29) : hn(f, 5.24, 5.55)
        k.x += (0.184 * (Y - c)) / d.scale.x
        k.y += 0.057 * Gn(us * c)
      }
      if (!pe2 && (ne || l.position.y !== 0)) {
        let c = l.rotation.y + d.rotation.y
        _e.x = l.position.x + ls(c) * k.x + Gn(c) * k.z
        _e.z = -l.position.z + Gn(c) * k.x - ls(c) * k.z
        k.y += gi(t, _e) - l.position.y
      }
      be > 0
        ? (B.set(0.213, 0.153, 0.107 * e),
          B.lerp(N, 1 - be),
          (k.x += 0.293 * be),
          G.segment(O2, N, B, 0.073),
          G.segment(O2, B, k, 0.066))
        : pe2
          ? ((k.x -= 0.14 * (1 + e * we)),
            (k.y += 0.116 * Math.max(0, we * e)),
            G.segment(O2, N, k, 0.068))
          : H > 0
            ? (B.set(0.185, 0.211, 0.102 * e),
              B.lerp(N, 1 - H),
              (k.x += 0.203 * H),
              (k.y -= H * (R ? 0.049 : 0.056)),
              G.segment(O2, N, B, 0.073),
              G.segment(O2, B, k, 0.066))
            : G.segment(O2, N, k, 0.068)
      G.oval(5780772, k, 0.104, 0.063, 0.077)
    }
    F && G.segment(uf, F, P, 0.037)
    G.finish()
    let q = {
      id: i,
      index: te,
      dish: De,
      ticks: J,
      back: Y,
      response: Pe,
      s: t,
      ui: S,
      p: E,
      now: f,
      t: y,
      m: s,
      motion: _,
      assignment: ze,
      distance: Ve,
      moving: ne,
      bounce: me,
      bob: p,
      step: j,
      phase: Le,
      travel: Oe,
      seat: H,
      sit: be,
      kick: we,
      probe: V,
      wet: pe2,
      urgent: ce,
      lift: M,
      lean: x,
      look: m,
      turn: v,
      left: n2,
      right: a,
      root: l,
      figure: d,
      held: w,
      lamp: r,
      wheel: C,
      farm: oe,
      feast: ae,
      rescue: xe,
      tip: P,
      pointer: F,
      cue: Q,
      appeal: A,
      tuck: X,
      coat: ke2,
      head: $,
      limbs: G,
    }
    ie2.turn(q, he)
    pv(q)
    updateActorProps(t, i, te, w, Be, _, y)
    ie2.place(q, le)
  }
  return { root: l, pose: Qe2 }
}
function AI(n2, e, t, i) {
  let r = n2.runtime.relay,
    o = n2.people.bun
  if (r < 88 || r > 433 || !n2.bridge.foot || !['place', 'lit'].includes(o.motion)) return
  let s = r <= 183 ? 0 : 1
  if (s === 1 && r < 267) return
  let a = n2.lamps[s] || i(n2, s ? 10.8 : 3.6),
    { from: c, to: l } = n2.bridge,
    u = l.x - c.x,
    f = l.z - c.z
  if (u * (a.z - c.z) - f * (a.x - c.x) <= 0) return
  let h = (E, C) => {
      let L = Math.max(0, Math.min(1, (t - E) / (C - E)))
      return L * L * (3 - 2 * L)
    },
    d = Math.atan2(f, u),
    p = d + (s ? 1.9 : Math.PI / 2),
    x = a.x - 0.446 * Math.cos(p),
    m = a.z - 0.446 * Math.sin(p),
    g = s ? h(267, 281) : h(90, 143),
    b = s ? h(400, 429) : h(160, 184),
    y = g * (1 - b),
    M = e.angle,
    w = s ? h(267, 271) * (1 - h(276, 281)) : 0,
    v = s ? h(400, 410) * (1 - h(418, 429)) : h(160, 165) * (1 - h(170, 184)),
    S = 1.3 * Math.max(w, v),
    _ = e.x - S * Math.sin(d),
    T = e.z + S * Math.cos(d)
  return {
    motion: o.motion,
    x: _ + (x - _) * y,
    z: T + (m - T) * y,
    angle: M + Math.atan2(Math.sin(p - M), Math.cos(p - M)) * y,
  }
}
function createPoseTrack() {
  let n2 = -1,
    e = 0,
    t = 0,
    i = 0,
    r = 0,
    o = 0,
    s = 0,
    a = { x: 0, z: 0, angle: 0 }
  return (c, l, u) => {
    if (l !== n2 || c.x !== o || c.z !== s) {
      let f = c.x - o,
        h = c.z - s,
        d = Math.hypot(f, h),
        p = l - n2,
        x = n2 >= 0 && p > 0 && p <= 4 && d < 0.16 * p
      i = x ? c.x - f / p : c.x
      r = x ? c.z - h / p : c.z
      ;(l <= n2 || l === 0) && (e = 0)
      t = x ? (d * (f * Math.cos(c.angle) + h * Math.sin(c.angle) < 0 ? -1 : 1)) / p : 0
      e += t * p
      o = c.x
      s = c.z
      n2 = l
    }
    a.x = THREE.MathUtils.lerp(i, o, u)
    a.z = THREE.MathUtils.lerp(r, s, u)
    a.angle = c.angle
    return { pose: a, distance: e - t * (1 - u), moving: t !== 0 }
  }
}
function createVillagers(n2, e) {
  let t = new THREE.Group(),
    i = M_(),
    r = S_(i),
    o = ff()
  o.visible = false
  let s = createPoseTrack(),
    a = pi.map((u, f) => ({ id: u, track: createPoseTrack(), ...makeVillager(u, f, i) }))
  if ((t.add(o, r.model, ...a.map((u) => u.root)), e)) {
    let u = e(),
      f = e()
    f.vertexColors = false
    t.traverse((h) => {
      ;(h instanceof THREE.Mesh && h.material === ln && (h.material = u),
        h instanceof THREE.InstancedMesh && h.name === 'Joints' && (h.material = f))
    })
  }
  n2.add(t)
  let c = { x: 0, z: 0 }
  let passenger, cartHeight
  function stage(u, f) {
    let h = THREE.MathUtils.clamp(f.time / Sn - u.tick, 0, 1),
      d = (passenger = mc(u, f))
    o.visible = d.seated
    o.userData.pick = d.seated ? 'altar' : 'child'
    d.seated && o.position.copy(g3)
    let p = s(u.cart, u.tick, h),
      x = g_(u, p.pose)
    c.x = p.pose.x + 0.45 * Math.cos(p.pose.angle)
    c.z = p.pose.z + 0.45 * Math.sin(p.pose.angle)
    let m = (cartHeight = gi(u, c))
    nt(r.model, p.pose, m, p.pose.angle)
    r.update(u, p.distance)
    for (let g of a) {
      let b = u.people[g.id],
        y = g.track(b, u.tick, h)
      if (
        (g.id === u.cart.driver &&
          u.cart.phase !== 'foot' &&
          (b.motion === 'push' ||
            b.motion === 'load' ||
            b.motion === 'unload' ||
            (b.motion === 'shade' && u.cart.phase === 'out')) &&
          ((y.pose.x = b.x + p.pose.x - u.cart.x),
          (y.pose.z = b.z + p.pose.z - u.cart.z),
          x &&
            ((y.pose.x = p.pose.x - 0.66 * Math.cos(p.pose.angle)),
            (y.pose.z = p.pose.z - 0.66 * Math.sin(p.pose.angle)),
            (y.pose.angle = p.pose.angle))),
        g.id === 'bun')
      ) {
        let w = AI(u, y.pose, u.runtime.relay + h, es)
        if (w) Object.assign(y.pose, w)
        else if (g.id === 'bun' && u.runtime.relay > 160 && u.runtime.relay < 600) {
          let v = u.runtime.relay + h,
            S = u.runtime.relay > 415 ? 500 : 280,
            _ =
              THREE.MathUtils.smoothstep(v, S - 10, S + 6) *
              (1 - THREE.MathUtils.smoothstep(v, S + 120, S + 135))
          if (_ > 0 && (b.motion === 'lit' || b.motion === 'place')) {
            let T = S === 280 && u.lamps[1] ? u.lamps[1] : es(u, S === 280 ? 10.8 : 16.8),
              A = 2.686,
              E = T.x - 0.446 * Math.cos(A),
              C = T.z - 0.446 * Math.sin(A),
              L =
                _ * (1 - THREE.MathUtils.smoothstep(Math.hypot(E - y.pose.x, C - y.pose.z), 0.52, 1.13))
            y.pose.x += L * (E - y.pose.x)
            y.pose.z += L * (C - y.pose.z)
            let D = b.motion === 'place' ? b.angle - Math.PI * 0.5 : b.angle
            y.pose.angle = D + (A - D) * _
          }
        }
      }
      if (
        (g.id === 'farmer' || g.id === 'driver') &&
        (u.runtime.town.working[g.id] === 'granaryTrial' || b.motion === 'walk' || b.motion === 'thanks')
      ) {
        let w = y.pose.x + 2.27,
          v = y.pose.z + 2.22
        if (w < 0.38 && Math.abs(v) < 1.65 && g.id !== u.cart.driver) {
          let S = 1 - THREE.MathUtils.smoothstep(Math.hypot(w, v), 0, 1.6),
            _ = 1 - THREE.MathUtils.smoothstep(w, 0.02, 0.38)
          y.pose.x -= 0.97 * S * _
        }
      }
      if (g.id === 'child') sharedGrace.face(g.track, y.pose, sharedGrace.age(u, f.time))
      let M = gi(u, y.pose)
      nt(g.root, y.pose, M, y.pose.angle)
      g.gait = y
      g.visibleAt = {
        x: y.pose.x,
        z: y.pose.z,
        h: M,
        shaft: g.id === u.cart.driver ? r.model.rotation.y : void 0,
      }
    }
  }
  function l(u, f) {
    for (const g of a) {
      const y = g.gait
      g.pose(u, f, y.distance, y.moving, cartHeight - g.visibleAt.h, passenger, o)
    }
  }
  return { stage, subject: (id2) => a.find((g) => g.id === id2)?.visibleAt, update: l }
}
export {
  C_,
  I_,
  L_,
  MI,
  N_,
  O_,
  P_,
  R_,
  S3,
  XR,
  createVillagers,
  ff,
  gc,
  handsFull,
  hm,
  jR,
  k_,
  mc,
  mf,
  qR,
  wI,
  warmPress,
  wl,
  xf,
}

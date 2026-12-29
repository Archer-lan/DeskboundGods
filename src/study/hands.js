// Hover cues, lifted stationery and placement feedback.
import * as THREE from 'three'
import {
  Bg,
  D3,
  HC,
  Ku,
  MeshBuilder,
  Ou,
  So,
  _t,
  animateWafer,
  cl,
  daylightHand,
  n4,
  r4,
  tc,
  toastBoxes,
} from './study.js'
import { Ni, OC, Pg, VC, Vg, fn, il, l1, o4, xn } from './economy.js'
import { Pt, Yi, Yr, _g, clayPiece, oi } from './keepsakes.js'
import { addMesh, nt } from './garden.js'
import { S3, xf } from './villagers.js'

function besideWafer(W, u, l, I, c, n2) {
  const [L, O2, R, T] = toastBoxes[0],
    i = l.x,
    h = l.y,
    a = 14,
    f = Math.min(i - a, L) - a,
    m = Math.min(h - a, O2) - a,
    p = Math.max(i + a, R) + a,
    y = Math.max(h + a, T) + a,
    q = [...toastBoxes, [i - 17, h - 18, i + 19, h + 22], [9, 9, 62, 59]],
    g = []
  for (const s of Object.values(I)) {
    const t = u.project(s, 0.76),
      r = u.project(s, 0),
      o = So(Math.hypot(t.x - r.x, t.y - r.y) * 0.61, 11, 43)
    g.push([t.x - o, t.y - o, t.x + o, t.y + o])
  }
  const j = ([s, t, r, o], e, x) =>
      Math.max(0, Math.min(e + c, r + 4) - Math.max(e, s - 4)) *
      Math.max(0, Math.min(x + n2, o + 4) - Math.max(x, t - 4)),
    M = i - c * 0.5,
    B = h - n2
  let S = 1 / 0,
    k = 0,
    H = 0
  for (const [s, t, r] of [
    [p, m - n2, 1],
    [f - c, m - n2, 7],
    [p, B, 14],
    [f - c, B, 21],
    [M, m - n2, 25],
    [p, y, 31],
    [f - c, y, 34],
    [M, y, 42],
    [M, 9, 121],
    [M, innerHeight - n2 - 9, 131],
  ]) {
    const o = Math.round(So(s, 9, innerWidth - 9 - c)),
      e = Math.round(So(t, 9, innerHeight - 9 - n2)),
      x =
        r +
        Math.hypot(o - s, e - t) +
        q.reduce((d, b) => d + j(b, o, e) * 4, 0) +
        g.reduce((d, b) => d + j(b, o, e) * 0.31, 0)
    if ((x < S && ((S = x), (k = o), (H = e)), x === 1)) break
  }
  W.style.transform = 'translate3d(' + k + 'px,' + H + 'px,0)'
}
function GC(n2, e) {
  let t = '',
    i = 0,
    r = 0,
    o = '',
    s = null,
    a = () => {
      n2.hidden || (n2.hidden = true)
    }
  a()
  return (c, l, u = 'top', f = 0, h) => {
    if (!c || !r4(l)) {
      a()
      return
    }
    let [d, p, x = '', m = ''] = c,
      g = (u === 'crumb' ? '@' : '') + d + p + x + m,
      b = innerWidth + 'x' + innerHeight,
      y = g !== t || n2.hidden || o !== b
    if (
      (g !== t &&
        ((t = g),
        n2.toggleAttribute('data-crumb', u === 'crumb'),
        (n2.dataset.tone = m),
        (n2.innerHTML =
          '<b>' + Vg(d) + '</b><strong>' + p + '</strong>' + (x ? '<span>' + x + '</span>' : ''))),
      n2.hidden && (n2.hidden = false),
      toastBoxes.length)
    ) {
      if (y) {
        o = b
        i = n2.offsetWidth
        r = n2.offsetHeight
      }
      besideWafer(n2, e, l, h, i, r)
      s = null
      return
    }
    if (u === 'crumb') {
      let D = innerWidth <= 840 || innerHeight <= 500,
        P = Math.min(innerWidth - 18, D ? 186 : 218),
        N = D ? 35 : 40,
        R = 9,
        k = D ? 28 : 36,
        F = l.x + (D ? 17 : 21),
        W = So(F, R, innerWidth - P - R),
        H = l.y - k - N,
        B = H
      for (let I of Object.values(h)) {
        let X = e.project(I, 0.66),
          Z = e.project(I, 0),
          q = So(Math.hypot(X.x - Z.x, X.y - Z.y) * 0.77, 13, 60),
          J = Math.max(0, W - X.x - q, X.x - W - P - q),
          Y = Math.max(0, H - X.y - q)
        B = Math.min(B, X.y - q - N - 3 + J * 0.78 + Y * 2.35)
      }
      ;(l.y < N + R + k * 0.72 &&
        W < l.x + 12 &&
        ((W = Math.max(R, l.x - P - 18)), W + P > l.x - 10 && (B = l.y + k + 8)),
        (n2.style.transform =
          'translate3d(' + Math.round(W) + 'px,' + Math.round(So(B, R, innerHeight - N - R)) + 'px,0)'),
        (s = null))
      return
    }
    y && ((o = b), (i = n2.offsetWidth), (r = n2.offsetHeight))
    let M = 9,
      w = 21,
      v = u === 'tool' ? 56 : u === 'bottom' ? 41 : 30,
      S = l.y < r + v + M || (u === 'bottom' && l.y + v + r + M <= innerHeight),
      _ = l.x - i - w,
      T = l.x + w,
      A = _ >= M,
      E = T + i + M <= innerWidth,
      C = E ? T : _,
      L = S ? l.y + v : l.y - r - v
    if (u === 'tool' && Math.abs(f) > 0.08) {
      let D = S ? f < 0 : f > 0
      ;(D ? A : E)
        ? (C = D ? _ : T)
        : (S ? l.y : innerHeight - l.y) > r + M + v && (L = S ? l.y - r - v : l.y + v)
    }
    if ((u === 'bottom' && (C = l.x - i * 0.5), y || !s || Math.hypot(l.x - s.x, l.y - s.y) > 18)) {
      let D = Object.values(h).map((F) => {
          let W = e.project(F, 0.66),
            H = e.project(F, 0),
            B = So(Math.hypot(W.x - H.x, W.y - H.y) * 0.73, 13, 56)
          return { ...W, r: B }
        }),
        P = (F, W) => {
          let H = So(F, M, innerWidth - i - M),
            B = So(W, M, innerHeight - r - M)
          return D.reduce(
            (I, X) => I + +(X.x > H - X.r && X.x < H + i + X.r && X.y > B - X.r && X.y < B + r + X.r),
            0,
          )
        },
        N = P(C, L),
        R = 0,
        k = 0
      if (N) {
        let F = (L > l.y ? 1 : -1) * (r + 12),
          W =
            u === 'bottom'
              ? [
                  [C, L + F],
                  [_, L],
                  [T, L],
                  [_, L + F],
                  [T, L + F],
                  [C, L + F * 2],
                ]
              : [
                  [C, L + F],
                  [C, L + F * 2],
                  ...(u === 'tool'
                    ? []
                    : [
                        [C === _ ? T : _, L],
                        [C === _ ? T : _, L + F],
                      ]),
                ]
        for (let [H, B] of W) {
          if (B < M || B + r + M > innerHeight) continue
          let I = P(H, B)
          if ((I < N && ((R = H - C), (k = B - L), (N = I)), !N)) break
        }
      }
      s = { x: l.x, y: l.y, ox: R, oy: k }
    }
    ;((C += s.ox),
      (L += s.oy),
      (n2.style.transform =
        'translate3d(' +
        Math.round(So(C, M, innerWidth - i - M)) +
        'px,' +
        Math.round(So(L, M, innerHeight - r - M)) +
        'px,0)'))
  }
}
function createPointerHints(L, M) {
  let b = document.createElementNS(Bg, 'svg')
  b.id = 'hands-feedback'
  b.setAttribute('aria-hidden', 'true')
  M.after(b)
  let P = [],
    p = 0,
    S = 0
  const y = document.createElementNS(Bg, 'path')
  y.setAttribute('fill', '#4d2311')
  y.setAttribute('fill-opacity', '.34')
  y.setAttribute('stroke', 'none')
  y.style.display = 'none'
  b.append(y)
  let C = false
  function _(t, a) {
    let e = ''
    for (let r = 0; r < 18; r++) {
      const n2 = (r * Math.PI) / 9
      e += (r ? 'L' : 'M') + m(h({ x: t.x + 0.299 * Math.cos(n2), z: t.z + 0.226 * Math.sin(n2) }, a))
    }
    C = true
    y.setAttribute('d', e + 'Z')
  }
  function x(t, a = 'warm', e = 2, r = 1) {
    if (!t || r <= 0) return
    let n2 = P[p]
    if (!n2) {
      let o = document.createElementNS(Bg, 'path'),
        i = o.cloneNode()
      b.append(o, i)
      P.push((n2 = { duo: [o, i] }))
    }
    let l = n2.d !== t,
      f = n2.tone !== a,
      c = n2.weight !== e
    for (let o = 0; o < 2; o++) {
      let i = n2.duo[o]
      l && i.setAttribute('d', t)
      f && i.setAttribute('stroke', HC[a][o])
      c && i.setAttribute('stroke-width', e + (o ? 0 : 2.6))
      ;(p >= S || n2.opacity !== r) && (i.style.opacity = String((o ? 1 : 0.84) * r))
    }
    n2.d = t
    n2.tone = a
    n2.weight = e
    n2.opacity = r
    p++
  }
  let N = (t) => Math.round(t * 10) / 10,
    m = (t) => N(t.x) + ' ' + N(t.y),
    h = (t, a = 0.035) => L.project(t, a)
  function q() {
    ;(C || y.style.display !== 'none') && (y.style.display = C ? '' : 'none')
    C = false
    for (let t = p; t < S; t++) for (let a of P[t].duo) a.style.opacity = '0'
    if ((!p != !S && (b.style.display = p ? 'block' : 'none'), !B && T[0].style.display !== 'none'))
      for (let t of T) t.style.display = 'none'
    B = false
    S = p
    p = 0
  }
  function k(t, a, e, r = 0.035, n2 = 0, l = 1, f = false) {
    function c(i) {
      return m(h({ x: t.x + a * Math.cos(i), z: t.z + a * Math.sin(i) }, r))
    }
    let o = ''
    for (let i = 0; i < (f ? 1 : 3); i++) {
      let d = n2 + (i * n4) / 3
      o += 'M' + c(d)
      for (let s = 1; s <= 10; s++) o += 'L' + c(d + s * 0.163)
    }
    x(o, e, 2, l)
  }
  function D(t, a, e) {
    let r = h(t, e),
      n2 = Math.atan2(-L.camera.position.z - t.z, L.camera.position.x - t.x),
      l = Math.hypot(r.x - h({ x: t.x + 0.5, z: t.z }, e).x, r.y - h({ x: t.x + 0.5, z: t.z }, e).y),
      f = So((0.5 * 24) / Math.max(1, l), 0.36, 0.73),
      c = n4 - 0.5
    function o(i, d, s, z, g) {
      if (d - i < 1e-3) return
      let w = Math.max(2, Math.ceil((d - i) * 40)),
        A = ''
      for (let u = 0; u <= w; u++) {
        let E = n2 + Math.PI - 0.25 - c * (i + ((d - i) * u) / w),
          R = h({ x: t.x + f * Math.cos(E), z: t.z + f * Math.sin(E) }, e)
        A += (u ? 'L' : 'M') + m(R)
      }
      x(A, s, z, g)
    }
    if (
      (o(0, 1, 'water', 2.6, 0.5),
      o(a.fill, a.due, 'warm', 3.6, 1),
      o(0, Math.min(1, a.fill), a.fill >= 1 ? 'ok' : 'wave', 3.8, 1),
      a.due >= 1)
    ) {
      let i = r.x,
        d = r.y
      x('M' + N(i - 5) + ' ' + N(d) + 'l3.4 3.6 7-7.3', 'ok', 2.75)
    }
  }
  function W(t, a, e, r) {
    let n2 = Math.cos(t.angle),
      l = Math.sin(t.angle)
    function f(o, i) {
      return m(h({ x: t.x + o * n2 - i * l, z: t.z + o * l + i * n2 }))
    }
    let c = ''
    for (let o of [-1, 1])
      for (let i of [-1, 1]) {
        let d = (a + 0.115) * o,
          s = (e + 0.115) * i
        c +=
          'M' +
          f(d - o * Math.min(0.52, a * 0.61), s) +
          'Q' +
          f(d, s) +
          ' ' +
          f(d, s - i * 0.12) +
          'L' +
          f(d, s - i * Math.min(0.45, e * 0.69))
      }
    x(c, r, 2.1)
  }
  let T = [0, 1].map((t) => {
      let a = document.createElementNS(Bg, 'g')
      a.dataset.bank = t ? 'far' : 'near'
      a.innerHTML =
        '<circle r="10.8" cy="1.6" fill="#512913" opacity=".74"/><circle r="10.2" stroke="#ffebbe" stroke-width="1.9"/><path fill="none" stroke="#fff5d9" stroke-width="2.6"/>'
      b.append(a)
      a.style.display = 'none'
      return a
    }),
    B = false
  function j(t, a) {
    B = true
    let e = (t.to.x - t.from.x) / 6.5,
      r = (t.to.z - t.from.z) / 6.5,
      n2 = innerWidth < 940 ? 0.79 : 1
    for (let l = 0; l < 2; l++) {
      let f = T[l],
        c = l ? t.to : t.from,
        o = l ? -0.2 : 0.2,
        i = { x: c.x + e * o, z: c.z + r * o },
        d = h(i, 0.2),
        s = a[l],
        z = s === 'ok',
        g = s === 'weak'
      f.dataset.bearing !== s &&
        ((f.dataset.bearing = s),
        f.children[1].setAttribute('fill', z ? '#136450' : g ? '#995013' : '#a5371f'),
        f.children[2].setAttribute(
          'd',
          z ? 'M-4.7 .2l3.3 3.3L4.8 -3.4' : g ? 'M0 -4.6V.2M0 4v.06' : 'M-4 0h8',
        ))
      f.setAttribute('transform', 'translate(' + m(d) + ') scale(' + n2 + ')')
      f.style.display && (f.style.display = '')
    }
  }
  function F(t, a, e, r) {
    if (!a) {
      k(t.light, 0.43, 'warm', 0.06, 0.32)
      return
    }
    let { id: n2, pose: l } = a,
      f = a.valid ? 'ok' : 'bad'
    if (n2 === 'cup') {
      let c = t.water.tilting ? r * 3e-3 : 0.42,
        o = o4(t.water, l)
      if (
        (o && t.water.cupLeft ? D(l, o, e.surface) : k(l, 0.425, 'water', e.surface, c),
        !t.water.tilting)
      ) {
        let i = L.camera.position,
          d = Math.atan2(-i.z - e.base.z, i.x - e.base.x)
        if (o) for (let s of [-1.26, 1.26]) k(e.base, 1.77, f, 0.04, d - 0.815 + s, 0.65, true)
        else k(e.base, 1.77, f, 0.04, d - 0.815, 0.8, true)
      }
    } else if (n2 === 'cookie') {
      const c = tc(l) ?? 0.05
      _(l, c)
      k(l, 0.53, f, c, 0.38)
    } else if (n2 === 'cap') k(l, 1.17, f)
    else if (e.shape) {
      if (e.bank) {
        let o = a.bridge,
          i = (o.to.x - o.from.x) / 6.5,
          d = (o.to.z - o.from.z) / 6.5
        for (let s = 0; s < 2; s++) {
          let z = s ? o.to : o.from,
            g = s ? -1 : 1,
            w = (u, E) => m(h({ x: z.x + i * u * g - d * E, z: z.z + d * u * g + i * E }, 0.045)),
            A = ''
          for (let u of [-1, 1]) A += 'M' + w(0, u * 0.6) + 'L' + w(0.4, u * 0.6)
          x(A, e.bank[s] === 'ok' ? 'ok' : e.bank[s] === 'weak' ? 'warm' : 'bad', 2.1, 0.97)
        }
        j(o, e.bank)
        return
      }
      let c = n2 === 'ruler' && e.step && e.step !== '两端稳了'
      W(l, ...e.shape, c ? 'warm' : f)
    }
  }
  function H(t, a) {
    let e = So(a / 440, 0, 1)
    if (e >= 1 || t.pending || t.conflict) return
    let r = t.id === 'cup' ? 1.7 : t.id === 'cap' ? 1.05 : t.id === 'cookie' ? 0.35 : 0.57
    k(
      t.point,
      r + 0.46 * (1 - (1 - e) ** 3),
      'warm',
      t.id === 'cookie' ? (tc(t.point) ?? 0.04) : 0.04,
      0.5 + e * 0.43,
      1 - e * e,
    )
  }
  function I(t, a, e) {
    const r = So(a / 150, 0, 1)
    if (r <= 0) return
    const n2 = (f, c) => m({ x: t.x + f, y: t.y + c })
    if (e === 'lip') {
      x('M' + n2(-18, 1) + 'q5 7 12 7M' + n2(7, 8) + 'q9 -1 12 -8', 'water', 2.25, r)
      return
    }
    if (e === 'pick') {
      x('M' + n2(-12, -9) + 'q-8 9 0 18M' + n2(12, -9) + 'q8 9 0 18', 'warm', 2.35, r)
      return
    }
    const l = t.x > innerWidth - 32 ? -1 : 1
    x('M' + n2(9 * l, -10) + 'l' + 4 * l + ' -6M' + n2(15 * l, -4) + 'l' + 6 * l + ' -2', 'warm', 2.4, r)
  }
  return { finish: q, show: F, land: H, hover: I }
}
function inlayPencil() {
  const c = new MeshBuilder(574),
    r = 16770972,
    g = 16772544,
    m = 1463137,
    v = 11421735,
    i = 10770974,
    p = (o, t, s, n2, f, a) =>
      _g(c, a, [
        [[o - t * 0.5, n2 + f], [o - t * 0.5, n2 - f], s],
        [[o + t * 0.5, n2 + f], [o + t * 0.5, n2 - f], s],
      ]),
    Y = (o, t, s, n2) => p(o, t, s, 0, 0.451, n2),
    x = (o, t, s, n2, f, a) => {
      const h = []
      for (const [e, b] of s) h.push([o + e, t + b])
      Yi(c, a, n2, f, h, 36)
    },
    l = (o, t, s) => {
      Y(o, t, 0.155, s)
      for (const n2 of [-1, 1]) {
        const f = o - n2 * t * 0.5,
          a = o + n2 * t * 0.5,
          h = [
            [0.451, 0.155],
            [0.555, 0],
            [0.451, -0.149],
          ].map(([e, b]) => [c.v(f, b, e * n2, s), c.v(a, b, e * n2, s)])
        for (let e = 0; e < 2; e++) {
          const [b, d] = h[e],
            [k, j] = h[e + 1]
          c.faces.push(b, k, d, d, k, j)
        }
      }
    }
  for (const o of [-1, 1]) {
    const t = o === 1 ? 3.5 : -3,
      s = o === 1 ? m : v
    l(t - o * 0.049, 0.082, i)
    l(t - o * 0.102, 0.027, r)
    l(t - o * 0.215, 0.157, s)
    l(t - o * 0.32, 0.036, g)
    l(t - o * 0.39, 0.022, i)
    for (let n2 = -2; n2 <= 2; n2++) Pt(c, t - o * 0.215, 0.16, 0.164 * n2, n2 === 0 ? 0.073 : 0.045, r)
    p(0.25, 5.62, 0.157, o * 0.4, 0.013, i)
    p(0.25, 5.62, 0.157, o * 0.371, 9e-3, r)
    for (const [n2, f] of [
      [-2.46, 1],
      [2.96, -1],
    ]) {
      const a = o * 0.315
      x(
        n2,
        a,
        [
          [0, 0],
          [0.232 * f, 0],
          [0.312 * f, -0.075 * o],
          [0.43 * f, -0.075 * o],
        ],
        0.159,
        0.014,
        i,
      )
      Pt(c, n2 + 0.54 * f, 0.161, a - 0.075 * o, 0.068, g)
    }
  }
  const P = 1.68
  oi(c, P, 0.158, 0, 0.321, i, 32)
  oi(c, P, 0.16, 0, 0.302, r, 32)
  oi(c, P, 0.162, 0, 0.273, m, 32)
  Yr(c, P, 0.163, 0, 0.239, 7e-3, r, 32)
  Pt(c, P, 0.165, 0, 0.203, r, false, 5)
  Pt(c, P, 0.168, 0, 0.104, g, false, 5)
  const u = [
    [-2.276, 0],
    [-1.785, -0.1],
    [-1.29, 0.114],
    [-0.96, -0.059],
    [-0.406, 0.054],
    [0.153, -0.156],
    [0.74, 0.079],
    [1.192, 0],
  ]
  x(0, 0, u, 0.155, 0.018, 13531165)
  x(0, -0.015, u, 0.158, 0.01, r)
  for (let o = 0; o < u.length; o++) {
    const [t, s] = u[o],
      n2 = [0.053, 0.164, 0.098, 0.059, 0.163, 0.054, 0.091, 0.03][o]
    Pt(c, t, 0.161, s, n2 + 0.022, i)
    Pt(c, t, 0.164, s, n2, g)
  }
  for (const [o, t, s] of [
    [-1.41, -0.15, 0.038],
    [-1.98, 0.13, 0.04],
    [-0.829, 0.173, 0.044],
    [0.58, -0.167, 0.055],
    [0.03, 0.132, 0.035],
    [2.15, 0, 0.073],
    [2.447, 0, 0.122],
    [2.742, 0, 0.073],
  ])
    (Pt(c, o, 0.158, t, s + 0.02, v), Pt(c, o, 0.16, t, s, g))
  for (const o of [3.53, 3.607, 3.69]) l(o, 0.034, 16305797)
  return c.geo()
}
function buildPencil(i) {
  const l = i.getObjectByName('yellow pencil'),
    n2 = i.getObjectByName('pencil preview'),
    N = inlayPencil(),
    v = i.getObjectByName('Desk · Sampler').material,
    $ = addMesh(l, 'PR03 · Star foil', N, v),
    y = v.clone()
  y.transparent = true
  y.depthWrite = false
  const A = addMesh(n2, 'PR03 · Held foil', N, y)
  A.renderOrder = 7
  const E = nibShadows(i),
    J = nibWater(i, v),
    K = nibDust(i, v),
    D = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    S = new MeshBuilder(80),
    k = []
  for (const t of [-1.785, -1.29, -0.96, -0.406, 0.153, 0.74, 1.68]) {
    const Y =
        t === 1.68
          ? 0
          : t === -1.785
            ? -0.1
            : t === -1.29
              ? 0.114
              : t === -0.96
                ? -0.059
                : t === -0.406
                  ? 0.054
                  : t === 0.153
                    ? -0.156
                    : 0.079,
      o = t === 1.68 ? 0.198 : t === -1.785 || t === -0.406 ? 0.162 : 0.06
    k.push([t, S.rgb.length / 3])
    Pt(S, t, 0.173, Y, o, 16774574, false, t === 1.68 ? 5 : 4)
  }
  const m = addMesh(l, 'PR03 · Starlight', S.geo(), D),
    L = nibGlint(i, l),
    j = m.geometry.attributes.color,
    z = j.array.slice(),
    b = new THREE.Float32BufferAttribute(new Float32Array(j.count * 4), 4)
  for (let t = 0; t < j.count; t++) b.setXYZW(t, z[3 * t], z[3 * t + 1], z[3 * t + 2], 1)
  m.geometry.setAttribute('color', b)
  let d,
    P = -1,
    W = -1,
    w = null,
    g = 0,
    h = 0.24,
    G = 0
  return (t, Y, o, T, X) => {
    const s = t.pencil,
      f = t.bridge,
      Z = Y.preview,
      c = Z?.id === 'pencil' ? Z : null,
      r = l.visible,
      p = T.calm
    !d || t.tick < W || t.tick > W + 30 || p
      ? (P = -1)
      : (d.x !== s.x || d.z !== s.z || d.angle !== s.angle) &&
        t.tick - t.runtime.settledSince <= 5 &&
        (P = t.runtime.settledSince)
    d = s
    W = t.tick
    const a = P >= 0 ? t.tick - P : 100,
      C = a * 0.05
    y.opacity = n2.material.opacity
    A.visible = !!(c?.valid || !c)
    const M = o.guide?.bank
    if (n2.visible) {
      n2.rotation.set(0, n2.rotation.y, 0, 'YXZ')
      const e = c?.valid && M && !o.nearStart(o.active),
        B = p ? 1 : 1 - Math.exp(-Math.min(64, X - G) / 42)
      if ((e || ((w = null), (g = 0), (h = n2.position.y)), e)) {
        const O2 = Pg(c.pose),
          R = Math.cos(O2.angle - c.pose.angle) < 0 ? -1 : 1,
          I = M[0] === 'ok',
          u = M[1] === 'ok',
          Q = I ? 0.14 : 0.69,
          U = u ? 0.14 : 0.69,
          _ = Math.atan2((U - Q) * R, 6.5),
          V = (Q + U) * 0.5 - 0.25 * Math.sin(_),
          q = w === o.active ? B : p ? 1 : 0.23
        w = o.active
        g += q * (_ - g)
        h += q * (V - h)
        n2.rotation.z = g
        n2.position.y = h
      }
    }
    if (((G = X), n2.visible || ((w = null), (g = 0), (h = 0.26)), r && f.stable && a < 5)) {
      const e = a / 5
      l.position.y =
        l1(t, 'pencil').bottom +
        0.15 +
        0.24 * (1 - cl(e, 0, 0.64)) +
        0.039 * Math.sin(Math.PI * cl(e, 0.61, 1))
    }
    E(t, r, c, M)
    J(t, r && !f.stable && xn(_t(s, 0.25)), C, l, p)
    K(t, r && f.stable && a < 15, C)
    const x = r && f.stable && QgPass(t),
      F = x ? 1 : t.on ? (a > 2 && a < 15 ? Math.sin(((a - 2) * Math.PI) / 13) : 0) : 0.63
    m.visible = r && f.stable && F > 0
    D.opacity = F * 0.83
    const H = x ? fn(s, t.cart).x : 0
    if (m.visible) {
      for (let e = 0; e < k.length; e++) {
        const [B, O2] = k[e],
          R = k[e + 1]?.[1] ?? b.count,
          I = x && !p ? 1 - cl(Math.abs(H - B), 0.19, 1.51) : 1
        for (let u = O2; u < R; u++) b.setW(u, 0.21 + 0.79 * I)
      }
      b.needsUpdate = true
    }
    L(x && !p, H)
  }
}
function QgPass(s) {
  const c = s.cart,
    r = s.runtime.route
  return c.distance > r.entry && c.distance < r.exit && s.runtime.phase !== 'idle'
}
function nibShadows(x) {
  const i = Array.from({ length: 4 }, (t, r) => {
    const n2 = new THREE.BufferGeometry(),
      s = new THREE.Float32BufferAttribute(new Float32Array(75), 3),
      e = new THREE.Float32BufferAttribute(new Float32Array(100), 4),
      p = []
    for (let a = 0; a < 4; a++)
      for (let d = 0; d < 4; d++) {
        const o = a * 5 + d
        p.push(o, o + 1, o + 5, o + 1, o + 6, o + 5)
      }
    n2.setAttribute('position', s)
    n2.setAttribute('color', e)
    n2.setIndex(p)
    const l = addMesh(
      x,
      'PR03 · Bearing ' + r,
      n2,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    )
    l.frustumCulled = false
    l.renderOrder = 2
    return { m: l, p: s, a: e }
  })
  function v(t, r, n2, s, e) {
    const { m: p, p: l, a } = i[s],
      d = Ou[n2],
      o = -t.runtime.roadRise - (t.seed === 'support' && !n2 ? 0.2 : 0) + 0.038
    let h = false
    for (let f = 0; f < 5; f++) {
      const m = [-0.87, -0.51, 0, 0.51, 0.87][f],
        u = il(_t(r, -3, m), _t(r, 3.5, m), d),
        w = u ? (u[1] - u[0]) * 6.5 : 0,
        A = u ? [0, 0.82, 1, 0.82, 0][f] * Math.min(1, w / 0.37) : 0,
        k = u ? -3 + 6.5 * u[0] : So(fn(r, d).x, -3, 3.5)
      w > 0.01 && (h = true)
      for (let c = 0; c < 5; c++) {
        const g = _t(r, k + w * [0, 0.15, 0.5, 0.85, 1][c], m)
        l.setXYZ(f * 5 + c, g.x, o, -g.z)
        a.setXYZW(f * 5 + c, 0.084, 0.026, 7e-3, (e ? 0.66 : 0.53) * A * [0, 0.85, 1, 0.85, 0][c])
      }
    }
    p.visible = h
    h && (l.needsUpdate = a.needsUpdate = true)
  }
  let b = null
  return (t, r, n2, s) => {
    if (t.pencil !== b || r !== i.on || t.runtime.roadRise !== i.rise || t.seed !== i.seed) {
      b = t.pencil
      i.on = r
      i.rise = t.runtime.roadRise
      i.seed = t.seed
      for (let e = 0; e < 2; e++)
        ((i[e].m.visible = false), r && (t.bridge.near || t.bridge.far) && v(t, b, e, e, false))
    }
    for (let e = 0; e < 2; e++)
      ((i[2 + e].m.visible = false), n2?.valid && s && v(t, n2.pose, e, 2 + e, true))
  }
}
function nibDust(scene, seed) {
  const g = new MeshBuilder(176)
  for (let j = 0; j < 2; j++) {
    const k = j ? 1 : -1
    for (let i = 0; i < 5; i++) {
      const x = 0.26 * Math.sin(i * 2.17 + j),
        y = 0.13 + Math.abs(Math.sin(i * 1.41 + j)) * 0.23
      clayPiece(g, i % 2 ? 16767622 : 15904325, x, y, k * (0.633 + i * 0.061), 0.046, 0.065, 0.05, 6)
    }
  }
  const pair = [0, 1].map((k) => addMesh(scene, 'PR03 · Settle ' + k, g.geo(), seed))
  return (s, on, seconds) => {
    for (let i = 0; i < 2; i++) {
      const m = pair[i],
        p = (seconds - 0.14 - i * 0.049) / 0.432
      m.visible = on && p > 0 && p < 1
      if (!m.visible) continue
      const pos = _t(Pg(s.pencil), i ? 3.06 : -3.06)
      nt(m, pos, S3(s, pos) + 0.178 * Math.sin(Math.PI * p), s.pencil.angle)
      m.scale.set(0.66 + p, Math.sin(Math.PI * p), 0.87 + p * 0.48)
    }
  }
}
function nibWater(g, y) {
  const d = new MeshBuilder(541)
  for (const t of [-1, 1]) {
    const o = []
    for (let a = 0; a <= 18; a++) {
      const s = -1.19 + (2.38 * a) / 18,
        f = 0.019 * Math.sin((Math.PI * a) / 18)
      o.push([
        [Math.sin(s) * 0.72, t * Math.cos(s) * (0.66 + f)],
        [Math.sin(s) * 0.72, t * Math.cos(s) * (0.66 - f)],
        0,
      ])
    }
    _g(d, 14286847, o)
  }
  const Y = d.geo(),
    I = [0, 1].map((t) =>
      addMesh(
        g,
        'PR03 · Wake ' + t,
        Y,
        new THREE.MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      ),
    ),
    c = new MeshBuilder(541)
  for (const t of [-1, 1]) {
    clayPiece(c, 13367277, 0.014, 0, 0.455 * t, 0.108, 0.029, 0.076, 9)
    clayPiece(c, 14351093, -0.064, 3e-3, 0.355 * t, 0.044, 0.016, 0.037, 7)
    for (let o = 0; o < 5; o++)
      oi(
        c,
        -0.09 + 0.25 * Math.sin(o * 2),
        0.017,
        (0.55 + 0.047 * o) * t,
        0.024 + 9e-3 * Math.cos(o * 4),
        14548991,
        7,
      )
    Yi(
      c,
      15007731,
      0.018,
      0.012,
      [
        [0, t * 0.49],
        [-0.082, t * 0.567],
        [0, t * 0.68],
        [0.195, t * 0.74],
      ],
      18,
    )
  }
  Yi(
    c,
    12189695,
    0.01,
    0.034,
    [
      [0, -0.47],
      [0.02, -0.21],
      [-8e-3, 0.059],
      [0.05, 0.226],
      [0, 0.467],
    ],
    22,
  )
  const p = y.clone()
  p.emissive.setHex(3696242)
  const b = addMesh(g, 'PR03 · Waterline', c.geo(), p),
    x = new MeshBuilder(47)
  clayPiece(x, 9759226, 0, 0, 0, 0.062, 0.126, 0.065, 8)
  clayPiece(x, 16777215, -0.01, 0.043, 0.037, 0.029, 0.042, 0.028, 7)
  const W = x.geo(),
    v = Array.from({ length: 9 }, (t, o) => addMesh(g, 'PR03 · Splash ' + o, W, p))
  return (t, o, a, s, f) => {
    const l = xf(t),
      u = s.rotation.z,
      w = Math.cos(u),
      r = Math.sin(u),
      P = r ? (l - s.position.y - 0.16 * w) / r : 8,
      h = _t(t.pencil, P * w - 0.16 * r),
      M = o && P > -3.1 && P < 3.6 && xn(h)
    b.visible = M
    M && nt(b, h, l + 0.016, t.pencil.angle + (r > 0 ? Math.PI : 0))
    for (let n2 = 0; n2 < 2; n2++) {
      const i = I[n2],
        e = (a - 0.14 - n2 * 0.17) / 0.96
      i.visible = M && !f && e > 0 && e < 1
      i.visible &&
        (nt(i, h, l + 0.022, t.pencil.angle),
        (i.material.opacity = Math.sin(Math.PI * e) * 0.9),
        i.scale.setScalar(0.72 + 1.39 * e))
    }
    for (let n2 = 0; n2 < v.length; n2++) {
      const i = v[n2],
        e = (a - 0.155 - n2 * 0.012) / (0.39 + 0.032 * (n2 % 4))
      if (((i.visible = M && !f && e > 0 && e < 1), !i.visible)) continue
      const _ = _t(
        { ...h, angle: t.pencil.angle },
        Math.cos(n2 * 2.61) * 0.63 * e,
        (n2 % 2 ? 1 : -1) * (0.37 + (0.26 + 0.12 * (n2 % 5)) * e),
      )
      nt(i, _, l + e * (1 - e) * (1.75 + 0.4 * (n2 % 4)))
      i.rotation.z = (n2 % 2 ? 1 : -1) * 0.53 * (1 - 2 * e)
      i.scale.setScalar(0.86 * Math.sin(Math.PI * e))
    }
  }
}
function nibGlint(scene, solid) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const c = canvas.getContext('2d'),
    a = c.createRadialGradient(48, 48, 0, 48, 48, 48)
  a.addColorStop(0, '#fffad7')
  a.addColorStop(0.21, '#fff0a5db')
  a.addColorStop(0.45, '#ffc16364')
  a.addColorStop(1, '#ffab4600')
  c.fillStyle = a
  c.fillRect(0, 0, 96, 96)
  const g = new THREE.BufferGeometry()
  g.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-1, 0, 1, 1, 0, 1, 1, 0, -1, -1, 0, -1], 3),
  )
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2))
  g.setIndex([0, 1, 2, 0, 2, 3])
  const light = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
  })
  const pair = [-1, 1].map((i) => addMesh(solid, 'PR03 · Wheel glint ' + i, g, light))
  return (on, x) => {
    light.opacity = 0.91 * (1 - cl(Math.abs(x - 0.25), 2.4, 3.25))
    for (const [i, m] of pair.entries()) {
      m.visible = on && light.opacity > 0
      if (!m.visible) continue
      m.position.set(x, 0.185, i ? 0.403 : -0.403)
      m.scale.set(0.46, 0.01, 0.216)
    }
  }
}
function sunbeam(v) {
  const o = { value: new THREE.Vector3() },
    i = { value: 0 },
    l = matchMedia('(prefers-reduced-motion: reduce)'),
    m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      uniforms: { ground: o, time: i, power: daylightHand },
      vertexShader: `
uniform vec3 ground;
varying vec2 vp;
void main(){
vec3 start=vec3(7.7,4.8,-6.4),ray=ground-start;
vec3 normal=cross(normalize(ray),normalize(cameraPosition-start));
float t=uv.y;
vec3 edge=normal/max(.27,length(normal));
vec3 at=start+ray*mix(1.0/length(ray),1.,t)+edge*(uv.x-.5)*(2.34+3.5*t);
vp=uv;
gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
}`,
      fragmentShader: `
uniform float time,power;
varying vec2 vp;
void main(){
float s=vp.y,x=abs(vp.x*2.-1.);
float veil=(1.-smoothstep(.0,.98,x))*(1.-smoothstep(.0,.99,s));
float fleck=0.;
for(int i=0;i<17;i++){
float f=float(i),t=fract(f*.618+time*(.074+.004*f));
vec2 xy=vec2(.49+.34*sin(f*27.59+1.4*t),t);
vec2 d=abs(vp-xy)*vec2(1.,1.85);
float glow=1.-smoothstep(.0,.042,length(d));
fleck+=glow*glow*(.75+.46*sin(f+time*3.));
}
gl_FragColor=vec4(1.,.72,.28, power*smoothstep(0.,.08,s)*(.103*veil+fleck*(1.-s*s)));
}`,
    }),
    e = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m)
  e.name = 'PR02 · sunbeams'
  e.visible = e.frustumCulled = false
  e.raycast = () => {}
  v.add(e)
  return (t, a, n2, c) => {
    const r = a.active,
      d = r?.target === 'lamp' && r.crossed,
      s = a.stamp,
      f = l.matches ? 0 : s?.id === 'lamp' ? 1 - THREE.MathUtils.smoothstep(c - s.at, 65, 525) : 0
    ;((daylightHand.value = t.on
      ? d
        ? 1
        : !r && n2.hover === 'lamp' && a.hoverAge > 240
          ? 0.65
          : f
      : 0),
      (e.visible = daylightHand.value > 0),
      e.visible && ((i.value = l.matches ? 0 : n2.time), o.value.set(t.light.x, 0, -t.light.z)))
  }
}
function handLight(state, hand) {
  return hand?.draft ? { ...state, light: hand.draft } : state
}
function guideLight(state, t, ms) {
  const place = t.draft ?? state.light
  const dark = !state.on,
    shade = !dark && !Ni({ ...state, light: place }, place)
  const first = t.free && Math.hypot(t.cx - t.x, t.cy - t.y0) < 6
  const word = dark
    ? '灯未点亮'
    : shade
      ? '这里背光'
      : first
        ? '转动灯头'
        : t.free
          ? '轻点照这里'
          : '移动光圈'
  return [
    'light',
    word,
    t.free ? (first ? '移向桌面' : dark || shade ? '轻点定向' : Ku) : Ku,
    shade ? 'warn' : '',
  ]
}
function createHandEffects({ scene: n2, desk: e, controls: t, canvas: i }) {
  let graphite
  let r = createPointerHints(e, i),
    o = GC(document.getElementById('hint'), e),
    s = matchMedia('(prefers-reduced-motion: reduce)'),
    a = Object.fromEntries(
      ['pencil', 'eraser', 'ruler', 'cookie'].map((c) => [c, n2.getObjectByName(c + ' preview')]),
    )
  return (c, l) => {
    let u = t.active,
      f = l.preview,
      h = t.pointing,
      d = performance.now(),
      p = t.stamp,
      x,
      m,
      g = h,
      b = 0
    if (u) {
      if (u.crossed && u.button === 0 && (f || u.target === 'lamp')) {
        let y = a[f?.id]
        if (f?.id === 'cookie' && f.giftIndex === -1 && y) y.visible = false
        else {
          if (u.free && t.nearStart(u)) {
            if (f?.id === 'cookie' && f.giftIndex == null && y?.visible) {
              const lift = 1.99,
                at = e.ground(u.cx, u.cy, lift)
              if (Math.abs(at.x) < 22 && Math.abs(at.z) < 17) {
                nt(y, at, lift, -0.19)
                y.children[0].visible = false
                y.material.emissive.setHex(4861200)
                y.material.opacity = 0.97
              }
            }
          } else r.show(handLight(c, u), f, t.guide, d)
          let M = So((d - t.grabbedAt) / 210, 0, 1)
          y?.visible && M < 1 && !s.matches && (y.position.y += 0.14 * Math.sin(Math.PI * M) * (1 - M))
        }
        if (
          ((x = VC(c, f, t, d)),
          (m =
            f?.id === 'cookie'
              ? 'crumb'
              : u.target === 'lamp' || f?.id === 'cup'
                ? 'bottom'
                : f?.id === 'pencil' || f?.id === 'ruler'
                  ? 'tool'
                  : 'top'),
          m === 'tool')
        ) {
          let M = f.pose,
            w = e.project(M),
            v = e.project({ x: M.x + Math.cos(M.angle), z: M.z + Math.sin(M.angle) }),
            S = w.x - v.x,
            _ = v.y - w.y
          b = (S * _) / (S * S + _ * _ || 1)
        }
      }
    } else if (p && p.pending && (c.pending || c.water.rulerPending) && d - p.at < 2400)
      ((x = ['wait', '等桥上让出空位', Ku, 'warn']), (g = p))
    else if (p && p.conflict && d - p.at < 1100 && Math.hypot(p.x - h.x, p.y - h.y) < 30)
      ((x =
        p.conflict === '已被村民拿走'
          ? ['ok', p.conflict, '', 'good']
          : ['stop', p.conflict, '已收回', 'bad']),
        (g = p))
    else if (
      (p && !s.matches && r.land(p, d - p.at),
      l.hover && r4(h) && c.night.review < 0 && (!p || Math.hypot(p.x - h.x, p.y - h.y) > 10))
    ) {
      let y = t.hoverAge
      y > 85 && r.hover(h, y - 85, l.hover === 'cup' && t.overLip ? 'lip' : D3(l.hover) ? 'pick' : 'tap')
      !(
        l.hover === 'altar' &&
        ((c.prayer && c.replay >= 0 && c.tick - c.replay < 80) ||
          document.getElementById('chapterNote')?.hidden === false)
      ) &&
        y >= 380 &&
        y < (t.known(l.hover) ? 1750 : 2900) &&
        (x = OC(c, l, t))
    }
    animateWafer?.(c, l, t, e, d)
    ;(graphite ??= buildPencil(n2))(c, l, t, e, d)
    r.finish()
    o(x, g, m, b, c.people)
  }
}
function qC() {
  let n2 = document.createElement('canvas'),
    e = (n2.width = 1200),
    t = (n2.height = 460),
    i = n2.getContext('2d', { alpha: false }),
    r = 802021,
    o = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296
  function s(d, p, x, m, ...g) {
    let b = i.createLinearGradient(d, p, x, m)
    g.forEach((y, M) => b.addColorStop(M / (g.length - 1), y))
    return b
  }
  function a(d, p, x, m, g) {
    i.fillStyle = g
    i.fillRect(d, p, x, m)
  }
  function c(d, p, x, m, g, b) {
    i.fillStyle = b
    i.beginPath()
    i.ellipse(d, p, x, m, g, 0, Math.PI * 2)
    i.fill()
  }
  let l = (d, p, x, m, g) => {
    let b = i.createRadialGradient(d, p, 0, d, p, x)
    b.addColorStop(0, m)
    b.addColorStop(1, g)
    a(d - x, p - x, x * 2, x * 2, b)
  }
  a(0, 0, e, t, s(0, 0, 0, t, '#edd5ae', '#d79960', '#734433', '#512e23'))
  for (let d = 32; d < 521; ) {
    let p = 18 + o() * 42,
      x = 136 + o() * 106,
      m = ['#915841', '#3a5d61', '#be8754', '#827154', '#476061', '#854234'][Math.floor(o() * 6)]
    a(d, 332 - x, p, x, m)
    a(d + 1, 336 - x, p - 4, 7, '#ce9c59')
    a(d + 2, 281, p - 4, 4, '#e7b464')
    a(d, 332 - x, p, x, s(d, 0, d + p, 0, '#100b077d', '#d3904c20', '#2b140d59'))
    d += p + 3
  }
  a(23, 327, 535, 40, s(0, 327, 0, 367, '#ad7954', '#8b593c', '#603119'))
  a(532, -2, 436, 354, s(0, 44, 0, 347, '#d8f0e6', '#eaeace', '#acbd87', '#f1d090'))
  for (let d = 0; d < 132; d++) {
    let p = 544 + o() * 412,
      x = 120 + o() * 192
    c(
      p,
      x,
      9 + o() * 33,
      10 + o() * 41,
      o() * 3,
      ['#547c5b66', '#ebb64547', '#6b875f6e', '#c5da9d55', '#fcf6b97b'][d % 5],
    )
  }
  for (let d = 0; d < 80; d++) {
    let p = 535 + o() * 423,
      x = o() * 319,
      m = 2 + 11 * o()
    c(p, x, m, m, 0, '#ffffe070')
  }
  for (let d of [523, 655, 811, 957])
    a(d - 9, 0, 24, 333, s(d - 9, 0, d + 15, 0, '#876352', '#ba7d4f', '#eebb85', '#fff1be'))
  for (let d of [130, 239, 319]) a(520, d, 460, 14, s(0, d, 0, d + 14, '#fff0c1', '#d19a6f', '#935d3c'))
  a(515, 331, 470, 23, s(0, 331, 0, 354, '#ffe7bd', '#c4824e', '#784331'))
  a(488, 354, 520, 87, s(0, 354, 0, 441, '#945439', '#be8153', '#6e402f'))
  l(719, 215, 241, '#ffdf9b80', '#ffdf9b00')
  for (let [d, p, x] of [
    [483, 347, 1],
    [968, 345, 1.3],
    [352, 363, 0.74],
  ]) {
    for (let m = 0; m < 22; m++) {
      let g = o() * Math.PI,
        b = (31 + o() * 105) * x
      c(
        d + b * Math.cos(g) * 0.69,
        p - 43 - b * Math.sin(g),
        x * (19 + o() * 24),
        x * (9 + o() * 10),
        -g,
        ['#6b7944', '#4a613a', '#888745', '#aca14f', '#39604f'][m % 5],
      )
    }
    a(
      d - 35 * x,
      p - 63 * x,
      70 * x,
      64 * x,
      s(d - 35 * x, 0, d + 35 * x, 0, '#854231', '#cc703f', '#e88c56'),
    )
    a(d - 39 * x, p - 69 * x, 78 * x, 13 * x, '#da8354')
  }
  l(667, 257, 230, '#ffeaa163', '#fff3b500')
  let u = document.createElement('canvas')
  u.width = e
  u.height = t
  let f = u.getContext('2d', { alpha: false })
  f.drawImage(n2, 0, 0)
  f.filter = 'blur(4.5px)'
  f.drawImage(n2, -22, -10, e + 44, t + 20)
  let h = new THREE.CanvasTexture(u)
  h.colorSpace = THREE.SRGBColorSpace
  h.minFilter = h.magFilter = THREE.LinearFilter
  h.generateMipmaps = false
  return h
}
export { createHandEffects, guideLight, handLight, qC, sunbeam }

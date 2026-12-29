// Particle systems, foliage and the miniature garden.
import * as THREE from 'three'
import {
  AE,
  CE,
  Cu,
  EE,
  Eu,
  Gv,
  Hv,
  Is,
  Kh,
  MeshBuilder,
  Ne,
  Nh,
  Nu,
  On,
  Ps,
  Q9,
  Tt,
  Tu,
  Uh,
  Uv,
  Vv,
  Y0,
  Zh,
  eA,
  fE,
  gr,
  gt,
  hE,
  nv,
  o1,
  pE,
  pe,
  r1,
  sg,
  uA,
  vE,
  yo,
} from './study.js'

function seededRandom(n2 = 281) {
  return () => (n2 = (Math.imul(n2, 1664525) + 1013904223) >>> 0) / 4294967296
}
function Ya(n2, e, t) {
  let i = n2.clone(),
    r = n2.onBeforeCompile,
    o = n2.customProgramCacheKey()
  i.onBeforeCompile = function (s, ...a) {
    ;(r.call(this, s, ...a), t?.(s))
  }
  i.customProgramCacheKey = () => o + '-garden-' + e
  i.roughness = 0.91
  return i
}
function addMesh(n2, e, t, i, r = false) {
  let o = new THREE.Mesh(t, i)
  o.name = e
  o.castShadow = r
  o.receiveShadow = true
  o.raycast = () => {}
  n2.add(o)
  return o
}
function Wr(n2, e = 5) {
  let i = new THREE.CatmullRomCurve3(
    n2.map(([r, o]) => new THREE.Vector3(r, 0, o)),
    true,
    'centripetal',
  )
    .getPoints(n2.length * e)
    .slice(0, -1)
    .map((r) => new THREE.Vector2(r.x, r.z))
  THREE.ShapeUtils.isClockWise(i) && i.reverse()
  return i.map(({ x: r, y: o }, s) => {
    let a = i[(s + i.length - 1) % i.length],
      c = i[(s + 1) % i.length],
      l = Math.hypot(c.x - a.x, c.y - a.y) || 0.1
    return { x: r, z: o, dx: (c.y - a.y) / l, dz: -(c.x - a.x) / l }
  })
}
function Xr(n2, e, t, i = () => 1) {
  let r = e.map(({ x: a, z: c }) => i(a, c)),
    o
  for (let [a, c, l, u = 1] of t) {
    let f = e.map(({ x: h, z: d, dx: p, dz: x }, m) => {
      let g = r[m],
        b = typeof c == 'function' ? c(g, m) : c,
        y = typeof a == 'function' ? a(g, m) : a
      return n2.v(h + y * p, b, d + y * x, l, u * (0.981 + 0.035 * n2.rand()))
    })
    o && n2.join(o, f)
    o = f
  }
  let s = o.map((a) => new THREE.Vector2(n2.xyz[3 * a], n2.xyz[3 * a + 2]))
  for (let [a, c, l] of THREE.ShapeUtils.triangulateShape(s, [])) n2.faces.push(o[l], o[c], o[a])
}
function iv(n2, e) {
  let t = n2.rgb.length
  e()
  ;(n2.hot ??= []).push([t, n2.rgb.length])
}
function Ka(n2, e, t, i, r, o, s = false) {
  let a = new THREE.Mesh(n2.geo(), e)
  a.name = t
  a.receiveShadow = true
  a.castShadow = s
  o ? (a.userData.pick = o) : (a.raycast = () => {})
  n2.hot && r.push([a.geometry.attributes.color, n2.rgb, n2.hot])
  i.add(a)
  return a
}
function Bt(n2, e, t, i, r, o = 14, s = 1, a = 0) {
  let c
  for (let [h, d, p, x = 0, m = 1] of r) {
    let g = []
    for (let b = 0; b < o; b++) {
      let y = (b * gt) / o,
        M = a * Ne(y * 7),
        w = d * (1 + 0.019 * pe(3 * y + 0.7) + 0.011 * Ne(4 * y) + 0.062 * M)
      g.push(
        n2.v(
          e + x + w * Ne(y),
          t + h + d * (0.012 * pe(3 * y) + 0.043 * M),
          i + w * pe(y) * s,
          p,
          (0.955 + 0.06 * Ne(y * 5)) * m,
        ),
      )
    }
    c ? n2.join(c, g) : n2.cap(g, n2.v(e + x, t + h, i, p, 0.62), false)
    c = g
  }
  let [l, , u, f = 0] = r.at(-1)
  n2.cap(c, n2.v(e + f, t + l, i, u, 1.045))
}
function Ze(n2, e, t, i, r, o, s, a, c = 0.05) {
  let l = r / 2,
    u = s / 2,
    f = Math.min(c, r * 0.39, s * 0.39),
    h = [
      [-l + f, -u],
      [l - f, -u],
      [l, -u + f],
      [l, u - f],
      [l - f, u],
      [-l + f, u],
      [-l, u - f],
      [-l, -u + f],
    ],
    d = Math.min(o * 0.31, f * 0.58)
  Xr(
    n2,
    Wr(
      h.map(([p, x]) => [p + e, x + i]),
      1,
    ),
    [
      [-d, t, a, 0.62],
      [0, t + d, a, 0.84],
      [0, t + o - d, a],
      [-d, t + o, a],
    ],
  )
}
function je(n2, e, t, i, r, o = r, s = 6) {
  let a = Ps.set(i[0] - t[0], i[1] - t[1], i[2] - t[2]).length()
  nv.setFromUnitVectors(eA, Ps.normalize())
  n2.form(
    e,
    ...t.map((c, l) => (c + i[l]) * 0.5),
    r,
    a * 0.5,
    r,
    [
      [-0.992, 1, 0.72],
      [0.992, o / r, 1],
    ],
    s,
    0,
    0,
    0.012,
    nv,
  )
}
function tA(n2, e, t, i, r, o = 5) {
  n2.puff(6652221, e, t + r * 0.19, i, 0.96 * r, 0.53 * r, 0.874 * r, 0, 0, 6)
  for (let s = 0; s < o; s++) {
    let a = (s * gt) / o + 0.14
    n2.bud(
      sg[s % 5],
      e + 0.43 * r * Ne(a),
      t + 0.41 * r,
      i + 0.43 * r * pe(a),
      0.29 * r,
      0.77 * r,
      0.382 * r,
      -a,
      -0.85,
      6,
    )
  }
}
function Ko(n2, e, t, i, r, o = 16773053) {
  let s = n2.rand()
  for (let a = 0; a < 5; a++) {
    let c = (gt * a) / 5 + s
    n2.bud(
      o,
      e + 0.509 * r * Ne(c),
      t + 0.296 * r * pe(c),
      i - 0.41 * r * pe(c),
      0.523 * r,
      0.327 * r,
      0.391 * r,
      -c,
      0.09,
      5,
    )
  }
  n2.bud(16757564, e, t + 0.21 * r, i + 0.107 * r, 0.47 * r, 0.425 * r, 0.428 * r, 0, 0, 5)
}
function K0(n2, e, t, i, r, o) {
  tA(n2, e, t, i, r)
  Ko(n2, e, t + 0.961 * r, i + 0.288 * r, 0.531 * r, o)
}
function rv(n2, e, t, i, r) {
  je(n2, Nh, [e, t, i - 0.082], [e, t, i + 0.04], r * 1.15, r * 1.07, 14)
  je(n2, yo, [e, t, i + 0.033], [e, t, i + 0.074], r, r * 0.91, 14)
  iv(n2, () => je(n2, 16760661, [e, t, i + 0.068], [e, t, i + 0.086], r * 0.823, r * 0.8, 14))
  for (let [o, s] of [
    [r * 0.892, 0],
    [0, r * 0.886],
  ])
    je(n2, Eu, [e - o, t - s, i + 0.104], [e + o, t + s, i + 0.107], r * 0.085)
}
function ov(n2, e, t, i, r, o, s) {
  Ze(n2, e, t, i, r, o, 0.115, Nh, 0.045)
  je(n2, Nh, [e, t + o, i - 0.063], [e, t + o, i + 0.054], r * 0.496, r * 0.497, 13)
  Ze(n2, e, t, i + 0.076, r * 0.832, o, 0.074, s)
  je(n2, s, [e, t + o, i + 0.029], [e, t + o, i + 0.114], r * 0.423, r * 0.406, 13)
  je(n2, Nh, [e, t + 0.026, i + 0.119], [e, t + o + r * 0.356, i + 0.119], 0.012)
  n2.bud(yo, e + r * 0.245, t + o * 0.57, i + 0.155, 0.062, 0.064, 0.063)
}
function sv(n2, e, t) {
  n2.pebble(9722162, 0, 9e-3, 0, e, 0.121, t, 0, 16, 0.076)
  n2.pebble(8757577, 0, 0.09, 0, e * 0.97, 0.127, t * 0.96, 0, 16, 0.061)
}
function nA() {
  let n2 = new MeshBuilder(45)
  for (let e = 0; e < 4; e++) {
    let t = (e * gt) / 4,
      i = (o, s, a) => [1.186 * o * Ne(t) - 1.067 * s * pe(t), 1.186 * o * pe(t) + 1.067 * s * Ne(t), a]
    je(n2, Eu, i(0.057, 0.023, 0.031), i(0.161, 0.419, 0.033), 0.051, 0.043)
    je(n2, Eu, i(0.156, 0.39, 0.033), i(0.193, 1.453, 0.037), 0.048, 0.034)
    je(n2, Nh, i(0.182, 1.355, 9e-3), i(-0.351, 1.356, -0.09), 0.029)
    je(n2, yo, i(0.164, 0.542, 9e-3), i(-0.132, 0.548, -0.09), 0.021)
    let r
    for (let [o, s, a] of [
      [0.412, 0.242, 13932361],
      [0.51, 0.287, Cu],
      [0.831, 0.379, 16772539],
      [1.23, 0.493, 16773053],
      [1.304, 0.503, 14907975],
      [1.364, 0.517, Cu],
      [1.401, 0.517, 15451778],
    ]) {
      let c = [0, 0.51, 1].map((l) =>
        n2.v(
          ...i(0.172 - l * s, o - 0.044 * pe(l * Math.PI), 0.036 - 0.092 * l + 0.093 * pe(l * Math.PI)),
          a,
        ),
      )
      if (r) for (let l = 0; l < 2; l++) n2.faces.push(r[l], c[l], c[l + 1], r[l], c[l + 1], r[l + 1])
      r = c
    }
  }
  je(n2, Eu, [0, 0, -0.548], [0, 0, 0.136], 0.212, 0.179, 14)
  n2.puff(yo, 0, 0, 0.163, 0.155, 0.153, 0.112, 0, 0, 10)
  return n2
}
function iA() {
  let n2 = new MeshBuilder(412)
  sv(n2, 1.528, 1.272)
  Bt(
    n2,
    0,
    0,
    0,
    [
      [0.105, 1.01, 7619897],
      [0.24, 0.997, 9985604],
      [0.312, 0.92, 11824191],
      [0.353, 0.912, 15446116],
      [0.416, 0.879, 16766362],
      [2.38, 0.598, 16769704],
      [2.498, 0.638, 13004608],
      [2.597, 0.714, Eu],
    ],
    18,
  )
  Bt(
    n2,
    0,
    0,
    0,
    [
      [2.472, 0.743, 2706516],
      [2.526, 0.871, 2643812],
      [2.613, 0.887, 3503222],
      [2.695, 0.812, 4558215],
      [2.962, 0.639, 4490371, 0.034],
      [3.235, 0.417, 3372150, 0.106],
      [3.415, 0.217, 3437170, 0.162],
      [3.523, 0.087, 6267275, 0.178],
    ],
    18,
  )
  je(n2, yo, [0.173, 3.4, 0], [0.182, 3.875, 0], 0.037)
  n2.bud(yo, 0.18, 3.886, 0, 0.088, 0.086, 0.083)
  let e = [
    [0.185, 3.851, 8e-3],
    [0.773, 3.754, 6e-3],
    [0.198, 3.587, 7e-3],
  ].map((t) => n2.v(...t, 14238019))
  n2.faces.push(...e.reverse())
  ov(n2, -0.014, 0.171, 0.874, 0.531, 0.618, 10177584)
  rv(n2, 0, 1.665, 0.735, 0.241)
  for (let t of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      let r = t * (0.796 + 0.149 * (i % 3)),
        o = -0.573 + i * 0.311,
        s = 0.52 + 0.426 * n2.rand()
      je(n2, 11313216, [r, 0.121, o], [r + t * 0.082, s, o], 0.028)
      n2.puff(i % 2 ? 16037192 : 15376443, r + t * 0.071, s, o, 0.095, 0.239, 0.099, 0, -t * 0.245, 6)
    }
    K0(n2, t * 0.669, 0.164, 0.832, 0.302, t > 0 ? 16758592 : 16773311)
  }
  n2.pebble(14069634, 0, 0.189, 1.093, 0.418, 0.052, 0.213)
  return n2
}
function Au(n2, e, t, i, r, o, s = false) {
  let a = r * (s ? 1.304 : 1.084)
  Bt(
    n2,
    e,
    t,
    i,
    [
      [0, r * 0.447, 12879454],
      [a * 0.14, r * 0.413, 15646858],
      [a * 0.59, r * 0.273, 16766630],
      [a * 0.89, r * 0.327, Cu],
      [a, r * 0.487, 14721901],
    ],
    s ? 15 : 9,
  )
  let c = t + a,
    l = 0.083 * r,
    u = s ? 22 : r > 0.411 ? 11 : 9
  Bt(
    n2,
    e,
    c,
    i,
    [
      [0, r * 0.227, 14260590],
      [-0.065 * r, 0.655 * r, 15252132],
      [-0.04 * r, 0.911 * r, 16770745],
      [8e-3 * r, r, 16224372],
      [0.074 * r, 1.019 * r, o],
      [0.208 * r, 0.98 * r, o],
      [0.445 * r, 0.831 * r, o, l * 0.4],
      [0.634 * r, 0.61 * r, o, l],
      [0.731 * r, 0.374 * r, o, l * 1.34],
      [0.77 * r, 0.149 * r, o, l * 1.61],
    ],
    u,
    0.941,
  )
  for (let f = 0; f < (s ? 17 : 7); f++) {
    let h = 2.39996 * f,
      d = f % 3,
      p = [0.81, 0.522, 0.249][d],
      x = [0.457, 0.686, 0.758][d],
      m = r * (0.067 + 0.073 * n2.rand()),
      g = e + l * (1.65 - p) + Ne(h) * p * r,
      b = i + pe(h) * p * r * 0.941
    n2.form(
      f % 5 === 0 ? 16764551 : 16772808,
      g,
      c + r * (x - 6e-3),
      b,
      m,
      m * 0.514,
      m * 0.953,
      [[0.018, 1, 0.982]],
      s ? 8 : 6,
      -h,
      [-0.816, -0.429, -0.153][d],
      0.016,
    )
  }
  if (s) {
    ov(n2, e - 0.028, t + 0.015, i + 0.381 * r, 0.477, 0.569, 4685169)
    rv(n2, e - 0.011, t + 0.981 * r, i + 0.309 * r, 0.158)
    for (let f of [-1, 1])
      K0(n2, e + f * 0.567 * r, t, i + 0.261 * r, 0.246 * r, f > 0 ? 16773045 : 15836740)
  }
}
function rA() {
  let n2 = new MeshBuilder(150),
    e = 4.13,
    t = 2.55
  Ze(n2, 0, 8e-3, 0, e, 0.113, t, 2113613, 0.113)
  Ze(n2, 0, 0.098, 0, e - 0.16, 0.244, t - 0.161, 15911310, 0.095)
  Ze(n2, 0, 0.192, 0, e - 0.127, 0.052, t - 0.12, 13012571, 0.05)
  Ze(n2, 0, 0.31, 0, e, 0.128, t, 2446954, 0.112)
  Ze(n2, -1.994, 0.019, 0, 0.253, 0.416, t, 2576736, 0.117)
  for (let r of [-1, 1]) {
    Ze(n2, r * 1.93, 0.437, 0, 0.034, 0.016, 2.273, yo, 0.015)
    Ze(n2, 0, 0.437, r * 1.119, 3.88, 0.015, 0.038, yo, 0.015)
    for (let o of [-1, 1]) n2.bud(16303722, r * 1.812, 0.456, o * 1.006, 0.083, 0.023, 0.078)
  }
  let i = [
    [0.866, 0.27, 1.168],
    [1.233, 0.27, 1.169],
    [1.197, 0.057, 1.796],
    [1.067, 0.119, 1.614],
    [0.85, 0.056, 1.78],
  ].map((r) => n2.v(...r, 13584967))
  for (let r of [0, 1, 2, 0, 2, 3, 0, 3, 4]) n2.faces.push(i[r])
  n2.pebble(5930040, -0.084, 0.49, 0.022, 1.689, 0.132, 0.937, 0, 16)
  Au(n2, -0.29, 0.588, -0.115, 0.965, 12138337, true)
  Au(n2, 0.912, 0.573, 0.021, 0.549, 15493185)
  Au(n2, 1.393, 0.552, 0.397, 0.3, 12729937)
  Au(n2, -1.342, 0.54, 0.021, 0.391, 15293001)
  for (let [r, o, s, a] of [
    [-0.956, 0.646, 0.24, Cu],
    [0.496, 0.693, 0.28, 16767859],
    [1.106, 0.61, 0.191, 16773581],
    [-1.397, 0.511, 0.268, 16368978],
  ])
    K0(n2, r, 0.495, o, s, a)
  for (let r = 0; r < 3; r++)
    n2.pebble(
      15913369,
      -0.31 + r * 0.071,
      [0.59, 0.579, 0.515][r],
      0.554 + 0.219 * r,
      0.21,
      0.045,
      0.115,
      0.1,
      7,
    )
  return n2
}
function oA() {
  let n2 = new MeshBuilder(72)
  sv(n2, 1.234, 0.953)
  Bt(
    n2,
    0.223,
    0,
    -0.04,
    [
      [0.11, 0.612, Eu],
      [0.185, 0.643, yo],
      [0.269, 0.56, 13405267],
      [0.295, 0.465, 2518388],
      [0.646, 0.429, 5345159],
      [0.706, 0.558, yo],
      [0.764, 0.565, 13209680],
      [0.772, 0.467, 15314016],
    ],
    13,
  )
  for (let o = 0; o < 4; o++)
    je(
      n2,
      o === 2 ? 16760672 : 3763563,
      [0.224, 0.31 + o * 0.084, -0.04],
      [0.224, 0.365 + o * 0.084, -0.04],
      0.475,
      0.466,
      12,
    )
  let e = [
      [0.27, 0.655, -0.035],
      [0.512, 1.318, -0.162],
      [0.611, 1.943, -0.06],
      [0.588, 2.36, 0],
      [0.461, 2.656, 0],
      [0.227, 2.815, 0],
      [-0.038, 2.807, 0],
      [-0.207, 2.688, 0],
      [-0.251, 2.438, 0],
    ],
    t = new THREE.CatmullRomCurve3(e.map((o) => new THREE.Vector3(...o))),
    i = t.computeFrenetFrames(16, false),
    r
  for (let o = 0; o <= 16; o++) {
    let s = t.getPointAt(o / 16),
      a = 0.106 - o * 3e-3,
      c = []
    for (let l = 0; l < 8; l++) {
      let u = (gt * l) / 8,
        f = Ps.copy(s)
          .addScaledVector(i.normals[o], a * Ne(u))
          .addScaledVector(i.binormals[o], a * pe(u))
      c.push(n2.v(f.x, f.y, f.z, o < 5 ? 4225108 : 7573568))
    }
    r && n2.join(r, c, true)
    r = c
  }
  for (let [o, s, a, c, l] of [
    [0.785, 1.078, 0.088, 0.537, -0.877],
    [0.859, 1.73, -0.13, 0.368, -0.833],
    [0.13, 1.052, -0.235, 0.36, 0.744],
    [0.295, 2.866, -0.031, 0.245, -0.33],
  ])
    n2.puff(sg[3], o, s, a, 0.437 * c, c, 0.449 * c, 0.12, l, 8)
  for (let [o, s, a, c] of [
    [-0.644, 0.04, 0.422, 16751170],
    [-0.334, 0.376, 0.341, 16707511],
    [0.74, 0.172, 0.38, 16760642],
    [0.21, 0.62, 0.261, Cu],
  ])
    K0(n2, o, 0.128, s, a, c)
  return n2
}
function sA() {
  let n2 = new MeshBuilder(433)
  je(n2, yo, [0, 0.046, 0], [0, -0.091, 0], 0.133, 0.143, 9)
  Bt(
    n2,
    0,
    0,
    0,
    [
      [-0.735, 0.548, 16505464],
      [-0.677, 0.529, 16760130],
      [-0.54, 0.413, 15305525],
      [-0.292, 0.326, 16098881],
      [-0.182, 0.238, 16567654],
      [-0.128, 0.161, 7640632],
    ],
    21,
    1,
    1,
  )
  for (let e = 0; e < 5; e++) {
    let t = (gt * e) / 5
    n2.bud(
      e % 2 ? 8954428 : 5803602,
      0.147 * Ne(t),
      -0.175,
      0.147 * pe(t),
      0.094,
      0.191,
      0.137,
      -t,
      0.88,
    )
  }
  iv(n2, () => n2.puff(16765793, 0, -0.904, 0, 0.253, 0.276, 0.253, 0, 0, 10))
  n2.bud(yo, 0, -1.16, 0, 0.061, 0.077, 0.067)
  return n2
}
function aA() {
  let n2 = new MeshBuilder(531),
    e = 9523762,
    t = [
      [-4.78, 2.19, -3.235],
      [0.072, 2.247, -4.021],
      [3.534, 2.21, -3.22],
    ]
  for (let [i, r, o] of t)
    (je(n2, e, [i, 0.021, o], [i, r + 0.084, o], 0.047, 0.031, 6),
      n2.bud(16759629, i, r + 0.064, o, 0.082, 0.087, 0.082))
  for (let i = 0; i < 2; i++) {
    let r = t[i],
      o = t[i + 1],
      s = (a) =>
        r.map((c, l) => c + (o[l] - c) * a - (l === 1 ? 0.37 : l === 2 ? -0.126 : 0) * 4 * a * (1 - a))
    for (let a = 0; a < 7; a++) {
      let c = (a + 0.5) / 7,
        l = s(c - 0.049),
        u = s(c + 0.049),
        f = s(c)
      je(n2, e, s(a / 7), s((a + 1) / 7), 0.021, 0.021, 4)
      let h = Q9[(a + 3 * i) % 6],
        d = []
      for (let p of [l, u, [f[0] + 0.016, f[1] - 0.41, f[2] + 0.104]]) d.push(n2.v(...p, h))
      n2.faces.push(d[0], d[2], d[1])
    }
  }
  return n2
}
function cA() {
  let n2 = new MeshBuilder(543),
    e = 15055207,
    t = 4289145
  function i(f, h, d, p = 1.005) {
    let x = [],
      m = []
    for (let g = 0; g < f.length; g++) {
      let [b, y] = f[g],
        M = f[Math.max(0, g - 1)],
        w = f[Math.min(f.length - 1, g + 1)],
        v = Math.atan2(w[1] - M[1], w[0] - M[0]),
        S = -h * pe(v),
        _ = h * Ne(v)
      x.push(n2.v(b - S, p, y - _, d))
      m.push(n2.v(b + S, p, y + _, d))
      g && n2.faces.push(x[g - 1], m[g - 1], x[g], x[g], m[g - 1], m[g])
    }
  }
  function r(f, h, d, p = e) {
    let x = n2.v(f, 1.009, h, p, 1.21),
      m = []
    for (let g = 0; g < 8; g++) {
      let b = (g * gt) / 8,
        y = g % 2 ? d * 0.32 : d
      m.push(n2.v(f + y * Ne(b), 1.006, h + y * 1.377 * pe(b), p, 0.94))
    }
    n2.cap(m, x)
  }
  function o(f, h, d, p) {
    let x = []
    for (let m = 0; m < 10; m++) {
      let g = m / 9,
        b = f + g * d,
        y = h + pe(g * 4.228) * 0.118 * p
      if ((x.push([b, y]), m > 0 && m < 9)) {
        let M = m % 2 ? 1 : -1
        n2.bud(
          m % 3 === 0 ? e : t,
          b + 0.048 * Math.sign(d),
          1.008,
          y + 0.091 * M,
          0.077,
          3e-3,
          0.156,
          M * Math.sign(d) * 0.682,
          0,
          7,
        )
      }
    }
    i(x, 0.014, 11961158)
  }
  for (let f of [4.48, 7.305]) {
    let h = f < 6 ? -1 : 1
    o(9.645, f, 1.632, h)
    o(14.351, f, -1.622, h)
    for (let d of [9.418, 14.611])
      (r(d, f, 0.144), r(d + 0.175, f + 0.171 * h, 0.058), r(d - 0.159, f - 0.152 * h, 0.045))
  }
  let s = 11.757,
    a = 4.914,
    c
  for (let f = 0; f <= 17; f++) {
    let h = -1.91 + (f * 3.82) / 17,
      d = s - 0.497 * Ne(h),
      p = a + 0.516 * pe(h),
      x = [n2.v(d, 1.005, p, 14722133), n2.v(d + 0.249 * Ne(h * 0.822), 1.005, p, 16768906)]
    c && n2.faces.push(c[0], x[0], x[1], c[0], x[1], c[1])
    c = x
  }
  r(s + 0.233, a - 0.056, 0.151, 16765825)
  r(s + 0.533, a - 0.243, 0.069)
  for (let f = 0; f < 23; f++) {
    let h = f * 2.3999,
      d = 0.73 + 0.792 * n2.rand()
    r(12 + 1.29 * d * Ne(h), 5.86 + 0.881 * d * pe(h), 0.025 + 0.057 * n2.rand(), f % 3 ? t : e)
  }
  for (let f = 0; f < 3; f++) r(11.67 + f * 0.299, f === 1 ? 7.213 : 7.256, f === 1 ? 0.162 : 0.063)
  let l,
    u = [
      [-0.22, 11281462],
      [-0.187, 15297360],
      [-0.167, 16757582],
      [-0.147, 14432582],
      [0, 13710924],
      [0.147, 13710924],
      [0.167, 16757582],
      [0.187, 14968137],
      [0.22, 10561856],
    ]
  for (let [f, h, d] of [
    [9.45, 0.594, 7.895],
    [9.446, 0.593, 8.078],
    [9.425, 0.553, 8.223],
    [9.368, 0.28, 8.463],
    [9.284, 0.072, 8.728],
    [9.17, 0.028, 9.029],
    [9.098, 0.023, 9.372],
  ]) {
    let p = u.map(([x, m]) =>
      n2.v(
        f + x,
        h + 0.014 * Ne(x * 13),
        d + 0.169 * x - (d > 9.3 ? 0.186 * (1 - Math.abs(x) / 0.22) : 0),
        m,
      ),
    )
    if (l)
      for (let x = 0; x < p.length - 1; x++)
        n2.faces.push(l[x], p[x], p[x + 1], l[x], p[x + 1], l[x + 1])
    l = p
  }
  return n2
}
function lA() {
  let n2 = new MeshBuilder(382)
  for (let e of [-1, 1]) {
    let t = e < 0 ? -10.95 : 11.946,
      i = e < 0 ? 9.327 : 9.358,
      r = (s) => [t - s * e, 0.083 + 0.017 * s, i - 0.295 * s + 0.121 * pe(s * 3)]
    for (let s = 0; s < 9; s++) {
      let a = s * 0.296
      je(n2, 8688452, r(a), r(a + 0.293), 0.04 - s * 3e-3, 0.038 - s * 3e-3, 4)
      let [c, l, u] = r(a),
        f = s % 2 ? 1 : -1,
        h = 0.364 - 0.018 * s
      n2.bud(
        sg[(s + 2) % 5],
        c - e * h * 0.675,
        l + 0.069,
        u + h * 0.584 * f,
        h * 1.249,
        0.105,
        0.623 * h,
        e * f * 0.736,
        0,
        7,
      )
      ;[1, 4, 8].includes(s) &&
        Ko(n2, c - 0.038, l + 0.117, u + 0.103 * f, h * 0.94, s === 4 ? Cu : 16759875)
    }
    for (let s = 0; s < 6; s++) {
      let [a, , c] = r(1.932 + 1.65 * n2.rand())
      n2.bud(
        s % 2 ? 16759622 : 16288599,
        a,
        0.022,
        c + 1.021 * n2.rand() - 0.39,
        0.127,
        0.029,
        0.073,
        n2.rand() * 3,
        0,
        6,
      )
    }
    let o = e < 0 ? 15096127 : 12993627
    Au(n2, t - 0.225 * e, 0.01, i + 0.112, 0.483, o)
    Au(n2, t - 0.951 * e, 6e-3, i + 0.206, 0.271, e < 0 ? 13777493 : 16483923)
  }
  return n2
}
function xo(n2, e, t, i, r) {
  if (!e) return false
  let o = e.angle || 0,
    s = e.x - n2.position.x,
    a = -e.z - n2.position.z
  return (
    Math.hypot(
      Math.max(0, Math.abs(s * Ne(o) - a * pe(o)) - t),
      Math.max(0, Math.abs(a * Ne(o) + s * pe(o)) - i),
    ) < r
  )
}
function og(n2, e, t, i, r, o) {
  if (o) {
    let a = uA[o.id]
    if (a && xo(n2, o.pose, a[0], a[1], t)) return true
  }
  let s = e.water
  if (
    xo(n2, e.pencil, 4, 0.55, t) ||
    xo(n2, e.eraser, 0.8, 0.7, t) ||
    xo(n2, s.cup, 1.77, 1.77, t) ||
    xo(n2, s.paper, 1.275, 1.05, t) ||
    xo(n2, s.ruler, 2, 0.625, t) ||
    xo(n2, s.cap, 1.07, 1.07, t) ||
    e.gifts.some((a) => xo(n2, a, 0.286, 0.286, t))
  )
    return true
  for (let a of e.night.homes) if (xo(n2, a, 1.23, 1.195, t)) return true
  for (let a of [e.night.granary, e.night.station])
    if (a.start >= 0 && xo(n2, a.pose, 1.16, 1.17, t)) return true
  if (r) {
    let a = Ps.copy(n2.position)
    if (
      ((a.y = i * 0.58),
      a.applyMatrix4(r.matrixWorldInverse),
      a.z > -5.15 && a.z < 0.81 && Math.hypot(a.x, a.y) < 1.04 * Math.max(i, t))
    )
      return true
  }
  return false
}
function fA(n2, e, t, i, r) {
  let o = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: true,
      depthWrite: false,
      toneMapped: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `varying vec2 disk;varying float power;
void main(){
disk=position.xy;
power=instanceMatrix[2][2];
vec4 p=modelViewMatrix*instanceMatrix[3];
if(power>0.) p.xy+=disk*instanceMatrix[0][0];
else p=modelViewMatrix*instanceMatrix*vec4(position.x,0.,position.y,1.);
gl_Position=projectionMatrix*p;
}`,
      fragmentShader: `varying vec2 disk;varying float power;
void main(){
float r=length(disk);
if(r>=1.)discard;
float k=1.-r;
if(power>0.)gl_FragColor=vec4(vec3(1.,.62,.21)*(k*k*(.72+.28*k)*power),0.);
else gl_FragColor=vec4(vec3(.097,.023,.004),1.)*(-power)*(k*k*(3.-2.*k));
}`,
    }),
    s = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), o, 10)
  s.name = 'Bookends · candlelight'
  s.frustumCulled = false
  s.raycast = () => {}
  s.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  let a = new THREE.Matrix4(),
    c = (f, h, d, p) => {
      a.makeScale(d, 1, -p).setPosition(f, 0.012, h)
      s.setMatrixAt(s.count++, a)
    }
  s.count = 0
  for (let f of [-10.95, 11.946]) {
    let h = Math.sign(f)
    c(f - h * 0.46, 9.38, 1.08, 0.663)
    c(f - h * 1.788, 8.864, 1.316, 0.474)
  }
  n2.add(s)
  function l(f, h, d, p, x) {
    a.makeScale(p, p, x).setPosition(f, h, d)
    s.setMatrixAt(s.count++, a)
  }
  let u = false
  return (f, h) => {
    if (!(f.on && !u)) {
      if (((u = !f.on), (s.count = 4), u)) {
        e.visible && l(-8.088, 1.682, -4.222, 0.693, 0.789)
        t.visible && l(-10.057, 1.202, 6.127, 0.514, 0.589)
        i.visible &&
          (Ps.set(0, -0.959, 0.094)
            .applyQuaternion(r.quaternion)
            .add(r.position)
            .applyQuaternion(i.quaternion)
            .add(i.position),
          h && Ps.lerp(h.position, 0.239 / Math.max(2, h.position.distanceTo(Ps))),
          l(Ps.x, Ps.y, Ps.z, 0.835, 0.814))
        for (let d of [-10.95, 11.946]) {
          let p = Math.sign(d)
          l(d - p * 1.23, 0.318, 8.799, 0.422, 0.643)
        }
      }
      s.instanceMatrix.needsUpdate = true
    }
  }
}
function av(n2, e, t, i) {
  let r = e(),
    o = e(),
    s = []
  o.side = THREE.DoubleSide
  let a = (v, S, _, T) => {
      let A = new THREE.Group()
      A.name = v
      A.position.set(S, 0, _)
      A.rotation.y = T
      n2.add(A)
      return A
    },
    c = a('Paper sails', -8.17, -5.16, 0.087),
    l = a('Once upon a berry', -9.66, 5.65, -0.178),
    u = a('Harebell', 13.445, -0.085, -0.21)
  Ka(iA(), r, 'Windmill · tower', c, s, 'mill', true)
  let f = Ka(nA(), o, 'Windmill · sails', c, s, 'mill', true)
  f.position.set(0, 2.53, 1.045)
  Ka(rA(), o, 'Wild strawberry lodge', l, s, 'storybook', true)
  Ka(oA(), r, 'Harebell · stem', u, s, 'bell', true)
  let h = Ka(sA(), r, 'Harebell · lamp', u, s, 'bell')
  h.position.set(-0.245, 2.51, 0)
  h.rotation.x = -0.299
  let d = Ka(aA(), o, 'Festival · bunting', n2, s)
  Ka(cA(), o, 'Cloth cover · pressed crescent', n2, s)
  Ka(lA(), o, 'Pressed wildflowers', n2, s)
  let p = d.geometry.attributes.position,
    x = p.array.slice(),
    m = document.getElementById('detail'),
    g = t ? null : fA(n2, c, l, u, h),
    b = -1,
    y = -9999,
    M = 0,
    w = (v) => {
      let S = gt * On(v / 60)
      return S - pe(S)
    }
  return (v, S) => {
    let _ = t || i?.calm || m?.getAttribute('aria-pressed') === 'false',
      T = S.time,
      A = v.life || {},
      E = A.mill ?? -9999
    y !== E && ((M = E > y && y >= 0 ? (M + w(E - y)) % gt : 0), (y = E))
    let C = On((T - (A.bell ?? -9999) / 20) / 1.5)
    if (
      ((c.visible = !og(c, v, 0.905, 4, i?.camera, S.preview)),
      (l.visible = !og(l, v, 1.875, 2.5, i?.camera, S.preview)),
      (u.visible = !og(u, v, 0.862, 2.9, i?.camera, S.preview)),
      (f.rotation.z = 0.617 - (_ ? 0 : T * 0.247 + M + w(T * 20 - y))),
      (h.rotation.z = _ ? 0 : 0.049 * pe(T * 1.43) + 0.461 * pe(C * gt * 2.62) * (1 - C) ** 1.4),
      (d.visible = v.night.homes.every(
        (D, P) => Math.hypot(D.x - [-4.1, -0.4, 2.85][P], D.z - [4.7, 5.55, 4.7][P]) < 0.08,
      )),
      d.visible)
    ) {
      for (let D = 0; D < p.count; D++) {
        let P = 3 * D
        x[P + 1] > 1.782 ||
          x[P + 1] < 1.191 ||
          (p.array[P + 2] = x[P + 2] + (_ ? 0 : 0.067 * pe(2.071 * T + x[P] * 1.484)))
      }
      p.needsUpdate = true
    }
    g?.(v, i?.camera)
    let L = v.on ? 1 : 9.34
    if (b !== L) {
      b = L
      for (let [D, P, N] of s) {
        for (let [R, k] of N) for (let F = R; F < k; F++) D.array[F] = P[F] * b
        D.needsUpdate = true
      }
    }
  }
}
function bo(n2, e, t, i, r, o) {
  let s = (2 * Math.PI * r) / 4,
    a = Math.max(o - 2 * r, 0),
    c = Math.PI / 4
  Uh.copy(e)
  Uh[i] = 0
  Uh.normalize()
  let l = (0.5 * s) / (s + a),
    u = 1 - Uh.angleTo(n2) / c
  return Math.sign(Uh[t]) === 1 ? u * l : a / (s + a) + l + l * (1 - u)
}
function Za(n2, e = false) {
  let t = n2[0].index !== null,
    i = new Set(Object.keys(n2[0].attributes)),
    r = new Set(Object.keys(n2[0].morphAttributes)),
    o = {},
    s = {},
    a = n2[0].morphTargetsRelative,
    c = new THREE.BufferGeometry(),
    l = 0
  for (let u = 0; u < n2.length; ++u) {
    let f = n2[u],
      h = 0
    if (t !== (f.index !== null))
      return (
        console.error(
          'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
            u +
            '. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.',
        ),
        null
      )
    for (let d in f.attributes) {
      if (!i.has(d))
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
              u +
              '. All geometries must have compatible attributes; make sure "' +
              d +
              '" attribute exists among all geometries, or in none of them.',
          ),
          null
        )
      o[d] === void 0 && (o[d] = [])
      o[d].push(f.attributes[d])
      h++
    }
    if (h !== i.size)
      return (
        console.error(
          'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
            u +
            '. Make sure all geometries have the same number of attributes.',
        ),
        null
      )
    if (a !== f.morphTargetsRelative)
      return (
        console.error(
          'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
            u +
            '. .morphTargetsRelative must be consistent throughout all geometries.',
        ),
        null
      )
    for (let d in f.morphAttributes) {
      if (!r.has(d))
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
              u +
              '.  .morphAttributes must be consistent throughout all geometries.',
          ),
          null
        )
      s[d] === void 0 && (s[d] = [])
      s[d].push(f.morphAttributes[d])
    }
    if (e) {
      let d
      if (t) d = f.index.count
      else if (f.attributes.position !== void 0) d = f.attributes.position.count
      else
        return (
          console.error(
            'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
              u +
              '. The geometry must have either an index or a position attribute',
          ),
          null
        )
      c.addGroup(l, d, u)
      l += d
    }
  }
  if (t) {
    let u = 0,
      f = []
    for (let h = 0; h < n2.length; ++h) {
      let d = n2[h].index
      for (let p = 0; p < d.count; ++p) f.push(d.getX(p) + u)
      u += n2[h].attributes.position.count
    }
    c.setIndex(f)
  }
  for (let u in o) {
    let f = cv(o[u])
    if (!f)
      return (
        console.error(
          'THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ' +
            u +
            ' attribute.',
        ),
        null
      )
    c.setAttribute(u, f)
  }
  for (let u in s) {
    let f = s[u][0].length
    if (f !== 0) {
      c.morphAttributes = c.morphAttributes || {}
      c.morphAttributes[u] = []
      for (let h = 0; h < f; ++h) {
        let d = []
        for (let x = 0; x < s[u].length; ++x) d.push(s[u][x][h])
        let p = cv(d)
        if (!p)
          return (
            console.error(
              'THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ' +
                u +
                ' morphAttribute.',
            ),
            null
          )
        c.morphAttributes[u].push(p)
      }
    }
  }
  return c
}
function cv(n2) {
  let e,
    t,
    i,
    r = -1,
    o = 0
  for (let l = 0; l < n2.length; ++l) {
    let u = n2[l]
    if ((e === void 0 && (e = u.array.constructor), e !== u.array.constructor))
      return (
        console.error(
          'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.',
        ),
        null
      )
    if ((t === void 0 && (t = u.itemSize), t !== u.itemSize))
      return (
        console.error(
          'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.',
        ),
        null
      )
    if ((i === void 0 && (i = u.normalized), i !== u.normalized))
      return (
        console.error(
          'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.',
        ),
        null
      )
    if ((r === -1 && (r = u.gpuType), r !== u.gpuType))
      return (
        console.error(
          'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.',
        ),
        null
      )
    o += u.count * t
  }
  let s = new e(o),
    a = new THREE.BufferAttribute(s, t, i),
    c = 0
  for (let l = 0; l < n2.length; ++l) {
    let u = n2[l]
    if (u.isInterleavedBufferAttribute) {
      let f = c / t
      for (let h = 0, d = u.count; h < d; h++)
        for (let p = 0; p < t; p++) {
          let x = u.getComponent(h, p)
          a.setComponent(h + f, p, x)
        }
    } else s.set(u.array, c)
    c += u.count * t
  }
  r !== void 0 && (a.gpuType = r)
  return a
}
function nt(n2, e, t = 0, i = 0) {
  n2.position.set(e.x, t, -e.z)
  n2.rotation.y = i
  return n2
}
function Li(n2, e) {
  n2.userData.pick = e
  n2.userData.anchor = true
  return n2
}
function dE() {
  let n2 = document.createElement('canvas')
  n2.width = 1280
  n2.height = 896
  let e = n2.getContext('2d')
  e.fillStyle = 'white'
  e.fillRect(0, 0, n2.width, n2.height)
  e.setTransform(40, 0, 0, 40, 640, 448)
  let t = new THREE.CanvasTexture(n2),
    i = (o, s, a, c, l = 0.42, u = 0) => {
      e.save()
      e.translate(o, s)
      e.rotate(u)
      e.scale(a, c)
      let f = e.createRadialGradient(0, 0, 0, 0, 0, 1)
      f.addColorStop(0, 'rgba(0,0,0,' + l + ')')
      f.addColorStop(0.51, 'rgba(0,0,0,' + l * 0.64 + ')')
      f.addColorStop(1, 'rgba(0,0,0,0)')
      e.fillStyle = f
      e.fillRect(-1, -1, 2, 2)
      e.restore()
    }
  function r(o) {
    e.save()
    e.beginPath()
    e.moveTo(o[0].x, o[0].z)
    for (let { x: s, z: a } of o) e.lineTo(s, a)
    e.closePath()
    e.lineJoin = 'round'
    for (let [s, a] of [
      [0.42, 0.036],
      [0.32, 0.055],
      [0.217, 0.092],
      [0.14, 0.125],
      [0.08, 0.17],
    ])
      ((e.strokeStyle = 'rgba(0,185,185,' + a + ')'), (e.lineWidth = s), e.stroke())
    e.restore()
  }
  return { stamp: i, texture: t, contourShadow: r }
}
function zv(n2, e) {
  let t = dE(),
    i = n2.getObjectByName('desk').material,
    r = i.onBeforeCompile,
    o = i.customProgramCacheKey()
  i.customProgramCacheKey = () => o + '-wood-under-turf'
  i.onBeforeCompile = function (f, ...h) {
    ;(r.call(this, f, ...h),
      (f.uniforms.rootMask = { value: t.texture }),
      (f.fragmentShader =
        `uniform sampler2D rootMask;
` +
        f.fragmentShader.replace(
          /float green=oval[\s\S]*?float edgeShade=/,
          `vec3 field=timber*texture2D(rootMask,clamp(.5+w*vec2(1./32.,-1./22.4),.001,.999)).r;
float edgeShade=`,
        )))
  }
  i.needsUpdate = true
  let s = seededRandom(),
    a = new THREE.DataTexture(
      Uint8Array.from({ length: 256 * 256 }, () => s() * 256),
      256,
      256,
      THREE.RedFormat,
    )
  a.wrapS = a.wrapT = THREE.RepeatWrapping
  a.magFilter = THREE.LinearFilter
  a.minFilter = THREE.LinearMipmapLinearFilter
  a.generateMipmaps = true
  a.needsUpdate = true
  let c = Ya(e, 'grass', (f) => {
      f.uniforms.rootMask = { value: t.texture }
      f.uniforms.lawnWool = { value: a }
      f.fragmentShader =
        `uniform sampler2D rootMask;
uniform sampler2D lawnWool;
` +
        f.fragmentShader.replace(
          '#include <opaque_fragment>',
          pE +
            `
#include <opaque_fragment>`,
        )
    }),
    l = new MeshBuilder(55),
    u = []
  for (let [f, h] of [
    [0.4, 3.15],
    [10.85, 17.9],
  ])
    for (let d = f + 0.16; d < h; d += 0.68) {
      let [p, x] = gr(d)
      t.stamp(p, x, 0.721, 1.43, 0.402, -0.723)
    }
  t.stamp(-5.01, 0.868, 3.287, 0.368, 0.291)
  t.stamp(0.126, 1.03, 3.166, 0.37, 0.239)
  for (let [f, h] of [fE, hE].entries()) {
    let d = Wr(h, 5)
    t.contourShadow(d)
    u.push(d)
    let p = (m, g) => {
        let [b, y] = Y0(m, g)
        if (Math.abs(y) < 1.21 && b > 2.33 && b < 11.4) return 21e-4
        let M = On((Math.abs(y) - 1.18) * 1.83)
        if (f) (b > 11 && y > 1.3 && (M *= On((15 - b) * 2)), b < 11 && Math.abs(y) < 2.5 && (M *= 0.36))
        else {
          let w = Math.min(
            Math.abs(g - 1.03) + Math.max(0, -6 - m),
            Math.abs(g - 5.45) + Math.max(0, m - 0.24, -5.25 - m),
          )
          if (m < -7.3 && m > -9.68 && Math.abs(g - 0.7) < 0.96) {
            let q = THREE.MathUtils.smoothstep(Math.abs(g - 0.7), 0.26, 0.87)
            return 8e-3 + q * (0.04 + 0.18 * M)
          }
          if (
            ((M *= On((w - 0.16) * 1.45)),
            b > 3 && b < 5 && Math.abs(y) < 2.56 && (M *= 0.28),
            Math.abs(g - 1.026) < 0.54 && m > -3)
          )
            return 2e-3
          g < -5.6 && m < -5.35 && (M *= 0.17)
        }
        return 0.046 + M * (0.199 + 0.051 * Math.sin(m * 2 + g * 4) + 0.024 * Math.sin(g * 7 - m))
      },
      x = (m, g) => 21e-4 + g * (m - 21e-4)
    Xr(
      l,
      d,
      [
        [-0.017, -0.024, 7291430, 0.57],
        [0, (m) => x(m, 0.23), 10117429, 0.8],
        [-0.011, (m) => x(m, 0.56), 10845761],
        [-0.028, (m) => x(m, 0.74), 6980925],
        [-0.068, (m) => x(m, 0.905), 8428103],
        [-0.135, (m) => m, 8888906],
        [-0.216, (m) => x(m, 0.815), 8495698],
        [-0.316, (m) => x(m, 0.27), 8166477],
        [-0.396, 21e-4, 8626522],
      ],
      p,
    )
  }
  addMesh(n2, 'Pasture · rolled turf', l.geo(), c)
  return { stamp: t.stamp, tex: a, edges: u, contact: t.texture }
}
function ku(n2, e, t, i, r, o = false, s = 0) {
  for (let a = 0; a < 5; a++) {
    let c = (a * gt) / 5 + s
    n2.bud(
      o ? 16766323 : 16775639,
      e + r * 0.58 * Ne(c),
      t + r * 0.2 * pe(c),
      i + r * 0.58 * pe(c),
      r * 0.572,
      r * 0.294,
      r * 0.401,
      -c,
      -0.04,
      5,
    )
  }
  n2.bud(
    o ? 15169317 : 16757805,
    e,
    t + r * 0.256,
    i + r * 0.059,
    r * 0.426,
    r * 0.373,
    r * 0.417,
    0,
    0,
    6,
  )
}
function mE(n2, e, t, i, r = 0, o = 1) {
  n2.puff(7702845, e, r + 0.235 * i, t, 0.79 * i, 0.51 * i, 0.68 * i)
  for (let s = 0; s < 6; s++) {
    let a = (s * gt) / 6 + 0.44,
      c = 0.26 + 0.22 * n2.rand(),
      l = 0.73 + n2.rand() * 0.22
    n2.bud(
      o1[(o + s) % 7],
      e + 0.576 * Ne(a) * i,
      r + c * i,
      t + 0.553 * pe(a) * i,
      0.334 * i,
      l * 0.6 * i,
      0.318 * i,
      -a,
      -0.67,
    )
  }
}
function gE(n2, e, t, i, r, o) {
  n2.rod(8999980, [e, 0.01, t], [e + r * 0.068, i + 0.22 * r, t], 0.219 * r, 0.16 * r, 9)
  for (let c = 0; c < 4; c++) {
    let l = (c * gt) / 4 + o
    n2.rod(
      c % 2 === 0 ? 9920569 : 8145967,
      [e, i * 0.4, t],
      [e + 0.64 * r * pe(l), i + 0.17 * r, t + 0.64 * r * Ne(l)],
      0.135 * r,
      0.085 * r,
      7,
    )
    n2.rod(
      9460275,
      [e + 0.36 * r * pe(l), 0.016, t + 0.36 * r * Ne(l)],
      [e, i * 0.29, t],
      0.114 * r,
      0.105 * r,
      6,
    )
  }
  let a = [1, 0.89, 0.91, 1.06][o]
  n2.puff(5600054, e, i + 0.2 * r, t, 0.911 * r, 0.69 * r, 0.91 * r, o, 0, 10)
  for (let [c, [l, u, f, h, d, p]] of [
    [9, 0.899, -0.124, 0.18, 0.398, 0.532],
    [8, 0.803, 0.276, 0.595, 0.439, 0.481],
    [6, 0.576, 0.618, 1.012, 0.432, 0.408],
    [4, 0.234, 0.876, 1.31, 0.334, 0.35],
  ].entries()) {
    let x = o * 0.76 + 0.48 * c
    for (let m = 0; m < l; m++) {
      let g = (gt * m) / l + x,
        b = Ne(g),
        y = pe(g),
        M = r * (0.926 + 0.157 * n2.rand()),
        w = o1[Math.min(c + ((m * 7 + o * 3 + c) % 3), 5)],
        v = r * (u + 0.031 * pe(m * 7 + o))
      n2.puff(
        w,
        e + v * b,
        i + (f + 0.054 * pe(m * 9 + o)) * r * a,
        t + v * y,
        M * (0.328 - 0.037 * c),
        p * M,
        d * M,
        -g,
        h + 0.076 * pe(m * 5),
        8,
        0.044,
      )
    }
  }
}
function xE(n2) {
  let e = []
  for (let t = 0; t < 6; t++) {
    let i = -8.05 + t * 0.84,
      r = 0.61 + 0.042 * pe(t * 8)
    e.push([i, r, -2.088])
    n2.rod(12482631, [i, 0, -2.086], [i + 0.039 * Ne(t * 11), r, -2.104], 0.095, 0.103, 7)
    n2.bud(14261090, i + 0.039 * Ne(t * 11), r - 8e-3, -2.104, 0.093, 0.022, 0.092, 0, 0, 7)
    n2.bud(7816737, i, 0.348, -1.989, 0.032, 0.031, 0.023, 0, 0, 5)
  }
  for (let t = 0; t < 5; t++) {
    let [i, r, o] = e[t]
    for (let s of [0.35, 0.154])
      n2.rod(
        12749396,
        [i, 0.04 * pe(t) + s, o - 0.03],
        [i + 0.851, 0.04 * pe(t + 1) + s, o - 0.031],
        0.06,
        0.064,
        6,
      )
  }
}
function yE(n2, e, t) {
  let i = n2.getObjectByName('cottage'),
    r = new MeshBuilder(472),
    o = 0.794,
    s = -0.128,
    a = 16768936
  function c(u, f, h, d, p, x, m, g = 0.045) {
    let b = d * 0.5,
      y = x * 0.5,
      M = Math.min(0.026, p * 0.244, x * 0.15),
      w = Wr(
        [
          [-b + g, -y],
          [b - g, -y],
          [b, -y + g],
          [b, y - g],
          [b - g, y],
          [-b + g, y],
          [-b, y - g],
          [-b, -y + g],
        ].map(([v, S]) => [u + v, h + S]),
        1,
      )
    Xr(r, w, [
      [-M, f - p * 0.5, m, 0.67],
      [0, f - p * 0.5 + M, m, 0.88],
      [0, f + p * 0.5 - M, m],
      [-M, f + p * 0.5, m],
    ])
  }
  c(o, 2.37, s, 0.372, 0.849, 0.378, 15319170)
  c(o, 2.775, s, 0.557, 0.181, 0.55, a, 0.061)
  c(o, 2.869, s, 0.3, 0.021, 0.29, 6701356)
  c(o, 2.689, s, 0.403, 0.067, 0.409, 12944723)
  c(o + 0.041, 2.546, s + 0.181, 0.178, 0.06, 0.029, 12413264, 0.012)
  for (let u = 0; u < 3; u++) {
    let f = 1 - u * 0.145
    r.pebble(
      [14663314, 13544837, 14071944][u],
      -0.418 + 0.047 * pe(u * 3 + t),
      0.011,
      1.182 + u * 0.398,
      0.481 * f,
      0.078 * f,
      0.273 * f,
      0.11 * pe(u * 6 + t),
      8,
      0.071,
    )
  }
  for (let u = 0; u < 4; u++) {
    let h = (u < 2 ? -1 : 1) * (1.115 + 0.09 * Ne(u * 2)),
      d = u % 2 === 1 ? 1.046 : 0.722,
      p = 0.234 + 0.078 * r.rand()
    r.puff(u % 2 === 1 ? 8624699 : 10400579, h, p * 0.6, d, p * 1.13, p, p, 0, 0, 8)
  }
  r.pebble(9594444, 0.86, 0.093, 1.149, 0.271, 0.084, 0.109, 0.04)
  r.pebble(11305054, 0.308, 0.082, 1.15, 0.184, 0.071, 0.118, 0.02)
  ku(r, 1.182, 0.423, 1.22, 0.17)
  ku(r, 1.367, 0.29, 1.2, 0.122, true)
  ku(r, -1.094, 0.321, 1.29, 0.136)
  return addMesh(i, 'Cottage · stone step and hearth', r.geo(), e, true)
}
function bE(n2, e, t) {
  let i = t.x - e.x,
    r = t.z - e.z,
    o = Math.hypot(i, r)
  if (o < 0.02) return 1
  let s = n2.x - e.x,
    a = n2.z - e.z,
    c = (s * i + a * r) / o
  if (c < -0.3 || c > o + n2.r) return 1
  let l = n2.crown + 0.13,
    u = Math.abs(s * r - a * i) / o
  if (u >= l + 0.415) return 1
  let f = Math.sqrt(Math.max(0, l * l - u * u)),
    h = e.head + (Math.max(0, c - f) / o) * (t.y - e.head),
    d = On((h - 0.24) / n2.height)
  return d + (1 - d) * On((u - l) / 0.415)
}
function Dv(m, v, T, Y, A) {
  let { stamp: h } = T,
    _ = [],
    x = new MeshBuilder(717),
    n2 = new MeshBuilder(52),
    E = { value: 0 },
    R = Ya(v, 'leaf', (e) => {
      Y ||
        ((e.uniforms.orchardTime = E),
        (e.vertexShader =
          `uniform float orchardTime;
` +
          e.vertexShader.replace(
            '#include <begin_vertex>',
            `
#include <begin_vertex>
float wind=orchardTime*1.327-position.x*.734+position.z*.391;
float mass=smoothstep(1.182,3.48,position.y);
float gust=smoothstep(-.89,.848,sin(orchardTime*.653-position.x*.316));
float lift=position.y*.58+position.z*.94;
transformed.x+=mass*(.032+.049*gust)*(sin(wind)+.226*sin(2.315*wind+lift));
transformed.y+=mass*(.008+.019*gust)*cos(1.512*wind+lift);
transformed.z+=mass*.027*sin(wind*.67-lift);
`,
          )))
    }),
    k = Ya(v, 'flowerbed', (e) => {
      e.vertexShader =
        `attribute float mossRoot;
` +
        e.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
transformed.y-=mossRoot*(1.-smoothstep(3.0,8.,cameraPosition.y))*(position.y+.092);`,
        )
    }),
    b = []
  function z(e, r, t, o, s) {
    let l = e.xyz.length
    s()
    b.push({ array: e.xyz, x: r, z: t, r: o, first: l, end: e.xyz.length, scale: 1 })
  }
  for (let [e, [r, t, o, s]] of [
    [-2.72, -7.38, 2.161, 1.23],
    [1.3, -7.45, 1.968, 1.117],
    [3.864, -7.165, 1.582, 0.819],
    [-4.61, -7.19, 1.436, 0.774],
  ].entries())
    (z(x, r, t, s * 0.552, () => gE(x, r, t, o, s, e)),
      Object.assign(b[b.length - 1], { crown: s * 1.29, height: o + 1.186 * s }),
      h(r, t, 1.09 * s, 0.79 * s, 0.58))
  for (let e = 0; e < 3; e++) {
    let r = m.getObjectByName('house' + e)
    r && yE(r, k, e)
  }
  xE(x)
  const M = new MeshBuilder(17)
  for (const [e, r, t, o, s] of [
    [-7.81, 0.743, 0.211, 16768930, 0.1],
    [-8.245, 0.638, 0.234, 13670756, -0.23],
    [-8.71, 0.743, 0.264, 16176534, 0.17],
    [-9.182, 0.66, 0.233, 7255210, -0.37],
    [-9.637, 0.74, 0.199, 15978903, 0.226],
    [-10.023, 0.658, 0.154, 15119999, 0.07],
    [-10.465, 0.614, 0.134, 16768936, 0.17],
    [-10.863, 0.681, 0.118, 7125166, 0.24],
  ])
    (M.pebble(10249278, e, 0.017, r, t * 0.94, 0.027, t * 1.13, s, 9, 0.083),
      M.pebble(o, e, 0.036, r, t * 0.897, 0.021, t * 1.066, s, 9, 0.052),
      h(e, r, t * 1.2, t * 1.32, 0.388))
  addMesh(m, 'Footpath · crockery', M.geo(), v, false)
  for (let [e, r, t] of [
    [-2.51, -4.37, 0.362],
    [1.13, -4.74, 0.44],
    [4.42, -4.53, 0.43],
    [4.67, -5.27, 0.46],
    [-5.55, -4.33, 0.51],
    [-6.43, -3.69, 0.354],
    [-3.34, -6.61, 0.414],
    [0.44, -6.86, 0.445],
    [4.98, -6.33, 0.461],
    [-8.54, -1.59, 0.379],
    [-8.65, -0.31, 0.286],
    [-8.856, 0.043, 0.255],
    [-3.2, -2.25, 0.229],
    [-7.43, -2.22, 0.231],
    [-1.92, -2.69, 0.241],
    [-2.19, -3.11, 0.237],
    [0.68, -3.09, 0.251],
    [-4.09, 5.126, 0.19],
    [-6.998, 4.64, 0.236],
    [-6.871, 4.78, 0.14],
    [0.31, 5.292, 0.23],
    [1.82, 5.59, 0.327],
    [-7.083, 2.51, 0.317],
    [-6.748, 2.394, 0.209],
    [-6.556, 4.815, 0.205],
    [-5.423, 4.83, 0.208],
    [4.217, 4.7, 0.281],
    [3.96, 4.92, 0.194],
    [-0.913, 5.187, 0.229],
    [2.81, 5.828, 0.26],
    [4.283, 5.169, 0.345],
    [3.87, 5.308, 0.166],
    [-8.452, -0.92, 0.192],
    [10.164, -1.016, 0.294],
    [11.783, -5.35, 0.287],
    [11.573, -5.1, 0.189],
    [8.739, -1.083, 0.399],
    [10.665, -1.71, 0.36],
    [11.656, -2.51, 0.31],
    [12.4, -4.59, 0.223],
  ]) {
    let o = r > 4.9 ? 0.057 : 0.031
    z(n2, e, r, t, () => {
      ;(mE(n2, e, r, t, o, Math.floor(n2.rand() * 5)),
        n2.rand() > 0.12 &&
          (ku(
            n2,
            e - t * 0.27,
            o + t * 0.793,
            r + 0.245 * t,
            0.503 * t,
            r > 2 && n2.rand() > 0.52,
            n2.rand() * 1.4,
          ),
          ku(n2, e + t * 0.35, o + t * 0.76, r + 0.13 * t, 0.364 * t, n2.rand() > 0.55, 0.159)))
    })
    h(e, r, t * 1.65, t * 1.41, 0.483)
  }
  for (let e of T.edges)
    for (let r = 1; r < e.length; r += 4) {
      let { x: t, z: o, dx: s, dz: l } = e[r],
        [w, a] = Y0(t, o)
      if (
        Math.abs(a) < 1.36 ||
        (o > 4.9 && t < 1.3) ||
        (o < -5.9 && t < -4.9) ||
        (w > 10.8 && a > 1.9) ||
        Math.abs(o - 1) < 0.41 ||
        n2.rand() < 0.46
      )
        continue
      let p = 0.134 + 0.118 * n2.rand(),
        c = t - 0.194 * s,
        i = o - 0.194 * l
      for (let f = 0; f < 3; f++) {
        let y = c + 0.17 * Ne(f * 2.09),
          S = i + 0.169 * pe(f * 2.09),
          u = p * (0.54 + 0.38 * n2.rand()),
          D = n2.xyz.length
        n2.bud(
          f === 0 && n2.rand() > 0.37 ? 11772541 : o1[(r + f) % 6],
          y,
          0.097 + u * 0.27,
          S,
          u * 1.1,
          u * 0.739,
          u,
          0,
          0,
          6,
        )
        _.push(D + 19)
      }
      n2.rand() > 0.76 && ku(n2, c, 0.238, i, 0.09, n2.rand() > 0.7)
    }
  for (let [e, r, t] of [
    [5.41, 3.53, 0.353],
    [5.954, 3.54, 0.28],
    [6.46, 3.596, 0.176],
    [7.19, 3.53, 0.36],
    [7.79, 3.526, 0.252],
    [8.45, 3.52, 0.363],
    [8.83, 3.376, 0.185],
    [9.37, 2.9, 0.196],
    [5.39, -4.076, 0.36],
    [6.11, -4.185, 0.284],
    [6.39, -4.32, 0.142],
    [7.76, -4.129, 0.222],
    [8.04, -4.094, 0.359],
    [8.57, -3.995, 0.25],
    [9.69, -2.68, 0.27],
    [10.3, -2.47, 0.217],
    [4.24, -2.45, 0.21],
    [3.76, -2.33, 0.185],
  ]) {
    let [o, s] = gr(e, r)
    z(n2, o, s, t, () => {
      if (
        (n2.pebble(
          r1[Math.floor(n2.rand() * r1.length)],
          o,
          0.044,
          s,
          t * 1.319,
          t * 0.79,
          t * 0.91,
          Tu + 0.32 * n2.rand(),
          9,
          0.153,
        ),
        n2.pebble(11115909, o + 0.062, 0.02, s + 0.73 * t, t * 0.64, t * 0.474, t * 0.68, Tu, 6),
        t > 0.29)
      ) {
        n2.puff(9741898, o - 0.78 * t, 0.112, s, t * 0.628, t * 0.51, t * 0.78)
        for (let l = 0; l < 4; l++)
          n2.bud(
            o1[(l + 4) % 7],
            o - t * 0.626,
            0.186,
            s - 0.193,
            0.046,
            0.225 * n2.rand() + 0.098,
            0.076,
            l * 2.391,
            0.57,
          )
      }
    })
    h(o, s, t * 1.88, t * 1.65, 0.482)
  }
  for (let [e, r, t] of [
    [5.43, 3.091, 0.238],
    [5.75, 3.147, 0.134],
    [7.49, 3.266, 0.247],
    [8.34, 3.12, 0.29],
    [8.57, 2.994, 0.162],
    [4.577, 2.33, 0.102],
    [4.45, -2.66, 0.232],
    [8.965, -2.88, 0.243],
    [8.65, -2.628, 0.108],
  ]) {
    let [o, s] = gr(e, r)
    n2.pebble(
      r1[Math.floor(n2.rand() * r1.length)],
      o,
      -0.286,
      s,
      t * 1.247,
      t * 0.796,
      t * 0.817,
      Tu,
      8,
    )
  }
  for (let e = 0; e < 2; e++) {
    let r = -4 - e * 2.5
    h(r, -0.622, 1.8, 1.79, 0.53)
    for (let t = 0; t < 27; t++) {
      let o = r + (n2.rand() - 0.5) * 2.02,
        s = -1.684 + n2.rand() * 2.099,
        l = 0.019 + 0.075 * n2.rand()
      n2.bud(n2.rand() > 0.43 ? 12549701 : 11429944, o, 0.19, s, l * 1.27, l * 0.52, l, 0, 0, 5)
    }
  }
  h(-1.196, 3.05, 0.947, 0.813, 0.381)
  h(-0.72, -1.62, 1.641, 0.83, 0.329)
  for (let [e, r] of [
    [-1.35, -2.99],
    [-1.185, -2.56],
    [0.593, -2.37],
    [0.281, -2.036],
    [0.226, -1.56],
    [-2.894, -3.124],
  ])
    (n2.pebble(13019257, e, 8e-3, r, 0.288, 0.036, 0.187, 0.217, 7), h(e, r, 0.4, 0.265, 0.223))
  let j = addMesh(m, 'Orchard · coppice and fence', x.geo(), R, true),
    g = addMesh(m, 'Orchard · bank moss and daisies', n2.geo(), k),
    N = new Uint8Array(g.geometry.attributes.position.count)
  for (let e of _) N[(e - 1) / 3] = 1
  g.geometry.setAttribute('mossRoot', new g.geometry.attributes.position.constructor(N, 1))
  let d = (e, r, t, o = 0.19) => ({ x: e.x, z: -e.z, yaw: e.angle || 0, w: r, h: t, head: o })
  for (let e of b) e.attribute = (e.array === x.xyz ? j : g).geometry.attributes.position
  let O2 = ''
  return (e, r, t) => {
    E.value = t ? 0 : r.time
    let o = [
      d(e.pencil, 4, 0.55),
      d(e.eraser, 0.803, 0.7),
      d(e.water.cap, 1.06, 1.08),
      d(e.water.cup, 1.81, 1.81, 1.45),
      d(e.water.paper, 1.28, 1.04),
      d(e.water.ruler, 2.01, 0.626),
    ]
    e.gifts.forEach((a) => o.push(d(a, 0.35, 0.31)))
    for (let a of e.night.homes) o.push(d(a, 1.19, 1.16, 1.32))
    for (let a of [e.night.granary, e.night.station]) a.start >= 0 && o.push(d(a.pose, 1.19, 1.19, 1.12))
    let s = o.map((a) => a.x + ',' + a.z + ',' + a.yaw).join('|'),
      l = s !== O2
    O2 = s
    let w = o.slice()
    r.preview && w.push(d(r.preview.pose, 0.3, 0.3, 0.38))
    for (let a of Object.values(e.people)) w.push(d(a, 0.26, 0.26, 0.61))
    for (let a of b) {
      if (!l && !a.crown) continue
      if (l) {
        a.space = 1
        for (let i of o) {
          let f = a.x - i.x,
            y = a.z - i.z,
            S = Math.abs(f * Ne(i.yaw) - y * pe(i.yaw)) - i.w,
            u = Math.abs(y * Ne(i.yaw) + f * pe(i.yaw)) - i.h
          a.space = Math.min(
            a.space,
            On((Math.hypot(Math.max(0, S), Math.max(0, u)) / a.r - 0.61) * 2.13),
          )
        }
      }
      let p = a.space
      if (a.crown) for (let i of w) p = Math.min(p, bE(a, i, A.position))
      if (Math.abs(a.scale - p) < 2e-3) continue
      let c = a.attribute
      for (let i = a.first; i < a.end; i += 3) {
        if (a.crown) {
          let f = 0.11 + 0.89 * p
          c.array[i] = a.x + (a.array[i] - a.x) * f
          c.array[i + 2] = a.z + (a.array[i + 2] - a.z) * f
        }
        c.array[i + 1] = a.array[i + 1] * p - 0.012 * (1 - p)
      }
      c.needsUpdate = true
      a.scale = p
    }
  }
}
function ME(n2, e, t, i) {
  let r = Ya(n2, 'silk-' + i, (o) => {
    o.uniforms.pearl = { value: e }
    o.uniforms.riverTime = { value: t }
    o.fragmentShader =
      `uniform sampler2D pearl;
uniform vec2 riverTime;
` +
      o.fragmentShader.replace(
        '#include <opaque_fragment>',
        vE +
          `
#include <opaque_fragment>`,
      )
  })
  r.roughness = 0.419
  i !== 'deep' && ((r.transparent = true), (r.depthWrite = false))
  return r
}
function kv(n2, e, t) {
  let i = [
      [-1.02, 1e-3, 9926218],
      [-0.915, 0.013, 12686683],
      [-0.782, 0.019, 14922860],
      [-0.58, 0.011, 14791536],
      [-0.37, 0.012, 14593124],
      [-0.338, 0.014, 12288841],
      [-0.284, 8e-3, 11300671],
      [-0.25, 9e-3, 12025161],
      [-0.216, 0.015, 14855784],
      [0, 0.017, 14857844],
    ],
    r = [
      ...i,
      ...i
        .slice(0, -1)
        .reverse()
        .map(([a, c, l]) => [-a, c, l]),
    ],
    o = Math.ceil((t - e) * 6),
    s
  for (let a = 0; a <= o; a++) {
    let c = e + (a / o) * (t - e),
      l = 0.938 + 0.042 * pe(c * 5) + 0.052 * Ne(c * 1.98),
      u = r.map(([f, h, d]) => {
        let p = Math.abs(f) ** 4,
          x = 0.032 * pe(8 * c + f * 2) + 0.12 * pe(c * 3) * p,
          m =
            c +
            (e === 0.4
              ? 0.67 * f * f * Math.exp(-1.72 * (c - e))
              : -0.62 * f * f * Math.exp(-1.54 * (t - c)))
        return n2.v(
          m,
          h + (n2.rand() - 0.5) * 4e-3,
          f * l + x + 0.015 * pe(c * 11 + f * 3),
          d,
          0.936 + n2.rand() * 0.12,
        )
      })
    if (s)
      for (let f = 1; f < u.length; f++) {
        let h = s,
          d = u
        n2.faces.push(h[f - 1], h[f], d[f - 1], d[f - 1], h[f], d[f])
      }
    if (((s = u), a && a < o && n2.rand() > 0.26)) {
      let f = n2.rand() > 0.5 ? 1 : -1
      n2.bud(
        n2.rand() > 0.48 ? 14791026 : 12026439,
        c,
        0.024,
        (0.84 + n2.rand() * 0.19) * f,
        0.04 + 0.088 * n2.rand(),
        0.019,
        0.034 + n2.rand() * 0.062,
        0,
        0,
        5,
      )
    }
  }
}
function _E(n2, e) {
  let t = new MeshBuilder(96),
    i = Wr(
      [
        [-1.057, -1.228],
        [-0.777, -1.293],
        [0.462, -1.345],
        [0.998, -1.24],
        [1.076, -0.823],
        [1.095, 0.218],
        [1.047, 0.922],
        [0.673, 1.009],
        [-0.299, 0.968],
        [-1.017, 0.904],
        [-1.091, 0.522],
        [-1.129, -0.575],
      ],
      3,
    )
  Xr(t, i, [
    [0.023, -0.016, 7881763],
    [0.014, 0.053, 9458996],
    [-0.026, 0.094, 9589298],
    [-0.093, 0.113, 8998192],
  ])
  for (let o of [-0.675, 0, 0.675]) {
    let s = [
      [-0.265, -1.201],
      [-0.113, -1.277],
      [0.178, -1.263],
      [0.281, -1.154],
      [0.271, -0.683],
      [0.319, -0.274],
      [0.278, 0.164],
      [0.306, 0.404],
      [0.263, 0.872],
      [0.12, 0.934],
      [-0.211, 0.939],
      [-0.297, 0.844],
      [-0.288, 0.494],
      [-0.319, 0.052],
      [-0.287, -0.447],
      [-0.309, -0.846],
    ].map(([a, c]) => [o + a + 0.027 * (t.rand() - 0.5), c + 0.036 * (t.rand() - 0.5)])
    Xr(t, Wr(s, 2), [
      [0.014, 0.081, 8865831],
      [9e-3, 0.132, 9785643],
      [-0.031, 0.191, 11495480],
      [-0.106, 0.218, 12219713],
    ])
    for (let a = 0; a < 13; a++) {
      let c = o + (a % 2 ? 1 : -1) * (0.067 + t.rand() * 0.178),
        l = -1.05 + a * 0.152,
        u = 0.019 + 0.034 * t.rand()
      t.bud(
        a % 2 === 0 ? 13667145 : 10970162,
        c,
        0.215 - 0.043 * (Math.abs(o - c) / 0.265) ** 4,
        l,
        u,
        0.018,
        u * 0.849,
        0,
        0,
        5,
      )
    }
  }
  let r = t.geo()
  for (let o of [1, 2]) {
    let s = n2.getObjectByName('plot ' + o),
      a = s.getObjectByName('dry furrows')
    a.geometry = r
    a.material = e
    s.getObjectByName('absorbed water').material = e
  }
}
function wE(n2, e) {
  let t = new MeshBuilder(414),
    i = Wr(
      [
        [-7.77, 0.484],
        [-7.3, 0.312],
        [-6.4, 0.298],
        [-4.52, 0.281],
        [-2.5, 0.415],
        [-2.314, 0.62],
        [-2.093, 0.815],
        [-2.17, 1.09],
        [-2.628, 1.24],
        [-3.049, 1.082],
        [-3.917, 1.186],
        [-5.19, 1.124],
        [-5.81, 1.191],
        [-6.729, 1.132],
        [-7.441, 1.19],
        [-7.772, 0.862],
      ],
      3,
    )
  Xr(t, i, [
    [0, -0.04, 9461816],
    [-0.019, 0.018, 12485708],
    [-0.118, 0.03, 13012300],
  ])
  function r(E, C, L, D, P, N, R, k) {
    let F = Math.hypot(P - L, N - D),
      W = (P - L) / F,
      H = (N - D) / F,
      B = [
        [-0.234, -0.023, 10381373],
        [-0.182, 0.036, 11827779],
        [-0.153, 0.059, 14129494],
        [-0.124, 0.051, 12749642],
        [-0.108, 0.02, 8935221],
        [-0.062, 0.016, 7751467],
        [0.062, 0.016, 7883054],
        [0.108, 0.02, 8935221],
        [0.124, 0.051, 12749642],
        [0.153, 0.059, 14129494],
        [0.182, 0.036, 11827779],
        [0.234, -0.023, 10381373],
      ],
      I
    for (let X = 0; X <= C; X++) {
      let Z = (F * X) / C,
        q = L + W * Z,
        J = D + H * Z,
        Y = B.map(([Q, Me, ce]) => {
          let ze = Math.abs(Q) > 0.118 && X > 0 && X < C ? 1 : 0,
            Re = Q * k + ze * ((E.rand() - 0.5) * 0.013 + 8e-3 * pe(X * 0.477 + 6 * Q)),
            oe = 8e-3 * pe(X * 0.693 + Q * 11) + 4e-3 * pe(X * 1.214 + Q * 4)
          return E.v(q - H * Re, R + Me + ze * oe, J + W * Re, ce, 0.931 + E.rand() * 0.127)
        })
      if (I)
        for (let Q = 1; Q < Y.length; Q++) {
          let Me = I,
            ce = Y
          E.faces.push(Me[Q - 1], Me[Q], ce[Q - 1], ce[Q - 1], Me[Q], ce[Q])
        }
      I = Y
    }
  }
  r(t, 18, -6.804, 0.898, -2.632, 0.923, 0.016, 0.852)
  for (let E of [-6.5, -4]) r(t, 4, E, 0.427, E, 0.762, 0.018, 0.682)
  for (let E = 0; E < 30; E++) {
    let C = -7.56 + E * 0.176,
      L = 0.056 + t.rand() * 0.103
    t.bud(
      E % 3 === 0 ? 12946766 : 11367229,
      C,
      0.033,
      1.043 + 0.027 * pe(E),
      L,
      L * 0.514,
      L * 0.764,
      0,
      0,
      6,
    )
  }
  let o = n2.getObjectByName('furrow outlet')
  o.geometry = t.geo()
  o.material = e
  let [s, a] = n2.children.filter((E) => E.name === 'overflow groove'),
    c = n2.getObjectByName('channel flow'),
    l = s.position.x - s.scale.x / 2,
    u = s.scale.x,
    f = s.position.z,
    h = 60,
    d = h * 0.1
  s.visible = a.visible = c.visible = false
  let p = new MeshBuilder(99)
  r(p, h, l, f, l + d, f, 0, 1.04)
  for (let E = 0; E < p.xyz.length; E += 3) {
    let C = Math.max(0, 1 - (l + d - p.xyz[E]) / 0.185),
      L = Math.min(1, Math.abs(p.xyz[E + 2] - f) / 0.18)
    p.xyz[E] -= C * C * L * L * 0.056
    p.xyz[E + 1] -= Math.max(0, p.xyz[E + 1] - 9e-3) * C * C * 0.837
  }
  let x = addMesh(n2, 'Spillway · banks', p.geo(), e),
    m = new MeshBuilder(79),
    g = [
      [-0.119, 0.02, 2264747],
      [-0.105, 0.035, 2665919],
      [-0.076, 0.039, 3325642],
      [0.038, 0.041, 4310734],
      [0.063, 0.04, 6936792],
      [0.079, 0.039, 10020572],
      [0.102, 0.034, 3325385],
      [0.119, 0.02, 2330019],
    ],
    b = g.length
  for (let E = 0; E <= h; E++)
    for (let C = 0; C < b; C++) {
      let [L, D, P] = g[C],
        N = L + 6e-3 * pe(E * 0.67 + L * 6),
        R = m.v(l + E * 0.1, D, f + N, P, 0.95 + m.rand() * 0.089)
      C && E && m.faces.push(R - b - 1, R - b, R - 1, R - 1, R - b, R)
    }
  let y = addMesh(n2, 'Spillway · running water', m.geo(), c.material),
    M = y.geometry,
    w = M.index,
    v = M.attributes.position
  w.setUsage(THREE.DynamicDrawUsage)
  v.setUsage(THREE.DynamicDrawUsage)
  let S = (b - 1) * 6,
    _ = NaN,
    T = null,
    A = (E) => {
      let C = E - l - u,
        L = 0.166,
        D = C < -L ? 0 : C >= L ? C : ((C + L) * (C + L)) / (4 * L)
      return (_ * D) / (d - u)
    }
  return (E) => {
    let C = -2 * a.position.y
    if (_ !== C) {
      _ = C
      for (let [P, N] of [
        [x.geometry, p],
        [M, m],
      ]) {
        let R = P.attributes.position
        R.array.set(N.xyz)
        for (let k = 0; k < R.count; k++) R.setY(k, N.xyz[3 * k + 1] - A(N.xyz[3 * k]))
        P === M && w.array.set(m.faces)
        R.needsUpdate = true
        P.computeVertexNormals()
        P.computeBoundingSphere()
      }
      T = null
    }
    let L = E.water.channel
    if (T && L.every((P, N) => P > 0 === T[N])) return
    T = L.map((P) => P > 0)
    let D = 0
    for (let P = 0; P <= h; P++) {
      let N = T[P - 1] || false,
        R = T[P] || false
      if (!(!N && !R)) {
        for (let k = 0; k < b; k++) {
          let F = P * b + k,
            W = F * 3,
            H = g[k][0] / 0.119,
            B = N === R ? 0 : (R ? 1 : -1) * H * H,
            I = m.xyz[W] + 0.036 * B
          v.setXYZ(F, I, m.xyz[W + 1] - A(I) - Math.abs(B) * 4e-3, m.xyz[W + 2])
        }
        if (R) {
          let k = P * S
          for (let F = 0; F < S; F++) w.array[D++] = m.faces[k + F]
        }
      }
    }
    y.visible = D > 0
    M.setDrawRange(0, D)
    v.needsUpdate = w.needsUpdate = true
  }
}
function SE(n2, e) {
  let t = n2.getObjectByName('grain road · tracks'),
    i = new MeshBuilder(110)
  kv(i, 0.4, 3.15)
  kv(i, 10.85, 17.9)
  for (let [r, o, s] of [
    [11.32, 0.89, 0.1],
    [12.36, 0.68, 0.08],
    [12.5, 0.86, 0.14],
    [15, -0.87, 0.13],
    [14.88, -0.78, 0.08],
    [16.2, 0.81, 0.13],
    [16.48, 0.95, 0.07],
    [17.35, -0.67, 0.12],
  ])
    (i.pebble(16760653, r, 0.73 * s, -o, s, s * 0.79, s * 0.91, 0, 6),
      i.bud(14784821, r + 0.08, 0.03, -o + 0.1, s * 0.56, 0.043, s * 0.49))
  t.geometry = i.geo()
  t.material = e
  for (let r of ['near support', 'far support']) {
    let o = n2.getObjectByName(r),
      s = r === 'far support',
      a = s ? -1 : 1,
      l = Wr(
        [
          [-0.67, -2.14],
          [-0.56, -2.193],
          [0.083, -2.217],
          [0.551, -2.172],
          [0.725, -2.096],
          [0.772, -1.82],
          [0.706, -1.531],
          [0.819, -1.238],
          [0.793, -1.06],
          [0.691, -0.784],
          [0.688, -0.474],
          [0.709, -0.276],
          [0.739, -0.066],
          [0.683, 0.22],
          [0.682, 0.597],
          [0.737, 0.826],
          [0.713, 1.035],
          [0.815, 1.276],
          [0.791, 1.465],
          [0.706, 1.685],
          [0.753, 1.989],
          [0.633, 2.172],
          [0.262, 2.195],
          [-0.524, 2.175],
          [-0.666, 2.11],
          [-0.669, 0.343],
        ].map(([h, d]) => [a * h, a * d]),
        3,
      ),
      u = new MeshBuilder(s ? 58 : 23)
    Xr(
      u,
      l,
      [
        [7e-3, -0.48, 7557187],
        [(h) => 0.014 + h, -0.132, 9923148],
        [(h) => 7e-3 + 0.73 * h, -0.061, 11370583],
        [(h) => -0.016 + 0.425 * h, -0.026, 12883554],
        [-0.068, 0, 13935212],
        [-0.11, 1e-3, 14200694],
      ],
      (h, d) =>
        Math.max(0, Math.min(1, (a * h - 0.34) * 3.42)) *
        (0.02 + 0.068 * Math.max(0, pe(d * 5.2 + a * 3.1)) + 0.025 * Ne(d * 3.43 + a)),
    )
    for (let [h, d, p] of [
      [0.766, -1.865, 0.113],
      [0.812, -1.329, 0.18],
      [0.936, -1.108, 0.093],
      [0.746, -0.807, 0.082],
      [0.71, 0.712, 0.06],
      [0.781, 1.091, 0.107],
      [0.859, 1.332, 0.16],
      [0.765, 1.59, 0.095],
    ])
      u.pebble(
        d > 0 ? 11047035 : 11968133,
        h * a,
        -0.042,
        d * a,
        p * 0.817,
        p * 0.461,
        p * 1.129,
        0.32 * a,
        8,
      )
    for (let h of [-1, 1])
      for (let d = 0; d < 7; d++) {
        let p = -0.546 + 0.18 * d
        u.bud(9790013, p, 14e-4, 0.278 * h, 0.074, 22e-4, 0.036, 0, 0, 5)
      }
    for (let h of [-1, 1]) {
      for (let [d, p, x] of [
        [-0.498, 1.86, 0.213],
        [-0.231, 2.074, 0.206],
        [-0.22, 1.868, 0.112],
        [0.034, 2.101, 0.157],
        [0.381, 2.118, 0.208],
        [0.554, 1.946, 0.189],
      ])
        u.pebble(
          x > 0.2 ? 10652018 : 12228471,
          d,
          x * 0.048,
          p * h,
          x * 1.174,
          x * 0.653,
          x * 0.961,
          0.27,
          7,
        )
      for (let d = 0; d < 8; d++) {
        let p = -0.52 + u.rand() * 1.022,
          x = 0.98 + u.rand() * 0.772,
          m = 0.03 + 0.051 * u.rand()
        u.bud(d % 2 ? 12094295 : 15910790, p, 9e-3, x * h, m * 1.48, m * 0.363, m * 0.839, 0.1, 0, 5)
      }
    }
    o.geometry = u.geo()
    o.material = e
  }
}
function wg(n2, e, t) {
  let i = new MeshBuilder(4),
    r = Wr(n2, 4)
  Xr(i, r, [
    [0, e - 0.018, t],
    [-0.018, e, t],
  ])
  return i.geo()
}
function TE(n2, e, t) {
  let i = n2.getObjectByName('ford · 3H'),
    r = [
      [-2.39, -0.774],
      [-2.003, -0.844],
      [-1.777, -0.936],
      [-1.521, -0.886],
      [-1.177, -0.798],
      [-0.614, -0.832],
      [-0.359, -0.782],
      [0.216, -0.776],
      [0.541, -0.842],
      [1.15, -0.814],
      [1.638, -0.898],
      [1.86, -0.957],
      [2.39, -0.837],
      [2.54, -0.38],
      [2.46, 0.18],
      [2.56, 0.61],
      [1.78, 0.79],
      [1.12, 0.96],
      [0.52, 0.83],
      [-0.29, 0.95],
      [-1.66, 0.84],
      [-2.28, 0.73],
      [-2.62, 0.06],
    ],
    o = new MeshBuilder(33)
  Xr(o, Wr(r, 5), [
    [0.019, -0.481, 7623748],
    [0, -0.156, 10645843],
    [-0.048, -0.029, 13343848],
    [-0.105, 4e-3, 14792317],
    [-0.15, 6e-3, 14398584],
  ])
  for (let [a, c, l] of [
    [-2.267, -0.657, 0.117],
    [-2.04, -0.805, 0.149],
    [-1.874, -0.77, 0.094],
    [1.893, -0.825, 0.105],
    [2.076, -0.745, 0.18],
    [2.23, -0.66, 0.073],
  ])
    o.pebble(a < 0 ? 11243636 : 11901301, a, -5e-3, c, l * 1.136, l * 0.422, l * 0.821, 0.27, 7)
  for (let a = 0; a < 6; a++) {
    let c = a * 0.458 - 1.146
    o.pebble(15058054, c, 8e-3, Math.sin(a) * 0.14, 0.246, 0.014, 0.21, 0.147 * a)
  }
  i.geometry = o.geo()
  i.material = e
  let s = n2.getObjectByName('shallow crossing')
  s.geometry = wg(
    [
      [-1.56, -0.7],
      [-1.05, -0.795],
      [-0.4, -0.687],
      [0.31, -0.774],
      [1.25, -0.73],
      [1.49, -0.56],
      [1.52, 0.1],
      [1.45, 0.54],
      [0.95, 0.753],
      [0.16, 0.715],
      [-0.68, 0.75],
      [-1.28, 0.67],
      [-1.52, 0.51],
    ],
    0.035,
    3718346,
  )
  s.material = t
}
function Nv(n2, e, t) {
  let i = new THREE.Vector2(0, 1),
    r = (m) => ME(e, t.tex, i, m),
    o = n2.getObjectByName('channel · static water'),
    s = new THREE.Shape(),
    a = 0
  for (let [m, g, b] of [
    [8.2, -2.2, -1],
    [8.2, 2.2, 0],
    [5.8, 2.2, 1],
    [5.8, -2.2, 2],
  ])
    for (let y = 0; y <= 12; y++) {
      let M = ((b + y / 12) * Math.PI) / 2,
        [w, v] = gr(m + 1.306 * Ne(M), g + 1.306 * pe(M))
      s[a++ ? 'lineTo' : 'moveTo'](w, -v)
    }
  let c = new MeshBuilder(34),
    l = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, -0.32, 0)
  for (let m = 0; m < l.attributes.position.count; m++)
    c.v(l.attributes.position.getX(m), -0.32, l.attributes.position.getZ(m), 3386046)
  c.faces.push(...l.index.array)
  o.geometry = c.geo()
  o.material = r('deep')
  let u = Ya(e, 'loam', (m) => {
    m.uniforms.clayBits = { value: t.tex }
    m.fragmentShader =
      `uniform sampler2D clayBits;
` +
      m.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
float silt=texture2D(clayBits,tablePos.xz*.026).r;
float crumbs=texture2D(clayBits,tablePos.xz*.123).r;
outgoingLight*=.764+.242*silt+.185*crumbs;
#include <opaque_fragment>`,
      )
  })
  _E(n2, u)
  let f = wE(n2, u)
  SE(n2, u)
  TE(n2, u, r('ford'))
  let h = n2.getObjectByName('flood · bridge'),
    d = [
      [-3.72, -2.02],
      [-3.1, -2.19],
      [-2.47, -2.18],
      [-2.1, -2.53],
      [-1.6, -2.67],
      [0.42, -2.58],
      [1.9, -2.63],
      [2.31, -2.48],
      [2.6, -2.17],
      [3.52, -2.15],
      [3.84, -1.91],
      [3.88, -0.21],
    ]
  h.geometry = wg([...d, ...d.map(([m, g]) => [-m, -g])], 0.0165, 2734797)
  let p = r('rise')
  p.opacity = 0.62
  h.material = p
  let x = n2.getObjectByName('flood · wheel marks')
  x.geometry = wg(
    [
      [-0.69, -0.58],
      [-0.29, -0.81],
      [0.38, -0.72],
      [0.75, -0.75],
      [0.82, 0.23],
      [0.64, 0.73],
      [-0.34, 0.68],
      [-0.72, 0.47],
    ],
    0.017,
    4113869,
  )
  x.material = r('tracks')
  x.material.opacity = 0.8
  return (m, g, b) => {
    ;(f(m), i.set(b ? 0 : g.time, m.on ? 1 : 0))
  }
}
function Fv(n2, e, t) {
  if (t) return () => {}
  let i = n2.getObjectByName('pivoting shade'),
    r = new THREE.Vector3(),
    o = seededRandom(480),
    s = [
      [5.58, 2.76, 0.434],
      [6.04, 3.24, 0.622],
      [6.78, 2.56, 0.294],
      [7.89, 2.763, 0.41],
      [10.215, -2.79, 0.564],
      [10.79, -3.02, 0.301],
      [5.17, -3.804, 0.476],
      [5.688, -4.06, 0.471],
      [6.32, -3.784, 0.668],
    ].map(([w, v, S], _) => {
      let [T, A] = gr(w, v)
      return {
        x: T,
        y: S,
        z: A,
        phase: 2.39996 * _,
        rate: [1.466, 1.506, 1.448, 1.511, 1.895, 1.924, 1.756, 1.685, 1.714][_],
        r: 0.225 + o() * 0.147,
      }
    }),
    a = Array.from({ length: 34 }, (w, v) => {
      let S = v * 2.39996,
        _ = 0.26 + o() * 1.286,
        T = 1.995 + o() * 1.807
      return {
        x: T * Ne(S) * pe(_),
        y: -T * Ne(_),
        z: T * pe(S) * pe(_),
        phase: S,
        d: 0.084 + o() * 0.059,
      }
    }),
    c = Math.max(s.length, a.length),
    l = new THREE.BufferGeometry(),
    u = () => new THREE.BufferAttribute(new Float32Array(c * 3), 3).setUsage(THREE.DynamicDrawUsage),
    f = u(),
    h = u()
  l.setAttribute('position', f)
  l.setAttribute('mote', h)
  l.setDrawRange(0, 0)
  let d = { value: e.domElement.height },
    p = new THREE.ShaderMaterial({
      uniforms: { pixelHeight: d },
      vertexShader: AE,
      fragmentShader: EE,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      toneMapped: false,
      blending: THREE.AdditiveBlending,
    }),
    x = new THREE.Points(l, p)
  x.name = 'Riverbank · fireflies and dust'
  x.frustumCulled = false
  x.renderOrder = 3
  x.raycast = () => {}
  n2.add(x)
  let m = 0,
    g = 1,
    b = null,
    y = 0
  function M(w, v, S, _, T, A) {
    T < 0.025 || (f.setXYZ(m, w, v, S), h.setXYZ(m++, _, T, A))
  }
  return (w, v, S) => {
    d.value = e.domElement.height
    let _ = v.time,
      T = w.hazard,
      A = w.night,
      E = _ - y
    w !== b || E < 0 || E > 0.82 ? (g = +w.on) : (g = On(g + E * (w.on ? 2.3 : -1.48)))
    y = _
    b = w
    let C = Nu(10.1, 12, _),
      L =
        v.preview ||
        v.lifted ||
        v.follow ||
        A.review >= 0 ||
        (T.start >= 0 && T.end < 0) ||
        w.water.flood >= 32e3
    if (((m = 0), !S && !L && C > 0))
      if (w.on) {
        let D = i.position
        r.copy(CE).applyQuaternion(i.quaternion)
        for (let P of a) {
          let N = P.phase,
            R = P.x + 0.171 * pe(0.431 * _ + N) + 0.061 * pe(0.977 * _ + N),
            k = P.y + 0.193 * pe(0.367 * _ + N * 2),
            F = P.z + 0.117 * Ne(0.658 * _ + N * 2),
            W = r.x * R + r.y * k + r.z * F,
            H = Math.sqrt(Math.max(0, R * R + k * k + F * F - W * W)),
            B = Nu(1.11, 1.76, W) * (1 - Nu(0.72 + 0.22 * W, 1.43 + 0.308 * W, H)),
            I = 0.47 + 0.53 * (0.5 + 0.5 * Ne(0.746 * _ + 2.13 * N))
          M(R + D.x, k + D.y, F + D.z, P.d, C * g * B * I * 0.421, 1)
        }
      } else {
        let D = A.served >= 0 ? 0.46 : 1,
          P = Nu(0, 0.975, 1 - g)
        for (let N of s) {
          let R = N.phase,
            k = N.x + N.r * pe(0.738 * _ + R) + 0.101 * Ne(1.29 * _ - R),
            F = N.z + N.r * 0.72 * Ne(0.527 * _ + R) + 0.073 * pe(1.01 * _ + R),
            W = N.y + 0.105 * pe(1.157 * _ + R) + 0.073 * pe(0.58 * _ + R * 2.9),
            H = D * C * P
          for (let I of w.lamps) H *= Nu(1.39, 3.17, Uv(I, k, F))
          for (let I in w.people) H *= Nu(0.74, 1.527, Uv(w.people[I], k, F))
          let B = Math.pow(0.5 + 0.5 * pe(_ * N.rate + R), 2.19)
          M(k, W, F, 0.414 + 0.111 * B, H * (0.036 + 0.794 * B), 0)
        }
      }
    x.visible = m > 0
    l.setDrawRange(0, m)
    m && (f.needsUpdate = h.needsUpdate = true)
  }
}
function createGarden({ scene: n2, low: e, desk: t, renderer: i, controls: r }) {
  let o = n2.getObjectByName('yards').material
  for (let f of ['yards', 'Petals · field edges', 'field fence']) {
    let h = n2.getObjectByName(f)
    h && (h.visible = false)
  }
  let s = zv(n2, o),
    a = Nv(n2, o, s),
    c = Dv(n2, o, s, e, t.camera),
    l = Fv(n2, i, e),
    u = document.getElementById('detail')
  return (f, h) => {
    let d = e || t.calm || u?.getAttribute('aria-pressed') === 'false'
    a(f, h, d)
    c(f, h, d)
    let p = r?.active
    l(f, h, d || !!(p?.button === 0 && p.crossed))
  }
}
function Wv(n2, e, t, i, r) {
  let o = e.ground(t, i)
  for (let a of Gv) {
    let c = e.ground(t, i, a.lip ?? a.top)
    if (Zh(a, c) > a.r || (a === Kh && !Hv(n2))) continue
    let l = e.hit(t, i)
    if (l.target && l.target !== 'altar' && l.target !== 'cookie' && l.y > a.top + 0.06) continue
    let u = n2.gifts.some((h, d) => r !== d && Is(h) === a),
      f = a === Kh ? 0.155 : 0.102
    return {
      at: { x: a.x + (c.x - a.x) * f, z: a.z + (c.z - a.z) * f },
      v: a,
      reason: u ? '已经放了一块' : '',
    }
  }
  let s =
    Zh(o, Kh) < 0.77 || Zh(o, Vv) < 0.425 || (Math.abs(o.x + 2.27) < 0.59 && Math.abs(o.z + 2.22) < 0.55)
  return { at: o, reason: s ? '这里放不下' : '' }
}
function dt(n2, e = 0) {
  let t = Math.cos(Tt),
    i = Math.sin(Tt)
  return { x: n2 * t - e * i, z: -4 + n2 * i + e * t }
}
export { Bt, Ko, Li, Wv, Za, Ze, addMesh, av, bo, createGarden, dt, je, nt, seededRandom, xo }

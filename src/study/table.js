// Village geometry, interactive objects, water and table dressing.
import * as THREE from 'three'
import {
  $t,
  Al,
  Bn,
  Bs,
  CP,
  ClayBuilder,
  Eg,
  El,
  GI,
  HI,
  Id,
  JI,
  Ls,
  Lt,
  P3,
  PM,
  PP,
  Pd,
  Px,
  Qc,
  Qe,
  Qh,
  R3,
  Rd,
  Sn,
  St,
  Tt,
  Ui,
  Uu,
  Vi,
  Vu,
  WI,
  Zi,
  Zr,
  _f,
  _t,
  ax,
  bc,
  cR,
  cl,
  ct,
  da,
  daylightHand,
  eR,
  fieldCenters,
  hl,
  j4,
  k3,
  locations,
  mi,
  or,
  pi,
  q4,
  rimFlecks,
  ro,
  rs,
  sf,
  sw,
  tR,
  tl,
  waterUnit,
  wf,
  xc,
  xm,
  xr,
  yl,
} from './study.js'
import { Li, Za, dt, nt } from './garden.js'
import { $o, Ni, c1, fn, gi, i5, ju, m1, o5, xn, yi } from './economy.js'
import { C_, I_, L_, N_, O_, P_, R_, ff, gc, hm, k_, mc, mf, wl, xf } from './villagers.js'
import { qg } from './room.js'

function X4(n2, e, t) {
  let i = n2.material,
    r = i.onBeforeCompile,
    o = i.customProgramCacheKey()
  i.customProgramCacheKey = () => o + '-clay-' + t
  i.onBeforeCompile = function (s, ...a) {
    ;(r.call(i, s, ...a),
      (s.uniforms.fibers = CP),
      (s.uniforms.slowTime = q4),
      (s.fragmentShader =
        PP +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          e +
            `
#include <opaque_fragment>`,
        )))
  }
}
function LP(n2) {
  let e = []
  function t(p, x, m, g, b = 0, y = 0) {
    let M = n2.getObjectByName(p)
    M && e.push([M, x, m, g, b, y])
  }
  t('relief basket', 0.71, 0.59, 0.44)
  t('public basket', 0.92, 0.72, 0.43)
  t('striped cup', 3.1, 2.62, 0.43)
  t('bottle cap', 1.7, 1.48, 0.3)
  t('house0', 2.53, 2.29, 0.61)
  t('house1', 2.43, 2.25, 0.61)
  t('house2', 2.43, 2.3, 0.61)
  t('granary', 2.76, 2.7, 0.52)
  t('station', 2.92, 2.7, 0.52)
  t('open biscuit tin · fixed', 3.18, 2.96, 0.54)
  t('book · fixed', 5.3, 3.37, 0.37)
  t('yellow pencil', 5.87, 0.92, 0.35)
  t('eraser', 1.35, 1.18, 0.35)
  t('Handcart', 1.29, 0.66, 0.36, 0.41)
  let i = document.createElement('canvas')
  i.width = i.height = 128
  let r = i.getContext('2d'),
    o = r.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let [p, x] of [
    [0, 0.96],
    [0.36, 0.84],
    [0.58, 0.61],
    [0.79, 0.2],
    [1, 0],
  ])
    o.addColorStop(p, 'rgba(255,255,255,' + x + ')')
  r.fillStyle = o
  r.fillRect(0, 0, 128, 128)
  let s = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(i),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    a = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), s, e.length)
  a.name = 'Soft contact · desk'
  a.renderOrder = -7
  a.frustumCulled = false
  a.raycast = () => {}
  let c = new THREE.Color(),
    l = new THREE.Vector3(),
    u = l.clone(),
    f = new THREE.Quaternion(),
    h = new THREE.Matrix4(),
    d = new THREE.Object3D()
  a.material.opacity = 0.53
  n2.add(a)
  for (let [p, [x, m, g, b]] of e.entries()) a.setColorAt(p, c.setRGB(0.105, 0.05, 0.021))
  return () => {
    for (let p = 0; p < e.length; p++) {
      let [x, m, g, b, y, M] = e[p],
        w = true
      for (let v = x; v && w; v = v.parent) w = v.visible
      if (
        (x.updateWorldMatrix(true, false),
        x.matrixWorld.decompose(u, f, l),
        !w || u.y > 1.3 || u.y < -0.04)
      ) {
        a.setMatrixAt(p, h.makeScale(0, 0, 0))
        continue
      }
      d.position.set(u.x, 55e-4, u.z)
      d.quaternion.copy(f)
      d.rotation.set(0, new THREE.Euler().setFromQuaternion(f, 'YXZ').y, 0)
      d.translateX(y)
      d.translateZ(M)
      d.scale.set(m, 1, g)
      d.updateMatrix()
      a.setMatrixAt(p, d.matrix)
    }
    a.instanceMatrix.needsUpdate = true
  }
}
function zP(n2) {
  let e = n2.getObjectByName('yards'),
    t = new THREE.IcosahedronGeometry(1, 0).getAttribute('position'),
    i = new THREE.IcosahedronGeometry(1, 1).getAttribute('position'),
    r = [],
    o = [],
    s = new THREE.Matrix4(),
    a = new THREE.Vector3(),
    c = new THREE.Color(),
    l = new THREE.Euler(),
    u = new THREE.Quaternion()
  function f(x, m, g, b, y, M, w, v = 0, S = false) {
    let _ = S ? i : t
    s.compose(
      new THREE.Vector3(x, m, g),
      u.setFromEuler(l.set(0.12 * hl(), 0.6 * hl(), v)),
      new THREE.Vector3(b, y, M),
    )
    c.setHex(w).multiplyScalar(0.92 + hl() * 0.12)
    for (let T = 0; T < _.count; T++) {
      a.fromBufferAttribute(_, T).applyMatrix4(s)
      r.push(a.x, a.y, a.z)
      let A = THREE.MathUtils.clamp(0.8 + (0.24 * (a.y - m)) / y, 0.6, 1)
      o.push(c.r * A, c.g * A, c.b * A)
    }
  }
  let h = [9546323, 7705415, 9875024, 11056733, 8691280]
  for (let [x, m, g] of [
    [-2.36, 1.9, -6.6],
    [1.47, 1.65, -6.48],
    [3.65, 1.29, -6.61],
  ])
    for (let b = 0; b < 27; b++) {
      let y = b * 2.39996,
        M = b / 25.8,
        w = 0.838 * Math.sqrt(M * (2 - M))
      f(
        x + Math.sin(y) * w,
        m + 0.88 * (1 - M),
        g + Math.cos(y) * w,
        0.34,
        0.315,
        0.38,
        h[b % 5],
        -0.76 * Math.sin(y),
        true,
      )
    }
  for (let [x, m] of [
    [-5.5, -3.3],
    [-3.14, -3.22],
    [-5.96, -5.1],
    [-1.38, -3.98],
    [0.84, -3.94],
    [1.79, -3.19],
    [4.33, -3.66],
    [4.7, -5.3],
    [-8.9, -1.84],
    [-8.83, 0.33],
    [-5.4, -1.94],
    [-4.21, -2.32],
  ]) {
    for (let g = 0; g < 11; g++) {
      let b = (ax * g) / 11,
        y = 0.062 + hl() * 0.114
      f(x + 0.31 * Math.cos(b), y * 0.61, m + 0.27 * Math.sin(b), y * 1.3, y, y, h[g % 5])
    }
    for (let g = 0; g < 3; g++) {
      let b = x + 0.19 * Math.cos(g * 2),
        y = m + 0.148 * Math.sin(g * 2),
        M = 0.118 + 0.144 * hl()
      for (let w = 0; w < 5; w++)
        f(
          b + 0.083 * Math.cos((w * ax) / 5),
          M,
          y + 0.084 * Math.sin((w * ax) / 5),
          0.069,
          0.052,
          0.067,
          16775387,
        )
      f(b, M + 0.017, y, 0.064, 0.071, 0.063, 16366131)
    }
  }
  for (let [x, m] of [
    [5.65, -3.45],
    [6, -3.55],
    [6.36, -3.56],
    [8.53, 3.47],
    [7.9, 3.64],
    [7.45, 3.6],
    [7.1, 3.61],
  ]) {
    let g = x * 0.75 - m * 0.661,
      b = 4 - x * 0.661 - m * 0.75,
      y = 0.15 + 0.16 * hl()
    f(g, y * 0.3, b, y * 1.27, y * 0.78, y, 9797749, 0.21, true)
  }
  let d = new THREE.BufferGeometry()
  d.setAttribute('position', new THREE.Float32BufferAttribute(r, 3))
  d.setAttribute('color', new THREE.Float32BufferAttribute(o, 3))
  d.computeVertexNormals()
  let p = new THREE.Mesh(d, e.material)
  p.name = 'Petals · field edges'
  p.castShadow = p.receiveShadow = true
  p.raycast = () => {}
  n2.add(p)
}
function updateClay(n2) {
  q4.value = n2
  j4()
}
function ns(n2) {
  let e = n2.night,
    t = tl(e),
    i = Eg - (e.wary ? 0.142 * Math.max(0, Math.min(1, (e.offer - 40) / 40)) : 0)
  if (e.taken < 0) return { ...t, y: i }
  let r = e.review,
    o = (l) => l * l * (3 - 2 * l),
    s = r < 0 || r >= 60 ? 0 : r < 40 ? o(r / 40) : o((60 - r) / 20),
    a = r < 0 || r >= 60 ? 1 : r < 40 ? 0 : o((r - 40) / 20),
    c = Math.max(0.01, Math.hypot(t.x - Bn.x, t.z - Bn.z))
  return {
    x: t.x + (Ls.x - t.x) * a + ((0.45 * (Bn.x - t.x)) / c) * s,
    z: t.z + (Ls.z - t.z) * a + ((0.45 * (Bn.z - t.z)) / c) * s,
    y: i + (Eg - i) * a + 0.45 * s,
  }
}
function LM() {
  let n2 = rs(),
    e = rs(),
    t = rs(),
    i = [],
    r = [],
    o = []
  for (let [p, x] of tR)
    for (let m = 0; m < ro; m++) {
      let g = (m * 2 * eR) / ro
      i.push(rs(p * PM(g), x, p * Px(g)))
    }
  let s = i.push(rs(0, -0.07, 0)) - 1,
    a = (p, x, m) => r.push({ p: i[p], q: i[x], r: i[m], a: 0, b: 0, c: 0, area: 0 })
  for (let p = 0; p < ro; p++) {
    let x = (p + 1) % ro
    a(s, x, p)
    for (let m = 0; m < 4; m++) {
      let g = m * ro + p,
        b = m * ro + x
      o.push([i[g], i[b]])
      m < 3 && (o.push([i[g], i[g + ro]]), a(g, b, b + ro), a(g, b + ro, g + ro))
    }
  }
  let c, l
  function u() {
    c = l = 1 / 0
    for (let p = 0; p < i.length; p++) {
      let x = i[p]
      x.h = x.dot(n2)
      c = sf(c, x.h)
      p >= 3 * ro && p < 4 * ro && (l = sf(l, x.h))
    }
    for (let p of r) {
      let { p: x, q: m, r: g } = p
      e.subVectors(m, x)
      t.subVectors(g, x)
      p.area = -0.5 * e.cross(t).dot(n2)
      p.a = sf(x.h, m.h, g.h)
      p.c = yl(x.h, m.h, g.h)
      p.b = x.h + m.h + g.h - p.a - p.c
    }
  }
  function f(p) {
    let x = 0
    for (let { a: m, b: g, c: b, area: y } of r) {
      if (p <= m) continue
      let M = 3 * p - m - g - b
      p < g
        ? (M = (p - m) ** 3 / ((g - m) * (b - m)))
        : p < b && (M += (b - p) ** 3 / ((b - m) * (b - g)))
      x += y * M
    }
    return yl(0, x / 3)
  }
  n2.set(0, 1, 0)
  u()
  let h = f(0.084)
  function d(p) {
    n2.set(0, Px(p), -PM(p))
    u()
    return f(l) / h
  }
  return {
    up: n2,
    orient: u,
    full: h,
    volume: f,
    capacity: d,
    edges: o,
    get floor() {
      return c
    },
    get lip() {
      return l
    },
  }
}
function aR(n2) {
  let e = new ClayBuilder(),
    t = Math.PI / 6,
    i = (a, c, l) => [a * Math.cos(l) - 0.155, c, a * Math.sin(l)],
    r = (a, c) => [
      [-0.155, c, 0],
      [-0.1, c, -0.043],
      [-0.063, c, -0.041],
      [-0.013, c, -0.088],
      ...[-1, -0.5, 0, 0.5, 1].map((l) => i(a, c, t * l)),
      [-0.029, c, 0.069],
      [-0.051, c, 0.069],
      [-0.085, c, 0.032],
    ]
  function o(a, c, l, u, f) {
    let h = r(a, c),
      d = r(l, u),
      p = []
    for (let m = 0; m < h.length; m++) {
      let g = (m + 1) % h.length
      p.push(...h[m], ...d[m], ...h[g], ...h[g], ...d[m], ...d[g])
      p.push(0.025, c, 0, ...h[m], ...h[g], 0.025, u, 0, ...d[g], ...d[m])
    }
    let x = new THREE.BufferGeometry()
    x.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
    x.computeVertexNormals()
    e.add(x, f)
  }
  o(0.312, -0.0745, 0.306, -4e-3, 13266477)
  o(0.321, -4e-3, 0.295, 0.0745, 16760665)
  n2 !== 3 &&
    e.ball(
      8143404,
      0.021 + 0.031 * Math.sin(n2 * 3),
      0.079,
      0.024 * Math.cos(n2 * 1.4),
      0.041,
      0.026,
      0.041,
    )
  let s = e.mesh('Share', null).geometry
  s.name = 'Biscuit share ' + n2
  s.rotateZ(-0.81)
  return s
}
function updateActorProps(n2, e, t, i, r, o, s) {
  e !== 'braids' && (i.geometry = r.geometry)
  !(
    o !== 'eat' ||
    !i.visible ||
    n2.night.setup ||
    n2.runtime.meal < 0 ||
    n2.tick - n2.runtime.meal >= 64
  ) &&
    n2.log.some(
      (a) => a.step === n2.runtime.meal && a.kind === 'collect' && a.source === 'gift' && a.served === 6,
    ) &&
    ((i.geometry = cR[t]),
    e !== 'braids' &&
      (i.scale.multiplyScalar(1 - THREE.MathUtils.smoothstep(s, 1.21, 1.48)),
      i.scale.x < 1e-3 && (i.visible = false)))
}
function j_(n2, e) {
  let t = new ClayBuilder()
  t.cylinder(10709825, 0, -0.083, 0, 0.312, 0.338, 0.194, 12)
  t.cylinder(16765063, 0, 0.028, 0, 0.353, 0.341, 0.044, 20)
  for (let b = 0; b < 10; b++) {
    let y = (b * St) / 10
    t.box(15303724, 0.265 * Math.cos(y), 0.068, -0.265 * Math.sin(y), 0.162, 0.065, 0.062, 0.026, 0, y)
  }
  t.ball(10049579, 0, 0.069, 0, 0.176, 0.082, 0.176)
  let i = t.mesh('sun · terracotta', e()),
    r = new ClayBuilder()
  r.ball(16763436, 0, 0.139, 0, 0.166)
  r.ball(16775868, 0.043, 0.192, 0.068, 0.101)
  let o = r.mesh('sun · reserve', e(), false)
  o.material.emissive.setHex(16755213)
  let s = new THREE.Group()
  nt(s, Qc, 0.188)
  s.add(i, o)
  n2.add(s)
  let a = new THREE.MeshBasicMaterial({ color: 16768620, toneMapped: false }),
    c = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), a, 9)
  c.frustumCulled = false
  c.raycast = () => {}
  c.name = 'Sun · gold dust'
  s.add(c)
  let l = new THREE.Object3D(),
    u = window.matchMedia('(prefers-reduced-motion: reduce)')
  function f(b, y, M) {
    if (((c.visible = y && !u.matches), !c.visible)) return
    let w = Math.sin(2.6 * b)
    o.position.y += (M ? 0.048 : 0.035) + 0.021 * w
    for (let v = 0; v < 9; v++) {
      let S = (b * 0.45 + v * 0.618) % 1,
        _ = v * 2.4 + 0.53 * b,
        T = 0.138 + 0.146 * S,
        A = (M ? 0.034 : 0.025) * Math.sin(S * Math.PI)
      l.position.set(Math.cos(_) * T, 0.125 + S * 0.43, Math.sin(_) * T)
      l.rotation.set(0, _, Math.sin(_) * 0.4)
      l.scale.set(A * 0.68, A * 1.44, A * 0.68)
      l.updateMatrix()
      c.setMatrixAt(v, l.matrix)
    }
    c.instanceMatrix.needsUpdate = true
  }
  let h = new ClayBuilder()
  for (let b = 0; b < 42; b++) {
    let y = (b * St) / 42
    h.box(16771729, 4 * Math.sin(y), 0, 4 * Math.cos(y), 0.312, 0.015, 0.052, 0, 0, y)
  }
  let d = h.mesh('sun · preview radius', e(), false)
  d.material.emissive.setHex(16764777)
  let p = o.clone()
  p.name = 'sun · hand'
  n2.add(p, d)
  let x = new ClayBuilder()
  for (let b = 0; b < 15; b++) {
    let y = (b * St) / 15
    x.ball(16768900, 3.74 * Math.sin(y), 0.07 * (b % 3), 3.74 * Math.cos(y), 0.043, 0.09, 0.043)
  }
  let m = x.mesh('sun · glints', e(), false)
  m.material.emissive.setHex(16751671)
  let g = Array.from({ length: Pd }, () => m.clone())
  n2.add(...g)
  return (b, y) => {
    let M = b.sun && b.on
    ;((s.visible = b.learned || b.sun || b.runtime.farm.learned),
      (s.userData.pick = M ? 'sun' : void 0),
      (s.userData.anchor = M))
    let w = y.preview?.id === 'sun' ? y.preview : null
    ;((o.visible = b.sun && !w),
      o.scale.setScalar(b.on ? (y.hover === 'sun' ? 1.36 : 1) : 0.45),
      (o.position.y = b.on ? (y.hover === 'sun' ? 0.084 : 0) : 0.027),
      f(y.time, M && !w, y.hover === 'sun'),
      (d.visible = !!w?.valid),
      (p.visible = !!w),
      w && (nt(d, w.pose, 0.28), nt(p, w.pose, 0.37)),
      g.forEach((v, S) => {
        let _ = S === 0 ? b.water.sun : b.water.priorSuns[S - 1]
        if (((v.visible = b.on && !!_ && _.until >= b.tick), !_ || !v.visible)) return
        let T = Math.min(1, (_.until - b.tick) / 60),
          A = Math.min(1, Math.max(0, 1 - (_.until - b.tick - 388) / 12))
        ;(nt(v, _.at, 0.23 + 0.037 * Math.sin(b.tick * 0.18), b.tick * 6e-3),
          v.scale.set(0.33 + 0.67 * T, A, 0.33 + 0.67 * T))
      }))
  }
}
function Y_() {
  let n2 = locations.width * 6,
    e = locations.depth * 6,
    t = new Uint8Array(n2 * e),
    i = new THREE.DataTexture(t, n2, e, THREE.RedFormat)
  i.minFilter = i.magFilter = THREE.LinearFilter
  let r = {
      picking: daylightHand,
      coverageMask: { value: i },
      beam: { value: new THREE.Vector3() },
      posts: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] },
      palmSun: { value: Array.from({ length: Pd }, () => new THREE.Vector3()) },
      postCount: { value: 0 },
      supper: { value: new THREE.Vector2() },
    },
    o = '',
    s = (h = 'clay') => {
      let d = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 })
      d.customProgramCacheKey = () => `table-r3-${h}`
      d.onBeforeCompile = (p) => {
        ;(Object.assign(p.uniforms, r),
          (p.vertexShader =
            `varying vec3 tablePos;
` +
            p.vertexShader.replace(
              '#include <project_vertex>',
              `#include <project_vertex>
#ifdef USE_INSTANCING
tablePos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
tablePos=(modelMatrix*vec4(transformed,1.)).xyz;
#endif`,
            )),
          (p.fragmentShader =
            `varying vec3 tablePos;
uniform float picking;
uniform sampler2D coverageMask;
uniform vec3 beam;
uniform vec2 posts[3];
uniform vec3 palmSun[${Pd}];
uniform int postCount;
uniform vec2 supper;
` +
            p.fragmentShader.replace(
              '#include <opaque_fragment>',
              `
vec2 p=tablePos.xz*vec2(1.,-1.);
vec2 uvBoard=p/vec2(${locations.width}.,${locations.depth}.)+0.5;
float clear=mix(texture2D(coverageMask,uvBoard).r,1.,smoothstep(.36,1.8,tablePos.y));
float d=length(p-beam.xy);
float mainPool=(1.-smoothstep(9.4,10.4,d))*beam.z*clear;
float smallPool=0.;
for(int i=0;i<3;i++){
if(i<postCount) {
float f=length(p-posts[i]);
smallPool=max(smallPool,(1.-smoothstep(3.6,4.2,f))*(1.-.055*f));
}
}


float shade=(1.-smoothstep(2.,6.7,length(p-vec2(8.95,3.95))))*(1.-smoothstep(.4,1.4,tablePos.y));
vec3 daylight=mix(vec3(.91,.94,1.),vec3(.34,.42,.63),shade);
float sunlight=0.;
for(int i=0;i<${Pd};i++){
if(palmSun[i].z>.5) {
float r=length(p-palmSun[i].xy);
sunlight=max(sunlight,1.-smoothstep(3.82,4.18,r));
}
}
float lit=max(max(mainPool,smallPool),sunlight);
outgoingLight*=mix(daylight,vec3(1.),lit);
outgoingLight+=diffuseColor.rgb*vec3(1.,.72,.36)*
(.40*mainPool+.83*smallPool+.18*mainPool*(1.-smoothstep(0.,9.8,d)));
outgoingLight+=diffuseColor.rgb*vec3(.79,.47,.095)*sunlight;
if(picking>0. && tablePos.y<.52 && d>9.3 && d<10.54){
float coverage=texture2D(coverageMask,uvBoard).r*(1.-smoothstep(.25,.52,tablePos.y));
vec2 ray=p-beam.xy;
float arc=atan(ray.y,ray.x)*12.;
float line=1.-smoothstep(.025,.086,abs(d-10.));
float stitch=1.-smoothstep(.06,.108,abs(d-9.71));
float fade=smoothstep(.1,.6,cos(arc*5.));
float gold=line*(.45+.55*fade)+.65*stitch*smoothstep(.94,.998,cos(arc));
outgoingLight+=vec3(1.,.66,.18)*picking*coverage*(gold+.102*(1.-smoothstep(.0,.54,abs(d-10.))));
}

if(supper.x>0.){
vec2 table=p-vec2(${$t.x},${$t.z});
float flame=1.-smoothstep(.9,3.8,length(table*vec2(.84,1.16)));
vec2 path=p-vec2(${Lt.x},${Lt.z});
float lane=1.-smoothstep(.45,2.47,length(path*vec2(1.,.71)));
float glow=max(flame,.65*lane*supper.y)*supper.x;
vec3 fromLamp=vec3(-table.x,.83-tablePos.y,table.y);
vec3 key=mat3(viewMatrix)*normalize(fromLamp+vec3(.12,.24,0.));
float facing=.57+.63*max(0.,dot(normal,key));
outgoingLight+=diffuseColor.rgb*vec3(1.,.61,.286)*glow*facing;
outgoingLight+=vec3(.018,.006,.0004)*pow(flame,3.)*supper.x;
}
${
  h === 'wood'
    ? `
float grain=p.y*12.+.65*sin(.83*p.x+.53*p.y)+.14*sin(p.x*2.);
float plank=fract((p.y+13.)/3.25);
outgoingLight*=.986+.027*sin(grain)+.017*sin(3.1*grain)+.031*sin(floor((p.y+13.)/3.25)*2.);
outgoingLight*=.79+.21*smoothstep(.001,.014,abs(plank-.5));
`
    : ''
}
#include <opaque_fragment>`,
            )))
      }
      return d
    },
    a = new Uint8Array(n2 * e),
    c = new Uint8Array(n2 * e),
    l = '',
    u = ''
  function f(h) {
    let d = h.night,
      p = h.water.held === 'cup',
      x = h.water.cup,
      m = [
        ...d.homes,
        d.granary.done >= 0 ? d.granary.pose : null,
        d.station.done >= 0 ? d.station.pose : null,
      ]
        .map((b) => (b ? b.x + ',' + b.z + ',' + b.angle : '-'))
        .join('|'),
      g = (p ? 'moving' : x.x + ',' + x.z) + '|' + m
    if (o !== g) {
      if (l !== m) {
        let b = { ...h, on: true, light: { x: 0, z: 0 }, water: { ...h.water, held: 'cup' } }
        for (let y = 0; y < e; y++)
          for (let M = 0; M < n2; M++)
            ((b.light.x = (M + 0.5) / 6 - locations.width / 2),
              (b.light.z = (y + 0.5) / 6 - locations.depth / 2),
              (a[M + n2 * y] = Ni(b, b.light) ? 255 : 0))
        l = m
        u = ''
      }
      if (!p && u !== g) {
        let b = { x: 0, z: 0 },
          y = o5(x)
        for (let M = 0; M < e; M++) {
          b.z = (M + 0.5) / 6 - locations.depth / 2
          for (let w = 0; w < n2; w++) {
            b.x = (w + 0.5) / 6 - locations.width / 2
            let v = w + n2 * M
            c[v] = a[v] && y(b) ? 255 : 0
          }
        }
        u = g
      }
      t.set(p ? a : c)
      i.needsUpdate = true
      o = g
    }
    r.beam.value.set(h.light.x, h.light.z, Number(h.on))
    r.supper.value.set(d.setup > 0 ? (h.on ? 0.1 : 1) : 0, Math.min(1, d.setup / 80))
    r.postCount.value = h.lamps.length
    h.lamps.forEach((b, y) => r.posts.value[y].set(b.x, b.z))
    r.palmSun.value.forEach((b, y) => {
      let M = y === 0 ? h.water.sun : h.water.priorSuns[y - 1]
      h.on && M && h.tick <= M.until ? b.set(M.at.x, M.at.z, 1) : (b.z = 0)
    })
  }
  return { paint: s, update: f }
}
function K_(n2) {
  let e = []
  function t(r, o) {
    let s = dt(r, o)
    e.push(new THREE.Vector2(s.x, s.z))
  }
  function i(r, o, s) {
    for (let a = 0; a <= 8; a++) {
      let c = ((s + a / 8) * St) / 4
      t(r + 1.3 * Math.cos(c), o + 1.3 * Math.sin(c))
    }
  }
  i(8.2, -2.2, -1)
  n2 && (t(10.85, -2.2), t(10.85, 2.2))
  i(8.2, 2.2, 0)
  i(5.8, 2.2, 1)
  n2 && (t(3.15, 2.2), t(3.15, -2.2))
  i(5.8, -2.2, 2)
  return e
}
function EI(n2, e) {
  let { width: t, depth: i } = locations,
    r = t / 2,
    o = i / 2,
    s = 0.95,
    a = new THREE.Shape()
  a.moveTo(-r + s, -o)
  a.lineTo(r - s, -o)
  a.quadraticCurveTo(r, -o, r, -o + s)
  a.lineTo(r, o - s)
  a.quadraticCurveTo(r, o, r - s, o)
  a.lineTo(-r + s, o)
  a.quadraticCurveTo(-r, o, -r, o - s)
  a.lineTo(-r, -o + s)
  a.quadraticCurveTo(-r, -o, -r + s, -o)
  a.holes.push(new THREE.Path(K_(true)))
  let c = new ClayBuilder()
  c.add(
    new THREE.ExtrudeGeometry(a, { depth: 0.6, bevelEnabled: false }).rotateX(-Math.PI / 2),
    14064482,
    0,
    -0.6,
  )
  c.box(9590327, 0, -1.09, 0, t - 0.04, 0.98, i - 0.04, 0.35)
  c.box(6961451, 0, -1.6, 0, t - 0.36, 0.46, i - 0.36, 0.2)
  n2.add(c.mesh('desk', e('wood'), false))
  let l = new ClayBuilder(),
    u = K_(false)
  l.add(new THREE.ShapeGeometry(new THREE.Shape(u)).rotateX(-Math.PI / 2), 2471886, 0, -0.32)
  let f = dt(7),
    h = new THREE.Shape(u)
  h.holes.push(new THREE.Path(u.map((p) => p.clone().lerp(new THREE.Vector2(f.x, f.z), 0.031))))
  l.add(new THREE.ShapeGeometry(h).rotateX(-Math.PI / 2), 10153710, 0, -0.314)
  for (let [p, x, m] of [
    [5.55, 0.7, 0.44],
    [5.98, 0.95, 0.24],
    [6.9, -2.55, 0.68],
    [7.35, -2.25, 0.31],
    [8.3, 1.4, 0.32],
    [6.95, 2.81, 0.48],
    [8.58, -0.6, 0.21],
    [5.84, -1.65, 0.4],
  ]) {
    let g = dt(p, x)
    l.ball(11661544, g.x, -0.316, -g.z, m, 0.012, 0.055)
  }
  let d = e()
  d.roughness = 0.25
  d.transparent = true
  d.opacity = 0.78
  d.depthWrite = false
  n2.add(l.mesh('channel · static water', d, false))
}
function Z_(n2, e) {
  EI(n2, e)
  let t = e(),
    i = new ClayBuilder()
  for (let [a, c] of [
    [0.4, 3.15],
    [10.85, 17.9],
  ]) {
    i.box(15516551, (a + c) * 0.5, -0.021, 0, c - a, 0.062, 1.79, 0.03)
    for (let l of [-0.29, 0.29]) {
      i.box(12157260, (a + c) * 0.5, 0.012, l, c - a, 9e-3, 0.083)
      for (let u = a + 0.19; u < c - 0.1; u += 0.51) i.box(9855295, u, 0.018, l, 0.23, 9e-3, 0.088)
    }
    for (let l = 0; l < (c - a) * 4; l++) {
      let u = a + 0.09 + l * 0.24,
        f = (0.86 + 0.1 * Math.cos(l * 4.3)) * (l % 2 ? -1 : 1)
      if (u > c) break
      i.ball(l % 3 === 0 ? 13011016 : 15384965, u, 7e-3, f, 0.08 + 0.05 * Math.sin(l), 0.026, 0.055)
    }
  }
  function r(a) {
    let c = new ClayBuilder()
    c.box(12094824, 0, -0.31, 0, 1.35, 0.54, 4.4, 0.034)
    c.box(14268042, 0, -0.025, 0, 1.33, 0.05, 4.39, 0.022)
    for (let u of [-1.75, -1.22, 1.22, 1.75]) c.box(11633758, 0, 2e-3, u, 1.28, 6e-3, 0.03)
    let l = c.mesh(a < 7 ? 'near support' : 'far support', t, false)
    n2.add(nt(l, dt(a), -0.26, Tt))
    return l
  }
  let o = r(3.825),
    s = r(10.175)
  for (let [a, c, l] of [
    [11.32, 0.89, 0.1],
    [12.36, 0.68, 0.08],
    [12.5, 0.86, 0.14],
    [15, -0.87, 0.13],
    [14.88, -0.78, 0.08],
    [16.2, 0.81, 0.13],
    [16.48, 0.95, 0.07],
    [17.35, -0.67, 0.12],
  ])
    i.ball(16759882, a, l * 0.65, -c, l, l * 0.8, l)
  n2.add(nt(i.mesh('grain road · tracks', t, false), locations.village, 0, Tt))
  return (a) => {
    ;((s.position.y = -a.runtime.roadRise),
      (o.position.y = s.position.y - (a.seed === 'support' ? 0.2 : 0)))
  }
}
function J_() {
  let n2 = new ClayBuilder(),
    e = new THREE.Shape()
  e.moveTo(0, 0.201)
  e.bezierCurveTo(-0.023, 0.126, -0.159, 0.016, -0.159, -0.065)
  e.bezierCurveTo(-0.159, -0.257, 0.159, -0.257, 0.159, -0.065)
  e.bezierCurveTo(0.159, 0.016, 0.023, 0.126, 0, 0.201)
  n2.add(
    new THREE.ExtrudeGeometry(e, {
      depth: 0.038,
      bevelSize: 9e-3,
      bevelThickness: 9e-3,
      bevelSegments: 1,
    }),
    2459299,
  )
  n2.ball(12646383, -0.057, -0.051, 0.046, 0.031, 0.049, 0.012)
  return n2
}
function CI() {
  let n2 = new ClayBuilder(),
    e = [
      [0, -0.13],
      [0.139, -0.13],
      [0.223, -0.076],
      [0.283, 0.017],
      [0.307, 0.127],
    ],
    t = [
      [0.307, 0.127],
      [0.264, 0.127],
      [0.201, 0.011],
      [0.127, -0.081],
      [0, -0.081],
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
    16772549,
  )
  n2.ring(16767892, 0, 0.12, 0, 0.294, 0.021)
  return n2
}
function PI() {
  let n2 = new ClayBuilder()
  n2.ball(9324837, 0, 0.092, 0, 0.346, 0.125, 0.281)
  for (let e of [-1, 1])
    (n2.ball(12282425, e * 0.151, 0.184, -0.019, 0.154, 0.127, 0.163),
      n2.ball(13534534, e * 0.192, 0.112, 0.163, 0.123, 0.099, 0.114))
  n2.ball(11295018, 0.015, 0.139, 0.17, 0.093, 0.136, 0.125)
  n2.box(7565350, 0.061, 0.367, 0, 0.042, 0.271, 0.056, 0.019, 0, 0, -0.42)
  n2.box(9606962, 0.191, 0.438, 0, 0.204, 0.079, 0.123, 0.039, 0, 0, -0.589)
  n2.box(8624694, -0.059, 0.346, 0, 0.256, 0.075, 0.106, 0.035, 0, 0, 0.16)
  return n2
}
function RI() {
  let n2 = new ClayBuilder()
  n2.ball(14852180, 0, 0.219, 0, 0.287, 0.254, 0.217)
  n2.cylinder(12813383, 0, 0.508, 0, 0.156, 0.069, 0.167, 12)
  for (let e = -1; e <= 1; e++) n2.ball(16760920, e * 0.091, 0.557, 0.032, 0.062, 0.044, 0.104)
  n2.ring(10893854, 0, 0.451, 0, 0.119, 0.038)
  n2.box(10565921, 0.15, 0.386, 0.049, 0.176, 0.058, 0.078, 0.028, 0, 0, -0.72)
  for (let e = -1; e <= 1; e++) n2.ball(10047529, e * 0.143, 0.088, 0.024, 0.125, 0.095, 0.152)
  n2.ring(5219241, 0, 0.101, 0, 0.217, 0.019)
  return n2
}
function II() {
  let n2 = new ClayBuilder()
  for (let e of [-1, 1])
    (n2.box(9848362, 0.325 * e, 0.34, 0, 0.126, 0.67, 0.146, 0.038),
      n2.box(16762993, 0.325 * e, 0.616, 0, 0.137, 0.086, 0.157, 0.035))
  n2.box(13010250, 0, 0.659, 0, 0.847, 0.132, 0.147, 0.036)
  n2.box(13723953, 0.038, 0.227, 0.142, 0.968, 0.127, 0.158, 0.042, 0, 0, 0.25)
  for (let e of [-0.282, 0.363])
    n2.box(8861986, e, 0.226 + 0.25 * (e - 0.038), 0.14, 0.068, 0.146, 0.169, 0.025, 0, 0, 0.25)
  return n2
}
function claySeed() {
  const k = new ClayBuilder()
  k.ball(12086313, 0, 0.132, 0, 0.177, 0.099, 0.164)
  k.ball(15772740, 0.014, 0.164, 0, 0.168, 0.12, 0.158)
  k.add(
    new THREE.SphereGeometry(1, 12, 7).scale(0.106, 0.054, 0.043),
    16767367,
    -0.024,
    0.218,
    0.105,
    -0.38,
    0,
    -0.36,
  )
  k.cylinder(5407289, 8e-3, 0.322, -8e-3, 0.021, 0.032, 0.173, 9, 0, 0, -0.12)
  function leaf(sign, length, sag, lift, c) {
    const shape = new THREE.SphereGeometry(1, 16, 10),
      a = shape.attributes.position
    for (let i = 0; i < a.count; i++) {
      const q = (a.getX(i) + 1) * 0.5,
        arch = 4 * q * (1 - q)
      a.setXYZ(
        i,
        sign * length * q,
        lift * q + sag * arch + a.getY(i) * 0.043 + sign * a.getZ(i) * 0.047,
        sign * a.getZ(i) * 0.147 * (1.21 - 0.6 * q) - sign * 0.034 * q,
      )
    }
    shape.computeVertexNormals()
    k.add(shape, c, 0, 0.381, -0.014)
    for (let j = 0; j < 4; j++) {
      const q = (j + 0.5) * 0.213,
        dy = lift + 4 * sag * (1 - 2 * q)
      k.box(
        13687929,
        sign * length * q,
        0.428 + lift * q + sag * 4 * q * (1 - q),
        0.015 - sign * 0.034 * q,
        Math.hypot(length, dy) * 0.237,
        0.016,
        0.016,
        7e-3,
        0,
        0,
        Math.atan2(dy, sign * length),
      )
    }
  }
  leaf(-1, 0.325, 0.076, 0.118, 8894250)
  leaf(1, 0.266, 0.058, 0.216, 6267959)
  k.ball(11531240, -0.213, 0.565, 0.053, 0.037)
  k.ball(16776698, -0.225, 0.583, 0.076, 0.012)
  k.ball(12683332, -0.211, 0.083, 0.093, 0.056, 0.042, 0.046)
  k.ball(15117661, 0.194, 0.077, 0.132, 0.038, 0.024, 0.026)
  return k
}
function wagonToken(mat) {
  const wheel = wl(),
    k = new ClayBuilder()
  for (const side of [-1, 1]) {
    k.ring(14919766, 0, 0, side * 0.033, 0.143, 48e-4, 0)
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      k.ball(16767610, Math.cos(a) * 0.143, Math.sin(a) * 0.143, side * 0.037, 6e-3, 6e-3, 45e-4)
    }
    k.cylinder(2451298, 0, 0, side * 0.041, 0.0365, 0.0365, 7e-3, 18, Math.PI / 2)
    k.ring(15906900, 0, 0, side * 0.046, 0.0345, 42e-4, 0)
    k.cylinder(16766577, 0, 0, side * 0.047, 0.018, 0.018, 0.011, 6, Math.PI / 2)
  }
  const trim = k.mesh('Hub and pins', mat, false)
  trim.raycast = () => {}
  wheel.add(trim)
  return wheel
}
function dressTokens(t, r, c, i, d) {
  function f(n2, e, o) {
    const s = new ClayBuilder()
    o(s)
    const a = s.mesh(e, t, false)
    a.raycast = () => {}
    n2.add(a)
  }
  f(r, 'Enamel rim', (n2) => {
    ;(n2.ring(2127754, 0, 0.14, 0, 0.29, 0.014),
      n2.ring(4364693, 0, 0.042, 0, 0.219, 9e-3),
      n2.ring(4556435, 0, -0.136, 0, 0.119, 0.016))
    for (let e = 0; e < 15; e++) {
      const o = (e * Math.PI * 2) / 15
      n2.ball(14391622, Math.sin(o) * 0.253, 0.11, Math.cos(o) * 0.253, 0.012)
    }
  })
  f(c, 'Strands of straw', (n2) => {
    for (const e of [-1, 1])
      (n2.add(
        new THREE.SphereGeometry(1, 9, 6).scale(0.108, 0.038, 0.035),
        15249238,
        e * 0.08,
        0.464,
        0.106,
        0,
        0,
        e * 0.5,
      ),
        n2.add(
          new THREE.SphereGeometry(1, 9, 6).scale(0.096, 0.028, 0.022),
          16764791,
          e * 0.062,
          0.391,
          0.124,
          0,
          0,
          -e * 0.86,
        ))
    n2.ball(10510392, 0, 0.451, 0.137, 0.042)
  })
  f(i, 'Gilt hinges', (n2) => {
    for (const e of [-1, 1])
      (n2.cylinder(16764793, 0.325 * e, 0.631, 0.084, 0.031, 0.031, 0.03, 8, Math.PI / 2),
        n2.box(3499615, 0.325 * e, 0.061, 0, 0.157, 0.105, 0.175, 0.018),
        n2.cylinder(
          16767891,
          0.322 * e,
          0.226 + 0.322 * 0.25 * e,
          0.231,
          0.022,
          0.023,
          0.017,
          8,
          Math.PI / 2,
        ))
  })
  f(d, 'Moon on unlit glass', (n2) => {
    const e = new THREE.Shape()
    ;(e.moveTo(0.018, 0.058),
      e.bezierCurveTo(-0.062, 0.08, -0.088, -0.038, -8e-3, -0.054),
      e.bezierCurveTo(0.014, -0.059, 0.038, -0.048, 0.052, -0.026),
      e.bezierCurveTo(-0.023, -0.063, -0.054, 0.035, 0.018, 0.058),
      n2.add(
        new THREE.ExtrudeGeometry(e, { depth: 3e-3, bevelEnabled: false, curveSegments: 10 }),
        16039524,
        0,
        0.182,
        0.158,
      ))
    for (const [o, s, a] of [
      [0.045, 0.211, 0.014],
      [0.01, 0.19, 9e-3],
      [0.079, 0.16, 6e-3],
    ])
      n2.cylinder(16767878, o, s, 0.162, a * 0.47, a, 4e-3, 5, Math.PI / 2)
    for (const o of [-1, 1]) {
      n2.box(12353853, o * 0.116, 0.184, 0.15, 9e-3, 0.164, 9e-3, 3e-3)
      for (const s of [0.116, 0.254]) n2.ball(16173163, o * 0.116, s, 0.157, 9e-3)
    }
  })
}
function $_(n2, e) {
  let t = new THREE.Group()
  t.name = 'shrine · offerings'
  n2.add(t)
  let i = e(),
    r = ff(i)
  r.position.y = 0.155
  r.rotation.x = 0.262
  let o = claySeed()
  r.add(o.mesh('offering · seed', i))
  let s = PI().mesh('offering · dry soil', i),
    a = CI().mesh('offering · empty bowl', i)
  a.rotation.x = 0.89
  a.position.y = 0.207
  let c = RI().mesh('offering · soaked sack', i),
    l = II().mesh('offering · blocked doorway', i),
    u = J_().mesh('offering · drop', i, false)
  u.rotation.x = -0.418
  let f = wagonToken(i)
  f.name = 'offering · wheel'
  f.material = i
  f.position.y = 0.313
  f.scale.setScalar(1.83)
  let h = hm()
  h.light(false, 0)
  let d = h.lamp
  dressTokens(i, a, c, l, d)
  d.material = i
  d.name = 'offering · dark lamp'
  d.scale.setScalar(1.57)
  t.add(r, s, a, c, l, u, f, d)
  return (p, x) => {
    let m = p.hazard,
      g = p.prayer
    if (((t.visible = g > 1 && !(m.start >= 0 && m.end < 0) && p.night.setup < 300), !t.visible))
      return false
    let b = g === 8
    ;((s.visible = g === 3 || (b && !m.fieldResolved)),
      (a.visible = g === 4),
      (c.visible =
        (b && !m.roadResolved) || (g === 5 && (p.runtime.closed || (m.joint && !m.roadResolved)))),
      (r.visible = g === 2),
      (f.visible = g === 5 && !c.visible),
      (d.visible = g === 6),
      (l.visible = g === 7),
      (u.visible = s.visible || a.visible || c.visible))
    let y = s.visible && c.visible
    ;(s.scale.setScalar(y ? 0.77 : 1.04),
      (s.position.x = y ? -0.247 : 0),
      c.scale.setScalar(y ? 0.848 : 1),
      (c.position.x = y ? 0.235 : 0),
      u.scale.setScalar(y || a.visible ? 1 : c.visible ? 0.695 : 0.86),
      u.position.set(
        0,
        y ? 0.629 : a.visible ? 0.61 : c.visible ? 0.275 : 0.559,
        y ? 0.063 : c.visible ? 0.25 : 0.186,
      ))
    let M = p.tick - Math.max(p.replay, p.runtime.lastPrayer),
      w = M >= 0 && M <= 16 ? Math.sin((Math.PI * M) / 16) : 0
    return (
      (t.position.y = 0.164 + w * 0.124),
      (t.rotation.x = -0.063 * w),
      (t.rotation.y = 0.14 * w),
      (f.rotation.z = -w * 0.67),
      i.emissive.setHex(x.hover === 'altar' ? 7354388 : 0),
      s.visible || a.visible || c.visible || r.visible || f.visible || d.visible || l.visible
    )
  }
}
function Q_(n2, e) {
  let t = new THREE.Group(),
    i = e()
  t.name = 'shrine · one rain, two wishes'
  nt(t, { x: -1.94, z: -1.536 }, 0.94, 0.013)
  n2.add(t)
  let r = new ClayBuilder()
  for (let x of [-1, 1])
    (r.box(9389605, x * 0.421, -0.654, -0.074, 0.14, 0.572, 0.17, 0.047, -0.098),
      r.box(6569783, x * 0.421, -0.876, -0.119, 0.2, 0.128, 0.2, 0.034, 0.126))
  r.box(11823933, 0, -0.386, 0, 1.136, 0.171, 0.243, 0.067)
  r.box(10571306, 0, 0, 0, 1.236, 0.894, 0.12, 0.06)
  r.box(15316342, 0, 0.013, 0.073, 1.129, 0.792, 0.076, 0.038)
  for (let x of [-1, 1]) {
    r.box(8604205, 0.219, -0.211 + 0.047 * x, 0.12, 0.586, 0.026, 0.022, 9e-3)
    for (let m = 0; m < 3; m++)
      r.box(6302495, 0.015 + 0.151 * m, -0.211 + 0.047 * x, 0.137, 0.082, 0.022, 0.015)
  }
  r.ring(8008992, 0.191, -0.047, 0.15, 0.126, 0.027, 0)
  for (let x = 0; x < 3; x++)
    r.box(8008992, 0.191, -0.047, 0.15, 0.226, 0.022, 0.028, 0.011, 0, 0, (x * St) / 6)
  r.ball(16169807, 0.191, -0.047, 0.179, 0.047, 0.047, 0.028)
  let o = r.mesh('joint memory · wheel tracks', i),
    s = J_().mesh('joint memory · water', i, false)
  s.scale.setScalar(0.86)
  s.position.set(-0.199, 0.095, 0.116)
  t.add(o, s)
  let a = new ClayBuilder()
  a.ring(11820076, -0.151, -0.196, 0.125, 0.068, 0.025, 0)
  a.box(16180667, -0.284, -0.193, 0.133, 0.197, 0.225, 0.04, 0.02)
  for (let x of [-0.129, -0.237]) a.box(12074274, -0.284, x, 0.157, 0.197, 0.043, 0.018)
  let c = new ClayBuilder()
  c.box(3307915, -0.259, -0.205, 0.149, 0.334, 0.123, 0.066, 0.03)
  c.box(9234661, -0.259, -0.146, 0.167, 0.312, 0.047, 0.04, 0.019)
  for (let x = -2; x <= 2; x++) c.box(1658214, -0.259 + x * 0.053, -0.205, 0.184, 0.023, 0.076, 0.018)
  let l = new ClayBuilder()
  l.ball(16356141, -0.296, -0.204, 0.155, 0.087, 0.087, 0.041)
  for (let x = 0; x < 8; x++) {
    let m = (x * St) / 8
    l.box(
      13989403,
      -0.296 + 0.127 * Math.sin(m),
      -0.204 + 0.127 * Math.cos(m),
      0.142,
      0.026,
      0.055,
      0.031,
      0.012,
      0,
      0,
      -m,
    )
  }
  let u = new ClayBuilder()
  u.box(16775388, 0.338, 0.204, 0.143, 0.297, 0.223, 0.041, 0.02, 0, 0, -0.18)
  let f = new THREE.Shape([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.133, 0.014),
    new THREE.Vector2(0.017, 0.109),
  ])
  u.add(new THREE.ExtrudeGeometry(f, { depth: 0.022, bevelEnabled: false }), 4498361, 0.18, 0.123, 0.167)
  let h = new ClayBuilder()
  for (let x of [-1, 1]) h.box(9260071, 0.241 + 0.173 * x, 0.149, 0.142, 0.081, 0.168, 0.046, 0.022)
  h.box(16764209, 0.241, 0.242, 0.15, 0.461, 0.084, 0.062, 0.024)
  h.box(15298141, 0.445, 0.242, 0.166, 0.074, 0.081, 0.073, 0.027)
  let d = new ClayBuilder()
  d.cylinder(3695227, 0.293, 0.272, 0.153, 0.086, 0.142, 0.103, 10)
  d.ball(16769654, 0.293, 0.213, 0.16, 0.088, 0.073, 0.041)
  for (let x = -1; x <= 1; x++)
    d.box(13068566, 0.294 + x * 0.107, 0.101, 0.142, 0.025, 0.085, 0.025, 0.012, 0, 0, 0.57 * x)
  let p = {
    cup: a.mesh('joint memory · striped cup', i),
    cap: c.mesh('joint memory · bottle cap', i),
    sun: l.mesh('joint memory · sunlight', i),
    paper: u.mesh('joint memory · folded paper', i),
    bank: h.mesh('joint memory · high bank', i),
    light: d.mesh('joint memory · desk lamp', i),
  }
  t.add(...Object.values(p))
  t.rotation.x = -0.126
  return (x) => {
    if (((t.visible = x.hazard.mural), !t.visible)) return
    let m = x.runtime.emergency
    for (let [b, y] of Object.entries(p)) y.visible = b === m.fieldMethod || b === m.method
    let g = 0
    for (let b = x.log.length - 1; b >= 0 && x.tick - x.log[b].step < 32; b--)
      if (x.log[b].kind === 'jointMural') {
        g = Math.sin((Math.PI * (x.tick - x.log[b].step)) / 32)
        break
      }
    ;(i.emissive.setHex(x.on ? 1312512 : 3348231), (i.emissiveIntensity = 1 + g * 8))
  }
}
function ew(n2, e = false) {
  let t = e ? 48 : 64,
    i = [],
    r = [],
    o = [],
    s = 0
  for (let c = 0; c < n2.length; c++) {
    let [l, u, f] = n2[c],
      h = i.length / 3,
      d = new THREE.Color(f)
    for (let p = 0; p < (l ? t : 1); p++) {
      let x = (p * St) / t,
        m = 0.47 * Rd(3 * x + 1.3) + 0.34 * Rd(5 * x - 0.8) + 0.19 * Rd(7 * x),
        g = !e && l > 0.44,
        y = g && l > 0.529 && u > 0.087 && u < 0.138 ? (0.5 + 0.5 * P3(16 * x)) ** 3 : 0,
        M = l + (g ? 6e-3 * m - 8e-3 * y : 0),
        w = u + (g && u > 0 ? 28e-4 * m : 0),
        v = 1 - 0.22 * y + (l ? 0.026 * m : 0)
      i.push(M * Rd(x), w, M * P3(x))
      r.push(d.r * v, d.g * v, d.b * v)
    }
    if (c > 0)
      for (let p = 0; p < t; p++) {
        let x = (p + 1) % t
        n2[c - 1][0]
          ? l
            ? o.push(s + p, s + x, h + x, s + p, h + x, h + p)
            : o.push(s + p, s + x, h)
          : o.push(s, h + x, h + p)
      }
    s = h
  }
  let a = new THREE.BufferGeometry()
  a.setAttribute('position', new THREE.Float32BufferAttribute(i, 3))
  a.setAttribute('color', new THREE.Float32BufferAttribute(r, 3))
  a.setIndex(o)
  a.computeVertexNormals()
  return a
}
function tw(n2) {
  let e = ew([
      [0, -0.172, 8933425],
      [0.573, -0.172, 8933425],
      [0.618, -0.168, 9918774],
      [0.642, -0.153, 11957317],
      [0.655, -0.132, 13075798],
      [0.654, -0.112, 14259552],
      [0.639, -0.091, 14984553],
      [0.614, -0.08, 15250549],
      [0.594, -0.077, 12417093],
      [0.579, -0.068, 10377525],
      [0.577, -0.053, 12022345],
      [0.574, -0.032, 13865308],
      [0.562, 0.029, 15183480],
      [0.557, 0.047, 15645060],
      [0.558, 0.059, 13075282],
      [0.567, 0.065, 12020288],
      [0.574, 0.074, 13271362],
      [0.577, 0.083, 15317357],
      [0.585, 0.093, 16373395],
      [0.59, 0.109, 16638638],
      [0.589, 0.122, 16770743],
      [0.583, 0.136, 16771261],
      [0.57, 0.15, 16769713],
      [0.549, 0.157, 16307351],
      [0.531, 0.162, 15115350],
      [0.521, 0.166, 16764787],
      [0.509, 0.166, 16768918],
      [0.499, 0.162, 14983759],
      [0.493, 0.156, 12089667],
      [0.484, 0.153, 12287044],
      [0.474, 0.155, 15712129],
      [0.461, 0.1565, 16770998],
      [0.435, 0.1565, 16772552],
      [0.245, 0.1565, 16374694],
      [0.224, 0.157, 16242596],
      [0.188, 0.157, 16242596],
      [0, 0.1565, 16769204],
    ]),
    t = n2()
  t.roughness = 0.69
  let i = new THREE.Mesh(e, t)
  i.name = 'altar · replay'
  i.castShadow = i.receiveShadow = true
  return i
}
function nw(n2, e) {
  let t = n2 ? 15247957 : 5608076,
    i = n2 ? 16764533 : 9095091,
    r = n2 ? 11761462 : 3434853,
    o = ew(
      [
        [0, 0, 8733733],
        [0.264, 0, 8799525],
        [0.286, 6e-3, 9917485],
        [0.31, 0.019, r],
        [0.313, 0.036, t],
        [0.304, 0.05, i],
        [0.3, 0.057, 9457706],
        [0.316, 0.107, 12416320],
        [0.317, 0.115, 8733474],
        [0.322, 0.122, 13206856],
        [0.338, 0.177, 13865811],
        [0.346, 0.182, r],
        [0.358, 0.194, t],
        [0.357, 0.207, i],
        [0.346, 0.218, r],
        [0.35, 0.229, 10048558],
        [0.362, 0.268, 13337670],
        [0.365, 0.278, 9983025],
        [0.37, 0.285, 13996882],
        [0.386, 0.342, 12087866],
        [0.398, 0.346, r],
        [0.408, 0.356, t],
        [0.41, 0.368, t],
        [0.406, 0.381, i],
        [0.392, 0.39, i],
        [0.37, 0.39, i],
        [0.354, 0.38, t],
        [0.348, 0.369, r],
        [0.341, 0.345, 9851696],
        [0.321, 0.287, 13272131],
        [0.286, 0.171, 11825207],
        [0.259, 0.079, 9720107],
        [0.25, 0.055, 7551780],
        [0.209, 0.055, 8735015],
        [0, 0.055, 10641456],
      ],
      true,
    ),
    s = new ClayBuilder()
  for (let c = 0; c < 18; c++) {
    if (n2 && (c <= 1 || c >= 17)) continue
    let l = (c * St) / 18,
      u = new THREE.CylinderGeometry(0.011, 9e-3, 0.303, 5)
    u.rotateX(0.277).rotateY(l)
    s.add(u, c % 2 ? 10047786 : 9457709, 0.343 * Rd(l), 0.199, 0.343 * P3(l))
  }
  if (n2) {
    s.ball(16772039, 0, 0.18, 0.351, 0.087, 0.078, 0.045)
    for (let c = -2; c <= 2; c++)
      s.ball(16772039, 0.047 * c, 0.267 - 0.014 * Math.abs(c), 0.371, 0.02, 0.055, 0.028)
  }
  let a = s.mesh(n2 ? 'relief basket' : 'public basket', e())
  a.geometry = Za([o.toNonIndexed(), a.geometry])
  return a
}
function iw(n2) {
  let e = [],
    t = [],
    i = [],
    r = [
      [0, 0.42],
      [0.46, 0.4],
      [0.68, 0.29],
      [0.8, 0.16],
      [0.91, 0.046],
      [1, 0],
    ],
    o = 40
  for (let u = 0; u < r.length; u++) {
    let [f, h] = r[u]
    for (let d = 0; d < o; d++) {
      let p = (d * St) / o
      if ((e.push(f * Math.sin(p), 0, f * Math.cos(p)), t.push(0.047, 9e-3, 1e-3, h), u === 0)) continue
      let x = u * o + d,
        m = u * o + ((d + 1) % o)
      u > 1 && i.push(x - o, x, m - o)
      i.push(x, m, m - o)
    }
  }
  let s = new THREE.BufferGeometry()
  s.setAttribute('position', new THREE.Float32BufferAttribute(e, 3))
  s.setAttribute('color', new THREE.Float32BufferAttribute(t, 4))
  s.setIndex(i)
  let a = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    c = new THREE.InstancedMesh(s, a, 4)
  c.name = 'shrine · contact'
  c.frustumCulled = false
  c.raycast = () => {}
  c.renderOrder = -1
  n2.add(c)
  let l = new THREE.Matrix4()
  return (u, f, h, d) => {
    l.makeScale(d, 1, d).setPosition(f.x, h, -f.z)
    c.setMatrixAt(u, l)
    c.instanceMatrix.needsUpdate = true
  }
}
function rw(n2) {
  let e = nt(new THREE.Group(), locations.altar)
  e.name = 'shrine · reflected light'
  n2.add(e)
  let t = new THREE.PointLight(16764793, 0, 2.08, 0.88)
  t.position.set(0, 0.77, 0.018)
  e.add(t)
  let i = 10,
    r = new THREE.CircleGeometry(1, 20),
    o = new THREE.InstancedBufferGeometry()
  o.index = r.index
  o.setAttribute('position', r.getAttribute('position'))
  let s = new THREE.InstancedBufferAttribute(new Float32Array(i * 4), 4),
    a = new THREE.InstancedBufferAttribute(new Float32Array(i * 2), 2)
  o.setAttribute('centre', s.setUsage(THREE.DynamicDrawUsage))
  o.setAttribute('light', a.setUsage(THREE.DynamicDrawUsage))
  o.instanceCount = i
  let c = pi.map(() => new THREE.Vector3()),
    l = new THREE.ShaderMaterial({
      uniforms: { faces: { value: c } },
      transparent: true,
      depthTest: true,
      depthWrite: false,
      toneMapped: false,
      vertexShader: `
uniform vec3 faces[6];
attribute vec4 centre;
attribute vec2 light;
varying vec2 radius, intensity;
void main(){
vec4 eye=modelViewMatrix*vec4(centre.xyz,1.);
float scale=mix(1.,.72+1.42*smoothstep(4.,31.,-eye.z),min(light.y,1.));
intensity=light;


if(light.y>.5){
for(int i=0;i<6;i++){
vec3 face=(viewMatrix*vec4(faces[i],1.)).xyz;
if(face.z<eye.z&&eye.z<-.1){
float d=length(eye.xy*(face.z/eye.z)-face.xy);
intensity.x*=smoothstep(.115,.255,d);
}
}
}
eye.xy+=position.xy*centre.w*scale*vec2(1.,.88+.38*min(light.y,1.));
radius=position.xy;
gl_Position=projectionMatrix*eye;
}`,
      fragmentShader: `
varying vec2 radius, intensity;
void main(){
float r=dot(radius,radius);
float falloff=pow(max(0.,1.-r),3.);
float seed=(1.-smoothstep(.004,.092,r))*intensity.y;
vec3 honey=mix(vec3(1.,.47,.033),vec3(1.,.94,.47),seed);
float alpha=intensity.x*(.22*falloff+.92*seed);
if(intensity.y>1.5){
 vec2 p=abs(radius);
 float ray=max(0.,1.-pow(p.x,.52)-pow(p.y,.52));
 alpha=intensity.x*(.35*falloff+smoothstep(.0,.19,ray));
 honey=mix(vec3(1.,.47,.062),vec3(1.,.986,.72),smoothstep(.0,.18,ray));
}
gl_FragColor=vec4(honey,min(alpha,1.));
#include <colorspace_fragment>
}`,
    }),
    u = new THREE.Mesh(o, l)
  u.name = 'prayer · pollen'
  u.raycast = () => {}
  u.frustumCulled = false
  u.visible = false
  e.add(u)
  return (f, h, d) => {
    let { smoothstep: p } = THREE.MathUtils,
      x = h.time - Sn * Math.max(f.runtime.lastPrayer, f.replay),
      m = d ? 0.63 * p(x, 0.1, 0.74) * (1 - p(x, 1.39, 2.83)) : 0,
      g = h.seated ? h.glow : 0,
      y = (f.hazard.start < 0 || f.hazard.end >= 0) && f.night.setup === 0 ? 0.38 * h.thanks : 0,
      M = Math.max(g, m),
      w = Math.max(M, y)
    if (((t.intensity = w * (f.on ? 0.37 : 0.31)), (u.visible = M > 1e-3), !u.visible)) return w
    for (let T = 0; T < c.length; T++) {
      let A = pi[T],
        E = f.people[A]
      c[T].set(E.x, A === 'child' ? 0.566 : 0.786, -E.z)
    }
    let v = h.time,
      S = d ? 0.518 : 0.451
    ;(s.setXYZW(0, 0, S + 0.041, 0, 0.78), a.setXY(0, 0.8 * M, 0))
    let _ = d ? 1 : 1.02 + 0.21 * h.gaze
    for (let T = 1; T < i; T++) {
      let A = (v / (1.64 + 0.124 * (T % 4)) + 0.618034 * T) % 1,
        E = St * (T * 0.382) + 0.27 * Math.sin(A * 5 + T),
        C = (0.337 + 0.022 * (T % 3)) * (1 - 0.28 * A) + 0.057 * Math.sin(A * 6 + 0.68 * T),
        L = p(A, 0, 0.135) * (1 - p(A, 0.58, 1)),
        D = 0.173 * A * Math.sin(T + A * 3) + 0.133 * A * Math.sin(E),
        P = _ * A * (0.75 + 0.145 * (T % 3)) + 0.036,
        N = (0.074 + 0.013 * (T % 3)) * (0.73 + 0.27 * L)
      ;(s.setXYZW(T, C * Math.sin(E) + D, S + P, C * Math.cos(E) + 0.024 * A, N), a.setXY(T, M * L, 1))
    }
    if (h.bless >= 0 && g > 0) rimFlecks(h.bless, g, s, a)
    return ((s.needsUpdate = a.needsUpdate = true), w)
  }
}
function ow(n2, e, t) {
  let i = t ? sw : Lt,
    r = nw(t, e)
  n2.add(nt(r, i))
  t || r.scale.set(1.34, 1.2, 1.34)
  let o = new ClayBuilder(),
    s = 3,
    a = 6
  for (let u = 0; u < s; u++)
    for (let f = 0; f < a; f++) {
      let h = (f * St) / a + u * 0.47,
        d = 0.192 - 0.046 * u
      o.ball(
        f % 2 ? 15900715 : 16761937,
        d * Math.sin(h),
        0.304 + 0.113 * u,
        d * Math.cos(h),
        0.11,
        0.121,
        0.111,
      )
    }
  let c = o.mesh('stored portions', e()),
    l = c.geometry.getAttribute('position').count / (s * a)
  r.add(c)
  return (u, f) => {
    if (!t) {
      let d = c1(u, f.time)
      ;(r.rotation.set(0, d ? u.people[d.id].angle : 0, d?.tilt ?? 0, 'YXZ'),
        r.position.set(i.x, d?.y ?? 0, -i.z),
        d && r.translateY(-0.228))
    }
    let h = t ? u.aid : u.stock
    return ((c.visible = h > 0), c.geometry.setDrawRange(0, l * Math.min(h, s * a)), r.position.y)
  }
}
function LI(n2, e) {
  let t = Li(tw(e), 'altar')
  n2.add(nt(t, locations.altar, 0.172))
  let i = $_(t, e),
    r = rw(n2)
  return (o, s, a) => {
    let l = 0.07 * r(o, a, i(o, s)) + (s.hover === 'altar' ? 0.168 : 0)
    t.material.emissive.setRGB(l, 0.36 * l, 0.044 * l)
  }
}
function aw(n2, e) {
  let t = ow(n2, e, false),
    i = ow(n2, e, true),
    r = LI(n2, e),
    o = I_(n2, e),
    s = Q_(n2, e),
    a = iw(n2)
  a(0, locations.altar, 4e-3, 0.842)
  a(1, sw, 4e-3, 0.483)
  return (c, l) => {
    let u = mc(c, l),
      f = t(c, l)
    ;(a(2, Lt, 4e-3, 0.634 * (1 - THREE.MathUtils.smoothstep(f, 5e-3, 0.26))),
      a(3, locations.altar, 0.331, 0.475 * THREE.MathUtils.smoothstep(u.lower, 0.71, 1)),
      i(c, l),
      r(c, l, u),
      o(c),
      s(c))
  }
}
function zI(n2, e) {
  let { x: t, z: i } = Vu,
    r = 4.8,
    o = 9590065,
    s = 13206593,
    a = 3496293,
    c = new ClayBuilder()
  c.cylinder(a, locations.lamp.x, 0.185, -locations.lamp.z, 1.45, 1.5, 0.37, 32)
  c.ring(s, locations.lamp.x, 0.35, -locations.lamp.z, 1.39, 0.069)
  c.cylinder(o, locations.lamp.x, 0.464, -locations.lamp.z, 0.51, 0.59, 0.23)
  let l = new THREE.Vector3(10.97, 3.54, -9.38)
  for (let M of [
    new THREE.Vector3(locations.lamp.x, 0.46, -locations.lamp.z),
    new THREE.Vector3(t, r, -i),
  ]) {
    let w = M.clone().sub(l),
      v = l.clone().lerp(M, 0.5),
      S = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), w.clone().normalize())
    c.add(new THREE.CylinderGeometry(0.143, 0.143, w.length(), 12).applyQuaternion(S), s, v.x, v.y, v.z)
  }
  c.ball(o, l.x, l.y, l.z, 0.38)
  c.cylinder(s, l.x, l.y, l.z + 0.32, 0.22, 0.22, 0.16, 20, St / 4)
  c.cylinder(o, t - 0.87, r + 0.08, -i - 1.05, 0.067, 0.067, 1.82, 12, 0, 0, St / 4)
  c.cylinder(o, t, r + 0.08, -i - 0.53, 0.067, 0.067, 1.12, 12, St / 4)
  c.cylinder(o, t - 1.78, r + 0.036, -i - 0.53, 0.067, 0.067, 1.12, 12, St / 4 + 0.065)
  n2.add(c.mesh('lamp arm', e()))
  let u = new ClayBuilder(),
    f = [
      [0.2, 0.91],
      [0.41, 0.85],
      [0.5, 0.66],
      [0.52, 0.49],
      [0.85, 0.36],
      [1.11, 0.14],
      [1.32, -0.14],
      [1.48, -0.56],
      [1.51, -0.72],
      [1.41, -0.72],
      [1.34, -0.54],
      [0.82, 0.2],
      [0.11, 0.37],
      [0, 0.36],
    ]
  u.add(
    new THREE.LatheGeometry(
      f.map(([M, w]) => new THREE.Vector2(M, w)),
      32,
    ),
    a,
  )
  u.ring(s, 0, -0.694, 0, 1.46, 0.076)
  u.ring(s, 0, 0.54, 0, 0.485, 0.053)
  u.ball(o, 0, 0.88, 0, 0.253)
  let h = Li(u.mesh('pivoting shade', e()), 'lamp')
  n2.add(nt(h, Vu, r))
  let d = new ClayBuilder()
  d.cylinder(16769941, 0, -0.683, 0, 1.41, 1.405, 0.042, 40)
  d.ball(16775888, 0, -0.69, 0, 0.61, 0.268, 0.61)
  let p = d.mesh('lamp bulb', e(), false)
  h.add(p)
  let x = new ClayBuilder()
  x.cylinder(10180653, 0, 1.29, 0, 0.049, 0.049, 2.9, 12)
  x.ball(13997640, 0, 2.72, 0, 0.118)
  x.ball(13997640, 0, 0.31, 0, 0.14)
  x.ball(15424310, 0, 0, 0, 0.284, 0.352, 0.284)
  x.ring(16764263, 0, 0, 0, 0.26, 0.052)
  let m = Li(x.mesh('switch pull', e()), 'switch')
  m.position.set(t - 1.78, r - 2.74, -i)
  n2.add(m)
  let g = R_(m, e),
    b = new THREE.Vector3(0, -1, 0),
    y = new THREE.Vector3()
  return (M, w) => {
    g(M, w)
    h.quaternion.setFromUnitVectors(b, y.set(M.light.x - t, -r, i - M.light.z).normalize())
    p.material.emissive.setHex(M.on ? 16760140 : 0)
    p.material.color.setHex(M.on ? 16777215 : 8415837)
    h.material.emissive.setHex(w.hover === 'lamp' ? 8865312 : 0)
    m.material.emissive.setHex(w.hover === 'switch' ? 10773025 : 0)
  }
}
function cw(n2, e) {
  let t = zI(n2, e),
    i = new ClayBuilder()
  i.cylinder(7619369, 0, 0.38, 0, 0.067, 0.098, 1.24, 10)
  i.cylinder(8734766, 0, 0.891, 0, 0.253, 0.173, 0.137, 10)
  i.cylinder(10044972, 0, 1.38, 0, 0.108, 0.322, 0.176, 10)
  i.ball(7420711, 0, 1.505, 0, 0.087)
  let r = new ClayBuilder()
  r.cylinder(16767585, 0, 1.118, 0, 0.198, 0.207, 0.36, 12)
  let o = r.mesh('lit village lantern', e(), false)
  o.material.emissive.setHex(16759862)
  let s = i.mesh('village lamp', e()),
    a = Bs(1.78)
  a.position.y = 1.12
  s.add(o, a)
  let c = [s, s.clone(), s.clone()]
  n2.add(...c)
  return (l, u) => {
    ;(t(l, u),
      c.forEach((f, h) => {
        ;((f.visible = !!l.lamps[h]), f.visible && nt(f, l.lamps[h]))
      }))
  }
}
function lw(n2) {
  let e = new THREE.BufferGeometry(),
    t = new THREE.BufferAttribute(new Float32Array(3072), 3).setUsage(THREE.DynamicDrawUsage),
    i = new THREE.BufferAttribute(new Float32Array(3072), 3).setUsage(THREE.DynamicDrawUsage)
  e.setAttribute('position', t)
  e.setAttribute('color', i)
  let r = new THREE.LineSegments(
    e,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      opacity: 0.97,
    }),
  )
  r.name = 'debug · light, contacts, wheels'
  r.renderOrder = 14
  r.frustumCulled = false
  n2.add(r)
  let o = new THREE.Color(),
    s = 0
  function a(l, u, f) {
    o.setHex(f)
    t.setXYZ(s, l.x, u, -l.z)
    i.setXYZ(s++, o.r, o.g, o.b)
  }
  function c(l, u, f, h, d) {
    let p = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([x, m]) => _t(l, (x * u) / 2, (m * f) / 2))
    for (let x = 0; x < 4; x++) (a(p[x], h, d), a(p[(x + 1) % 4], h, d))
  }
  return (l, u) => {
    if (((r.visible = u.debug), !u.debug)) return
    s = 0
    for (let m of [3.825, 10.175]) {
      let g = { ...dt(m), angle: Tt },
        b = -l.runtime.roadRise - (m < 7 && l.seed === 'support' ? 0.2 : 0)
      c(g, 1.35, 4.4, b + 0.01, 5306620)
    }
    let f = u.preview?.id === 'pencil' ? u.preview.pose : l.pencil
    c({ ..._t(f, 0.25), angle: f.angle }, 6.5, 0.9, 0.09, 16774028)
    let h = u.preview?.id === 'eraser' ? u.preview.pose : l.eraser
    c(h, 1.4, 1.2, 0.2, 14520063)
    let d = l.runtime.route,
      p = Math.ceil(d.length / 0.1)
    for (let m = 0; m < p; m++) {
      let g = yi(d, ((m + 0.5) * d.length) / p),
        b = Ui(l, g) ? 7405459 : 16721991,
        y = gi(l, g) + 0.085
      a(_t(g, 0, -0.159), y, b)
      a(_t(g, 0, 0.159), y, b)
    }
    let x = gi(l, _t(l.cart, 0.45)) + 0.09
    for (let m of [-1, 1]) {
      let g = _t(l.cart, 0.45, m * 0.31)
      c({ ...g, angle: l.cart.angle }, 0.34, 0.08, x, 16777215)
    }
    e.setDrawRange(0, s)
    t.needsUpdate = i.needsUpdate = true
  }
}
function DI(n2) {
  let e = _f - xm,
    t = Math.PI * Zi * Zi * e * n2 * 0.875,
    i = 0,
    r = 7
  for (let o = 0; o < 12; o++) {
    let s = (i + r) * 0.5,
      a = 0
    for (let c = 0; c < Al; c++) {
      let l = Zi * ((2 * c + 1) / Al - 1),
        u = e - s * (Zi - l)
      u > 0 && (a += (u * Math.sqrt(Zi * Zi - l * l) * 4 * Zi) / Al)
    }
    a > t ? (i = s) : (r = s)
  }
  return (i + r) * 0.5
}
function kI(n2) {
  let e = new THREE.BufferGeometry(),
    t = new THREE.BufferAttribute(new Float32Array((Al + 1) * 6), 3).setUsage(THREE.DynamicDrawUsage)
  e.setAttribute('position', t)
  let i = []
  for (let l = 0; l < Al * 2; l += 2) i.push(l, l + 2, l + 1, l + 1, l + 2, l + 3)
  e.setIndex(i)
  let r = n2()
  r.vertexColors = false
  r.color.setHex(R3)
  r.roughness = 0.19
  r.side = THREE.DoubleSide
  let o = new THREE.Mesh(e, r)
  o.name = 'cup · free surface'
  o.frustumCulled = false
  let s = -1,
    a = 0
  return {
    mesh: o,
    update: (l, u) => {
      let f = l / (8 * waterUnit)
      l !== s && ((a = Math.atan(DI(f))), (s = l))
      let h = a * u,
        d = Math.tan(h),
        p = xm + (_f - xm) * THREE.MathUtils.lerp(0.875 * f, 1, u),
        x = d > 0 ? Math.max(-Zi, Zi - (p - xm) / d) : -Zi
      for (let m = 0; m <= Al; m++) {
        let g = THREE.MathUtils.lerp(x, Zi, m / Al),
          b = Math.sqrt(Math.max(0, Zi * Zi - g * g)),
          y = p - (Zi - g) * d
        t.setXYZ(2 * m, -b, y, g)
        t.setXYZ(2 * m + 1, b, y, g)
      }
      t.needsUpdate = true
      e.computeVertexNormals()
      e.computeBoundingSphere()
      o.visible = l > 0
      return { angle: h, high: p }
    },
  }
}
function NI(n2, e, t) {
  let i = Math.cos(e),
    r = _f * Math.sin(e) + 1.65 * i,
    o = 0,
    s = t.night.homes.slice()
  for (let a of [t.night.granary, t.night.station]) a.progress >= 900 && s.push(a.pose)
  for (let a of s) {
    let c = fn(n2, a),
      l = Math.abs(c.x + 0.37) - 3.75,
      u = Math.abs(c.z - r) - (1.74 * i + 1.72),
      f = Math.max(l, u)
    o = Math.max(o, 1 - THREE.MathUtils.smoothstep(f, 0, 1.05))
  }
  return THREE.MathUtils.lerp(1.61 + 2.8 * i, 3.17 + _f * i, o)
}
function glazeCup(paint) {
  const clay = new ClayBuilder()
  const honey = 15117655,
    cream = 16772545
  for (const y of [0.44, 3.325]) {
    clay.add(new THREE.TorusGeometry(1.694, 0.024, 5, 56), honey, 0, y, 0, Math.PI / 2)
  }
  for (let i = 0; i <= 8; i++) {
    const mark = i % 2 === 0
    clay.box(
      mark ? 16768132 : cream,
      0.141,
      0.4 + i * 0.39,
      1.79,
      mark ? 0.16 : 0.11,
      mark ? 0.049 : 0.029,
      0.058,
    )
  }
  for (const side of [-1, 1]) {
    const at = (a, y, w, h, t, c, d = 0.035) => {
      const z = a * side
      clay.box(
        c,
        (1.699 + d * 0.27) * Math.sin(z),
        y,
        (1.699 + d * 0.27) * Math.cos(z),
        w,
        h,
        d,
        0.014,
        0,
        z,
        t * side,
      )
    }
    const stem = 0.63
    at(stem, 1.91, 0.055, 0.95, 0.05, honey)
    for (let i = 0; i < 3; i++) {
      at(stem - 0.062, 1.78 + 0.205 * i, 0.122, 0.233, 0.72, cream)
      at(stem + 0.057, 1.81 + 0.205 * i, 0.122, 0.233, -0.72, 16763748)
    }
    at(stem, 2.442, 0.131, 0.236, 0.03, honey)
    for (const offset of [-0.295, 0.295]) at(stem + offset, 1.89, 0.102, 0.102, Math.PI / 4, cream)
  }
  const trim = clay.mesh('cup inlay', paint(), false)
  trim.raycast = () => {}
  return trim
}
function UI(n2, e) {
  let t = new ClayBuilder(),
    i = 16774621
  t.cylinder(i, 0, 0.095, 0, 1.727, 1.65, 0.19, 36)
  t.add(new THREE.LatheGeometry([new THREE.Vector2(1.73, 0.12), new THREE.Vector2(1.76, 3.8)], 40), i)
  t.add(new THREE.LatheGeometry([new THREE.Vector2(Zi, 3.8), new THREE.Vector2(Zi, 0.18)], 40), 15655375)
  for (let C = 0; C < 3; C++) {
    let L = 0.47 + C * 1.18
    t.add(
      new THREE.LatheGeometry([new THREE.Vector2(1.772, L), new THREE.Vector2(1.778, L + 0.44)], 40),
      6657220,
    )
  }
  t.ring(i, 0, _f, 0, 1.66, 0.122)
  t.add(new THREE.TorusGeometry(0.99, 0.24, 8, 20, Math.PI).rotateZ(Math.PI / 2), i, -1.68, 2.03, 0)
  t.box(15723481, 0, 1.98, 1.767, 0.293, 3.44, 0.078, 0.039)
  t.box(4289927, 0, 1.98, 1.803, 0.19, 3.23, 0.036, 0.017)
  let r = t.mesh('striped cup', e()),
    o = matchMedia('(prefers-reduced-motion: reduce)'),
    s = null,
    a = false,
    c = -2,
    l = 0,
    u = 0
  function f(C, L, D) {
    let P = C.water,
      N = L.time
    if (!D || s !== C || o.matches)
      return ((s = D ? C : null), (a = P.tilting), (c = -2), (u = D ? P.tilt / 8 : 0))
    a !== P.tilting && ((c = N), (a = P.tilting), (l = u))
    let R = THREE.MathUtils.smoothstep(N - c, 0, 0.17),
      k = THREE.MathUtils.clamp(N * 20 - C.tick, 0, 1),
      F = a ? Math.min(1, (P.tilt + k) / 8) : 0
    return (u = a ? Math.max(F, l * (1 - R)) : l * (1 - R))
  }
  let h = kI(e),
    d = new ClayBuilder()
  d.box(6613487, 0, 0.5, 0, 0.148, 1, 0.031, 0.015)
  let p = d.mesh('cup · waterline', e(), false)
  p.position.set(0, 0.39, 1.819)
  p.material.emissive.setHex(1203307)
  let x = new ClayBuilder()
  x.ring(13238271, 0, 0, 0, 1, 0.046)
  let m = x.mesh('cup · ripple', e(), false),
    g = new ClayBuilder()
  g.ball(R3, 0, 0, 0, 0.108, 0.165, 0.107)
  let b = g.mesh('cup · lip', e(), false)
  b.position.set(0, 3.648, 1.795)
  let y = new ClayBuilder()
  for (let [C, L] of [
    [-0.38, 0.36],
    [0.55, 0.63],
    [-0.64, 0.89],
    [0.34, 1.12],
  ])
    y.ball(7659242, C, L, Math.sqrt(1.77 ** 2 - C * C), 0.074, 0.106, 0.062)
  let M = y.mesh('condensation', e(), false),
    w = Li(new THREE.Group(), 'cup'),
    v = new THREE.Group()
  v.position.y = -1.98
  v.add(r, h.mesh, p, m, b, M, glazeCup(e))
  w.add(v)
  let S = Array.from({ length: 65 }, (C, L) => {
      let D = (L * St) / 64
      return new THREE.Vector3(1.72 * Math.cos(D), 0, 1.72 * Math.sin(D))
    }),
    _ = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(S),
      new THREE.LineDashedMaterial({ color: 16740672, dashSize: 0.23, gapSize: 0.14 }),
    )
  _.computeLineDistances()
  _.name = 'cup · blocked footprint'
  n2.add(w, _)
  let T = new ClayBuilder()
  T.ball(3638411, 0, 0, 0, 0.165, 0.017, 0.165)
  T.ring(12516078, 0, 0.01, 0, 0.185, 0.023)
  let A = T.mesh('lip landing', e(), false)
  n2.add(A)
  let E = new THREE.Vector3()
  return (C, L) => {
    let D = C.water,
      P = L.preview?.id === 'cup' ? L.preview : null,
      N = f(C, L, !!P),
      { angle: R, high: k } = h.update(D.cupLeft, N)
    _.visible = !!P && !P.valid && !D.tilting
    r.material.emissive.setHex(L.hover === 'cup' && !P ? 8865832 : 0)
    w.rotation.set(R, P?.pose.angle ?? D.cup.angle, 0, 'YXZ')
    let F = NI(P?.pose ?? { ...D.aim, angle: 0 }, R, C)
    P
      ? (E.set(0, _f - 1.98, 1.65).applyQuaternion(w.quaternion),
        w.position.set(P.pose.x, F, -P.pose.z).sub(E),
        _.position.set(w.position.x, 0.051, w.position.z))
      : w.position.set(D.cup.x, 1.98, -D.cup.z)
    p.visible = D.cupLeft > 0
    p.scale.y = Math.max(0.014, (3.16 * D.cupLeft) / (8 * waterUnit))
    b.visible = D.cupLeft > 0 && N === 0
    M.visible = D.refill && !P
    M.position.y = 0.15 - 0.14 * Math.sin(C.tick * 0.15)
    let W = C.tick - D.ripple
    m.visible = W >= 0 && W < 18 && D.cupLeft > 0 && N === 0
    m.scale.setScalar(0.1 + 1.4 * THREE.MathUtils.clamp(W / 18, 0, 1))
    m.position.y = k + 0.018
    A.visible = !!P && !D.tilting
    P && nt(A, P.pose, I3(C, P.pose))
    return F
  }
}
function FI(n2, e) {
  let t = new ClayBuilder(),
    i = [
      [0, 0],
      [1.01, 0],
      [1.064, 0.047],
      [1.067, 0.415],
      [0.94, 0.425],
      [0.906, 0.088],
      [0, 0.088],
    ]
  t.add(
    new THREE.LatheGeometry(
      i.map(([u, f]) => new THREE.Vector2(u, f)),
      36,
    ),
    5011374,
  )
  t.ring(9026795, 0, 0.418, 0, 1, 0.069)
  for (let u = 0; u < 24; u++) {
    let f = (St * u) / 24
    t.box(7118539, 1.063 * Math.sin(f), 0.221, 1.063 * Math.cos(f), 0.093, 0.276, 0.04, 0.018, 0, f)
  }
  let r = t.mesh('bottle cap', e()),
    o = new ClayBuilder()
  o.cylinder(R3, 0, 0, 0, 0.926, 0.919, 0.012, 36)
  o.ring(9761250, 0, 6e-3, 0, 0.869, 0.029)
  o.ball(12976117, -0.36, 8e-3, -0.265, 0.26, 0.013, 0.046)
  let s = o.mesh('cap · waterline', e(), false),
    a = new THREE.Group(),
    c = gc([2.12, 0.47, 2.12])
  c.position.y = 0.235
  a.add(r, s, c)
  let l = Li(new THREE.Group(), 'cap')
  a.position.set(-0.63, -0.25, 0)
  l.add(a)
  n2.add(l)
  return (u, f) => {
    let h = f.preview?.id === 'cap' ? f.preview : null,
      d = h?.pose ?? u.water.cap
    ;(l.position.set(d.x + 0.63, h ? 0.78 : 0.25, -d.z),
      r.material.emissive.setHex(f.hover === 'cap' && !h ? 7881514 : 0),
      (c.visible = !!h && !h.valid),
      (s.visible = u.water.capLeft > 0),
      (s.position.y = 0.095 + (0.33 * u.water.capLeft) / (2.5 * waterUnit)))
  }
}
function I3(n2, e) {
  let t = n2.water.cap
  return Math.hypot(t.x - e.x, t.z - e.z) < 1.07
    ? 0.5
    : e.x >= -7.6 && e.x <= -2.9 && Math.abs(e.z - 0.5) <= 1.25
      ? 0.27
      : 0.061
}
function uw(m, x) {
  const Z = UI(m, x),
    B = FI(m, x),
    C = OI(m, x),
    j = /* @__PURE__ */ new WeakMap(),
    i = 12,
    a = 6,
    D = i * 3,
    w = new THREE.BufferGeometry(),
    y = new THREE.BufferAttribute(new Float32Array(D * (a + 1) * 5), 3).setUsage(THREE.DynamicDrawUsage),
    Q = new THREE.BufferAttribute(new Float32Array(y.array.length), 3),
    S = []
  w.setAttribute('position', y)
  w.setAttribute('color', Q)
  for (let o = 0; o < 5; o++)
    for (let n2 = 0; n2 <= a; n2++) {
      const f = (o * (a + 1) + n2) * i
      for (let s = 0; s < i; s++) {
        const h = f + s,
          b = f + ((s + 1) % i),
          c = s === 4 || s === 3
        Q.setXYZ(h, c ? 0.39 : 0.023, c ? 0.96 : 0.59, c ? 0.95 : 0.71)
        n2 < a && S.push(h, b, h + i, h + i, b, b + i)
      }
    }
  w.setIndex(S)
  const M = x()
  M.side = THREE.DoubleSide
  M.roughness = 0.21
  M.emissive.setHex(406329)
  const g = new THREE.Mesh(w, M)
  g.name = 'falling water'
  g.frustumCulled = false
  g.visible = false
  m.add(g)
  const F = new ClayBuilder()
  F.ball(3328219, 0, 0, 0, 0.151, 0.49, 0.151)
  F.ball(12450554, -0.04, 0.108, 0.132, 0.043, 0.16, 0.026)
  const U = F.mesh('airborne water', x(), false),
    H = [U, ...Array.from({ length: 4 }, () => U.clone())]
  m.add(...H)
  const L = matchMedia('(prefers-reduced-motion: reduce)'),
    r = m.getObjectByName('cup · lip'),
    V = Array.from({ length: i }, (o, n2) => [Math.cos((n2 * St) / i), Math.sin((n2 * St) / i)]),
    k = (o, n2, f) => o + (n2 - o) * f
  return (o, n2) => {
    const f = Z(o, n2),
      s = o.water
    B(o, n2)
    C(o, n2)
    for (const e of H) e.visible = false
    g.visible = false
    const h = s.tilting && s.held === 'cup' && s.stream > 0
    if (r)
      if (h) {
        r.visible = true
        const e = Math.sqrt(s.stream / 1600)
        r.position.set(0, 3.86, 1.676)
        r.scale.set(1.57 * e, 0.67 + 0.18 * e, 1.8 * e)
      } else
        (r.scale.x !== 1 || r.position.y !== 3.648) &&
          (r.position.set(0, 3.648, 1.795), r.scale.setScalar(1))
    if (!s.drops.length) return
    const b = THREE.MathUtils.clamp(n2.time * 20 - o.tick, 0, 1),
      c = []
    for (let e = s.drops.length - 1; e >= 0 && c.length < 5; e--) {
      const t = s.drops[e]
      j.has(t) || j.set(t, f)
      const u = j.get(t),
        N =
          s.held !== 'cap' && Qe(t.at, s.cap) <= 1.06
            ? 0.11 + (0.33 * s.capLeft) / (2.5 * waterUnit)
            : I3(o, t.at),
        d = (v) => u - (u - N) * v * (0.58 + 0.42 * v),
        p = THREE.MathUtils.clamp((5 - t.left + b) / 5, 0, 1)
      c.push({
        p: t.at,
        height: d(p),
        end: d(Math.min(1, p + 0.19)),
        w: Math.sqrt(Math.min(1, t.amount / 1600)),
        step: t.left,
      })
    }
    let A = 0
    const q = (e, t) => e && t && e.step === t.step + 1 && Qe(e.p, t.p) < 0.74 && e.height > t.height
    for (let e = 0; e < c.length; e++) {
      const t = c[e],
        u = c[e + 1],
        N = c[e - 1],
        d = h && t.step === 5 && Qe(t.p, s.aim) < 0.36,
        p = q(t, u),
        v = q(N, t)
      if ((!p && !v && !d) || !h) {
        const l = H[e]
        l.visible = true
        nt(l, t.p, (t.height + t.end) * 0.5)
        l.scale.set(t.w, Math.max(0.12, (t.height - t.end) * 0.6 * t.w), t.w)
        continue
      }
      const E = d ? s.aim : t.p,
        O2 = p ? u.p : t.p,
        W = d ? f + 0.116 : t.height,
        _ = p ? u.height : t.end,
        G = d ? 1.28 * t.w : t.w,
        J = p ? u.w : t.w * 0.75
      for (let l = 0; l <= a; l++) {
        const z = l / a,
          R = k(W, _, z),
          K = L.matches ? 0 : Math.sin(R * 5 + n2.time * 14),
          X = 0.109 * k(G, J, z) * (1 + 0.066 * K),
          Y = l === a && !p ? 0.075 : l === 0 && !v && !d ? 0.12 : 1,
          P = k(E.x, O2.x, z),
          T = -k(E.z, O2.z, z)
        for (let I = 0; I < i; I++) {
          const [$, tt2] = V[I]
          y.setXYZ((A * (a + 1) + l) * i + I, P + $ * X * Y, R, T + tt2 * X * Y)
        }
      }
      A++
    }
    w.setDrawRange(0, A * a * i * 6)
    A && ((y.needsUpdate = true), w.computeVertexNormals(), (g.visible = true))
  }
}
function OI(n2, e) {
  let t = new ClayBuilder()
  t.ball(6413556, 0, 0, 0, 1, 1.16, 1)
  t.ball(16775630, -0.33, 0.45, 0.7, 0.37, 0.41, 0.29)
  let i = t.mesh('water pearl', e(), false)
  i.material.emissive.setHex(2451056)
  let r = new THREE.InstancedMesh(i.geometry, i.material, 24)
  r.name = 'fall · impact'
  r.frustumCulled = false
  r.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  r.count = 0
  r.visible = false
  n2.add(r)
  let o = new THREE.Matrix4(),
    s = /* @__PURE__ */ new Map(),
    a = matchMedia('(prefers-reduced-motion: reduce)'),
    c = -1,
    l = null
  return (u, f) => {
    let h = u.tick
    if (((l !== u || h < c || h > c + 8 || a.matches) && s.clear(), (l = u), (c = h), !a.matches))
      for (let x of u.water.drops) {
        let m = h + x.left
        s.has(m) || s.set(m, { x: x.at.x, z: x.at.z, volume: x.amount })
      }
    let d = 0,
      p = f.time * 20
    for (let [x, m] of s) {
      let g = (p - x) / 20
      if (g < 0) continue
      if (g >= 0.31) {
        s.delete(x)
        continue
      }
      let y =
          u.water.held !== 'cap' && Math.hypot(m.x - u.water.cap.x, m.z - u.water.cap.z) <= 1.06
            ? 0.11 + (0.33 * u.water.capLeft) / (2.5 * waterUnit)
            : I3(u, m),
        M = Math.sqrt(m.volume / 1600)
      for (let w = 0; w < 2 + (x % 2); w++) {
        let v = x * 2.4 + 2.62 * w,
          S = (1.97 + 0.49 * Math.sin(v * 1.41) + 0.42 * w) * M,
          _ = 18.8,
          T = (S - 0.5 * _ * g) * g
        if (T < 0) continue
        let A = (0.09 + (1.36 + 0.4 * Math.cos(v * 0.47)) * g) * M,
          E = (0.059 + 0.015 * Math.sin(v)) * (1 - (0.62 * g) / 0.31) * M
        o.makeScale(E, E * (1 + 0.28 * Math.abs(S - _ * g)), E)
        o.setPosition(m.x + A * Math.cos(v), y + T + 0.032, -m.z + A * Math.sin(v))
        r.setMatrixAt(d++, o)
      }
    }
    r.count = d
    r.visible = d > 0
    d && (r.instanceMatrix.needsUpdate = true)
  }
}
function fw(n2) {
  return Math.abs(n2.x - locations.book.x) <= 3.35 && Math.abs(n2.z - locations.book.z) <= 2.2
}
function L3(n2, e) {
  if (fw(e)) return 1
  let t = fn(or, e)
  return Math.abs(t.x) <= 2.5 && Math.abs(t.z) <= 0.75 ? 0.014 : xn(e) ? xf(n2) + 0.012 : 0.014
}
function BI(n2, e) {
  let t = new ClayBuilder()
  t.box(15721160, 0, -0.019, 0, 2.55, 0.055, 2.1, 0.026)
  t.box(16775401, -0.015, 0.022, 0.012, 2.49, 0.046, 2.045, 0.021)
  t.box(15264728, -0.986, 0.046, 0, 0.033, 0.018, 2)
  t.box(15264728, 0.986, 0.046, 0, 0.033, 0.018, 2)
  t.box(15264728, 0, 0.046, 0.894, 2.4, 0.018, 0.033)
  let i = t.mesh('folded paper', e()),
    r = new ClayBuilder()
  r.box(9159886, 0, 0.056, 0, 2.45, 0.015, 2.02, 7e-3)
  let o = r.mesh('absorbed into paper', e(), false),
    s = gc([2.55, 0.09, 2.1]),
    a = new THREE.Group()
  a.add(i, o, s)
  let c = Li(new THREE.Group(), 'paper')
  c.add(a)
  n2.add(c)
  let l = true
  for (let u of [i, o]) {
    let f = u.raycast.bind(u)
    u.raycast = (h, d) => {
      let p = d.length
      if ((f(h, d), l))
        for (let x = d.length - 1; x >= p; x--) {
          let m = d[x].point
          fw({ x: m.x, z: -m.z }) && d.splice(x, 1)
        }
    }
  }
  return (u, f) => {
    let h = f.preview?.id === 'paper' ? f.preview : null,
      d = h?.pose ?? u.water.paper
    l = !h && u.water.paperTucked
    let p = l ? -0.785 : 0,
      x = l ? 0.38 : 0,
      m = l ? 0.048 : L3(u, d) + 0.06 + (h ? 0.42 : 0)
    a.position.set(-p, 0, x)
    let g = {
      x: d.x + p * Math.cos(d.angle) - x * Math.sin(d.angle),
      z: d.z + p * Math.sin(d.angle) + x * Math.cos(d.angle),
    }
    nt(c, g, m, d.angle)
    s.visible = !!h && !h.valid
    i.material.emissive.setHex(f.hover === 'paper' && !h ? 7682319 : 0)
    let b = 0.135 + 0.865 * Math.sqrt(Math.max(0, 1 - u.water.paperLeft / (4 * waterUnit)))
    o.scale.set(b, 1, b)
    o.position.set(-1.218 * (1 - b), 0, -0.985 * (1 - b))
  }
}
function VI(n2, e) {
  let t = new ClayBuilder()
  t.box(15515250, 0, 0, 0, 4, 0.05, 1.25, 0.022)
  for (let s = 0; s <= 20; s++) {
    let a = s % 5 === 0 ? 0.55 : s % 2 === 0 ? 0.34 : 0.23
    t.box(7819577, 1.85 - 0.185 * s, 0.028, 0.624 - a * 0.5, 0.032, 6e-3, a)
  }
  t.ring(9787683, -1.73, 0.026, -0.31, 0.119, 0.029)
  let i = Li(t.mesh('short ruler', e()), 'ruler'),
    r = new THREE.Mesh(i.geometry, e())
  r.name = 'ruler preview'
  r.material.transparent = true
  r.material.depthWrite = false
  r.renderOrder = 5
  let o = gc([4, 0.05, 1.25])
  r.add(o)
  n2.add(i, r)
  return (s, a) => {
    let c = s.water.ruler,
      l = a.preview?.id === 'ruler' ? a.preview : null,
      u = l?.pose ?? s.water.rulerPending,
      f = Qh(s) || ju(s, c)
    ;((i.visible = !l || f),
      i.material.emissive.setHex(a.hover === 'ruler' && !l ? 9851420 : 0),
      nt(i, c, (f ? 0 : L3(s, c)) + 0.025, c.angle),
      (r.visible = !!u),
      u &&
        (nt(r, u, Math.max(0.01, L3(s, u)) + (l ? 0.36 : 0.1), u.angle),
        (r.material.opacity = l ? 0.83 : 0.48),
        (o.visible = !!l && !l.valid)))
  }
}
function hw(n2, e) {
  let t = BI(n2, e),
    i = VI(n2, e)
  return (r, o) => {
    t(r, o)
    i(r, o)
  }
}
function XI(n2, e, t) {
  let i = nt(new THREE.Group(), fieldCenters[t])
  i.name = 'plot ' + (t + 1)
  n2.add(i)
  let r = new ClayBuilder()
  r.box(10051901, 0, 0.059, -0.16, 2.21, 0.133, 2.32, 0.065)
  for (let m = -1; m <= 1; m++) r.box(12220490, 0.675 * m, 0.149, -0.16, 0.578, 0.152, 2.23, 0.075)
  i.add(r.mesh('dry furrows', e()))
  let o = new ClayBuilder()
  for (let m = -1; m <= 1; m++) o.box(6832175, 0.675 * m, 0.173, -0.5, 0.585, 0.13, 1, 0.062)
  let s = o.mesh('absorbed water', e(), false)
  s.position.z = 0.925
  i.add(s)
  let a = new ClayBuilder()
  a.cylinder(16187360, 0, 0.35, 0, 0.027, 0.04, 0.7, 7)
  for (let m of [-1, 1]) {
    let g = new THREE.SphereGeometry(1, 8, 6).scale(0.097, 0.251, 0.077)
    a.add(g, m === 1 ? 16777215 : 13426133, m * 0.108, 0.32 + m * 0.038, 0, 0, 0, -m * 0.64)
  }
  let c = new ClayBuilder()
  for (let m = 0; m < 5; m++) {
    let g = m % 2 === 0 ? 1 : -1,
      b = new THREE.SphereGeometry(1, 8, 5).scale(0.065, 0.112, 0.08)
    c.add(b, g === 1 ? 16766528 : 16755484, g * 0.049, 0.68 + m * 0.075, 0, 0, 0, -g * 0.42)
  }
  let l = new ClayBuilder()
  for (let [m, g] of wf) l.ball(15645031, m, 0.241, g, 0.085, 0.047, 0.054)
  let u = l.mesh('fresh seed', e(), false)
  i.add(u)
  function f(m, g) {
    let b = m.mesh(g, e()),
      y = new THREE.InstancedMesh(b.geometry, b.material, wf.length)
    y.name = g
    y.castShadow = y.receiveShadow = true
    y.frustumCulled = false
    y.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    i.add(y)
    return y
  }
  let h = f(a, 'seedlings'),
    d = f(c, 'grain heads'),
    p = new THREE.Object3D()
  function x(m, g) {
    s.visible = m.water > 0
    s.scale.z = Math.max(0.02, 2.18 * Math.min(1, m.water / (2 * waterUnit)))
    let b = m.growth / 20 - (m.first ? 0 : 15),
      y = m.planted && b >= 0
    if (((u.visible = !y && (m.planted || m.sow > 0)), (h.visible = y), (d.visible = y && b >= 40), !y))
      return
    let M = m.growth > 0 || (g && m.water >= 2 * waterUnit),
      w = THREE.MathUtils.clamp(b / 60, 0, 1)
    h.material.color.copy(M ? GI : HI).lerp(WI, Math.max(0, 3 * w - 2))
    d.material.color.setRGB(1, 0.65 + 0.35 * w, 0.32 + 0.68 * w)
    let v = m.harvest >= 120 ? wf.length : m.harvest >= 40 ? 4 : 0
    d.count = wf.length - v
    for (let S = 0; S < wf.length; S++) {
      let [_, T] = wf[S],
        A = 0.94 + 0.06 * Math.sin(S * 4.36)
      p.position.set(_, 0.23, T)
      p.rotation.set(0, S * 0.92, M ? Math.sin(S * 2.49) * 0.09 : S % 2 === 0 ? 0.47 : -0.47)
      p.scale.set(1.08, A * (M ? 0.66 + 0.41 * w : 0.45), 1.03)
      S < v && p.scale.set(0.38, 0.12, 0.38)
      p.updateMatrix()
      h.setMatrixAt(S, p.matrix)
      S >= v && d.setMatrixAt(S - v, p.matrix)
    }
    h.instanceMatrix.needsUpdate = d.instanceMatrix.needsUpdate = true
  }
  return x
}
function dw(n2, e) {
  let t = fieldCenters.map((i, r) => XI(n2, e, r))
  return (i) =>
    t.forEach((r, o) => {
      r(i.water.plots[o], Ni(i, fieldCenters[o]) || $o(i, fieldCenters[o]))
    })
}
function qI(n2, e) {
  let t = new ClayBuilder()
  for (let s of [-1, 1]) {
    for (let a of [-1, 1]) t.box(7683366, s * 1.791, 0.182, 0.876 * a, 0.208, 0.364, 0.184, 0.053)
    t.box(9191978, 1.81 * s, 0.253, 0, 0.169, 0.118, 1.788, 0.042)
  }
  t.box(6961447, 0, 0.321, 0, 4.21, 0.134, 2.097, 0.061)
  t.box(12546115, 0, 0.406, 0, 4.4, 0.14, 2.3, 0.069)
  t.box(13732429, 0, 0.467, 0, 4.353, 0.026, 2.26, 0.012)
  t.box(11221040, 0, 0.481, 0, 4.37, 0.014, 0.796, 6e-3)
  for (let s of [-1, 1])
    (t.box(16763756, 0, 0.491, s * 0.334, 4.34, 8e-3, 0.031),
      t.box(10498347, s * 2.18, 0.343, 0, 0.04, 0.29, 0.804, 0.019),
      t.box(14193206, s * 2.197, 0.219, 0, 0.014, 0.042, 0.793))
  let i = t.mesh('feast table', e())
  n2.add(nt(i, $t))
  let r = new ClayBuilder()
  for (let [s, a] of Object.entries(mi)) {
    let c = s === 'child' ? 0.32 : 0.22
    r.cylinder(7878946, a.x, c * 0.39, -a.z, 0.181, 0.254, c * 0.79, 12)
    r.cylinder(13269312, a.x, c - 0.042, -a.z, 0.296, 0.284, 0.084, 16)
  }
  r.box(8671289, Bn.x, 0.093, -Bn.z, 0.757, 0.184, 0.437, 0.087)
  r.box(15706965, Bn.x, 0.174, -Bn.z, 0.875, 0.092, 0.533, 0.046)
  r.box(14843449, Bn.x, 0.213, -Bn.z, 0.647, 0.02, 0.458, 9e-3)
  let o = r.mesh('six stools and open seat', e())
  n2.add(o)
  return (s) => {
    let a = s.night.setup
    ;((i.visible = a > 0),
      (i.scale.y = THREE.MathUtils.smoothstep(a, 0, 100)),
      (o.visible = a > 74),
      (o.scale.y = THREE.MathUtils.smoothstep(a, 74, 111)))
  }
}
function jI(n2, e) {
  let t = new ClayBuilder(),
    i = new ClayBuilder()
  t.cylinder(7685677, 0, 0.474, 0, 0.052, 0.071, 0.94, 10)
  t.cylinder(8470568, 0, 0.124, 0, 0.148, 0.17, 0.247, 12)
  t.cylinder(8862497, 0, 1.032, 0, 0.201, 0.106, 0.073, 12)
  t.cylinder(10633760, 0, 1.475, 0, 0.112, 0.198, 0.083, 12)
  t.ring(11825975, 0, 1.542, 0, 0.067, 0.017, 0)
  i.ball(16750888, 0, 1.261, 0, 0.222, 0.236, 0.222)
  for (let u of [-0.128, 0, 0.128]) i.ring(16764770, 0, 1.261 + u, 0, 0.22 - 0.19 * Math.abs(u), 0.022)
  let r = t.mesh('festival lantern', e()),
    o = i.mesh('lantern silk', e(), false)
  o.material.emissive.setHex(16739862)
  let s = Bs(2.35, 16751155)
  s.position.y = 1.261
  r.add(o, s)
  let a = [
      { x: $t.x - 2.155, z: $t.z + 1.42 },
      { x: $t.x + 2.155, z: $t.z + 1.42 },
      { x: Lt.x - 0.91, z: Lt.z - 0.4 },
    ].map((u, f) => {
      let h = nt(r.clone(), u)
      f === 2 && h.scale.setScalar(0.73)
      n2.add(h)
      return h
    }),
    c = new ClayBuilder()
  for (let u of [-0.82, 0.94])
    (c.cylinder(16175258, u, 0.082, 0, 0.089, 0.095, 0.162, 14),
      c.cylinder(10039327, u, 0.033, 0, 0.129, 0.118, 0.06, 12),
      c.ball(16768104, u, 0.21, 0, 0.047, 0.086, 0.045))
  let l = c.mesh('two votives', e(), false)
  l.material.emissive.setHex(6496265)
  for (let u of [-0.82, 0.94]) {
    let f = Bs(0.91)
    f.position.set(u, 0.198, 0)
    l.add(f)
  }
  n2.add(nt(l, $t, Uu))
  return (u) => {
    ;(a.forEach((f, h) => {
      f.visible = u.night.setup > h * 30
    }),
      (l.visible = u.night.setup >= 140))
  }
}
function pw(n2, e, t) {
  let i = mf('plot', e()),
    r = mf('trip', e())
  i.position.y = r.position.y = t
  n2.add(i, r)
  return (o) => {
    ;((i.visible = o?.source === 'plot'), (r.visible = o?.source === 'trip'))
  }
}
function YI(n2, e) {
  let t = e(),
    i = Zr.slice(0, 6).map((l, u) => {
      let f = P_(t),
        h = nt(new THREE.Group(), l, Uu + 0.045, u * 0.11)
      h.add(f)
      n2.add(h)
      return { place: h, set: pw(h, e, 0.01) }
    }),
    r = new THREE.Group()
  r.name = 'blue-rimmed dish'
  let o = ff(e())
  r.add(o)
  let s = pw(r, e, 0.043),
    a = new ClayBuilder()
  a.ring(2525951, 0, 0.054, 0, 0.357, 0.031)
  let c = a.mesh('blue line', e(), false)
  c.material.emissive.setHex(2329343)
  r.add(c)
  n2.add(r)
  return (l, u) => {
    let f = l.night
    i.forEach(({ place: x, set: m }, g) => {
      ;((x.visible = !!f.plates[g] || f.setup >= 112 + g * 35), m(f.plates[g]))
    })
    let h = f.served >= 0 && f.taken < 0
    ;((r.visible = f.setup >= 300 || !!f.gift),
      (r.userData.pick = h ? 'gift' : void 0),
      (r.userData.anchor = h))
    let d = ns(l)
    ;(nt(r, d, d.y, -0.44 * (1 - THREE.MathUtils.smoothstep(f.offer, 0, 20))), s(f.gift))
    let p = u.hover === 'gift' ? 1 : THREE.MathUtils.clamp((l.tick - f.served) / 12, 0, 1)
    ;((c.visible = h && (u.hover === 'gift' || l.tick - f.served < 24)),
      c.geometry.setDrawRange(0, Math.floor((c.geometry.getAttribute('position').count * p) / 3) * 3),
      o.material.emissive.setHex(h && u.hover === 'gift' ? 6505235 : 0))
  }
}
function mw(n2, e) {
  let t = qI(n2, e),
    i = jI(n2, e),
    r = YI(n2, e)
  return (o, s) => {
    t(o)
    i(o)
    r(o, s)
  }
}
function buildVillage(n2) {
  let { paint: e, update: t } = Y_(),
    i = Z_(n2, e)
  C_(n2, e)
  let r = aw(n2, e),
    o = L_(n2, e),
    s = cw(n2, e),
    a = uw(n2, e),
    c = hw(n2, e),
    l = dw(n2, e),
    u = N_(n2, e),
    f = j_(n2, e),
    h = k_(n2, e),
    d = mw(n2, e),
    p = O_(n2, e),
    x = lw(n2)
  return {
    paint: e,
    update(m, g) {
      t(m)
      i(m)
      r(m, g)
      o(m, g)
      s(m, g)
      a(m, g)
      c(m, g)
      l(m)
      u(m)
      f(m, g)
      h(m, g)
      d(m, g)
      p(m)
      x(m, g)
    },
  }
}
function keepsakeLens(aspect) {
  const width = Math.max(0.28, aspect)
  return xc({ x: xr.x, z: xr.z - 0.639 }, 0.823, Math.max(2.66, 3.15 / width), -6, 11, 33)
}
function endOfTable(child, aspect) {
  const w = Math.max(0.28, aspect),
    tight = cl(1.22 - w, 0, 0.61)
  const shift = 0.203 * tight
  return xc(
    { x: child.x + 0.336 - 0.809 * shift, z: child.z + 0.249 - 0.588 * shift },
    0.714 - 0.084 * tight,
    1.42 * Math.max(1, 0.87 / w),
    36,
    6 + tight * 10,
    50,
  )
}
function z3(n2, m, y, p = 1.777778) {
  const w = n2.night,
    r = w.reviewLength - 80,
    f = tl(w),
    e = (t) => Math.max(1, t / Math.max(0.28, p)),
    c = xc(El(f, Ls, 0.4), 0.78, 3.66 * e(0.816), 7, 38, 39),
    l = keepsakeLens(p),
    g = xc(El(Ls, $t, 0.48), 0.65, 5.72 * e(0.988), 5, 38, 42),
    x = endOfTable(n2.people.child, p),
    i = { ...m, yaw: c.yaw + qg(m.yaw - c.yaw) },
    h = [
      [0, i],
      [33, c],
      [52, { ...c, yaw: -4, pitch: 30, zoom: 3.25 * e(0.83) }],
    ]
  if (
    (w.reviewLength >= 200 &&
      h.push(
        [84, { ...l, pitch: 16, yaw: 7, zoom: l.zoom * 1.128 }],
        [109, l],
        [115, { ...l, yaw: -7 }],
      ),
    w.reviewLength === 300)
  ) {
    const t = w.story === 'water',
      s = t ? n2.water.cap : n2.lamps[n2.lamps.length - 1],
      a = t ? fieldCenters[1] : n2.lamps[0]
    if (s && a) {
      const o = Math.hypot(s.x - a.x, s.z - a.z)
      h.push(
        [135, xc(El(xr, s, 0.38), 0.74, 9.3 * e(1.09), 5, 55, 39)],
        [158, xc(El(s, a, 0.34), 0.45, Math.max(6, o * 1.46) * e(1.08), t ? 8 : 23, 40)],
        [201, xc(El(s, a, 0.68), 0.48, Math.max(6.2, o * 1.34) * e(1.08), t ? -15 : 12, 30)],
        [222, xc(El(El(s, a, 0.64), $t, 0.48), 0.72, 10.9 * e(1.09), 2, 53, 42)],
      )
    }
  }
  h.push([r + 25, g], [r + 70, x], [r + 80, x])
  for (let t = 1; t < h.length; t++) {
    if (y > h[t][0]) continue
    const s = KI(h, t, y)
    if (t === 1 && Math.abs(c.yaw - i.yaw) > 74) {
      const a = THREE.MathUtils.clamp(y / 33, 0, 1),
        o = 0.228,
        u = a < o ? (a * a) / (2 * o) : a > 1 - o ? 1 - o - ((1 - a) * (1 - a)) / (2 * o) : a - o * 0.5
      s.yaw = i.yaw + (c.yaw - i.yaw) * (u / (1 - o))
    }
    s.yaw = qg(s.yaw)
    return s
  }
  return x
}
function KI(n2, e, t) {
  let [i, r] = n2[e - 1],
    [o, s] = n2[e],
    a = o - i,
    c = Math.max(0, Math.min(1, (t - i) / a)),
    l = 1 - c
  function u(f) {
    function h(d) {
      if (d === 0 || d === n2.length - 1) return 0
      let [p, x] = n2[d - 1],
        [m, g] = n2[d],
        [b, y] = n2[d + 1],
        M = (f(g) - f(x)) / (m - p),
        w = (f(y) - f(g)) / (b - m)
      if (M * w <= 0) return 0
      let v = (m - p) / (b - p)
      return 3 / ((2 - v) / M + (1 + v) / w)
    }
    return (
      f(r) * l * l * (1 + 2 * c) + f(s) * c * c * (3 - 2 * c) + a * c * l * (l * h(e - 1) - c * h(e))
    )
  }
  return {
    focus: { x: u((f) => f.focus.x), z: u((f) => f.focus.z) },
    y: u((f) => f.y),
    zoom: Math.exp(u((f) => Math.log(f.zoom))),
    yaw: u((f) => f.yaw),
    pitch: u((f) => f.pitch),
    fov: u((f) => f.fov),
  }
}
function $I(n2, e) {
  let t = n2.water,
    i = e.pose,
    r = e.id,
    s =
      {
        pencil: [4, 0.55],
        eraser: [0.8, 0.7],
        cookie: [0.32, 0.26],
        paper: [1.275, 1.05],
        ruler: [2, 0.625],
      }[r] ?? (da(r) ? [1.18, 1.12] : void 0),
    a = { shape: s, conflict: '', step: '' }
  if (r === 'cup') {
    let c = Qe(i, t.cap) <= 1.06,
      l = fieldCenters.findIndex((f) => Math.abs(f.x - i.x) <= 1.14 && Math.abs(f.z - i.z) <= 1.42),
      u = fn(or, i)
    a.base = m1(i)
    a.surface = c ? 0.5 : l !== -1 ? 0.27 : 0.061
    a.aim = JI(i)
      ? c
        ? t.capLeft >= 2.5 * waterUnit
          ? '瓶盖已满'
          : '瓶盖'
        : l !== -1
          ? t.plots[l].water >= 2 * waterUnit
            ? '田已浇透'
            : '田畦'
          : Math.abs(u.x) <= 1.5 && Math.abs(u.z) <= 0.75
            ? '浅滩'
            : xn(i)
              ? '水沟'
              : '桌面'
      : '桌外'
  }
  if (e.valid)
    if (r === 'pencil' && e.bridge) {
      let c = e.bridge,
        l = _t(i, 0.25)
      if (c.stable || xn(l, 0.32) || (c.near > 0 && c.far > 0)) {
        let u = (f, h) => (i5(i, h, f) ? 'ok' : f + ct >= 0.4 ? 'weak' : 'short')
        a.bank = [u(c.near, 0), u(c.far, 1)]
        a.step = c.cart
          ? '两端稳了'
          : c.stable
            ? c.reason === '入口高差过大'
              ? '桥头有台阶'
              : c.reason
            : a.bank[0] === 'ok'
              ? '对岸没搭稳'
              : a.bank[1] === 'ok'
                ? '近岸没搭稳'
                : a.bank.includes('weak')
                  ? '支撑面太小'
                  : '两头没搭稳'
      }
    } else if (r === 'ruler') {
      let c = fn(or, i)
      ju(n2, i)
        ? (a.step = '两端稳了')
        : Math.abs(c.x) < 1.5 && Math.abs(c.z) < 0.95 && (a.step = '尺端没搭稳')
    } else
      r === 'eraser' && xn(i)
        ? (a.step = '会沉入水中')
        : r === 'eraser' && e.bridge?.supported && (a.step = '垫稳了')
  else {
    let c = s
      ? !k3(i, ...s)
      : !k3(
          { ...i, ...a.base, angle: 0 },
          r === 'cup' ? 1.7 : r === 'cap' ? 1.03 : 0,
          r === 'cup' ? 1.7 : r === 'cap' ? 1.03 : 0,
        )
    r === 'cookie' && e.giftIndex === -1
      ? (a.conflict = '已被村民拿走')
      : c
        ? (a.conflict = '伸出桌沿了')
        : r === 'cookie' && xn(i, 0.32)
          ? (a.conflict = '饼干会落水')
          : r === 'cup'
            ? (a.conflict = '杯底放不下')
            : r === 'cap' && xn(i, 0.91)
              ? (a.conflict = '这里是水面')
              : r === 'sun'
                ? (a.conflict = '光落不到这里')
                : da(r)
                  ? (a.conflict = '地基或门前太挤')
                  : s &&
                      r !== 'cookie' &&
                      r !== 'paper' &&
                      Object.values(n2.people).some((l) => {
                        let u = fn(i, l)
                        return r === 'ruler'
                          ? Math.abs(u.x) <= 2.1 && Math.abs(u.z) <= 0.72
                          : Math.hypot(
                              Math.max(0, Math.abs(u.x) - s[0]),
                              Math.max(0, Math.abs(u.z) - s[1]),
                            ) < 0.21
                      })
                    ? (a.conflict = '有人经过')
                    : (a.conflict = '这里放不下')
  }
  return a
}
function eveningEcho(L) {
  const r = new THREE.Group()
  r.visible = false
  L.add(r)
  const x = 16761179,
    v = 8645119
  function w(t, i, s, e) {
    const m = new THREE.MeshStandardMaterial({
        vertexColors: true,
        emissive: s,
        emissiveIntensity: e,
        roughness: 0.39,
        transparent: true,
        depthWrite: false,
      }),
      l = t.mesh(i, m, false)
    l.raycast = () => {}
    l.receiveShadow = false
    r.add(l)
    return l
  }
  const M = new ClayBuilder(),
    y = new THREE.SphereGeometry(0.113, 18, 14),
    h = y.attributes.position
  for (let t = 0; t < h.count; t++) {
    const i = h.getY(t) / 0.113,
      s = Math.max(0, i),
      e = 1 - 0.72 * s
    h.setXYZ(t, h.getX(t) * e, 0.118 * i + 0.108 * s * s, h.getZ(t) * e)
  }
  y.computeVertexNormals()
  M.add(y, 5623807)
  M.ball(14680047, -0.044, 0.028, 0.085, 0.021, 0.034, 0.017)
  const P = w(M, 'dew on the furrow', 3385545, 0.83)
  function W() {
    const t = new ClayBuilder(),
      i = [
        [0, 0.204],
        [0.049, 0.052],
        [0.158, 0],
        [0.049, -0.041],
        [0, -0.192],
        [-0.041, -0.041],
        [-0.158, 0],
        [-0.041, 0.052],
      ]
    t.add(
      new THREE.ExtrudeGeometry(new THREE.Shape(i.map((s) => new THREE.Vector2(...s))), {
        depth: 0.023,
        steps: 1,
        bevelSize: 0.014,
        bevelThickness: 8e-3,
        bevelSegments: 1,
      }),
      16768882,
    )
    t.ball(16775109, 0, 0, 0.024, 0.062, 0.074, 0.026)
    return w(t, 'light passed from lamp to lamp', 16764762, 1.68)
  }
  const j = W(),
    d = Bs(1.16, x)
  r.add(d)
  const q = [0, 1].map((t) => {
      const i = new ClayBuilder()
      i.add(new THREE.TorusGeometry(1, 0.021, 5, 50), 10223601, 0, 0, 0, Math.PI / 2)
      return w(i, 'echo on the water ' + t, v, 0.83)
    }),
    X = [0, 1, 2].map(() => {
      const t = Bs(1.48, x)
      r.add(t)
      return t
    })
  let z = false
  return (t, i, s) => {
    const e = t.night.story === 'water',
      m =
        t.night.reviewLength === 300 &&
        s >= 141 &&
        s < 222 &&
        !document.body.classList.contains('still') &&
        (e || t.lamps.length)
    if (((r.visible = !!m), z && (!e || !m))) {
      for (const a of i) a.material.color.setHex(16766853)
      z = false
    }
    if (!m) return
    z = e
    const l = e ? t.water.cap : t.lamps[t.lamps.length - 1],
      I = e ? fieldCenters[1] : t.lamps[0],
      S = e ? 1 : Math.max(1, t.lamps.length - 1)
    function H(a, n2) {
      const o = THREE.MathUtils.clamp(a, 0, 1),
        c = o * S,
        f = Math.min(S - 1, Math.floor(c)),
        u = c - f,
        g = e ? l : t.lamps[t.lamps.length - 1 - f] || l,
        E = e ? I : t.lamps[t.lamps.length - 2 - f] || I,
        k = Math.sin(Math.PI * u),
        Y = g.x + (E.x - g.x) * u,
        Z = g.z + (E.z - g.z) * u,
        C = e ? 0.366 - 0.192 * u + 0.527 * k : 1.09 + 0.298 * k
      n2.position.set(Y, C, -Z + (e ? 0.107 : 0.035) * k)
    }
    const p = (s - 148) / 56,
      B = cl(s, 142, 151) * (1 - cl(s, 202, 210)),
      b = e ? P : j
    P.visible = e
    j.visible = !e
    H(p, b)
    b.scale.setScalar(B * (e ? 0.94 : 0.89))
    b.rotation.z = e ? -0.47 * Math.cos(p * Math.PI) : 0.13 * Math.sin(p * Math.PI * 4)
    b.rotation.x = e ? 0 : -0.49
    d.position.copy(b.position)
    d.material.color.setHex(e ? v : x)
    d.material.opacity = B * (e ? 0.56 : 0.78)
    for (const [a, n2] of i.entries()) {
      const o = p - a * 0.014
      if (((n2.visible = o >= 0 && o <= 1 && a % 2 === 0), !n2.visible)) continue
      H(o, n2)
      e && n2.material.color.setHex(v)
      const c = a / i.length
      n2.material.opacity = 0.82 * (1 - c) * Math.min(1, Math.sin(o * Math.PI) * 7)
      n2.scale.setScalar((e ? 0.305 : 0.44) * (1 - c * 0.57))
    }
    for (let a = 0; a < q.length; a++) {
      const n2 = q[a],
        o = s < 176,
        c = (s - (o ? 141 : 201) - 5 * a) / 16
      if (((n2.visible = e && c > 0 && c < 1), !n2.visible)) continue
      const f = o ? l : I
      n2.position.set(f.x, o ? 0.209 : 0.117, -f.z)
      n2.scale.setScalar((o ? 0.66 : 0.78) * (0.13 + 0.87 * c))
      n2.material.opacity = 0.77 * Math.sin(c * Math.PI)
    }
    for (const [a, n2] of X.entries()) {
      const o = t.lamps[a]
      if (((n2.visible = !!o && !e), !n2.visible)) continue
      n2.position.set(o.x, 0.826, -o.z)
      const c = 1 - Math.abs(p - (1 - a / S)) / 0.256
      n2.material.opacity = Math.max(0, c) * 0.86
    }
  }
}
function createTableEffects(n2) {
  const echo = eveningEcho(n2)
  let e = new THREE.Group()
  n2.add(e)
  let t = new THREE.MeshStandardMaterial({
      color: 16766086,
      emissive: 16746536,
      emissiveIntensity: 0.68,
      roughness: 0.73,
      transparent: true,
      depthWrite: false,
    }),
    i = new THREE.SphereGeometry(1, 22, 14)
  function r(u, f, h, d, p, x, m) {
    let g = new THREE.Mesh(i, t)
    g.position.set(p, x, m)
    g.scale.set(f, h, d)
    u.add(g)
    return g
  }
  r(e, 0.345, 0.11, 0.365, 0, 0, 0.072)
  r(e, 0.244, 0.1, 0.327, 7e-3, -0.027, 0.34).rotation.x = 0.15
  let o = []
  for (let u = 0; u < 4; u++) {
    let f = [0.31, 0.4, 0.45, 0.38][u],
      h = new THREE.Group(),
      d = 0.075 + u * 2e-3
    e.add(h)
    h.position.set((u - 1.5) * 0.152, -0.01, -0.121)
    h.rotation.y = (1.5 - u) * 0.13
    r(h, d, 0.075, f * 0.39, 0, 0, -f * 0.23)
    let p = r(h, d * 0.94, 0.073, f * 0.33, 0, 0.035, -f * 0.71)
    p.rotation.x = 0.3
    o.push(h)
  }
  let s = new THREE.Group()
  e.add(s)
  s.position.set(0.233, -0.013, 0.17)
  s.rotation.y = -0.76
  r(s, 0.118, 0.103, 0.223, 0, 0, -0.085)
  r(s, 0.093, 0.092, 0.169, -0.04, 0.068, -0.313).rotation.set(0.38, 0.34, 0)
  let a = Bs(1.56, 16759628)
  e.add(a)
  let c = Array.from({ length: 18 }, () => {
      let u = Bs(0.17, 16766853)
      n2.add(u)
      return u
    }),
    l = (u, f, h, d, p = d) => {
      for (let x = 0; x < c.length; x++) {
        let m = c[x],
          g = h - x * 0.016
        if (((m.visible = g >= 0 && g <= 1), !m.visible)) continue
        let b = Math.sin(Math.PI * g)
        m.position.set(u.x + (f.x - u.x) * g, d + (p - d) * g + 0.223 * b, -(u.z + (f.z - u.z) * g))
        m.material.opacity = (1 - x / c.length) * Math.min(1, b * 6)
        m.scale.setScalar(
          (p - d > 0.01 ? (x === 0 ? 0.18 : 0.093) : x === 0 ? 0.4 : 0.22) * (1 - (x / c.length) * 0.5),
        )
      }
    }
  return (u) => {
    let f = u.night,
      h = f.review
    if (((e.visible = h >= 0 && h < 60), e.visible)) {
      let d = ns(u),
        p = Id(h / 24),
        x = Id(h / 14) * Id((60 - h) / 13)
      e.position.set(d.x, d.y - 0.094 - 0.26 * (1 - p), -d.z + 0.27 * (1 - p))
      e.rotation.y = -0.23 * (1 - p) - 0.16
      e.rotation.x = 0.12 * (1 - p)
      e.scale.setScalar(0.77 + 0.23 * p)
      t.opacity = 0.91 * x
      a.material.opacity = 0.44 * x
      for (let [m, g] of o.entries()) g.rotation.x = 0.14 + 0.22 * Id((h - m * 2) / 29)
      s.rotation.x = 0.16 + 0.26 * p
    }
    if (h >= 7 && h <= 57) {
      let d = ns(u)
      l(
        { x: d.x + 0.38, z: d.z - 0.34 },
        { x: d.x - 0.34, z: d.z + 0.01 },
        (h - 7) / 40,
        d.y + 0.04,
        d.y + 0.18,
      )
    } else if (f.reviewLength >= 200 && h >= 74 && h <= 119)
      l(
        { x: xr.x - 0.49, z: xr.z - 0.741 },
        { x: xr.x + 0.57, z: xr.z - 0.741 },
        (h - 74) / 35,
        0.72,
        0.806,
      )
    else if (f.reviewLength === 300 && h >= 148 && h < 220)
      f.story === 'water'
        ? l(u.water.cap, fieldCenters[1], (h - 148) / 56, 0.49, 0.27)
        : u.lamps.length && l(u.lamps[u.lamps.length - 1], u.lamps[0], (h - 148) / 56, 0.99)
    else for (let d of c) d.visible = false
    echo(u, c, h)
  }
}
function Cl(n2, e) {
  return e === null
    ? true
    : Array.isArray(e)
      ? Array.isArray(n2) && n2.length >= e.length && e.every((t, i) => Cl(n2[i], t))
      : typeof e == 'object'
        ? !n2 || typeof n2 != 'object' || Array.isArray(n2)
          ? false
          : Object.entries(e).every(([t, i]) => Object.hasOwn(n2, t) && Cl(n2[t], i))
        : typeof n2 == typeof e && (typeof n2 != 'number' || Number.isFinite(n2))
}
function yw(n2) {
  let e = n2.night,
    t = n2.hazard,
    i = n2.water,
    r = n2.runtime.town
  if (
    !Vi(n2.tick, 0, 1e9) ||
    !bc(n2.cart.driver) ||
    !bc(n2.runtime.farm.carrier) ||
    !pi.every((s) => n2.people[s].id === s) ||
    t.victims.some((s) => !bc(s.id)) ||
    t.remembered.some((s) => !bc(s)) ||
    (t.helper !== null && !bc(t.helper)) ||
    (t.target !== null && !bc(t.target)) ||
    (n2.pending &&
      (!['pencil', 'eraser'].includes(n2.pending.id) ||
        !Number.isFinite(n2.pending.pose.x + n2.pending.pose.z + n2.pending.pose.angle))) ||
    !Vi(n2.eaten, 0, 6) ||
    !Vi(n2.stock, 0, 1e7) ||
    !Vi(n2.aid, 0, 1e7) ||
    !Vi(n2.cart.food, 0, 6) ||
    n2.gifts.length !== n2.runtime.giftIds.length ||
    n2.lamps.length > 3 ||
    n2.lamps.some((s) => !Number.isFinite(s.x + s.z)) ||
    i.held !== null ||
    i.tilting ||
    !Vi(i.cupLeft, 0, 8 * waterUnit) ||
    !Vi(i.capLeft, 0, 2.5 * waterUnit) ||
    !Vi(i.paperLeft, 0, 4 * waterUnit) ||
    !Vi(i.bowl, 0, waterUnit) ||
    i.plots.length !== 2 ||
    i.channel.length !== 60 ||
    i.plots.some((s) => !Vi(s.water, 0, 2 * waterUnit)) ||
    i.channel.some((s) => !Vi(s, 0, 8 * waterUnit))
  )
    return false
  for (let s of [...i.priorSuns, i.sun])
    if (s && (!Vi(s.until - n2.tick, 0, 400) || !Number.isFinite(s.at.x + s.at.z))) return false
  let o = [
    ...r.food,
    ...e.plates,
    e.gift,
    ...e.couriers.map((s) => s.food),
    r.sites.granary.sack,
  ].filter((s) => s != null)
  if (
    o.length !== r.serial ||
    r.food.length !== n2.stock ||
    new Set(o.map((s) => s.id)).size !== o.length ||
    o.some((s) => !Vi(s.id, 1, r.serial) || !['plot', 'trip'].includes(s.source)) ||
    e.plates.length !== 6 ||
    e.homes.length !== 3 ||
    new Set(e.couriers.map((s) => s.id)).size !== e.couriers.length ||
    new Set(e.couriers.map((s) => s.target)).size !== e.couriers.length
  )
    return false
  for (let s of e.couriers)
    if (
      !bc(s.id) ||
      !Vi(s.target, 0, 6) ||
      (s.target === 6 ? e.gift : e.plates[s.target]) ||
      !['out', 'pick', 'back', 'set'].includes(s.phase) ||
      !!s.food != (s.phase === 'back' || s.phase === 'set') ||
      (['out', 'back'].includes(s.phase) && !r.paths[s.id]?.length)
    )
      return false
  return !(
    (e.served >= 0 && (!e.gift || !e.plates.every(Boolean) || e.invited < 0)) ||
    (e.taken >= 0 && (e.served < 0 || e.taken < e.served)) ||
    (e.review >= 0 && (e.taken < 0 || e.review >= e.reviewLength))
  )
}
function bw(n2) {
  let e = n2.night
  return n2.hazard.victims.some((t) => t.stage === 'water' || t.stage === 'climb')
    ? '岸边还有人在等接应。'
    : n2.pending || n2.water.rulerPending
      ? '等人和车离开，再挪动支撑。按 Esc 可以撤销。'
      : e.review >= 0
        ? '回顾停在刚才的画面。'
        : e.taken >= 0
          ? '你已接过小碟，晚饭还在继续。'
          : e.served >= 0
            ? '满碟已递到桌边。'
            : e.gift
              ? '第七份已经装好。'
              : e.couriers.some((t) => t.target === 6 && t.food)
                ? '最后一份菜还在路上。'
                : e.setup > 0
                  ? '桌上已经摆好 ' + e.plates.filter(Boolean).length + ' 盘。'
                  : e.invited >= 0
                    ? '月亮信挂在灯绳上。'
                    : n2.cart.food
                      ? '车上还载着 ' + n2.cart.food + ' 份粮。'
                      : '村庄停在第 ' +
                        Math.floor(n2.tick / 1200) +
                        ' 分 ' +
                        Math.floor((n2.tick / 20) % 60) +
                        ' 秒。'
}
export {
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
  keepsakeLens,
  ns,
  updateActorProps,
  updateClay,
  yw,
  z3,
  zP,
}

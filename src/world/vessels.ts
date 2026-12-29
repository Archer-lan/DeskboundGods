import * as T from 'three'
import type { Point, Pose, State, UiFrame } from '../contract'
import { U } from '../hydro'
import { local } from '../sim/geometry'
import { at, Clay, interactive, TAU, type Paint } from './clay'
import { outline } from './tools'

const top = 3.8,
  base = 0.19,
  inner = 1.558
const turquoise = 0x25b7ce
const slices = 32

// Compute the liquid plane that reaches the low lip at this fill level.
// The inside of the cup is cylindrical. A chord dx at z holds a column of
// depth max(0, height - tan(theta)*(R-z)). Only the drawing uses this fit.
function pourSlope(fill: number) {
  const h = top - base
  const desired = Math.PI * inner * inner * h * fill * 0.875
  let lo = 0,
    hi = 7
  for (let i = 0; i < 12; i++) {
    const slope = (lo + hi) * 0.5
    let volume = 0
    for (let j = 0; j < slices; j++) {
      const z = inner * ((2 * j + 1) / slices - 1)
      const depth = h - slope * (inner - z)
      if (depth > 0) volume += (depth * Math.sqrt(inner * inner - z * z) * 4 * inner) / slices
    }
    if (volume > desired) lo = slope
    else hi = slope
  }
  return (lo + hi) * 0.5
}

function freeSurface(paint: Paint) {
  const g = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array((slices + 1) * 6), 3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position', pos)
  const ix: number[] = []
  for (let i = 0; i < slices * 2; i += 2) ix.push(i, i + 2, i + 1, i + 1, i + 2, i + 3)
  g.setIndex(ix)
  const m = paint()
  m.vertexColors = false
  m.color.setHex(turquoise)
  m.roughness = 0.19
  m.side = T.DoubleSide
  const mesh = new T.Mesh(g, m)
  mesh.name = 'cup · free surface'
  mesh.frustumCulled = false
  let last = -1,
    angle = 0
  const update = (amount: number, pressure: number) => {
    const fill = amount / (8 * U)
    if (amount !== last) {
      angle = Math.atan(pourSlope(fill))
      last = amount
    }
    const a = angle * pressure
    const slope = Math.tan(a)
    const high = base + (top - base) * T.MathUtils.lerp(0.875 * fill, 1, pressure)
    const from = slope > 0 ? Math.max(-inner, inner - (high - base) / slope) : -inner
    for (let j = 0; j <= slices; j++) {
      const z = T.MathUtils.lerp(from, inner, j / slices)
      const x = Math.sqrt(Math.max(0, inner * inner - z * z))
      const y = high - (inner - z) * slope
      pos.setXYZ(2 * j, -x, y, z)
      pos.setXYZ(2 * j + 1, x, y, z)
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
    g.computeBoundingSphere()
    mesh.visible = amount > 0
    return { angle: a, high }
  }
  return { mesh, update }
}

// The spout, not the centre of the cup, stays over the cursor. Raise the
// underside clear of roofs when tipping back across the village.
function lipHeight(p: Pose, angle: number, s: State) {
  const c = Math.cos(angle),
    z = top * Math.sin(angle) + 1.65 * c
  let clearance = 0
  const occupied = s.night.homes.slice()
  for (const site of [s.night.granary, s.night.station])
    if (site.progress >= 900) occupied.push(site.pose)
  for (const home of occupied) {
    const q = local(p, home)
    const dx = Math.abs(q.x + 0.37) - 3.75
    const dz = Math.abs(q.z - z) - (1.74 * c + 1.72)
    const overlap = Math.max(dx, dz)
    clearance = Math.max(clearance, 1 - T.MathUtils.smoothstep(overlap, 0, 1.05))
  }
  return T.MathUtils.lerp(1.61 + 2.8 * c, 3.17 + top * c, clearance)
}

function vessel(scene: T.Scene, paint: Paint) {
  const cup = new Clay()
  const cream = 0xfff5dd
  cup.cylinder(cream, 0, 0.095, 0, 1.727, 1.65, 0.19, 36)
  cup.add(new T.LatheGeometry([new T.Vector2(1.73, 0.12), new T.Vector2(1.76, 3.8)], 40), cream)
  cup.add(new T.LatheGeometry([new T.Vector2(inner, 3.8), new T.Vector2(inner, 0.18)], 40), 0xeee1cf)
  for (let i = 0; i < 3; i++) {
    const y = 0.47 + i * 1.18
    cup.add(new T.LatheGeometry([new T.Vector2(1.772, y), new T.Vector2(1.778, y + 0.44)], 40), 0x6594c4)
  }
  cup.ring(cream, 0, top, 0, 1.66, 0.122)
  cup.add(new T.TorusGeometry(0.99, 0.24, 8, 20, Math.PI).rotateZ(Math.PI / 2), cream, -1.68, 2.03, 0)
  // A narrow glazed panel makes even the last two bowls readable at 38°.
  cup.box(0xefebd9, 0, 1.98, 1.767, 0.293, 3.44, 0.078, 0.039)
  cup.box(0x417587, 0, 1.98, 1.803, 0.19, 3.23, 0.036, 0.017)
  const wall = cup.mesh('striped cup', paint())
  const water = freeSurface(paint)
  const indicator = new Clay()
  indicator.box(0x64e9ef, 0, 0.5, 0, 0.148, 1, 0.031, 0.015)
  const line = indicator.mesh('cup · waterline', paint(), false)
  line.position.set(0, 0.39, 1.819)
  line.material.emissive.setHex(0x125c6b)
  const ring = new Clay()
  ring.ring(0xc9ffff, 0, 0, 0, 1, 0.046)
  const ripple = ring.mesh('cup · ripple', paint(), false)
  const bead = new Clay()
  bead.ball(turquoise, 0, 0, 0, 0.108, 0.165, 0.107)
  const drop = bead.mesh('cup · lip', paint(), false)
  drop.position.set(0, 3.648, 1.795)
  const dew = new Clay()
  for (const [x, y] of [
    [-0.38, 0.36],
    [0.55, 0.63],
    [-0.64, 0.89],
    [0.34, 1.12],
  ]) {
    dew.ball(0x74deea, x, y, Math.sqrt(1.77 ** 2 - x * x), 0.074, 0.106, 0.062)
  }
  const condensation = dew.mesh('condensation', paint(), false)
  const group = interactive(new T.Group(), 'cup')
  // Keep the anchor at mid-height, including a full grasp on a 4:3 display.
  const body = new T.Group()
  body.position.y = -1.98
  body.add(wall, water.mesh, line, ripple, drop, condensation)
  group.add(body)
  const footprint = Array.from({ length: 65 }, (_, i) => {
    const a = (i * TAU) / 64
    return new T.Vector3(1.72 * Math.cos(a), 0, 1.72 * Math.sin(a))
  })
  const invalid = new T.Line(
    new T.BufferGeometry().setFromPoints(footprint),
    new T.LineDashedMaterial({ color: 0xff7140, dashSize: 0.23, gapSize: 0.14 }),
  )
  invalid.computeLineDistances()
  invalid.name = 'cup · blocked footprint'
  scene.add(group, invalid)

  const marker = new Clay()
  marker.ball(0x37848b, 0, 0, 0, 0.165, 0.017, 0.165)
  marker.ring(0xbefaee, 0, 0.01, 0, 0.185, 0.023)
  const aim = marker.mesh('lip landing', paint(), false)
  scene.add(aim)
  const origin = new T.Vector3()
  return (s: State, ui: UiFrame) => {
    const w = s.water
    const drag = ui.preview?.id === 'cup' ? ui.preview : null
    const pressure = drag ? w.tilt / 8 : 0
    const { angle, high } = water.update(w.cupLeft, pressure)
    invalid.visible = !!drag && !drag.valid && !w.tilting
    wall.material.emissive.setHex(ui.hover === 'cup' && !drag ? 0x874828 : 0)
    group.rotation.set(angle, drag?.pose.angle ?? w.cup.angle, 0, 'YXZ')
    const height = lipHeight(drag?.pose ?? { ...w.aim, angle: 0 }, angle, s)
    if (drag) {
      origin.set(0, top - 1.98, 1.65).applyQuaternion(group.quaternion)
      group.position.set(drag.pose.x, height, -drag.pose.z).sub(origin)
      invalid.position.set(group.position.x, 0.051, group.position.z)
    } else group.position.set(w.cup.x, 1.98, -w.cup.z)
    line.visible = w.cupLeft > 0
    line.scale.y = Math.max(0.014, (3.16 * w.cupLeft) / (8 * U))
    drop.visible = w.cupLeft > 0 && pressure === 0
    condensation.visible = w.refill && !drag
    condensation.position.y = 0.15 - 0.14 * Math.sin(s.tick * 0.15)
    const age = s.tick - w.ripple
    ripple.visible = age >= 0 && age < 18 && w.cupLeft > 0 && pressure === 0
    ripple.scale.setScalar(0.1 + 1.4 * T.MathUtils.clamp(age / 18, 0, 1))
    ripple.position.y = high + 0.018
    aim.visible = !!drag
    if (drag) at(aim, drag.pose, surfaceAt(s, drag.pose))
    return height
  }
}

function cap(scene: T.Scene, paint: Paint) {
  const c = new Clay()
  const profile = [
    [0, 0],
    [1.01, 0],
    [1.064, 0.047],
    [1.067, 0.415],
    [0.94, 0.425],
    [0.906, 0.088],
    [0, 0.088],
  ]
  c.add(
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      36,
    ),
    0x4c77ae,
  )
  c.ring(0x89bceb, 0, 0.418, 0, 1, 0.069)
  for (let i = 0; i < 24; i++) {
    const a = (TAU * i) / 24
    c.box(0x6c9ecb, 1.063 * Math.sin(a), 0.221, 1.063 * Math.cos(a), 0.093, 0.276, 0.04, 0.018, 0, a)
  }
  const shell = c.mesh('bottle cap', paint())
  const fluid = new Clay()
  fluid.cylinder(turquoise, 0, 0, 0, 0.926, 0.919, 0.012, 36)
  fluid.ring(0x94f1e2, 0, 0.006, 0, 0.869, 0.029)
  fluid.ball(0xc5fff5, -0.36, 0.008, -0.265, 0.26, 0.013, 0.046)
  const water = fluid.mesh('cap · waterline', paint(), false)
  const holder = new T.Group()
  const invalid = outline([2.12, 0.47, 2.12])
  invalid.position.y = 0.235
  holder.add(shell, water, invalid)
  const pick = interactive(new T.Group(), 'cap')
  holder.position.set(-0.63, -0.25, 0)
  pick.add(holder)
  scene.add(pick)
  return (s: State, ui: UiFrame) => {
    const drag = ui.preview?.id === 'cap' ? ui.preview : null
    const p = drag?.pose ?? s.water.cap
    pick.position.set(p.x + 0.63, drag ? 0.78 : 0.25, -p.z)
    shell.material.emissive.setHex(ui.hover === 'cap' && !drag ? 0x78432a : 0)
    invalid.visible = !!drag && !drag.valid
    water.visible = s.water.capLeft > 0
    water.position.y = 0.095 + (0.33 * s.water.capLeft) / (2.5 * U)
  }
}

function surfaceAt(s: State, p: Point) {
  const c = s.water.cap
  if (Math.hypot(c.x - p.x, c.z - p.z) < 1.07) return 0.5
  if (p.x >= -7.6 && p.x <= -2.9 && Math.abs(p.z - 0.5) <= 1.25) return 0.27
  return 0.061
}

export function vessels(scene: T.Scene, paint: Paint) {
  const mug = vessel(scene, paint)
  const lid = cap(scene, paint)
  const water = new Clay()
  water.cylinder(0x30c4da, 0, 0, 0, 0.107, 0.099, 0.9, 12)
  water.ball(0x30c4da, 0, 0, 0, 0.111, 0.5, 0.111)
  water.ball(0xadfffc, -0.035, 0.13, 0.097, 0.027, 0.19, 0.021)
  const bead = water.mesh('falling water', paint(), false)
  const jet = bead.geometry
  const free = new Clay()
  free.ball(0x30c4da, 0, 0, 0, 0.158, 0.5, 0.158)
  free.ball(0xadfffc, -0.054, 0.133, 0.135, 0.034, 0.143, 0.019)
  const loose = free.mesh('airborne water', bead.material, false).geometry
  const drops = [bead, ...Array.from({ length: 4 }, () => bead.clone())]
  const releaseAt = new WeakMap<object, number>()
  scene.add(...drops)
  return (s: State, ui: UiFrame) => {
    const height = mug(s, ui)
    lid(s, ui)
    drops.forEach((o, i) => {
      const d = s.water.drops[i]
      o.visible = !!d
      if (!d) return
      if (!releaseAt.has(d)) releaseAt.set(d, height)
      const start = releaseAt.get(d)!,
        floor = surfaceAt(s, d.at),
        t = (5 - d.left) / 5
      const hi = start - (start - floor) * t,
        lo = hi - (start - floor) / 5
      const width = Math.sqrt(Math.min(1, d.amount / 1600))
      // Releasing the cup breaks the stream into beads. Nothing leaves the
      // airtime queue early, including water seen just after a restore.
      const pouring = s.water.tilting && s.water.held === 'cup'
      o.geometry = pouring ? jet : loose
      at(o, d.at, (hi + lo) / 2)
      o.scale.set(width, Math.max(0.13, (pouring ? 1.16 : 0.624) * (hi - lo) * width), width)
    })
  }
}

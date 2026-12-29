import * as T from 'three'
import type { State, UiFrame } from '../contract'
import { homePose, type BuildingId, type Facility } from '../night'
import { at, Clay, TAU, type Paint } from './clay'
import { cottage } from './scenery'
import { halo } from './evening'
import { outline } from './tools'

const sides = [-1, 1]
function plan(station: boolean, paint: Paint) {
  const c = new Clay()
  for (const side of sides) {
    c.cylinder(0xac6034, 0.835 * side, 0.226, 1.17, 0.074, 0.088, 0.46, 10)
    c.ring(0xf9d186, 0.835 * side, 0.361, 1.17, 0.079, 0.018)
    c.box(0xffe7ba, side * 1.18, 0.018, 0, 0.071, 0.035, 2.4)
    c.box(0xffe7ba, side * 0.994, 0.018, 1.17, 0.37, 0.035, 0.072)
  }
  c.box(0xffe7ba, 0, 0.018, -1.17, 2.4, 0.035, 0.071)
  if (station)
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24
      c.box(0xfff4d4, 1.13 * Math.sin(a), 0.016, 1.13 * Math.cos(a), 0.195, 0.025, 0.06, 0, a)
    }
  return c.mesh('foundations · test entrance', paint(), false)
}

export function bundle(paint: Paint) {
  const wood = new Clay()
  for (let i = 0; i < 3; i++) {
    wood.box(
      i === 1 ? 0xbc713b : 0xdd9d55,
      0,
      0.069 + i * 0.115,
      0,
      0.94 - i * 0.033,
      0.118,
      0.29,
      0.024,
      0,
      i * 0.033,
    )
  }
  for (const side of sides) wood.box(0x794632, side * 0.258, 0.19, 0, 0.047, 0.371, 0.333, 0.022)
  return wood.mesh('timber', paint())
}

function buildParts(kind: Facility, mat: T.MeshStandardMaterial) {
  const depot = kind === 'station'
  const frame = 0x82422b
  const pedestal = new Clay()
  pedestal.box(0xa97552, 0, 0.085, 0, 2.42, 0.174, 2.35, 0.078)
  pedestal.box(0xd79559, 0, 0.196, 0, 2.39, 0.086, 2.35, 0.032)
  pedestal.box(0xd4ad7d, 0, 0.074, 1.3, depot ? 1.54 : 1.01, 0.15, 0.52, 0.051)
  for (const x of sides)
    for (const z of sides) {
      pedestal.box(0x957159, x * 1.024, 0.184, z * 0.962, 0.295, 0.283, 0.282, 0.043)
    }
  const poles = new Clay()
  for (const x of sides)
    for (const z of sides) {
      poles.box(frame, x * 1.024, 0.738, z * 0.962, 0.198, 1.47, 0.204, 0.047)
      poles.box(0xc58551, x * 1.024, 0.25, z * 0.962, 0.23, 0.082, 0.24, 0.032)
    }
  for (const sign of sides) poles.box(0x995636, 0, 1.378, sign * 0.962, 2.345, 0.206, 0.232, 0.054)
  const walls = new Clay()
  const fill = depot ? 0xffe9c6 : 0xdca262
  const h = depot ? 0.81 : 1.3
  for (const sign of sides) {
    walls.box(fill, sign * 1.012, h / 2, 0, 0.153, h, 1.88, 0.055)
    const room = depot ? 0.199 : 0.5
    walls.box(fill, sign * (0.99 - room * 0.5), 0.65, 0.954, room, 1.3, 0.146, 0.044)
  }
  walls.box(fill, 0, 0.65, -0.954, 2.05, 1.3, 0.15, 0.051)
  if (depot) {
    // Open front, a wheel on the side wall, and room for a cart to turn.
    for (const side of sides) {
      walls.ring(0x6e422b, 1.12 * side, 0.63, 0.07, 0.411, 0.074, 0, TAU / 4)
      for (let i = 0; i < 4; i++)
        walls.box(0x88522f, 1.12 * side, 0.63, 0.07, 0.057, 0.804, 0.053, 0.019, (i * TAU) / 8)
      walls.cylinder(0xe59e52, 1.12 * side, 0.63, 0.07, 0.121, 0.13, 0.12, 12, 0, 0, TAU / 4)
      walls.box(frame, 0.906 * side, 0.68, 0.977, 0.141, 1.38, 0.202, 0.048)
    }
    walls.box(0xe0af64, 0, 0.256, -0.626, 1.53, 0.512, 0.436, 0.057)
    walls.box(0xc67842, 0, 0.506, -0.621, 1.66, 0.105, 0.5, 0.041)
  } else {
    walls.box(0x764531, 0, 0.656, 0.94, 0.978, 1.28, 0.12, 0.044)
    walls.box(0xa96338, 0, 0.65, 1.008, 0.851, 1.19, 0.069, 0.033)
    for (const sign of sides) {
      walls.box(0x783621, 0, 0.64, 1.073, 0.077, 1.32, 0.065, 0.026, 0, 0, sign * 0.583)
      walls.box(0xa3552e, sign * 1.11, 0.66, 0, 0.069, 0.096, 2.035, 0.028)
      // Wheat remains legible from either side after the doorway is rotated.
      walls.cylinder(0x753f2a, sign * 1.15, 0.709, 0, 0.462, 0.462, 0.082, 20, 0, 0, TAU / 4)
      walls.cylinder(0x567044, sign * 1.2, 0.709, 0, 0.397, 0.397, 0.035, 20, 0, 0, TAU / 4)
      walls.box(0xeeb743, sign * 1.23, 0.665, 0, 0.042, 0.625, 0.041, 0.016)
      for (let j = 0; j < 3; j++)
        for (const k of sides) {
          walls.box(
            0xffcf54,
            sign * 1.235,
            0.556 + j * 0.139,
            k * 0.09,
            0.054,
            0.194,
            0.089,
            0.024,
            k * 0.934,
          )
        }
      walls.ball(0xffe9a4, sign * 1.236, 0.976, 0, 0.034, 0.076, 0.05)
      walls.ball(0xf0c67c, 0.795 * sign, 0.27, 1.168, 0.244, 0.29, 0.217)
      walls.ring(0x8d4a28, 0.795 * sign, 0.52, 1.168, 0.113, 0.023)
      walls.cylinder(0xe0b56c, 0.795 * sign, 0.581, 1.168, 0.14, 0.096, 0.093, 10)
    }
  }
  const roof = new Clay()
  const glaze = depot ? 0x367f81 : 0xdd7630
  const peak = new T.Shape([new T.Vector2(-1.15, 0), new T.Vector2(1.15, 0), new T.Vector2(0, 0.619)])
  roof.add(new T.ExtrudeGeometry(peak, { depth: 2.03, bevelEnabled: false }), 0xffdeaa, 0, -0.028, -1.02)
  for (const side of sides) {
    roof.box(
      depot ? 0x225059 : 0xaa4d24,
      0.655 * side,
      0.221,
      0,
      1.527,
      0.157,
      2.59,
      0.077,
      0,
      0,
      -0.48 * side,
    )
    for (let i = -2; i <= 2; i++) {
      roof.box(glaze, 0.676 * side, 0.299, 0.504 * i, 1.509, 0.175, 0.536, 0.086, 0, 0, -0.48 * side)
    }
  }
  roof.box(depot ? 0x438f88 : 0xfaab44, 0, 0.645, 0, 0.308, 0.252, 2.59, 0.117)
  if (depot) {
    roof.ring(0x723e28, 0, 0.146, 1.142, 0.243, 0.039, 0)
    for (let i = 0; i < 3; i++)
      roof.box(0x804628, 0, 0.146, 1.144, 0.449, 0.028, 0.042, 0.013, 0, 0, (i * TAU) / 6)
    roof.ball(0xe79134, 0, 0.146, 1.146, 0.068)
  } else {
    // A wheat emblem distinguishes the store from the family's red roofs.
    roof.box(0x814326, 0, 0.182, 1.104, 0.031, 0.548, 0.041)
    for (let i = 0; i < 5; i++) {
      const side = i % 2 === 0 ? 1 : -1
      roof.box(
        0xb65e19,
        0.052 * side,
        0.05 + i * 0.073,
        1.122,
        0.073,
        0.154,
        0.053,
        0.026,
        0,
        0,
        -side * 0.67,
      )
    }
  }
  const base = pedestal.mesh(kind + ' · base', mat)
  const frameMesh = poles.mesh(kind + ' · posts', mat)
  const panels = walls.mesh(kind + ' · walls', mat)
  const top = roof.mesh(kind + ' · roof', mat)
  frameMesh.position.y = panels.position.y = 0.236
  top.position.y = 1.638
  return [base, frameMesh, panels, top]
}

function doorway(id: BuildingId) {
  const d = new Clay()
  const x = id.startsWith('house') ? -0.41 : 0
  const w = id === 'station' ? 1.56 : 0.91
  d.box(0xffcf78, 0, 0.024, 0, 2.42, 0.047, 2.42, 0.02)
  d.box(0xffe2a2, x, 0.039, 1.568, w, 0.059, 0.684, 0.027)
  for (const z of [1.35, 1.57, 1.79]) d.box(0xcb8043, x, 0.075, z, w, 0.018, 0.029)
  if (id === 'station')
    for (let i = -6; i <= 6; i++) {
      const a = i * 0.23
      d.box(0xffd292, 1.16 * Math.sin(a), 0.02, 1.42 + 1.16 * Math.cos(a), 0.18, 0.027, 0.043, 0, 0, a)
    }
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.77,
    depthWrite: false,
  })
  return d.mesh('doorstep preview', mat, false)
}

function movable(scene: T.Scene, id: BuildingId, parts: ReturnType<Clay['mesh']>[], paint: Paint) {
  const anchor = new T.Group(),
    root = new T.Group()
  const mat = parts[0].material
  anchor.name = id
  root.position.y = -1.13
  root.add(...parts)
  anchor.add(root)
  scene.add(anchor)
  // Night window; tapping swings the shutters out for a moment.
  const cottage = id.startsWith('house')
  const bg = new Clay()
  if (cottage) {
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        bg.box(0xffc057, 0.57 + x * 0.139, 0.96 + y * 0.173, 1.258, 0.193, 0.253, 0.015)
      }
  } else {
    bg.ball(0xffc053, 0.762, 1.384, 1.114, 0.112, 0.151, 0.124)
  }
  const glow = bg.mesh(id + ' · window', paint(), false)
  const haze = halo(1.36)
  haze.position.set(cottage ? 0.57 : 0.762, cottage ? 0.96 : 1.38, 1.39)
  root.add(glow, haze)
  const shutters: T.Group[] = []
  if (cottage)
    for (const sign of sides) {
      const hinge = new T.Group(),
        shutter = new Clay()
      shutter.box(0x98502f, sign * 0.116, 0, 0, 0.231, 0.662, 0.072, 0.035)
      for (const y of [-0.214, 0.214])
        shutter.box(0xcf8448, sign * 0.116, y, 0.051, 0.248, 0.06, 0.077, 0.024)
      hinge.add(shutter.mesh('shutter', mat))
      hinge.position.set(0.57 + sign * 0.321, 0.96, 1.25)
      shutters.push(hinge)
      root.add(hinge)
    }
  const ghost = new T.Group(),
    surface = paint()
  surface.transparent = true
  surface.opacity = 0.412
  surface.depthWrite = false
  for (const p of parts) {
    const m = new T.Mesh(p.geometry, surface)
    m.position.copy(p.position)
    m.position.y += 0.34
    m.renderOrder = 4
    ghost.add(m)
  }
  const conflict = outline([2.42, 0.083, 2.42])
  conflict.position.y = 0.071
  ghost.add(doorway(id), conflict)
  ghost.name = id + ' · move'
  scene.add(ghost)

  return (s: State, ui: UiFrame, complete: boolean) => {
    const p = homePose(s.night, id)
    at(anchor, p, 1.13, p.angle)
    anchor.userData.pick = complete ? id : undefined
    anchor.userData.anchor = complete
    anchor.visible = complete || parts.some((v) => v.visible)
    glow.visible = haze.visible = complete && !s.on
    glow.material.emissive.setHex(0xef8f24)
    const age = s.tick - s.night.tapTick
    const tap = s.night.tapped === id && age >= 0 && age < 40 ? Math.sin((age * Math.PI) / 40) : 0
    shutters.forEach((o, i) => {
      o.rotation.y = (i ? 1 : -1) * (0.08 + tap * 1.4)
    })
    mat.emissive.setHex(ui.hover === id && !ui.preview ? 0x714121 : tap > 0 ? 0x663815 : 0)
    const drag = ui.preview?.id === id ? ui.preview : null
    ghost.visible = !!drag
    if (!drag) return
    at(ghost, drag.pose, 0.031, drag.pose.angle)
    conflict.visible = !drag.valid
    surface.emissive.setHex(drag.valid ? 0x3e2414 : 0x862313)
  }
}

function facility(scene: T.Scene, id: Facility, paint: Paint, timber: ReturnType<Clay['mesh']>) {
  const chalk = plan(id === 'station', paint)
  scene.add(chalk)
  const parts = buildParts(id, paint())
  const pose = movable(scene, id, parts, paint)
  const pads = new Clay()
  for (const x of sides)
    for (const z of sides) pads.cylinder(0xb88657, x * 1.018, 0.053, z * 0.967, 0.163, 0.201, 0.106, 12)
  const footing = pads.mesh(id + ' · marked post feet', paint())
  const waiting = Array.from({ length: 4 }, () => timber.clone())
  scene.add(footing, ...waiting)
  return (s: State, ui: UiFrame) => {
    const site = s.night[id],
      p = site.pose,
      t = site.progress
    const complete = site.done >= 0
    chalk.visible = site.start >= 0 && !complete
    at(chalk, p, 0, p.angle)
    chalk.material.emissive.setHex(site.blocked ? 0x8d1c0b : 0)
    footing.visible = t > 360 && t < 900 && !complete
    at(footing, p, 0, p.angle)
    footing.scale.y = T.MathUtils.smoothstep(t, 360, 600)
    let used = 0
    const starts = [600, 900, 1200, 1500, 1700]
    for (let i = 0; i < parts.length; i++) {
      const v = parts[i]
      const f = T.MathUtils.clamp((t - starts[i]) / (starts[i + 1] - starts[i]), 0, 1)
      v.visible = complete || (f > 0 && site.materials > i)
      v.scale.y = complete ? 1 : Math.max(0.047, f)
      if (v.visible) used++
    }
    waiting.forEach((stack, i) => {
      stack.visible = site.materials - used > i && !complete
      if (!stack.visible) return
      const d = id === 'granary' ? -1.47 : 1.47
      const x = d * Math.cos(p.angle),
        z = d * Math.sin(p.angle)
      at(stack, { x: p.x + x, z: p.z + z }, 0.018 + i * 0.369, p.angle + Math.PI / 2)
    })
    pose(s, ui, complete)
  }
}

export function buildings(scene: T.Scene, paint: Paint) {
  const source = bundle(paint)
  const depot = facility(scene, 'station', paint, source),
    store = facility(scene, 'granary', paint, source)
  const homes = (['house0', 'house1', 'house2'] as const).map((id) =>
    movable(scene, id, [cottage(paint)], paint),
  )
  const stock = Array.from({ length: 8 }, (_, i) => {
    const block = source.clone()
    block.position.set(
      -0.8 + (i % 2 ? 1 : -1) * 0.496,
      0.029 + Math.floor(i / 4) * 0.362,
      -1.59 + (Math.floor(i / 2) % 2 ? 1 : -1) * 0.19,
    )
    scene.add(block)
    return block
  })
  return (s: State, ui: UiFrame) => {
    const sites = s.runtime.town.sites
    const used =
      s.night.granary.materials +
      s.night.station.materials +
      Number(sites.granary.journey >= 80) +
      Number(sites.station.journey >= 80)
    stock.forEach((b, i) => {
      b.visible = i < 8 - used
    })
    homes.forEach((show) => show(s, ui, true))
    store(s, ui)
    depot(s, ui)
  }
}

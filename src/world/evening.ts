import * as T from 'three'
import { at, Clay, TAU, type Paint } from './clay'
import { crescent } from './menu'
import type { State, UiFrame } from '../contract'
import { MURAL } from '../night'

// A local glow for small sources that remain visible from the whole-desk
// camera. It does not affect reachability, crops or effective road lighting.
let fade: T.DataTexture | undefined
export function halo(size: number, color = 0xffb64b) {
  if (!fade) {
    const n = 48,
      bytes = new Uint8Array(n * n * 4)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const j = (y * n + x) * 4
        const r = Math.hypot((x + 0.5) / n - 0.5, (y + 0.5) / n - 0.5) * 2
        bytes[j] = bytes[j + 1] = bytes[j + 2] = 255
        bytes[j + 3] = Math.floor(218 * Math.pow(Math.max(0, 1 - r), 2.4))
      }
    fade = new T.DataTexture(bytes, n, n)
    fade.magFilter = fade.minFilter = T.LinearFilter
    fade.needsUpdate = true
  }
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      color,
      map: fade,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  )
  sprite.scale.setScalar(size)
  sprite.name = 'lamplight'
  sprite.raycast = () => {}
  return sprite
}

export function invitation(pull: T.Object3D, paint: Paint) {
  const tag = new T.Group()
  const cord = new Clay()
  cord.cylinder(0xd0a36d, -0.31, -0.045, 0, 0.036, 0.036, 0.65, 9, 0, 0, -1.27)
  cord.ring(0xf5ac3d, -0.64, -0.072, 0, 0.096, 0.025, 0)
  tag.add(cord.mesh('brass knot', paint()))
  const card = new Clay()
  const sheet = new T.Shape()
  sheet.moveTo(-0.52, -0.62)
  sheet.lineTo(0.52, -0.62)
  sheet.quadraticCurveTo(0.59, -0.62, 0.59, -0.55)
  sheet.lineTo(0.59, 0.37)
  sheet.lineTo(0.32, 0.67)
  sheet.lineTo(-0.32, 0.67)
  sheet.lineTo(-0.59, 0.37)
  sheet.lineTo(-0.59, -0.55)
  sheet.quadraticCurveTo(-0.59, -0.62, -0.52, -0.62)
  const cut = crescent(0.366).getPoints(24)
  const origin = new T.Vector2()
  cut.forEach((p) => {
    p.y += 0.12
    p.rotateAround(origin, -0.91)
  })
  sheet.holes = [new T.Path(cut)]
  const g = new T.ExtrudeGeometry(sheet, {
    depth: 0.047,
    bevelSize: 0.014,
    bevelThickness: 0.014,
    bevelSegments: 1,
  })
  card.add(g, 0xffe4af)
  const sky = new T.Shape()
  sky.absarc(0, 0, 0.429, 0, TAU, false)
  sky.holes = [new T.Path(cut)]
  card.add(new T.ShapeGeometry(sky), 0x304768, 0, 0, 0.064)
  card.box(0xd76134, 0, -0.528, 0.062, 1.1, 0.069, 0.032, 0.015)
  card.ring(0xbf7b39, 0, 0.505, 0.076, 0.068, 0.019, 0)
  for (const [x, y] of [
    [0.345, 0.19],
    [-0.359, -0.251],
    [0.067, 0.304],
  ])
    card.ball(0xed8f36, x, y, 0.071, 0.044)
  const paper = card.mesh('moon invitation', paint())
  paper.position.set(-0.648, -0.54, 0.248)
  paper.rotation.x = -0.465
  const glow = new Clay()
  glow.add(new T.ShapeGeometry(new T.Shape(cut)), 0xffb540)
  const moon = glow.mesh('lit crescent', paint(), false)
  moon.material.side = T.DoubleSide
  moon.material.emissive.setHex(0xffcb4e)
  moon.position.z = 0.04
  paper.add(moon)
  tag.add(paper)
  pull.add(tag)
  return (s: State, ui: UiFrame) => {
    const n = s.night
    tag.visible = n.invited >= 0
    if (!tag.visible) return
    const t = Math.max(0, s.tick - n.invited) / 20
    const hover = ui.hover === 'switch'
    tag.rotation.z = (n.served >= 0 ? 0.13 : -0.07) + 0.23 * Math.sin(6 * t) * Math.exp(-t)
    tag.rotation.y = 0.14 + (hover ? 0.34 : 0) + 0.67 * Math.exp(-1.9 * t)
    paper.material.emissive.setHex(hover ? 0x8e4d16 : s.on ? 0 : 0x51301b)
  }
}

// Both motifs are sculpted on a slab. Only the episode chosen for the
// current game is shown, even when both types of food reached the table.
export function mural(scene: T.Scene, paint: Paint) {
  const panel = new T.Group()
  // Mount the tablet above the rear edge of the altar. Leave the full
  // footprint of the public basket clear on its left.
  at(panel, { x: MURAL.x, z: MURAL.z - 0.475 }, 0.827)
  panel.scale.set(0.9, 0.82, 1)
  const slab = new Clay()
  slab.box(0x904e34, 0, 0, 0, 1.67, 1.06, 0.202, 0.086)
  slab.box(0xe6b67c, 0, 0.02, 0.092, 1.52, 0.914, 0.078, 0.039)
  slab.box(0x795041, 0, -0.59, 0, 1.13, 0.2, 0.27, 0.052)
  for (const x of [-0.65, 0.65]) for (const y of [-0.33, 0.33]) slab.ball(0xb37046, x, y, 0.134, 0.046)
  // The open palm is common to both reliefs.
  slab.ball(0xa3482d, -0.431, -0.117, 0.15, 0.152, 0.124, 0.024)
  for (let i = -2; i <= 2; i++) {
    const h = 0.176 - 0.021 * Math.abs(i)
    slab.box(0xad502d, -0.431 + i * 0.062, 0.016, 0.152, 0.052, h, 0.033, 0.016, 0, 0, -i * 0.15)
  }
  slab.box(0xac4a2a, -0.258, -0.093, 0.15, 0.112, 0.059, 0.034, 0.016, 0, 0, 0.54)
  panel.add(slab.mesh('wall of memory', paint()))
  const water = new Clay()
  water.ball(0x288b9e, -0.077, 0.086, 0.149, 0.109, 0.104, 0.032)
  water.cylinder(0x288b9e, -0.077, 0.19, 0.151, 0, 0.104, 0.19, 14)
  water.box(0x296d98, 0.04, -0.16, 0.148, 0.36, 0.088, 0.047, 0.023)
  for (let i = 0; i < 3; i++) {
    const x = 0.295 + i * 0.112,
      h = [0.154, 0.267, 0.21][i]
    water.box(0x658639, x, h * 0.5 - 0.151, 0.147, 0.032, h, 0.041, 0.015)
    for (const sign of [-1, 1])
      water.box(
        0x668045,
        x + sign * 0.038,
        h - 0.18,
        0.152,
        0.051,
        0.136,
        0.043,
        0.02,
        0,
        0,
        -sign * 0.6,
      )
    water.ball(0xd58825, x, h - 0.08, 0.155, 0.042, 0.082, 0.026)
  }
  const wet = water.mesh('memory · irrigation', paint())
  const lamps = new Clay()
  lamps.cylinder(0x426375, -0.066, 0.186, 0.154, 0.097, 0.18, 0.159, 12)
  lamps.ball(0xffdf65, -0.066, 0.104, 0.158, 0.135, 0.056, 0.04)
  for (let i = 0; i < 3; i++) {
    const x = 0.124 + i * 0.179,
      y = -0.051 - i * 0.032
    lamps.box(0x764335, x, y - 0.074, 0.158, 0.027, 0.176, 0.03)
    lamps.ball(0xffe785, x, y + 0.022, 0.154, 0.063, 0.082, 0.039)
    lamps.cylinder(0xa75125, x, y + 0.103, 0.154, 0.02, 0.086, 0.075, 10)
  }
  const lit = lamps.mesh('memory · the village lamps', paint())
  panel.add(wet, lit)
  scene.add(panel)
  return (s: State) => {
    const n = s.night
    panel.visible = !!n.story
    wet.visible = n.story === 'water'
    lit.visible = n.story === 'lamp'
    const emphasis = n.review >= 60 && n.review < 120
    wet.material.emissive.setHex(emphasis ? 0x13424e : 0)
    lit.material.emissive.setHex(emphasis ? 0x84420a : 0)
  }
}

import * as T from 'three'
import type { Pose, State, UiFrame } from '../contract'
import { evaluate, toolHeights, coords, wet } from '../sim/geometry'
import { at, Clay, interactive, type Paint } from './clay'

function pencil(paint: Paint) {
  const c = new Clay()
  // 8 H full length. The usable 6.5 H flat runs from -3 to +3.5.
  const section = new T.Shape(
    [
      [-0.45, 0.15],
      [0.45, 0.15],
      [0.55, 0],
      [0.45, -0.15],
      [-0.45, -0.15],
      [-0.55, 0],
    ].map(([x, y]) => new T.Vector2(x, y)),
  )
  c.add(
    new T.ExtrudeGeometry(section, { depth: 6.5, bevelEnabled: false }).rotateY(Math.PI / 2),
    0xffbe18,
    -3,
  )
  const tip = (start: number, len: number, r1: number, r2: number, color: number) => {
    const part = new T.CylinderGeometry(r1, r2, len, 12).scale(0.147, 1, 0.535).rotateZ(Math.PI / 2)
    c.add(part, color, start + len / 2)
  }
  tip(-4, 0.27, 0, 0.27, 0x3a333e)
  tip(-3.73, 0.73, 0.27, 1, 0xf8d19a)
  c.box(0xc0c2c8, 3.625, 0, 0, 0.25, 0.3, 1.1, 0.066)
  for (const x of [3.55, 3.7]) c.box(0xe9e6df, x, 0, 0, 0.036, 0.311, 1.117, 0.016)
  c.box(0xf27578, 3.87, 0, 0, 0.26, 0.3, 1.095, 0.09)
  return interactive(c.mesh('yellow pencil', paint()), 'pencil')
}

function eraser(paint: Paint) {
  const c = new Clay()
  c.box(0xf77878, 0, 0, 0, 1.6, 0.2, 1.4, 0.094)
  c.box(0xffecce, -0.26, 0, 0, 0.59, 0.208, 1.406, 0.075)
  c.box(0x59a69b, -0.28, 0, 0, 0.29, 0.212, 1.411, 0.058)
  return interactive(c.mesh('eraser', paint()), 'eraser')
}

function biscuit(paint: Paint) {
  const c = new Clay()
  c.cylinder(0xca6e2d, 0, -0.026, 0, 0.306, 0.312, 0.097, 14)
  c.cylinder(0xffbf59, 0, 0.035, 0, 0.295, 0.321, 0.079, 14)
  for (const [x, z, r] of [
    [0.025, 0.04, 0.044],
    [-0.16, 0.104, 0.055],
    [0.17, -0.06, 0.046],
    [-0.08, -0.13, 0.043],
    [0.066, 0.17, 0.036],
  ])
    c.ball(0x7c422c, x, 0.079, z, r, 0.027, r)
  const o = c.mesh('biscuit edge', paint())
  o.material.emissive.setHex(0x492009)
  o.scale.set(2.75, 2.4, 2.55)
  at(o, { x: 13.85, z: 7.5 }, 1.58)
  o.rotation.z = 0.24
  return interactive(o, 'cookie')
}

const sizes = { pencil: [8, 0.3, 1.1], eraser: [1.6, 0.2, 1.4], cookie: [0.64, 0.15, 0.54] }
type Holdable = keyof typeof sizes
export function outline([w, h, d]: number[]) {
  const g = new T.EdgesGeometry(new T.BoxGeometry(w + 0.05, h + 0.04, d + 0.05))
  const lines = new T.LineSegments(
    g,
    new T.LineDashedMaterial({
      color: 0xff6338,
      dashSize: 0.13,
      gapSize: 0.075,
      depthTest: false,
      transparent: true,
      opacity: 0.98,
    }),
  )
  lines.computeLineDistances()
  lines.name = 'conflict'
  lines.renderOrder = 12
  return lines
}

function groundY(s: State, p: Pose | { x: number; z: number }) {
  if (wet(p)) return -0.32
  const q = coords(p)
  if (Math.abs(q.z) <= 2.2) {
    if (q.x >= 3.15 && q.x <= 4.5) return -s.runtime.roadRise - (s.seed === 'support' ? 0.2 : 0)
    if (q.x >= 9.5 && q.x <= 10.85) return -s.runtime.roadRise
  }
  return 0.012
}

export function tools(scene: T.Scene, paint: Paint) {
  const models = { pencil: pencil(paint), eraser: eraser(paint), cookie: biscuit(paint) }
  const ghosts = new Map<Holdable, ReturnType<Clay['mesh']>>()
  for (const id of ['pencil', 'eraser', 'cookie'] as const) {
    const model = models[id]
    const mat = paint()
    mat.transparent = true
    mat.opacity = 0.75
    mat.depthWrite = false
    const ghost = new T.Mesh(model.geometry, mat)
    ghost.renderOrder = 6
    ghost.add(outline(sizes[id]))
    ghost.name = id + ' preview'
    ghosts.set(id, ghost)
    scene.add(model, ghost)
  }
  const crumbs: ReturnType<Clay['mesh']>[] = []

  return (s: State, ui: UiFrame) => {
    const drag = ui.preview
    const preview = drag ?? (s.pending && { ...s.pending, valid: true })
    for (const id of ['pencil', 'eraser'] as const) {
      const o = models[id],
        p = s[id],
        h = toolHeights(s, id)
      at(o, p, h.bottom + sizes[id][1] / 2, p.angle)
      o.rotation.set(0, p.angle, h.tilt, 'YXZ')
      const supporting = id === 'pencil' ? s.bridge.stable : s.bridge.supported
      o.visible = drag?.id !== id || supporting
      o.material.emissive.setHex(ui.hover === id && !drag ? 0x985521 : 0)
    }
    const taking = drag?.id === 'cookie'
    models.cookie.visible = !taking || drag.giftIndex !== undefined
    models.cookie.material.emissive.setHex(
      ui.hover === 'cookie' && ui.hoverGift === undefined ? 0xb0702c : 0x492009,
    )
    while (crumbs.length < s.gifts.length) {
      const o = new T.Mesh(models.cookie.geometry, paint())
      o.name = 'relief biscuit'
      o.userData = { pick: 'cookie', giftIndex: crumbs.length }
      o.castShadow = true
      scene.add(o)
      crumbs.push(o)
    }
    crumbs.forEach((o, i) => {
      const gift = s.gifts[i]
      o.visible = !!gift && !(taking && drag.giftIndex === i)
      if (!o.visible) return
      at(o, gift, groundY(s, gift) + 0.08)
      o.material.emissive.setHex(ui.hoverGift === i ? 0x9c5725 : 0x301704)
    })
    ghosts.forEach((o) => {
      o.visible = false
    })
    if (!preview) return
    const { id, pose, valid } = preview
    if (id !== 'pencil' && id !== 'eraser' && id !== 'cookie') return
    const o = ghosts.get(id)!
    o.visible = true
    o.children[0].visible = !valid
    o.material.opacity = drag ? 0.83 : 0.47
    o.material.emissive.setHex(valid ? 0x4a2d10 : 0x8d2617)
    let floor = groundY(s, pose)
    if (id === 'pencil') {
      const bridge = drag?.bridge ?? evaluate(s, pose, s.eraser)
      if (bridge.stable) floor = -s.runtime.roadRise
    }
    at(o, pose, Math.max(0.03, floor + sizes[id][1] / 2) + (drag?.id === id ? 0.26 : 0.07), pose.angle)
  }
}

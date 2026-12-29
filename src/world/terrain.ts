import * as T from 'three'
import { along, LAND, ROAD_ANGLE, type State } from '../contract'
import { at, Clay, TAU, type Paint } from './clay'

function channel(withSeats: boolean) {
  const edge: T.Vector2[] = []
  function pt(s: number, t: number) {
    const p = along(s, t)
    edge.push(new T.Vector2(p.x, p.z))
  }
  function corner(cx: number, cz: number, q: number) {
    for (let i = 0; i <= 8; i++) {
      const a = ((q + i / 8) * TAU) / 4
      pt(cx + 1.3 * Math.cos(a), cz + 1.3 * Math.sin(a))
    }
  }
  corner(8.2, -2.2, -1)
  if (withSeats) {
    pt(10.85, -2.2)
    pt(10.85, 2.2)
  }
  corner(8.2, 2.2, 0)
  corner(5.8, 2.2, 1)
  if (withSeats) {
    pt(3.15, 2.2)
    pt(3.15, -2.2)
  }
  corner(5.8, -2.2, 2)
  return edge
}

function tabletop(scene: T.Scene, paint: Paint) {
  const { width, depth } = LAND,
    a = width / 2,
    b = depth / 2,
    r = 0.95
  const desk = new T.Shape()
  desk.moveTo(-a + r, -b)
  desk.lineTo(a - r, -b)
  desk.quadraticCurveTo(a, -b, a, -b + r)
  desk.lineTo(a, b - r)
  desk.quadraticCurveTo(a, b, a - r, b)
  desk.lineTo(-a + r, b)
  desk.quadraticCurveTo(-a, b, -a, b - r)
  desk.lineTo(-a, -b + r)
  desk.quadraticCurveTo(-a, -b, -a + r, -b)
  desk.holes.push(new T.Path(channel(true)))

  const wood = new Clay()
  wood.add(
    new T.ExtrudeGeometry(desk, { depth: 0.6, bevelEnabled: false }).rotateX(-Math.PI / 2),
    0xd69b62,
    0,
    -0.6,
  )
  wood.box(0x925637, 0, -1.09, 0, width - 0.04, 0.98, depth - 0.04, 0.35)
  wood.box(0x6a392b, 0, -1.6, 0, width - 0.36, 0.46, depth - 0.36, 0.2)
  scene.add(wood.mesh('desk', paint('wood'), false))

  const glass = new Clay()
  const outline = channel(false)
  glass.add(new T.ShapeGeometry(new T.Shape(outline)).rotateX(-Math.PI / 2), 0x25b7ce, 0, -0.32)
  const middle = along(7)
  const rim = new T.Shape(outline)
  rim.holes.push(
    new T.Path(outline.map((p) => p.clone().lerp(new T.Vector2(middle.x, middle.z), 0.031))),
  )
  glass.add(new T.ShapeGeometry(rim).rotateX(-Math.PI / 2), 0x9aeeee, 0, -0.314)
  for (const [s, t, w] of [
    [5.55, 0.7, 0.44],
    [5.98, 0.95, 0.24],
    [6.9, -2.55, 0.68],
    [7.35, -2.25, 0.31],
    [8.3, 1.4, 0.32],
    [6.95, 2.81, 0.48],
    [8.58, -0.6, 0.21],
    [5.84, -1.65, 0.4],
  ]) {
    const p = along(s, t)
    glass.ball(0xb1f0e8, p.x, -0.316, -p.z, w, 0.012, 0.055)
  }
  const waterMat = paint()
  waterMat.roughness = 0.25
  waterMat.transparent = true
  waterMat.opacity = 0.78
  waterMat.depthWrite = false
  scene.add(glass.mesh('channel · static water', waterMat, false))
}

export function terrain(scene: T.Scene, paint: Paint) {
  tabletop(scene, paint)
  const clay = paint()
  const road = new Clay()
  for (const [a, b] of [
    [0.4, 3.15],
    [10.85, 17.9],
  ]) {
    road.box(0xecc387, (a + b) * 0.5, -0.021, 0, b - a, 0.062, 1.79, 0.03)
    for (const z of [-0.29, 0.29]) {
      road.box(0xb9814c, (a + b) * 0.5, 0.012, z, b - a, 0.009, 0.083)
      for (let x = a + 0.19; x < b - 0.1; x += 0.51) road.box(0x96613f, x, 0.018, z, 0.23, 0.009, 0.088)
    }
    for (let k = 0; k < (b - a) * 4; k++) {
      const x = a + 0.09 + k * 0.24,
        z = (0.86 + 0.1 * Math.cos(k * 4.3)) * (k % 2 ? -1 : 1)
      if (x > b) break
      road.ball(k % 3 === 0 ? 0xc68848 : 0xeac185, x, 0.007, z, 0.08 + 0.05 * Math.sin(k), 0.026, 0.055)
    }
  }
  // A visible shelf on either bank, independent of the usable road.
  function shelf(s: number) {
    const parts = new Clay()
    parts.box(0xb88d68, 0, -0.31, 0, 1.35, 0.54, 4.4, 0.034)
    parts.box(0xd9b68a, 0, -0.025, 0, 1.33, 0.05, 4.39, 0.022)
    for (const z of [-1.75, -1.22, 1.22, 1.75]) {
      parts.box(0xb1845e, 0, 0.002, z, 1.28, 0.006, 0.03)
    }
    const block = parts.mesh(s < 7 ? 'near support' : 'far support', clay, false)
    scene.add(at(block, along(s), -0.26, ROAD_ANGLE))
    return block
  }
  const near = shelf(3.825)
  const far = shelf(10.175)
  // Crumbs remain behind the broken tracks.
  for (const [s, t, r] of [
    [11.32, 0.89, 0.1],
    [12.36, 0.68, 0.08],
    [12.5, 0.86, 0.14],
    [15, -0.87, 0.13],
    [14.88, -0.78, 0.08],
    [16.2, 0.81, 0.13],
    [16.48, 0.95, 0.07],
    [17.35, -0.67, 0.12],
  ]) {
    road.ball(0xffbc4a, s, r * 0.65, -t, r, r * 0.8, r)
  }
  scene.add(at(road.mesh('grain road · tracks', clay, false), LAND.village, 0, ROAD_ANGLE))
  return (s: State) => {
    far.position.y = -s.runtime.roadRise
    near.position.y = far.position.y - (s.seed === 'support' ? 0.2 : 0)
  }
}

import * as T from 'three'
import { along, ROAD_ANGLE, type Point, type Pose, type State, type UiFrame } from '../contract'
import { axis, ground, lit } from '../sim/geometry'
import { routePoint } from '../sim/state'

// Diagnostic lines are never raycast targets. Use the same bent route and
// footprint as the simulation, including while a loaded cart is retreating.
export function overlays(scene: T.Scene) {
  const g = new T.BufferGeometry()
  const xyz = new T.BufferAttribute(new Float32Array(3072), 3).setUsage(T.DynamicDrawUsage)
  const rgb = new T.BufferAttribute(new Float32Array(3072), 3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position', xyz)
  g.setAttribute('color', rgb)
  const lines = new T.LineSegments(
    g,
    new T.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      opacity: 0.97,
    }),
  )
  lines.name = 'debug · light, contacts, wheels'
  lines.renderOrder = 14
  lines.frustumCulled = false
  scene.add(lines)
  const color = new T.Color()
  let count = 0
  function vertex(p: Point, h: number, c: number) {
    color.setHex(c)
    xyz.setXYZ(count, p.x, h, -p.z)
    rgb.setXYZ(count++, color.r, color.g, color.b)
  }
  function rect(p: Pose, w: number, d: number, h: number, c: number) {
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([x, z]) => axis(p, (x * w) / 2, (z * d) / 2))
    for (let i = 0; i < 4; i++) {
      vertex(corners[i], h, c)
      vertex(corners[(i + 1) % 4], h, c)
    }
  }
  return (s: State, ui: UiFrame) => {
    lines.visible = ui.debug
    if (!ui.debug) return
    count = 0
    for (const d of [3.825, 10.175]) {
      const base = { ...along(d), angle: ROAD_ANGLE }
      const level = -s.runtime.roadRise - (d < 7 && s.seed === 'support' ? 0.2 : 0)
      rect(base, 1.35, 4.4, level + 0.01, 0x50f8fc)
    }
    const pen = ui.preview?.id === 'pencil' ? ui.preview.pose : s.pencil
    rect({ ...axis(pen, 0.25), angle: pen.angle }, 6.5, 0.9, 0.09, 0xfff38c)
    const eraser = ui.preview?.id === 'eraser' ? ui.preview.pose : s.eraser
    rect(eraser, 1.4, 1.2, 0.2, 0xdd8eff)
    const route = s.runtime.route
    const samples = Math.ceil(route.length / 0.1)
    for (let i = 0; i < samples; i++) {
      const p = routePoint(route, ((i + 0.5) * route.length) / samples)
      const c = lit(s, p) ? 0x70ff93 : 0xff2847
      const h = ground(s, p) + 0.085
      vertex(axis(p, 0, -0.159), h, c)
      vertex(axis(p, 0, 0.159), h, c)
    }
    const wheelY = ground(s, axis(s.cart, 0.45)) + 0.09
    for (const side of [-1, 1]) {
      const q = axis(s.cart, 0.45, side * 0.31)
      rect({ ...q, angle: s.cart.angle }, 0.34, 0.08, wheelY, 0xffffff)
    }
    g.setDrawRange(0, count)
    xyz.needsUpdate = rgb.needsUpdate = true
  }
}

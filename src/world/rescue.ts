import * as T from 'three'
import { along, ROAD_ANGLE, type Person, type State } from '../contract'
import type { Victim } from '../hazard'
import { axis, distance } from '../sim/geometry'
import { at, Clay, TAU, type Paint } from './clay'
import { bridgeWaterY } from './irrigation'

/** Desk coordinates at the TOP of the grip, shared with both actors' hands.
 * The simulation owns the drift and landfall. Pausing also freezes the bob. */
export function grip(s: State, p: Person) {
  const surface = bridgeWaterY(s)
  const sway = p.motion === 'drift' ? 0.015 * Math.sin((s.tick - s.hazard.start) * 0.31) : 0
  return { ...axis(p, 0.215), y: surface + 0.135 + sway, surface }
}

function plank(paint: Paint) {
  const c = new Clay()
  c.box(0x9a4827, 0, -0.085, 0, 0.21, 0.136, 0.86, 0.042)
  c.box(0xee994b, 0, -0.028, 0, 0.205, 0.056, 0.849, 0.027)
  c.box(0xffd088, 0.049, 0.001, 0.124, 0.029, 0.006, 0.391)
  c.box(0xba602e, -0.039, 0.001, -0.127, 0.018, 0.006, 0.343)
  for (const sign of [-1, 1]) {
    c.box(0x773a22, 0, -0.068, sign * 0.316, 0.216, 0.154, 0.059, 0.023)
    c.ball(0xffd98b, 0, -0.061, sign * 0.427, 0.045, 0.032, 0.009)
  }
  return c.mesh('drift · wooden float', paint())
}

function rail(paint: Paint) {
  const cross = new Clay(),
    pole = new Clay()
  cross.box(0xd3a06b, 0, -0.06, 0, 0.127, 0.12, 0.8, 0.036)
  for (const side of [-1, 1]) {
    cross.box(0x673b2e, 0, -0.064, 0.31 * side, 0.156, 0.143, 0.075, 0.028)
    pole.box(0x88533e, 0, -0.281, 0.309 * side, 0.141, 0.451, 0.134, 0.031)
    pole.cylinder(0xbe7745, 0, -0.012, 0.31 * side, 0.086, 0.086, 0.04, 10)
    pole.ring(0xe8bc79, 0, -0.164, 0.31 * side, 0.089, 0.012)
  }
  // The approach rail is fixed to the bank. Only the hand position along
  // it changes as the swimmer gets closer to dry ground.
  pole.box(0x795242, 0, -0.107, 0, 0.129, 0.088, 0.708, 0.028)
  const beam = new Clay()
  for (const side of [-1, 1]) beam.box(0xaa6039, 0.5, 0, 0.31 * side, 1, 0.091, 0.096, 0.023)
  return {
    grip: cross.mesh('shore · handhold', paint()),
    post: pole.mesh('shore · landing posts', paint()),
    braces: beam.mesh('shore · braces', paint()),
  }
}

function waterWake(paint: Paint) {
  const c = new Clay()
  for (let i = 0; i < 3; i++) {
    const arc = new T.TorusGeometry(0.54, 0.029, 5, 17, 1.48)
    c.add(arc, 0xc8fff1, 0, 0, 0, TAU / 4, (i * TAU) / 3)
  }
  const circle = c.mesh('rescue · ripples', paint(), false)
  circle.material.transparent = true
  circle.material.depthWrite = false
  circle.renderOrder = 3
  circle.material.emissive.setHex(0x377277)
  const foam = new Clay()
  for (let i = 0; i < 8; i++) {
    const a = 0.25 + (TAU * i) / 8
    foam.ball(
      i % 2 ? 0x75e4e9 : 0xd4f4ea,
      0.339 * Math.cos(a),
      0.033 + (i % 3) * 0.021,
      0.392 * Math.sin(a),
      0.038,
      0.043 + (i % 3) * 0.017,
      0.043,
    )
  }
  return { circle, bubbles: foam.mesh('rescue · splash', paint(), false) }
}

function shore(scene: T.Scene, paint: Paint, kind: Victim['kind']) {
  const root = new T.Group()
  root.name = kind + ' · rescue'
  scene.add(root)
  const wood = kind === 'drift' ? plank(paint) : null
  const fixed = kind === 'cling' ? rail(paint) : null
  if (wood) root.add(wood)
  if (fixed) root.add(fixed.grip, fixed.braces, fixed.post)
  const rings = [waterWake(paint), waterWake(paint)]
  for (const r of rings) root.add(r.circle, r.bubbles)
  const bank = new Clay()
  for (let i = -2; i <= 2; i++) {
    bank.ball(i % 2 ? 0xd39657 : 0xeab873, -0.335, 0.017, 0.216 * i, 0.121, 0.034, 0.146)
    bank.ball(0xf9d593, -0.371, 0.039, 0.213 * i, 0.072, 0.017, 0.08)
  }
  const ledge = bank.mesh('dry bank · landing', paint(), false)
  const splashes = new Clay()
  for (let i = 0; i < 5; i++) {
    splashes.ball(0x3cb9ce, 0.075 - i * 0.151, 0.009, 0.089 * (i % 2 ? 1 : -1), 0.12, 0.014, 0.082)
  }
  const marks = splashes.mesh('dry bank · wet footprints', paint(), false)
  root.add(ledge, marks)

  return (s: State) => {
    const v = s.hazard.victims.find((v) => v.kind === kind)
    root.visible = !!v && (v.stage !== 'safe' || s.tick - v.landed < 50)
    if (!v || !root.visible) return
    const p = s.people[v.id]
    const inWater = v.stage === 'water'
    const aim = grip(s, p)
    const a = Math.atan2(v.bank.z - v.start.z, v.bank.x - v.start.x)
    at(ledge, v.bank, 0, a)
    marks.visible = v.landed >= 0 && s.tick - v.landed < 50
    if (marks.visible) {
      at(marks, v.bank, 0, a)
      marks.scale.y = 1 - T.MathUtils.smoothstep(s.tick - v.landed, 25, 50)
    }
    if (wood) {
      wood.visible = inWater
      at(wood, aim, aim.y, p.angle)
    }
    if (fixed) {
      fixed.grip.visible = fixed.post.visible = fixed.braces.visible = inWater
      if (inWater) {
        at(fixed.grip, aim, aim.y, p.angle)
        const post = axis({ ...v.bank, angle: a }, -0.29)
        at(fixed.post, post, 0.242, a)
        at(fixed.braces, aim, aim.y - 0.075)
        const angle = Math.atan2(post.z - aim.z, post.x - aim.x)
        const length = distance(aim, post),
          lift = 0.197 - aim.y
        fixed.braces.rotation.set(0, angle, Math.atan2(lift, length), 'YXZ')
        fixed.braces.scale.x = Math.hypot(length, lift)
      }
    }
    const splash = inWater
      ? 1
      : v.stage === 'climb'
        ? 1 - T.MathUtils.smoothstep(v.progress, 0.34, 0.84)
        : 0
    rings.forEach(({ circle, bubbles }, i) => {
      circle.visible = bubbles.visible = splash > 0
      if (!circle.visible) return
      const t = ((s.tick - s.hazard.start) / 29 + i * 0.5) % 1
      at(circle, p, aim.surface + 0.023, -t * 0.73 + i * 0.81)
      circle.material.opacity = 0.98 * splash * (1 - t * t)
      circle.scale.set(0.51 + t * 0.88, 0.43, 0.49 + t * 0.93)
      at(bubbles, p, aim.surface + 0.026, p.angle + i * 2)
      bubbles.scale.setScalar(0.36 + splash * 0.8 * Math.sin(t * Math.PI))
    })
  }
}

function warning(scene: T.Scene, paint: Paint) {
  // Mark the banks, leaving the cart lane, support eraser and people's
  // silhouettes clear. A frayed strip remains on the post after the flood.
  const post = new Clay()
  post.cylinder(0x945533, 0, -0.036, 0, 0.068, 0.093, 0.734, 9)
  post.cylinder(0xe6a856, 0, 0.331, 0, 0.061, 0.071, 0.094, 10)
  for (let i = 0; i < 4; i++) post.ring(0xffdf93, 0, 0.012 + i * 0.083, 0, 0.075, 0.013)
  const plank = post.mesh('bridge · water gauge', paint())
  const stain = new Clay()
  stain.ring(0x406d72, 0, 0.09, 0, 0.081, 0.022)
  stain.box(0x629094, 0.074, 0.058, 0.005, 0.032, 0.064, 0.077, 0.016)
  const scar = stain.mesh('bridge · old water mark', paint(), false)
  const pennant = new Clay()
  pennant.cylinder(0x693925, 0, 0.514, 0, 0.042, 0.049, 0.497, 9)
  pennant.box(0xc5381e, 0, 0.619, 0.21, 0.044, 0.29, 0.422, 0.022)
  pennant.box(0xffb33d, 0, 0.698, 0.425, 0.043, 0.128, 0.083, 0.02)
  pennant.box(0xf0481a, 0, 0.519, 0.433, 0.043, 0.096, 0.093, 0.02)
  pennant.box(0xffecbc, 0, 0.619, 0.198, 0.059, 0.076, 0.207, 0.023)
  const flag = pennant.mesh('bridge · no entry', paint(), false)
  flag.material.emissive.setHex(0x661504)
  const marker = new Clay()
  marker.ring(0xb3f8e1, 0, 0, 0, 0.128, 0.031)
  const line = marker.mesh('bridge · water line', paint(), false)
  const ends = [plank, plank.clone()].map((stake, i) => {
    const group = new T.Group()
    const high = scar.clone(),
      band = line.clone(),
      stop = flag.clone()
    at(group, along(i === 0 ? 3.34 : 10.66, 1.079), 0, ROAD_ANGLE)
    group.add(stake, high, stop, band)
    scene.add(group)
    return { group, high, band, stop }
  })
  return (s: State) => {
    const h = s.hazard,
      r = s.runtime
    const stop =
      !!s.pending ||
      r.closed ||
      s.water.danger ||
      h.victims.some((v) => v.stage === 'water' || v.stage === 'climb')
    const old = h.start >= 0 || h.fear > 0 || r.floodTrip > 0
    ends.forEach(({ group, high, band, stop: flag }) => {
      group.visible = old || stop || s.water.flood > 0
      high.visible = old
      band.visible = s.water.flood > 0
      band.position.y = bridgeWaterY(s) + 0.018
      flag.visible = stop || (h.fear >= 2 && s.water.rising)
      flag.rotation.y = 0.14 * Math.sin(s.tick * 0.37)
    })
  }
}

export function rescue(scene: T.Scene, paint: Paint) {
  const drift = shore(scene, paint, 'drift')
  const pier = shore(scene, paint, 'cling')
  const notice = warning(scene, paint)
  return (s: State) => {
    drift(s)
    pier(s)
    notice(s)
  }
}

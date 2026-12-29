import * as T from 'three'
import type { State, UiFrame } from '../contract'
import { makeDish, makeLamp, makeWheel } from '../actors/models'
import { at, Clay, TAU, type Paint } from './clay'

function waterSeal() {
  const c = new Clay()
  // It is the same mark on the farmer's soil, the empty bowl and the sack.
  const shape = new T.Shape()
  shape.moveTo(0, 0.201)
  shape.bezierCurveTo(-0.023, 0.126, -0.159, 0.016, -0.159, -0.065)
  shape.bezierCurveTo(-0.159, -0.257, 0.159, -0.257, 0.159, -0.065)
  shape.bezierCurveTo(0.159, 0.016, 0.023, 0.126, 0, 0.201)
  c.add(
    new T.ExtrudeGeometry(shape, {
      depth: 0.038,
      bevelSize: 0.009,
      bevelThickness: 0.009,
      bevelSegments: 1,
    }),
    0x2586a3,
  )
  c.ball(0xc0f7ef, -0.057, -0.051, 0.046, 0.031, 0.049, 0.012)
  return c
}

function emptyBowl() {
  const b = new Clay()
  const profile = [
    [0, -0.13],
    [0.139, -0.13],
    [0.223, -0.076],
    [0.283, 0.017],
    [0.307, 0.127],
  ]
  const inside = [
    [0.307, 0.127],
    [0.264, 0.127],
    [0.201, 0.011],
    [0.127, -0.081],
    [0, -0.081],
  ]
  b.add(
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      24,
    ),
    0xb95534,
  )
  b.add(
    new T.LatheGeometry(
      inside.map(([r, y]) => new T.Vector2(r, y)),
      24,
    ),
    0xffedc5,
  )
  b.ring(0xffdb94, 0, 0.12, 0, 0.294, 0.021)
  return b
}

function soil() {
  const c = new Clay()
  c.ball(0x8e4925, 0, 0.092, 0, 0.346, 0.125, 0.281)
  for (const side of [-1, 1]) {
    c.ball(0xbb6a39, side * 0.151, 0.184, -0.019, 0.154, 0.127, 0.163)
    c.ball(0xce8546, side * 0.192, 0.112, 0.163, 0.123, 0.099, 0.114)
  }
  c.ball(0xac592a, 0.015, 0.139, 0.17, 0.093, 0.136, 0.125)
  // One drooping leaf, pointing down at the gap in the soil.
  c.box(0x737026, 0.061, 0.367, 0, 0.042, 0.271, 0.056, 0.019, 0, 0, -0.42)
  c.box(0x929732, 0.191, 0.438, 0, 0.204, 0.079, 0.123, 0.039, 0, 0, -0.589)
  c.box(0x839a36, -0.059, 0.346, 0, 0.256, 0.075, 0.106, 0.035, 0, 0, 0.16)
  return c
}

function soakedBag() {
  const c = new Clay()
  c.ball(0xe2a054, 0, 0.219, 0, 0.287, 0.254, 0.217)
  c.cylinder(0xc38447, 0, 0.508, 0, 0.156, 0.069, 0.167, 12)
  for (let i = -1; i <= 1; i++) c.ball(0xffc058, i * 0.091, 0.557, 0.032, 0.062, 0.044, 0.104)
  c.ring(0xa63a1e, 0, 0.451, 0, 0.119, 0.038)
  c.box(0xa13921, 0.15, 0.386, 0.049, 0.176, 0.058, 0.078, 0.028, 0, 0, -0.72)
  for (let i = -1; i <= 1; i++) c.ball(0x995029, i * 0.143, 0.088, 0.024, 0.125, 0.095, 0.152)
  // A real tide mark across the bottom seam, not a second water glyph.
  c.ring(0x4fa3a9, 0, 0.101, 0, 0.217, 0.019)
  return c
}

function doorFrame() {
  const c = new Clay()
  for (const side of [-1, 1]) {
    c.box(0x96462a, 0.325 * side, 0.34, 0, 0.126, 0.67, 0.146, 0.038)
    c.box(0xffc871, 0.325 * side, 0.616, 0, 0.137, 0.086, 0.157, 0.035)
  }
  c.box(0xc6854a, 0, 0.659, 0, 0.847, 0.132, 0.147, 0.036)
  c.box(0xd16931, 0.038, 0.227, 0.142, 0.968, 0.127, 0.158, 0.042, 0, 0, 0.25)
  for (const x of [-0.282, 0.363])
    c.box(0x873922, x, 0.226 + 0.25 * (x - 0.038), 0.14, 0.068, 0.146, 0.169, 0.025, 0, 0, 0.25)
  return c
}

/** Only the central offering is a replay target. The miniature props belong
 * to the same altar mesh for picking. The child handles the opening dish.
 * The seed offering is only present after that first ritual is over. */
export function offerings(altar: T.Object3D, paint: Paint) {
  const tray = new T.Group()
  tray.name = 'shrine · offerings'
  altar.add(tray)
  const mat = paint()
  const seedDish = makeDish(mat)
  seedDish.position.y = 0.155
  seedDish.rotation.x = 0.262
  const seed = new Clay()
  seed.ball(0xf6a023, 0, 0.174, 0, 0.161, 0.14, 0.203)
  seed.ball(0xffdb66, -0.024, 0.239, 0.068, 0.123, 0.079, 0.087)
  for (const side of [-1, 1])
    seed.box(
      side === -1 ? 0x87ae3b : 0x68912b,
      0.11 * side,
      0.35,
      -0.034,
      0.299,
      0.106,
      0.129,
      0.053,
      0,
      0,
      0.553 * side,
    )
  seedDish.add(seed.mesh('offering · seed', mat))
  const dry = soil().mesh('offering · dry soil', mat)
  const bowl = emptyBowl().mesh('offering · empty bowl', mat)
  bowl.rotation.x = 0.89
  bowl.position.y = 0.207
  const sack = soakedBag().mesh('offering · soaked sack', mat)
  const door = doorFrame().mesh('offering · blocked doorway', mat)
  const seal = waterSeal().mesh('offering · drop', mat, false)
  seal.rotation.x = -0.418
  const wheel = makeWheel()
  wheel.name = 'offering · wheel'
  wheel.material = mat
  wheel.position.y = 0.313
  wheel.scale.setScalar(1.83)
  const lantern = makeLamp()
  lantern.light(false, 0)
  const lamp = lantern.lamp
  lamp.material = mat
  lamp.name = 'offering · dark lamp'
  lamp.scale.setScalar(1.57)
  tray.add(seedDish, dry, bowl, sack, door, seal, wheel, lamp)

  return (s: State, ui: UiFrame) => {
    const h = s.hazard
    const active = s.prayer
    tray.visible = active > 1 && !(h.start >= 0 && h.end < 0) && s.night.setup < 300
    if (!tray.visible) return false
    // If the narrative state is updated on the next simulation tick, don't
    // let the completed half reappear for a frame on a replay or resume.
    const joined = active === 8
    dry.visible = active === 3 || (joined && !h.fieldResolved)
    bowl.visible = active === 4
    sack.visible =
      (joined && !h.roadResolved) || (active === 5 && (s.runtime.closed || (h.joint && !h.roadResolved)))
    seedDish.visible = active === 2
    wheel.visible = active === 5 && !sack.visible
    lamp.visible = active === 6
    door.visible = active === 7
    seal.visible = dry.visible || bowl.visible || sack.visible
    const both = dry.visible && sack.visible
    dry.scale.setScalar(both ? 0.77 : 1.04)
    dry.position.x = both ? -0.247 : 0
    sack.scale.setScalar(both ? 0.848 : 1)
    sack.position.x = both ? 0.235 : 0
    seal.scale.setScalar(both || bowl.visible ? 1 : sack.visible ? 0.695 : 0.86)
    seal.position.set(
      0,
      both ? 0.629 : bowl.visible ? 0.61 : sack.visible ? 0.275 : 0.559,
      both ? 0.063 : sack.visible ? 0.25 : 0.186,
    )
    const t = s.tick - Math.max(s.replay, s.runtime.lastPrayer)
    const lift = t >= 0 && t <= 16 ? Math.sin((Math.PI * t) / 16) : 0
    tray.position.y = 0.164 + lift * 0.124
    tray.rotation.x = -0.063 * lift
    tray.rotation.y = 0.14 * lift
    wheel.rotation.z = -lift * 0.67
    mat.emissive.setHex(ui.hover === 'altar' ? 0x703814 : 0)
    return (
      dry.visible ||
      bowl.visible ||
      sack.visible ||
      seedDish.visible ||
      wheel.visible ||
      lamp.visible ||
      door.visible
    )
  }
}

// The two halves of the shared memory fit on a single tablet, left of
// the replay surface. The feast's older palm relief remains independent.
export function jointTablet(scene: T.Scene, paint: Paint) {
  const wall = new T.Group(),
    mat = paint()
  wall.name = 'shrine · one rain, two wishes'
  // The foreground baskets must remain readable after the joint prayer.
  // Keep this tablet behind them and above the smaller feast relief.
  at(wall, { x: -1.94, z: -1.536 }, 0.94, 0.013)
  scene.add(wall)
  const plinth = new Clay()
  for (const side of [-1, 1]) {
    plinth.box(0x8f4625, side * 0.421, -0.654, -0.074, 0.14, 0.572, 0.17, 0.047, -0.098)
    plinth.box(0x643f37, side * 0.421, -0.876, -0.119, 0.2, 0.128, 0.2, 0.034, 0.126)
  }
  plinth.box(0xb46b3d, 0, -0.386, 0, 1.136, 0.171, 0.243, 0.067)
  plinth.box(0xa14e2a, 0, 0, 0, 1.236, 0.894, 0.12, 0.06)
  plinth.box(0xe9b576, 0, 0.013, 0.073, 1.129, 0.792, 0.076, 0.038)
  // The dry track and wheel are present on every completed food journey.
  for (const side of [-1, 1]) {
    plinth.box(0x834a2d, 0.219, -0.211 + 0.047 * side, 0.12, 0.586, 0.026, 0.022, 0.009)
    for (let i = 0; i < 3; i++)
      plinth.box(0x602b1f, 0.015 + 0.151 * i, -0.211 + 0.047 * side, 0.137, 0.082, 0.022, 0.015)
  }
  plinth.ring(0x7a3520, 0.191, -0.047, 0.15, 0.126, 0.027, 0)
  for (let j = 0; j < 3; j++)
    plinth.box(0x7a3520, 0.191, -0.047, 0.15, 0.226, 0.022, 0.028, 0.011, 0, 0, (j * TAU) / 6)
  plinth.ball(0xf6bb4f, 0.191, -0.047, 0.179, 0.047, 0.047, 0.028)
  const origin = plinth.mesh('joint memory · wheel tracks', mat)
  const drop = waterSeal().mesh('joint memory · water', mat, false)
  drop.scale.setScalar(0.86)
  drop.position.set(-0.199, 0.095, 0.116)
  wall.add(origin, drop)

  const cup = new Clay()
  cup.ring(0xb45c2c, -0.151, -0.196, 0.125, 0.068, 0.025, 0)
  cup.box(0xf6e5bb, -0.284, -0.193, 0.133, 0.197, 0.225, 0.04, 0.02)
  for (const y of [-0.129, -0.237]) cup.box(0xb83d22, -0.284, y, 0.157, 0.197, 0.043, 0.018)
  const cap = new Clay()
  cap.box(0x32798b, -0.259, -0.205, 0.149, 0.334, 0.123, 0.066, 0.03)
  cap.box(0x8ce8e5, -0.259, -0.146, 0.167, 0.312, 0.047, 0.04, 0.019)
  for (let i = -2; i <= 2; i++) cap.box(0x194d66, -0.259 + i * 0.053, -0.205, 0.184, 0.023, 0.076, 0.018)
  const sun = new Clay()
  sun.ball(0xf9932d, -0.296, -0.204, 0.155, 0.087, 0.087, 0.041)
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8
    sun.box(
      0xd5761b,
      -0.296 + 0.127 * Math.sin(a),
      -0.204 + 0.127 * Math.cos(a),
      0.142,
      0.026,
      0.055,
      0.031,
      0.012,
      0,
      0,
      -a,
    )
  }
  const paper = new Clay()
  paper.box(0xfff8dc, 0.338, 0.204, 0.143, 0.297, 0.223, 0.041, 0.02, 0, 0, -0.18)
  const corner = new T.Shape([
    new T.Vector2(0, 0),
    new T.Vector2(0.133, 0.014),
    new T.Vector2(0.017, 0.109),
  ])
  paper.add(
    new T.ExtrudeGeometry(corner, { depth: 0.022, bevelEnabled: false }),
    0x44a3b9,
    0.18,
    0.123,
    0.167,
  )
  const bridge = new Clay()
  for (const side of [-1, 1])
    bridge.box(0x8d4c27, 0.241 + 0.173 * side, 0.149, 0.142, 0.081, 0.168, 0.046, 0.022)
  bridge.box(0xffcd31, 0.241, 0.242, 0.15, 0.461, 0.084, 0.062, 0.024)
  bridge.box(0xe96e5d, 0.445, 0.242, 0.166, 0.074, 0.081, 0.073, 0.027)
  const lamp = new Clay()
  lamp.cylinder(0x38627b, 0.293, 0.272, 0.153, 0.086, 0.142, 0.103, 10)
  lamp.ball(0xffe276, 0.293, 0.213, 0.16, 0.088, 0.073, 0.041)
  for (let j = -1; j <= 1; j++)
    lamp.box(0xc76916, 0.294 + j * 0.107, 0.101, 0.142, 0.025, 0.085, 0.025, 0.012, 0, 0, 0.57 * j)
  const works = {
    cup: cup.mesh('joint memory · striped cup', mat),
    cap: cap.mesh('joint memory · bottle cap', mat),
    sun: sun.mesh('joint memory · sunlight', mat),
    paper: paper.mesh('joint memory · folded paper', mat),
    bank: bridge.mesh('joint memory · high bank', mat),
    light: lamp.mesh('joint memory · desk lamp', mat),
  }
  wall.add(...Object.values(works))
  wall.rotation.x = -0.126

  return (s: State) => {
    wall.visible = s.hazard.mural
    if (!wall.visible) return
    const e = s.runtime.emergency
    for (const [what, item] of Object.entries(works))
      item.visible = what === e.fieldMethod || what === e.method
    // A short glint marks the actual final stroke. Replaying a prayer or
    // restoring a save does not restart it.
    let stroke = 0
    for (let i = s.log.length - 1; i >= 0 && s.tick - s.log[i].step < 32; i--) {
      if (s.log[i].kind === 'jointMural') {
        stroke = Math.sin((Math.PI * (s.tick - s.log[i].step)) / 32)
        break
      }
    }
    mat.emissive.setHex(s.on ? 0x140700 : 0x331707)
    mat.emissiveIntensity = 1 + stroke * 8
  }
}

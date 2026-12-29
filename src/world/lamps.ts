import * as T from 'three'
import { LAND, type State, type UiFrame } from '../contract'
import { lampOrigin } from '../sim/geometry'
import { at, Clay, interactive, TAU, type Paint } from './clay'
import { halo, invitation } from './evening'

function tableLamp(scene: T.Scene, paint: Paint) {
  const { x, z } = lampOrigin,
    y = 4.8
  const bronze = 0x925531,
    gold = 0xc98441,
    enamel = 0x355965
  const base = new Clay()
  base.cylinder(enamel, LAND.lamp.x, 0.185, -LAND.lamp.z, 1.45, 1.5, 0.37, 32)
  base.ring(gold, LAND.lamp.x, 0.35, -LAND.lamp.z, 1.39, 0.069)
  base.cylinder(bronze, LAND.lamp.x, 0.464, -LAND.lamp.z, 0.51, 0.59, 0.23)
  const elbow = new T.Vector3(10.97, 3.54, -9.38)
  for (const end of [new T.Vector3(LAND.lamp.x, 0.46, -LAND.lamp.z), new T.Vector3(x, y, -z)]) {
    const delta = end.clone().sub(elbow)
    const mid = elbow.clone().lerp(end, 0.5)
    const rot = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.clone().normalize())
    base.add(
      new T.CylinderGeometry(0.143, 0.143, delta.length(), 12).applyQuaternion(rot),
      gold,
      mid.x,
      mid.y,
      mid.z,
    )
  }
  base.ball(bronze, elbow.x, elbow.y, elbow.z, 0.38)
  base.cylinder(gold, elbow.x, elbow.y, elbow.z + 0.32, 0.22, 0.22, 0.16, 20, TAU / 4)
  // A fixed bracket keeps the switch clear as the shade pivots.
  base.cylinder(bronze, x - 0.87, y + 0.08, -z - 1.05, 0.067, 0.067, 1.82, 12, 0, 0, TAU / 4)
  base.cylinder(bronze, x, y + 0.08, -z - 0.53, 0.067, 0.067, 1.12, 12, TAU / 4)
  base.cylinder(bronze, x - 1.78, y + 0.036, -z - 0.53, 0.067, 0.067, 1.12, 12, TAU / 4 + 0.065)
  scene.add(base.mesh('lamp arm', paint()))

  const shade = new Clay()
  const profile = [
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
  shade.add(
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      32,
    ),
    enamel,
  )
  shade.ring(gold, 0, -0.694, 0, 1.46, 0.076)
  shade.ring(gold, 0, 0.54, 0, 0.485, 0.053)
  shade.ball(bronze, 0, 0.88, 0, 0.253)
  const head = interactive(shade.mesh('pivoting shade', paint()), 'lamp')
  scene.add(at(head, lampOrigin, y))
  const light = new Clay()
  light.cylinder(0xffe395, 0, -0.683, 0, 1.41, 1.405, 0.042, 40)
  light.ball(0xfffad0, 0, -0.69, 0, 0.61, 0.268, 0.61)
  const lens = light.mesh('lamp bulb', paint(), false)
  head.add(lens)

  const chain = new Clay()
  chain.cylinder(0x9b582d, 0, 1.29, 0, 0.049, 0.049, 2.9, 12)
  chain.ball(0xd59648, 0, 2.72, 0, 0.118)
  chain.ball(0xd59648, 0, 0.31, 0, 0.14)
  chain.ball(0xeb5b36, 0, 0, 0, 0.284, 0.352, 0.284)
  chain.ring(0xffcd67, 0, 0, 0, 0.26, 0.052)
  const pull = interactive(chain.mesh('switch pull', paint()), 'switch')
  pull.position.set(x - 1.78, y - 2.74, -z)
  scene.add(pull)
  const moon = invitation(pull, paint)

  const down = new T.Vector3(0, -1, 0),
    v = new T.Vector3()
  return (s: State, ui: UiFrame) => {
    moon(s, ui)
    head.quaternion.setFromUnitVectors(down, v.set(s.light.x - x, -y, z - s.light.z).normalize())
    lens.material.emissive.setHex(s.on ? 0xffbd4c : 0)
    lens.material.color.setHex(s.on ? 0xffffff : 0x806a5d)
    head.material.emissive.setHex(ui.hover === 'lamp' ? 0x874620 : 0)
    pull.material.emissive.setHex(ui.hover === 'switch' ? 0xa46221 : 0)
  }
}

export function lamps(scene: T.Scene, paint: Paint) {
  const lamp = tableLamp(scene, paint)
  const body = new Clay()
  body.cylinder(0x744329, 0, 0.38, 0, 0.067, 0.098, 1.24, 10)
  body.cylinder(0x85482e, 0, 0.891, 0, 0.253, 0.173, 0.137, 10)
  body.cylinder(0x99462c, 0, 1.38, 0, 0.108, 0.322, 0.176, 10)
  body.ball(0x713b27, 0, 1.505, 0, 0.087)
  const core = new Clay()
  core.cylinder(0xffda61, 0, 1.118, 0, 0.198, 0.207, 0.36, 12)
  const bulb = core.mesh('lit village lantern', paint(), false)
  bulb.material.emissive.setHex(0xffbc36)
  const post = body.mesh('village lamp', paint())
  const glow = halo(1.78)
  glow.position.y = 1.12
  post.add(bulb, glow)
  const posts = [post, post.clone(), post.clone()]
  scene.add(...posts)
  return (s: State, ui: UiFrame) => {
    lamp(s, ui)
    posts.forEach((o, i) => {
      o.visible = !!s.lamps[i]
      if (o.visible) at(o, s.lamps[i])
    })
  }
}

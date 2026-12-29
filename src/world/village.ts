import * as T from 'three'
import { LAND, type State, type UiFrame } from '../contract'
import { at, Clay, interactive, TAU, type Paint } from './clay'
import { publicBasketPose, STORE } from '../night'
import { mural } from './evening'
import { offerings, jointTablet } from './prayers'
import { altarBody, wicker, contact } from './kiln'
import { ritual } from '../ritual'
import { wish } from './wish'

const RELIEF = { x: -2.68, z: -3.47 }
function basket(scene: T.Scene, paint: Paint, aid: boolean) {
  const p = aid ? RELIEF : STORE
  const holder = wicker(aid, paint)
  scene.add(at(holder, p))
  if (!aid) holder.scale.set(1.34, 1.2, 1.34)
  const grain = new Clay()
  const layers = 3,
    perLayer = 6
  for (let k = 0; k < layers; k++)
    for (let i = 0; i < perLayer; i++) {
      const a = (i * TAU) / perLayer + k * 0.47,
        r = 0.192 - 0.046 * k
      grain.ball(
        i % 2 ? 0xf2a02b : 0xffc451,
        r * Math.sin(a),
        0.304 + 0.113 * k,
        r * Math.cos(a),
        0.11,
        0.121,
        0.111,
      )
    }
  const load = grain.mesh('stored portions', paint())
  const stride = load.geometry.getAttribute('position').count / (layers * perLayer)
  holder.add(load)
  return (s: State, ui: UiFrame) => {
    // The neighbour reaches into the same fixed relief basket every time.
    if (!aid) {
      const grip = publicBasketPose(s, ui.time)
      holder.rotation.set(0, grip ? s.people[grip.id].angle : 0, grip?.tilt ?? 0, 'YXZ')
      holder.position.set(p.x, grip?.y ?? 0, -p.z)
      if (grip) holder.translateY(-0.228)
    }
    const portions = aid ? s.aid : s.stock
    load.visible = portions > 0
    load.geometry.setDrawRange(0, stride * Math.min(portions, layers * perLayer))
    return holder.position.y
  }
}

function shrine(scene: T.Scene, paint: Paint) {
  const altar = interactive(altarBody(paint), 'altar')
  scene.add(at(altar, LAND.altar, 0.172))
  const evidence = offerings(altar, paint)
  const shine = wish(scene)
  return (s: State, ui: UiFrame, cue: ReturnType<typeof ritual>) => {
    const pulse = shine(s, cue, evidence(s, ui))
    const warmth = 0.07 * pulse + (ui.hover === 'altar' ? 0.168 : 0)
    altar.material.emissive.setRGB(warmth, 0.36 * warmth, 0.044 * warmth)
  }
}

export function village(scene: T.Scene, paint: Paint) {
  const stored = basket(scene, paint, false),
    donated = basket(scene, paint, true)
  const altar = shrine(scene, paint),
    memory = mural(scene, paint)
  const joint = jointTablet(scene, paint)
  const cast = contact(scene)
  cast(0, LAND.altar, 0.004, 0.842)
  cast(1, RELIEF, 0.004, 0.483)
  return (s: State, ui: UiFrame) => {
    const cue = ritual(s, ui)
    const lift = stored(s, ui)
    cast(2, STORE, 0.004, 0.634 * (1 - T.MathUtils.smoothstep(lift, 0.005, 0.26)))
    cast(3, LAND.altar, 0.331, 0.475 * T.MathUtils.smoothstep(cue.lower, 0.71, 1))
    donated(s, ui)
    altar(s, ui, cue)
    memory(s)
    joint(s)
  }
}

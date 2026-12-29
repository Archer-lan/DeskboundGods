import * as T from 'three'
import type { State, UiFrame } from '../contract'
import { SOLAR } from '../hydro'
import { at, Clay, TAU, type Paint } from './clay'

export const SUN_SLOTS = 4
export function sunlight(scene: T.Scene, paint: Paint) {
  const stand = new Clay()
  stand.cylinder(0xa36b41, 0, -0.083, 0, 0.312, 0.338, 0.194, 12)
  stand.cylinder(0xffd087, 0, 0.028, 0, 0.353, 0.341, 0.044, 20)
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10
    stand.box(
      0xe9842c,
      0.265 * Math.cos(a),
      0.068,
      -0.265 * Math.sin(a),
      0.162,
      0.065,
      0.062,
      0.026,
      0,
      a,
    )
  }
  stand.ball(0x99582b, 0, 0.069, 0, 0.176, 0.082, 0.176)
  const cradle = stand.mesh('sun · terracotta', paint())
  const embers = new Clay()
  embers.ball(0xffca2c, 0, 0.139, 0, 0.166)
  embers.ball(0xfffabc, 0.043, 0.192, 0.068, 0.101)
  const ember = embers.mesh('sun · reserve', paint(), false)
  ember.material.emissive.setHex(0xffaa0d)
  const holder = new T.Group()
  at(holder, SOLAR, 0.188)
  holder.add(cradle, ember)
  scene.add(holder)

  // The dashed preview does not illuminate the desk. Persisted pools are
  // shaded separately by the material, at their original radius until expiry.
  const edges = new Clay()
  for (let i = 0; i < 42; i++) {
    const a = (i * TAU) / 42
    edges.box(0xffea91, 4 * Math.sin(a), 0, 4 * Math.cos(a), 0.312, 0.015, 0.052, 0, 0, a)
  }
  const ring = edges.mesh('sun · preview radius', paint(), false)
  ring.material.emissive.setHex(0xffcf69)
  const held = ember.clone()
  held.name = 'sun · hand'
  scene.add(held, ring)
  const sparks = new Clay()
  for (let i = 0; i < 15; i++) {
    const a = (i * TAU) / 15
    sparks.ball(0xffdf84, 3.74 * Math.sin(a), 0.07 * (i % 3), 3.74 * Math.cos(a), 0.043, 0.09, 0.043)
  }
  const glitter = sparks.mesh('sun · glints', paint(), false)
  glitter.material.emissive.setHex(0xff9c37)
  const effects = Array.from({ length: SUN_SLOTS }, () => glitter.clone())
  scene.add(...effects)

  return (s: State, ui: UiFrame) => {
    const ready = s.sun && s.on
    holder.visible = s.learned || s.sun || s.runtime.farm.learned
    holder.userData.pick = ready ? 'sun' : undefined
    holder.userData.anchor = ready
    const drag = ui.preview?.id === 'sun' ? ui.preview : null
    ember.visible = s.sun && !drag
    ember.scale.setScalar(!s.on ? 0.45 : ui.hover === 'sun' ? 1.36 : 1)
    ember.position.y = !s.on ? 0.027 : ui.hover === 'sun' ? 0.084 : 0
    ring.visible = !!drag?.valid
    held.visible = !!drag
    if (drag) {
      at(ring, drag.pose, 0.28)
      at(held, drag.pose, 0.37)
    }
    effects.forEach((o, i) => {
      const pool = i === 0 ? s.water.sun : s.water.priorSuns[i - 1]
      o.visible = s.on && !!pool && pool.until >= s.tick
      if (!pool || !o.visible) return
      const t = Math.min(1, (pool.until - s.tick) / 60)
      const lift = Math.min(1, Math.max(0, 1 - (pool.until - s.tick - 388) / 12))
      at(o, pool.at, 0.23 + 0.037 * Math.sin(s.tick * 0.18), s.tick * 0.006)
      o.scale.set(0.33 + 0.67 * t, lift, 0.33 + 0.67 * t)
    })
  }
}

import * as T from 'three'
import { LAND, STEP, type ActorId, type State } from '../contract'
import type { ritual } from '../ritual'

export type PrayerCue = ReturnType<typeof ritual>
export const altarDish = new T.Vector3(LAND.altar.x, 0.389, -LAND.altar.z)
const { cos, sin, PI } = Math
const { smoothstep: ramp, lerp: mix } = T.MathUtils
const beat = (time: number, at: number) => 1 - ramp(Math.abs(time - at), 0, 0.134)
const delay = { child: 0, braids: 0.23, farmer: 0.41, bun: 0.59, artisan: 0.78, driver: 0.94 }

// A single pass. Only replay the joined hands and the look up. Picking up a
// biscuit, hauling, working the fields or attending to danger wins instantly.
export function asking(id: ActorId) {
  const rest = new T.Vector3()
  return function apply(
    s: State,
    c: PrayerCue,
    root: T.Group,
    figure: T.Group,
    dish: T.Mesh,
    ticks: T.Mesh,
    left: T.Vector3,
    right: T.Vector3,
    bounce: number,
    breath: number,
  ) {
    const p = s.people[id],
      m = p.motion
    const t = c.time
    let lean = 0,
      bob = bounce,
      look = 0.38 + 0.037 * breath,
      turn = 0.08 * breath
    let palms = 0,
      open = 0,
      eyes = 0,
      over = 0
    if (c.thanks > 0 && m === 'eat' && s.night.setup === 0) {
      // One hand at the heart and one in greeting. No food changes hands
      // here. Only the actual arrival at the store starts this response.
      const a = c.thanks
      const nod = sin(PI * ramp(t - s.runtime.meal * STEP, 1.31, 2.15))
      left.lerp(rest.set(0.214, 0.437, -0.048), a)
      right.lerp(rest.set(0.153, 0.69 + 0.114 * a, 0.348 + 0.062 * breath), a)
      lean = 0.102 * nod
      bob = -0.071 + 0.061 * a - 0.026 * nod
      look = mix(-0.221 + 0.183 * breath, 0.72 - 0.93 * nod, a)
      turn = 0.06 * breath
      eyes = ramp(nod, 0.51, 0.95)
      open = a
      return { lean, bob, look, turn, palms, open, eyes, over }
    }
    if (!c.active) return
    const child = id === 'child'
    if (child) {
      if ((m !== 'dish' && m !== 'tap') || (c.stopped && !c.seated)) return
    } else {
      if (id === 'driver' || (m !== 'basket' && m !== 'hungry' && m !== 'idle')) return
      if (Math.hypot(p.x - LAND.altar.x, p.z - LAND.altar.z) > 3.25) return
      if (s.runtime.town.working[id]) return
    }
    if (child && (!c.seated || t < 5.01)) {
      const arrival = ramp(t, 2.2, 2.95)
      const raise = ramp(t, 3, 3.125) - ramp(t, 3.82, 4)
      const hit = beat(t, 3.25) + beat(t, 3.72)
      const withdraw = ramp(t, 4.65, 5.03)
      const handY = root.position.y + figure.position.y
      const angle = root.rotation.y
      // All distances to the dish use H, even for the smaller child.
      // End the interpolation in desk space, never relative to the child.
      const arm = 0.657 + 0.022 * arrival
      if (!c.seated) {
        dish.visible = true
        dish.position
          .set(
            root.position.x + arm * cos(angle),
            handY + 0.407 + 0.051 * arrival + 0.76 * bounce - 0.012 * hit + 0.032 * sin(PI * c.lower),
            root.position.z - arm * sin(angle),
          )
          .lerp(altarDish, c.lower)
      }
      const dx = dish.position.x - root.position.x,
        dz = dish.position.z - root.position.z
      const x = dx * cos(angle) - dz * sin(angle),
        z = dx * sin(angle) + dz * cos(angle)
      const y = dish.position.y - handY
      const u = 1 / figure.scale.y
      left.set(x - 0.366, y + 0.032, z - 0.247).multiplyScalar(u)
      right.set(x - 0.366, y + 0.032, z + 0.247).multiplyScalar(u)
      if (raise > 0) {
        const height = 0.11 + 0.207 * (1 - hit)
        right.lerp(rest.set(x - 0.313, y + height, z + 0.239).multiplyScalar(u), raise)
        ticks.position.set(x - 0.313, y + 0.14, z + 0.239).multiplyScalar(u)
        ticks.visible = hit > 0.47
        ticks.scale.setScalar(0.74 + 0.83 * hit)
      }
      left.lerp(rest.set(0.19, 0.354, -0.212), withdraw)
      right.lerp(rest.set(0.19, 0.354, 0.212), withdraw)
      const lift = 0.104 * sin(PI * withdraw)
      left.y += lift
      right.y += lift
      over = arrival * (1 - withdraw)
      lean = 0.015 + 0.023 * arrival + 0.076 * c.lower - 0.098 * withdraw
      bob = bounce - 0.024 * c.lower * (1 - withdraw)
      look = 0.312 - 0.3 * arrival - 0.083 * hit - 0.148 * c.lower + 0.46 * withdraw
      turn = -0.268 * raise
      return { lean, bob, look, turn, palms, open, eyes, over }
    }
    if (id === 'braids' && m === 'basket' && t < 4.95) {
      // Feel just inside the rim with bent elbows, then show both palms.
      // The basket stays on the ground under world/village's ownership.
      const extend = ramp(c.check, 0, 0.71)
      const dip = ramp(c.check, 0.6, 1)
      const empty = ramp(t, 1.62, 2.27) - ramp(t, 3.86, 4.91)
      const no = ramp(t, 2.3, 3.38)
      const sway = sin(PI * 2 * no)
      const search = sin(PI * 2 * ramp(t, 1.04, 1.61))
      over = extend
      open = empty
      bob = bounce - 0.07 * c.check
      lean = 0.016 + 0.072 * c.check
      look = 0.24 - 0.542 * c.check + 0.349 * empty
      figure.rotation.y = Math.atan2(0.2, 0.67) * extend + 0.057 * search
      turn = 0.457 * sway + 0.068 * search
      for (const [p, sign] of [
        [left, -1],
        [right, 1],
      ] as const) {
        p.set(
          0.109 + 0.452 * extend + 0.011 * search * sign,
          0.315 + 0.192 * extend + 0.108 * sin(PI * extend) - 0.162 * dip + 0.009 * search * sign,
          0.191 * sign - 0.092 * extend * sign,
        )
        p.lerp(rest.set(0.325, 0.571 + 0.044 * sway * sign, 0.335 * sign), empty)
      }
      return { lean, bob, look, turn, palms, open, eyes, over }
    }
    // Each neighbour notices a little later than the child. Keep their
    // hands apart until after the plate has actually touched the platform.
    const wait = delay[id]
    const stagger = (x: number) => (child ? x : ramp(x, wait * 0.8, 1))
    palms = stagger(c.palms)
    const bow = stagger(c.bow)
    const gaze = stagger(c.gaze)
    if (!child && !c.seated && id !== 'braids') return
    eyes = ramp(bow, 0.04, 0.6)
    const breathe = 0.009 * breath
    bob = bounce - 0.034 * bow + 0.031 * gaze
    lean = 0.016 + 0.077 * bow - 0.037 * gaze
    look = 0.343 + 0.037 * breath - 0.645 * bow + 0.572 * gaze
    turn = 0.084 * breath * (1 - palms)
    const forward = 0.363 + 0.04 * bow - 0.034 * gaze
    const high = id === 'braids' ? 0.593 : child ? 0.496 : 0.508
    for (const [p, sign] of [
      [left, -1],
      [right, 1],
    ] as const) {
      p.set(0.157, 0.337 + breathe, 0.218 * sign)
      p.lerp(rest.set(forward, high + bob - 0.016 * bow + 0.036 * gaze, 0.058 * sign), palms)
      p.y += 0.064 * sin(PI * palms)
    }
    return { lean, bob, look, turn, palms, open, eyes, over }
  }
}

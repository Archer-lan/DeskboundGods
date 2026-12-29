import * as T from 'three'
import { STEP, type ActorId, type Person, type Point, type State } from '../contract'
import { ground } from '../sim/geometry'
import { Clay } from '../world/clay'
import { grip } from '../world/rescue'
import { clay } from './models'

const { sin, cos, PI } = Math
const smooth = T.MathUtils.smoothstep
const mix = T.MathUtils.lerp
const clamp = T.MathUtils.clamp
const up = new T.Vector3(0, 1, 0)

// The right palm finds the knot, bun or collar on the same villager, even
// after the handcart and its handles have passed to someone else.
export function touchCloth(id: ActorId, hand: T.Vector3, amount: number, bob = 0, lean = 0) {
  const knot = id === 'driver',
    bun = id === 'bun'
  hand.x = mix(hand.x, lean + (knot ? 0.037 : bun ? 0.024 : 0.172), amount)
  hand.y = mix(hand.y, bob + (knot ? 0.915 : bun ? 0.985 : 0.526), amount)
  hand.z = mix(hand.z, knot ? 0.361 : bun ? 0.155 : 0.047, amount)
}

function makePole() {
  const c = new Clay()
  c.cylinder(0xbd642a, 0, 0.5, 0, 0.047, 0.054, 1, 10)
  for (const end of [0.058, 0.942]) {
    c.cylinder(0xffcc5d, 0, end, 0, 0.061, 0.061, 0.094, 10)
    c.cylinder(0xb13820, 0, end, 0, 0.064, 0.064, 0.039, 10)
  }
  return c.mesh('Rescue pole', clay)
}

const template = makePole()

// A worker can start the next job immediately, so use the actual thank-you
// window rather than restarting a gesture whenever their motion changes.
export function acknowledgement(s: State, id: ActorId, now: number) {
  const h = s.hazard,
    e = s.runtime.emergency
  if (e.saluteUntil <= s.tick || (h.start >= 0 && h.end < 0) || s.night.invited >= 0) return
  const start = e.saluteUntil - 40
  let joint = false
  if (h.mural && (id === 'farmer' || id === s.cart.driver)) {
    for (let i = s.log.length - 1; i >= 0 && s.log[i].step >= start; i--) {
      if (s.log[i].kind === 'jointMural') {
        joint = true
        break
      }
    }
  }
  if (!joint && e.salute !== id) return
  const t = now - start * STEP
  const rise = smooth(t, 0, 0.23) - smooth(t, 1.08, 1.62)
  return { joint, t, rise, nod: sin(PI * clamp(t / 0.57, 0, 1)) }
}

// Both ends of a rescue use this same point. The furniture and water
// surface are supplied by world/rescue, in desk coordinates.
function support(s: State, p: Person) {
  const v = s.hazard.victims.find((v) => v.id === p.id)
  const climb = p.motion === 'climb' ? (v?.progress ?? 0) : 0
  const rise = smooth(climb, 0.07, 0.99)
  const g = grip(s, p)
  const floor = ground(s, p)
  const reach = 0.162 * sin(PI * climb)
  const x = g.x + cos(p.angle) * reach
  const z = g.z + sin(p.angle) * reach
  return {
    x,
    z,
    climb,
    rise,
    surface: g.surface,
    base: mix(g.surface - 0.328, floor, rise),
    y: mix(g.y + 0.02, floor + 0.371, rise) + 0.102 * sin(PI * climb),
  }
}

export function rescueKit() {
  const pole = template.clone()
  // A long reach must not steal the pointer from the person in the water.
  pole.raycast = () => {}
  const direction = new T.Vector3()
  const target = new T.Vector3()
  function pose(s: State, id: ActorId, root: T.Group, t: number, left: T.Vector3, right: T.Vector3) {
    const p = s.people[id],
      h = s.hazard
    const v = h.victims.find((v) => v.id === id)
    const angle = root.rotation.y
    const aim = (to: Point) => {
      const a = Math.atan2(to.z + root.position.z, to.x - root.position.x) - angle
      return Math.atan2(sin(a), cos(a))
    }
    const local = (out: T.Vector3, x: number, y: number, z: number) => {
      const dx = x - root.position.x,
        dz = z + root.position.z
      return out.set(
        dx * cos(angle) + dz * sin(angle),
        y - root.position.y,
        dx * sin(angle) - dz * cos(angle),
      )
    }
    let bob = 0,
      lean = 0,
      turn = 0,
      look = 0,
      sink = 0,
      sit = 0,
      kick = 0,
      pivot = 0,
      focusY = 0.035
    const breathe = sin(t * 3.11)
    switch (p.motion) {
      case 'drift':
      case 'cling':
      case 'climb': {
        const a = support(s, p)
        const drift = v?.kind === 'drift'
        const wave = sin(t * 9)
        const hauling = h.target === id && h.helper && s.people[h.helper].motion === 'pull'
        sink = a.base - root.position.y
        focusY = Math.max(0.035, a.surface + 0.052 - root.position.y)
        local(left, a.x, a.y, a.z)
        left.y -= sink
        right.copy(left)
        left.z -= 0.16
        right.z += 0.16
        kick = wave * (1 - a.rise)
        if (p.motion === 'climb') {
          const effort = sin(a.climb * PI)
          lean = 0.06 + 0.146 * effort - 0.06 * a.rise
          bob = -0.072 * effort
          look = 0.149 - 0.593 * effort + 0.12 * a.rise
          right.y += 0.092 * Math.max(0, wave) * effort
          right.x += 0.061 * wave * effort
          left.x -= 0.057 * effort * Number(!hauling)
          break
        }
        lean = drift ? -0.049 : 0.071
        bob = 0.029 * breathe
        turn = 0.22 * sin(t * 2.45)
        look = (drift ? 0.398 : 0.201) + 0.126 * breathe
        if (!hauling) {
          // One hand never lets go. The person clinging to the bank
          // tests the next grip instead of making the same distress wave.
          const sign = drift
            ? smooth(t % 2.65, 0.02, 0.36) - smooth(t % 2.65, 1.77, 2.21)
            : smooth(t % 3.6, 1.84, 2.38) - smooth(t % 3.6, 2.69, 3.14)
          right.x = mix(right.x, drift ? 0.084 : 0.46, sign)
          right.y = mix(right.y, drift ? 0.972 + 0.082 * wave : 0.702, sign)
          right.z = mix(right.z, drift ? 0.373 + 0.126 * wave : 0.139, sign)
        }
        break
      }
      case 'pull': {
        if (!h.target) break
        const other = s.people[h.target],
          a = support(s, other)
        const reach = smooth(t, 0.06, 0.76)
        const tug = (0.5 - 0.5 * cos(t * 6.7)) * reach
        lean = 0.186 * reach - 0.119 * tug
        bob = -0.083 * reach + 0.041 * tug
        look = -0.291 + 0.121 * tug
        const start = right.set(
          0.163 + 0.118 * reach - 0.082 * tug,
          0.365 - 0.123 * reach + 0.081 * tug,
          0.116,
        )
        const x = a.x - 0.16 * sin(other.angle),
          z = a.z + 0.16 * cos(other.angle)
        local(target, x, a.y, z)
        direction.subVectors(target, start)
        const length = direction.length()
        if (length < 0.018) break
        direction.divideScalar(length)
        const extension = length * mix(0.41, 1, reach)
        left.copy(start).addScaledVector(direction, Math.min(0.236, 0.68 * extension))
        pole.visible = true
        pole.position.copy(start).addScaledVector(direction, -0.074)
        pole.quaternion.setFromUnitVectors(up, direction)
        pole.scale.y = extension + 0.1
        break
      }
      case 'rest':
      case 'recover': {
        const resting = p.motion === 'rest'
        const hurt = !!v && v.restUntil - v.landed > 40
        const elapsed = v && v.landed >= 0 ? (s.tick - v.landed) * STEP : t
        sit = resting ? smooth(elapsed, 0, 0.35) : hurt ? 1 - smooth(t, 0, 0.58) : 0
        bob = -0.162 * sit + 0.008 * breathe
        lean = 0.082 * sit
        look = -0.296 * sit + 0.038 * breathe
        left.set(0.138, 0.413 + bob, -0.136)
        right.set(0.168, 0.412 + bob, 0.097)
        const other = h.victims.find((u) => u.stage === 'water' || u.stage === 'climb')
        if (other) {
          pivot = aim(s.people[other.id])
          right.set(0.47, 0.479 + 0.052 * breathe, 0.169)
          look = 0.136
          break
        }
        if (resting) {
          // Lean on the ground with one hand and hold the bent knee.
          left.set(-0.105, 0.076, -0.244)
          right.set(0.194, 0.192, 0.102)
          turn = -0.114 * sin(t * 1.7)
          break
        }
        // On dry land wring out a cuff, then turn towards whoever helped.
        const begin = hurt ? 0.43 : 0
        const wring = smooth(t, begin, begin + 0.24) - smooth(t, 1.03, 1.42)
        left.x += 0.068 * wring
        left.y += wring * (0.112 + 0.033 * sin(17 * t))
        right.y += wring * (0.086 - 0.036 * sin(17 * t))
        left.z += 0.074 * wring
        right.z -= 0.054 * wring
        look -= 0.25 * wring
        const wave = smooth(t, 1.18, 1.43) - smooth(t, 1.73, 1.99)
        if (v?.rescuedBy && v.rescuedBy !== 'self') {
          if (v.rescuedBy !== 'player') pivot = aim(s.people[v.rescuedBy]) * smooth(t, 0.87, 1.31)
          else touchCloth(id, right, smooth(t, 0.53, 0.81) - smooth(t, 1.09, 1.36), bob, lean)
          right.y = mix(right.y, 0.934, wave)
          right.z = mix(right.z, 0.358 + 0.099 * sin(17 * t), wave)
          look += (v.rescuedBy === 'player' ? 0.601 : 0.219) * wave
        }
        break
      }
    }
    return { bob, lean, turn, look, sink, sit, kick, pivot, focusY }
  }
  return { pole, pose }
}

import * as T from 'three'
import { PEOPLE, STEP, type Pose, type State, type UiFrame } from '../contract'
import { ground } from '../sim'
import { at, type Paint } from '../world/clay'
import { clay, makeDish, makeFood } from './models'
import { ritual } from '../ritual'
import { altarDish } from './asking'
import { actorModel } from './pose'
import { cartModel } from './cart'

// Keep only two observed positions. Snaps, handovers and resets immediately
// use the new pose. The interpolation never feeds a position back to the sim.
function movement() {
  let lastTick = -1,
    distance = 0,
    advance = 0
  let fromX = 0,
    fromZ = 0,
    x = 0,
    z = 0
  const pose: Pose = { x: 0, z: 0, angle: 0 }
  return (p: Pose, tick: number, fraction: number) => {
    if (tick !== lastTick || p.x !== x || p.z !== z) {
      const dx = p.x - x,
        dz = p.z - z,
        length = Math.hypot(dx, dz)
      const elapsed = tick - lastTick
      const continuous = lastTick >= 0 && elapsed > 0 && elapsed <= 4 && length < 0.16 * elapsed
      fromX = continuous ? p.x - dx / elapsed : p.x
      fromZ = continuous ? p.z - dz / elapsed : p.z
      if (tick <= lastTick || tick === 0) distance = 0
      advance = continuous
        ? (length * (dx * Math.cos(p.angle) + dz * Math.sin(p.angle) < 0 ? -1 : 1)) / elapsed
        : 0
      distance += advance * elapsed
      x = p.x
      z = p.z
      lastTick = tick
    }
    pose.x = T.MathUtils.lerp(fromX, x, fraction)
    pose.z = T.MathUtils.lerp(fromZ, z, fraction)
    pose.angle = p.angle
    return { pose, distance: distance - advance * (1 - fraction), moving: advance !== 0 }
  }
}

export function createActors(scene: T.Scene, paint?: Paint) {
  const company = new T.Group()
  const portion = makeFood()
  const cart = cartModel(portion)
  // One prop from the first stride through the release. During the walk
  // its pick target precedes the child's root so the root remains the
  // camera anchor. Once placed it belongs exclusively to the altar.
  const dish = makeDish()
  dish.visible = false
  const cartTrack = movement()
  const actors = PEOPLE.map((id, i) => ({ id, track: movement(), ...actorModel(id, i, portion) }))
  company.add(dish, cart.model, ...actors.map((a) => a.root))
  if (paint) {
    const surface = paint(),
      joints = paint()
    joints.vertexColors = false // Instance colors on the limbs, vertex colors elsewhere.
    company.traverse((o) => {
      if (o instanceof T.Mesh && o.material === clay) o.material = surface
      if (o instanceof T.InstancedMesh && o.name === 'Joints') o.material = joints
    })
  }
  scene.add(company)

  const axle = { x: 0, z: 0 }
  function update(s: State, ui: UiFrame) {
    const f = T.MathUtils.clamp(ui.time / STEP - s.tick, 0, 1)
    const cue = ritual(s, ui)
    dish.visible = cue.seated
    dish.userData.pick = cue.seated ? 'altar' : 'child'
    if (cue.seated) dish.position.copy(altarDish)
    const c = cartTrack(s.cart, s.tick, f)
    axle.x = c.pose.x + 0.45 * Math.cos(c.pose.angle)
    axle.z = c.pose.z + 0.45 * Math.sin(c.pose.angle)
    const cartY = ground(s, axle)
    at(cart.model, c.pose, cartY, c.pose.angle)
    cart.update(s, c.distance)
    for (const a of actors) {
      const person = s.people[a.id]
      const p = a.track(person, s.tick, f)
      // Use the cart's interpolation offset while gripping it. Independent
      // interpolation of two points drifts on turns and at handovers.
      if (
        a.id === s.cart.driver &&
        s.cart.phase !== 'foot' &&
        (person.motion === 'push' ||
          person.motion === 'load' ||
          person.motion === 'unload' ||
          (person.motion === 'shade' && s.cart.phase === 'out'))
      ) {
        p.pose.x = person.x + c.pose.x - s.cart.x
        p.pose.z = person.z + c.pose.z - s.cart.z
      }
      const y = ground(s, p.pose)
      at(a.root, p.pose, y, p.pose.angle)
      a.pose(s, ui, p.distance, p.moving, cartY - y, cue, dish)
    }
  }
  return { update }
}

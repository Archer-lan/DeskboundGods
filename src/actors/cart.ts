import * as T from 'three'
import type { State } from '../contract'
import { Clay } from '../world/clay'
import { clay, makeWheel, shadow, SIDES } from './models'

// Driver's feet are 0.66 H behind the centre of the combined footprint.
export const behind = 0.66
export const gripX = -0.41,
  gripY = 0.435,
  gripZ = 0.185

export function slot(v: T.Vector3, index: number) {
  return v.set(0.722 - Math.floor(index / 2) * 0.264, 0.43, index % 2 ? -0.118 : 0.118)
}

export function cartModel(portion: T.Mesh) {
  const c = new Clay()
  c.box(0x7c4528, 0.45, 0.255, 0, 0.88, 0.089, 0.526, 0.03)
  for (const side of SIDES) {
    c.box(0xbb783a, 0.45, 0.36, side * 0.245, 0.88, 0.21, 0.052, 0.021)
    c.box(0xf1b461, 0.45, 0.47, side * 0.245, 0.88, 0.048, 0.06, 0.02)
    c.box(0x86472a, -0.12, 0.407, side * gripZ, 0.66, 0.061, 0.065, 0.024, 0, 0, -0.1)
    c.box(0xe4a84d, gripX, 0.435, side * gripZ, 0.136, 0.074, 0.074, 0.024)
    c.box(0x74412a, 0.45 + 0.417 * side, 0.34, 0, 0.057, 0.16, 0.479, 0.018)
    c.box(0xb97039, 0.45 + 0.417 * side, 0.427, 0, 0.062, 0.048, 0.48, 0.018)
  }
  c.cylinder(0x6b3926, 0.45, 0.173, 0, 0.044, 0.044, 0.65, 12, Math.PI / 2)
  const model = c.mesh('Handcart', clay)
  const wheels = [makeWheel(), makeWheel()]
  const spot = shadow(1.62, 1.05)
  spot.position.x = 0.45
  wheels[0].position.set(0.45, 0.173, -0.31)
  wheels[1].position.set(0.45, 0.173, 0.31)
  const food = new T.InstancedMesh(portion.geometry, clay, 6)
  food.name = 'Cargo'
  food.castShadow = food.receiveShadow = true
  const center = new T.Vector3(),
    matrix = new T.Matrix4()
  for (let i = 0; i < 6; i++) food.setMatrixAt(i, matrix.makeTranslation(slot(center, i)))
  food.computeBoundingSphere()
  model.add(...wheels, spot, food)

  function update(s: State, roll: number) {
    for (const w of wheels) w.rotation.z = -roll / 0.173
    // The current unloading parcel is in the worker's animation until
    // the simulation actually books it. Never draw that portion twice.
    const unloading = s.cart.phase === 'unload' && s.people[s.cart.driver].motion === 'unload'
    food.count = Math.max(0, s.cart.food - Number(unloading))
    food.visible = food.count > 0
  }
  return { model, update }
}

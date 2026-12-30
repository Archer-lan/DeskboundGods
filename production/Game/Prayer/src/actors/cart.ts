import * as T from 'three'
import type { State } from '../contract'
import { Clay } from '../world/clay'
import { clay, makeWheel, shadow, SIDES } from './models'

// Driver's feet are 0.66 H behind the centre of the combined footprint.
export const behind = .66
export const gripX = -.41, gripY = .435, gripZ = .185

export function slot(v:T.Vector3, index:number) {
  return v.set(.722 - Math.floor(index/2)*.264, .43, index%2 ? -.118 : .118)
}

export function cartModel(portion:T.Mesh) {
  const c = new Clay()
  c.box(0x7c4528, .45,.255,0, .88,.089,.526,.03)
  for(const side of SIDES) {
    c.box(0xbb783a, .45,.36,side*.245, .88,.21,.052,.021)
    c.box(0xf1b461, .45,.47,side*.245, .88,.048,.06,.02)
    c.box(0x86472a, -.12,.407,side*gripZ, .66,.061,.065,.024, 0,0,-.1)
    c.box(0xe4a84d, gripX,.435,side*gripZ, .136,.074,.074,.024)
    c.box(0x74412a, .45+.417*side,.34,0, .057,.16,.479,.018)
    c.box(0xb97039, .45+.417*side,.427,0, .062,.048,.48,.018)
  }
  c.cylinder(0x6b3926,.45,.173,0,.044,.044,.65,12,Math.PI/2)
  const model=c.mesh('Handcart',clay)
  const wheels = [makeWheel(),makeWheel()]
  const spot = shadow(1.62,1.05)
  spot.position.x=.45
  wheels[0].position.set(.45,.173,-.31)
  wheels[1].position.set(.45,.173,.31)
  const food = new T.InstancedMesh(portion.geometry,clay,6)
  food.name='Cargo'
  food.castShadow=food.receiveShadow=true
  const center=new T.Vector3(), matrix=new T.Matrix4()
  for(let i=0; i<6; i++) food.setMatrixAt(i,matrix.makeTranslation(slot(center,i)))
  food.computeBoundingSphere()
  model.add(...wheels, spot, food)

  function update(s:State, roll:number) {
    for(const w of wheels) w.rotation.z=-roll/.173
    // The current unloading parcel is in the worker's animation until
    // the simulation actually books it. Never draw that portion twice.
    const unloading=s.cart.phase==='unload' && s.people[s.cart.driver].motion==='unload'
    food.count=Math.max(0,s.cart.food-Number(unloading))
    food.visible=food.count>0
  }
  return { model,update }
}

import {MathUtils} from 'three'
import {collectible} from '../../../Game/Prayer/src/sim/board.ts'

const {atan2,sin,cos,hypot,PI}=Math
const wrap=x=>atan2(sin(x),cos(x))
const {smoothstep:ramp,lerp:mix}=MathUtils

// The rule continues to own the unique gift. When ownership switches at
// pickup, show the same geometry on the existing food mesh. Never send
// visual interpolation back to the simulation or the picking controls.
export function makeCrumb(scene){
 const cookie=scene.getObjectByName('biscuit edge').geometry
 let portion,tracked,source,carryAngle=0,mealAngle=0,prev='',last=0,turn=1
 function prepare(k,reset){
    const {root,p,s,motion:m,t,held,figure}=k
    if(!portion)portion=held.geometry
    held.geometry=portion
    held.rotation.set(0,0,0)
    k.scoopCrumb=0
    if(reset){source=undefined;prev='';tracked=undefined}
    const r=s.runtime
    const carrying=m==='carry'&&r.giftInHand>0
    k.holdingCrumb=carrying
    k.crumbOffset=0
    const eating=m==='eat'&&r.meal>=0&&k.now-r.meal*.05<3.3
    const groundGift=m==='walk'&&s.gifts.find(g=>collectible(s,g))
    const yaw=root.rotation.y+figure.rotation.y
    let visual=yaw
    if(groundGift){
       const x=groundGift.x-root.position.x,z=groundGift.z+root.position.z
       const angle=atan2(z,x),d=hypot(x,z)
       const aligned=cos(angle-yaw)>.67
       if(d<1.1&&aligned){
         source={x:groundGift.x,z:groundGift.z,dir:angle,at:k.now}
         // Only the outgoing collector bends down, as she comes within
         // reach. A player can still move the biscuit away up to pickup.
         k.scoopCrumb=1-ramp(d,.44,.82)
       }else source=undefined
    }
    if(carrying){
       if(tracked!==r.giftInHand){
          tracked=r.giftInHand
          if(!source||k.now-source.at>.17)source=null
          carryAngle=source?source.dir:yaw
          turn=wrap(yaw-carryAngle)<0?-1:1
       }
       if(source){
          // Turn past the long side of the basket only after lifting
          // the biscuit clear of the table. Keep the angle unwrapped.
          const delta=wrap(yaw-carryAngle)
          const through=delta*turn<0&&Math.abs(delta)>2.4?delta+turn*2*PI:delta
          visual=carryAngle+through*ramp(t,.06,.46)
          k.scoopCrumb=1-ramp(t,0,.235)
       }
    }else{
       if(eating){
         if(prev==='carry')mealAngle=last
         else if(prev!=='eat')mealAngle=yaw
         visual=mealAngle+wrap(yaw-mealAngle)*ramp(t,0,.36)
       }
       tracked=undefined
    }
    if(source&&k.scoopCrumb){
       const along=hypot(source.x-root.position.x,source.z+root.position.z)
       k.crumbOffset=MathUtils.clamp(along-.37,-.06,.12)*k.scoopCrumb
    }
    figure.rotation.y+=wrap(visual-yaw)
    last=visual;prev=m
    return carrying
 }
 function display(k,carrying){
   if(!carrying)return
   const {held,scoopCrumb:a,root}=k
   held.geometry=cookie
   const radius=mix(.46,1,a)
   held.scale.set(radius,mix(.95,1,a),radius)
   held.rotation.z=-PI*.32*(1-a)
   if(source&&a>0){
      const along=hypot(source.x-root.position.x,source.z+root.position.z)
      held.position.x+=k.crumbOffset
   }
 }
 return {prepare,display}
}

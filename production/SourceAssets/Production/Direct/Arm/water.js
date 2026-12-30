// CH05 in the live R4b farm. Reuses A2's Bowl grip and two-link IK,
// but takes every transition from the current action and physical position.
import {PLOTS,U} from '../../../Game/Prayer/src/hydro.ts'
import {ground} from '../../../Game/Prayer/src/sim/geometry.ts'
import * as T from 'three'
import {fitMark} from '../Motion/mark.js'
import {pourAngle} from './liquid.js'

const v=(...a)=>new T.Vector3(...a)
const q=()=>new T.Quaternion()
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1)
const {sin,cos,PI,sqrt}=Math
const {lerp,clamp,smoothstep}=T.MathUtils
const spin=(axis,angle)=>q().setFromAxisAngle(axis,angle)
const delta=(a,b)=>q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())
const vec=(a,b)=>b.clone().sub(a)
const SIDE=.224
const CARRY=true
const mount=spin(Y,PI/2)
const carried=v(0,.522,.368)

// Two fixed-length segments, solved in the actor's frame. Keep a bend in
// the knee/elbow and never stretch a bone to chase an unreachable target.
function joint(a,b,u,l,pole){
  const axis=vec(a,b),d=axis.length()
  axis.divideScalar(d)
  const offset=pole.clone().addScaledVector(axis,-axis.dot(pole)).normalize()
  const t=(d*d+u*u-l*l)/(2*d)
  return a.clone().addScaledVector(axis,t).addScaledVector(offset,sqrt(Math.max(0,u*u-t*t)))
}

export function makeWater(fit,animations){
  const objects=[]
  fit.traverse(b=>{if(b.isBone)objects.push(b)})
  function snapshot(){
    fit.updateWorldMatrix(true,true)
    const basis=fit.matrixWorld.clone().invert()
    return Object.fromEntries(objects.map(b=>{
      const p=v(),r=q(),s=v()
      basis.clone().multiply(b.matrixWorld).decompose(p,r,s)
      return [b.name,{bone:b,p,r:r.normalize()}]
    }))
  }
  const rest=snapshot()
  const mixer=new T.AnimationMixer(fit)
  mixer.clipAction(T.AnimationClip.findByName(animations,'Bowl')).play()
  mixer.setTime(.9)
  const base=snapshot()
  mixer.stopAllAction()
  const sides=['L','R'].map((id,i)=>{
    const [A,E,W,G]=['Arm','Forearm','Hand','Grip'].map(n=>base[n+'_'+id])
    const [H,K,F]=['Thigh','Shin','Foot'].map(n=>rest[n+'_'+id])
    return {id,s:i?-1:1,key:i?'right':'left',A,E,W,G,H,K,F, socket:A.bone.position.clone(),
      upper:A.p.distanceTo(E.p),lower:E.p.distanceTo(W.p),
      thigh:H.p.distanceTo(K.p),shin:K.p.distanceTo(F.p)}
  })
  const placed={}
  function set(part,rotation){
    const b=part.bone,parent=placed[b.parent.name]
    if(parent)b.quaternion.copy(parent).invert().multiply(rotation)
    else b.quaternion.copy(rotation)
    placed[b.name]=rotation
  }

  function release(){
    for(const {A,socket}of sides)A.bone.position.copy(socket)
  }
  function update(k){
    release()
    const props=k.farm.props
    if(!props.visible)return false
    const bowl=props.getObjectByName('Water bowl')
    // A wet spare bowl rests on the ground during sowing, not in either hand.
    const m=k.motion
    if(!bowl?.visible || m==='sow')return false
    fitMark(bowl)
    const {s,p,t}=k, water=s.water, farm=s.runtime.farm
    const ring=props.getObjectByName('Ripple'),stream=props.getObjectByName('Pouring')
    const field=PLOTS[farm.field]
    const near=pt=>pt?1-smoothstep(Math.hypot(p.x-pt.x,p.z-pt.z),1.22,1.9):0
    const lift=m==='scoop'?1:water.held==='cap'?0:near(water.cap)
    const ask=m==='blocked'||m==='dry'
    const reach=ask?0:(1-lift)*(m==='pour'?1:near(field))
    const cap=lift*lift
    const S=(a,b)=>smoothstep(t,a,b)
    const scoop=m==='scoop'?S(.30,1.1)-S(1.50,2):0
    const pouring=m==='pour' && field && water.bowl>0 && water.plots[farm.field].water<2*U
    const intent=pouring?S(.35,1.47)-S(1.74,2.07):0
    const pouringTilt=pouring?pourAngle(k,intent):0
    // A shallow fill needs a steeper angle earlier. Reach down with it
    // so the back of the ceramic clears the chin at every fill level.
    const pour=Math.max(intent,smoothstep(pouringTilt,.25,1.10))
    const clear=reach*(1-pour)
    const capY=.095+.33*water.capLeft/(2.5*U)
    const depth=clamp((.425-capY)/.33,0,1)
    const dip=.87+.42*depth
    const tip=ask&&!water.bowl ? clamp(-bowl.rotation.z,0,PI):0
    const show=ask?clamp((bowl.position.y-.38)/.21,0,1):0
    // The empty-bowl appeal follows the R4b display beat. A full half-turn
    // would put the Tripo cuffs inside the bowl and the rim inside the head.
    const tilt=dip*scoop+pouringTilt+tip*(1.32-.36*lift)/PI
    const walk=k.moving?1:0
    const distance=k.distance, stride=.47
    const cycle=distance/stride
    const sway=cos(2*PI*cycle),bounce=sway*sway*walk
    const support=sin(2*PI*cycle)
    const feet=sides.map(({F,s,id})=>{
      const a=(cycle+(s<0?.5:0))%1
      const u=Math.max(0,2*a-1)
      const z=stride*(.25-a+(u*u*(3-2*u)))
      const swing=sin(PI*u)**2*walk
      const foot=v(F.p.x,.103+.059*swing-(s<0?.00019:0),z*walk-.111*cap)
      if(walk||k.root.position.y){
        const a=k.root.rotation.y+k.figure.rotation.y
        const x=k.root.position.x+cos(a)*foot.z-sin(a)*foot.x
        const z=-k.root.position.z+sin(a)*foot.z+cos(a)*foot.x
        foot.y+=ground(k.s,{x,z})-k.root.position.y
      }
      return {id,p:foot,pitch:.162*sin(2*PI*u)*swing}
    })
    const roll=.024*walk*support
    const lean=.028+.10*show+.163*lift+(.247+.105*depth)*scoop+.096*reach+.113*pour
    const yaw=.038*walk*sway
    const torso=spin(Y,yaw).multiply(spin(X,lean)).multiply(spin(Z,roll))
    const travel=CARRY&&!ask?1-smoothstep(lift+reach,0,.60):0
    const shift=v(.012*support*walk, -.006-(.040-.011*depth)*scoop-.006*reach-.012*walk-(.027-.012*travel)*bounce,
      -.028*cap+.021*reach)
    for(const [i,{H,thigh,shin}] of sides.entries()){
      const foot=feet[i].p
      const dx=foot.x-H.p.x-shift.x,dz=foot.z-H.p.z-shift.z
      shift.y=Math.min(shift.y,foot.y-H.p.y+sqrt(Math.max(0,(thigh+shin-.001)**2-dx*dx-dz*dz)))
    }
    fit.position.copy(shift)
    set(rest.Pelvis,rest.Pelvis.r)
    set(rest.Spine,torso.clone().multiply(rest.Spine.r))
    const look=.055-.095*lift+.15*scoop-.095*reach+.10*pour+.015*walk*support-.22*show-.4*k.lift
    const glance=ask?.16*k.turn:0
    set(rest.Head,spin(Y,glance).multiply(spin(X,look)).multiply(rest.Head.r))
    for(const [i,{H,K,F,s,thigh,shin}] of sides.entries()){
      const hip=H.p.clone().add(shift),foot=feet[i].p
      const knee=joint(hip,foot,thigh,shin,v(.10*s,0,1))
      set(H,delta(vec(H.p,K.p),vec(hip,knee)).multiply(H.r))
      set(K,delta(vec(K.p,F.p),vec(knee,foot)).multiply(K.r))
      set(F,spin(X,feet[i].pitch).multiply(F.r))
    }
    const lowY=capY-Math.min(.028,.3*(capY-.095))-.098*cos(dip)+.227*sin(dip)
    const center=v(.006*support*walk,
      .522-.007*bounce+(ask?.065:.136)*lift+(lowY-.658)*scoop+.136*reach-.094*pour+.050*clear+.02*show,
      .368+.105*lift-.009*scoop+.105*reach-.053*pour)
    center.y-=.025*travel
    center.z-=.020*travel
    const angle=spin(X,tilt)
    // As the cap empties, move the grip back and lead with the lip.
    // This raises the cuffs clear of the shell without stretching the arms.
    const radius=ask?-.11:lerp(SIDE,-.19,lift+reach)-.035*clear-.27*depth*scoop
    const targets=sides.map(side=>{
      const {A,W,s,upper,lower,socket}=side
      // Rotate the shoulder around Spine. Its radius as well as both arm
      // segments stay fixed. This leaves room to reach around the wide bowl.
      const local=A.bone.position
      local.x+=s*.025*travel
      local.z+=.045*travel
      local.y=sqrt(socket.lengthSq()-local.x**2-local.z**2)
      const shoulder=local.clone().applyQuaternion(torso).add(rest.Spine.p).add(shift)
      // Roll the entire palm around the circular wall. Preserve the fitted
      // orientation and surface contact relative to the bowl as it tips.
      const turn=angle.clone().multiply(spin(Y,-s*radius))
      const wrist=vec(carried,W.p).applyQuaternion(turn)
      if(travel>0){
        // Hold the broad shoulder of the cup between the cupped palms.
        // Keep the correction in the moving contact frame. The short
        // outward arc clears the convex belly while releasing that hold.
        const arc=.0256*travel*(1-travel)
        const hand=turn.clone().multiply(spin(Y,s*.224))
        wrist.add(v(s*(.05215*travel+arc),.04719*travel,-.06276*travel).applyQuaternion(hand))
        const palm=q().setFromEuler(new T.Euler(-.146*travel,-s*.17*travel,-s*.468*travel,'YXZ'))
        turn.copy(hand).multiply(palm).multiply(spin(Y,-s*.224))
        // Move wrist and hand together along the ceramic surface.
        const arcTurn=spin(Y,-s*.22*travel)
        wrist.applyQuaternion(arcTurn)
        turn.premultiply(arcTurn)
      }
      const dx=wrist.x+center.x-shoulder.x,dy=wrist.y+center.y-shoulder.y
      const limit=shoulder.z-wrist.z+sqrt(Math.max(0,(upper+lower-.004)**2-dx*dx-dy*dy))
      center.z=Math.min(center.z,limit)
      return {shoulder,turn,wrist}
    })
    // fit's parent turns +Z forward to the figure's +X, props are siblings.
    bowl.position.copy(center).applyQuaternion(mount)
    bowl.quaternion.copy(mount).multiply(angle)
    for(const [i,{s,A,E,W,upper,lower}] of sides.entries()){
      const {shoulder,turn,wrist}=targets[i]
      wrist.add(center)
      const axis=vec(shoulder,wrist)
      const pole=vec(A.p,E.p).applyQuaternion(delta(vec(A.p,W.p),axis))
      const elbowRoll=ask?.25:lerp(.65,.25,lift+reach)+1.22*scoop+1.495*travel
      pole.applyAxisAngle(axis.clone().normalize(),s*(elbowRoll+1.62*Math.min(tilt,1.10)))
      const elbow=joint(shoulder,wrist,upper,lower,pole)
      set(A,delta(vec(A.p,E.p),vec(shoulder,elbow)).multiply(A.r))
      set(E,delta(vec(E.p,W.p),vec(elbow,wrist)).multiply(E.r))
      set(W,turn.multiply(W.r))
    }
    // Keep the existing Game/Prayer water, transfer, jet and ripple visibility.
    // The original stream curve ends at (+.247,-1,0) before scaling.
    const rim=v(0,.098,.227).applyQuaternion(bowl.quaternion).add(bowl.position)
    if(m==='scoop'){
      ring.visible=water.held!=='cap'&&water.capLeft>0&&rim.y<capY
      if(ring.visible){
        ring.position.copy(rim).y=capY+.008
        ring.scale.setScalar(.71+.65*((t*2)%1))
      }
    }
    if(stream.visible){
      stream.position.copy(rim)
      stream.rotation.y=0
      stream.scale.y=Math.max(.02,rim.y-.22)
      ring.position.copy(rim)
      ring.position.x+=.247*stream.scale.x
      ring.position.y=.232
    }
    return true
  }
  return Object.assign(update,{release})
}

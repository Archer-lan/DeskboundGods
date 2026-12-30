import {ground} from '../../../Game/Prayer/src/sim/geometry.ts'
import {biscuitPitch} from './crumb.js'
import * as T from 'three'

const v=(...a)=>new T.Vector3(...a)
const q=()=>new T.Quaternion()
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1)
const {sin,cos,PI,sqrt,hypot}=Math
const {smoothstep:ramp,lerp:mix,clamp}=T.MathUtils
const spin=(axis,angle)=>q().setFromAxisAngle(axis,angle)
const delta=(a,b)=>q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())
const vec=(a,b)=>b.clone().sub(a)


// Two fixed-length segments, solved in the actor's frame. Keep a bend in
// the knee/elbow and never stretch a bone to chase an unreachable target.
function joint(a,b,u,l,pole){
  const axis=vec(a,b),d=axis.length()
  axis.divideScalar(d)
  const offset=pole.clone().addScaledVector(axis,-axis.dot(pole)).normalize()
  const t=(d*d+u*u-l*l)/(2*d)
  return a.clone().addScaledVector(axis,t).addScaledVector(offset,sqrt(Math.max(0,u*u-t*t)))
}

export function makeBody(fit,animations){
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
    return {id,s:i?-1:1,key:i?'right':'left',A,E,W,G,H,K,F,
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

  // Figure axes (+X forward) and Tripo axes (+Z forward) differ by a quarter turn.
  const fromFigure=a=>v(-a.z,a.y,a.x)
  const toFigure=(a,b)=>a.set(b.z,b.y,-b.x)
  const width=.235
  function stride(k,s,walking){
    const u=T.MathUtils.euclideanModulo(k.distance/width+(s<0?1:0),2)
    const fly=clamp(u-1,0,1),up=sin(fly*PI)**2
    // With u in [0,1] the sole's velocity cancels the root's velocity.
    const z=width*(.5-u+2*ramp(fly,0,1))
    const p=v(.074*s,.103-(s<0?.00019:0),z*walking)
    const sit=k.sit||0,seat=k.seat||0
    p.z+=.178*seat+.206*sit+(s<0?.127*k.probe:0)
    if(k.wet){
      p.z=-.10+.067*s*k.kick
      p.y+=.113*Math.max(0,-s*k.kick)
    }else{
      p.y+=.059*up*walking-.056*seat+(s<0?.082*k.probe:0)
      if(k.moving || k.root.position.y){
        const a=k.root.rotation.y+k.figure.rotation.y
        const x=k.root.position.x+cos(a)*p.z-sin(a)*p.x
        const z=-k.root.position.z+sin(a)*p.z+cos(a)*p.x
        p.y+=ground(k.s,{x,z})-k.root.position.y
      }
    }
    return {p,pitch:.162*sin(fly*2*PI)*up*walking}
  }

  return function update(k){
    const {motion:m,held,t,now,seat,sit,wet,lift}=k
    const walk=k.moving&&!k.urgent?1:0
    const phase=PI*k.distance/width,rock=sin(phase)*walk,swing=cos(phase)*walk
    const breath=sin(3.1*now+3.84)
    const eat=m==='eat'
    const carry=m==='carry'
    const thanks=eat?k.cue.thanks:0
    const bite=eat?(ramp(t,.05,.37)-ramp(t,.49,.74)+ramp(t,.78,1.09)-ramp(t,1.20,1.51)):0
    const seated=seat+sit
    const tuck=k.tuck||0
    const scoop=m==='walk'||carry?clamp(k.scoopCrumb??0,0,1):0
    const lean=mix(clamp(.037+1.84*k.lean+.052*walk+.125*seat+.068*bite,-.17,.55),.996,scoop)
    const torso=spin(Y,-.064*swing*(1-scoop)).multiply(spin(X,lean)).multiply(spin(Z,-.031*rock*(1-scoop)))
    const shift=v(.010*rock,-.009+.002*breath-.026*swing*swing-.005*walk,0)
    shift.y+=-.152*seat-.196*sit
    if(!seated)shift.y+=clamp(k.bob-k.bounce,-.12,0)*(eat?.26:.8)
    if(!walk&&!seated&&!wet)shift.z+=.046*ramp(lean,.16,.49)
    const carryY=shift.y
    const close=clamp(.06*scoop-(k.crumbOffset||0),0,.12)
    shift.lerp(v(0,-.184,-.079),scoop)
    shift.z-=close*.77
    const feet=sides.map(({s})=>stride(k,s,walk))
    // Clear the front of the shoes before the biscuit lies flat.
    for(const f of feet)f.p.z=mix(f.p.z,-.061-close*.88,ramp(scoop,.35,.91))
    for(const [i,{H,thigh,shin}] of sides.entries()){
      const f=feet[i].p
      const dx=f.x-H.p.x-shift.x,dz=f.z-H.p.z-shift.z
      shift.y=Math.min(shift.y,f.y-H.p.y+sqrt(Math.max(0,(thigh+shin-.001)**2-dx*dx-dz*dz)))
    }
    fit.position.copy(shift)
    set(rest.Pelvis,rest.Pelvis.r)
    set(rest.Spine,torso.clone().multiply(rest.Spine.r))
    const nod=mix(clamp(-.052-.79*k.look+.051*bite-.052*lift,-.73,.57),.89,scoop)
    set(rest.Head,spin(Y,clamp(k.turn,-1.21,1.21)*(1-scoop)).multiply(spin(X,nod)).multiply(rest.Head.r))

    // The original one-portion prop changes hands only on the simulation's
    // pickup/meal events. No private copy, timer or delivery is introduced.
    let food=null,portion=0
    if(carry||eat){
      const near=1-ramp(hypot(k.root.position.x+2.68,k.root.position.z-3.47),.72,1.01)
      const chew=ramp(t,.33,.58)*.27+ramp(t,1.05,1.36)*.39
      portion=carry?1:(1-chew)*(1-ramp(t,1.36,1.56))
      food=v(.005*rock,.533+.029*near*(1-bite)+.36*carryY,.280)
      if(eat){
        food.y+=.112*bite
        food.z+=(.041-.114*chew)*bite-.012*chew
      }
      if(!scoop)held.scale.setScalar(portion)
      food.lerp(v(0,.08,.37),scoop)
      if(k.holdingCrumb){
        food.set(.005*rock,.550+.022*near+.30*carryY,.493)
          .lerp(v(0,.092,.37),scoop)
        food.z+=.049*sin(PI*scoop)
      }
      toFigure(held.position,food)
      held.visible=portion>.001
    }
    const result={left:null,right:null}
    for(const [i,{id,s,key,H,K,F,thigh,shin,A,E,W,G,upper,lower}] of sides.entries()){
      const hip=H.p.clone().add(shift),foot=feet[i].p
      const knee=joint(hip,foot,thigh,shin,v(.116*s,0,1))
      set(H,delta(vec(H.p,K.p),vec(hip,knee)).multiply(H.r))
      set(K,delta(vec(K.p,F.p),vec(knee,foot)).multiply(K.r))
      set(F,spin(X,feet[i].pitch).multiply(F.r))
      const shoulder=vec(rest.Spine.p,A.p).applyQuaternion(torso).add(rest.Spine.p).add(shift)
      const restHand=rest['Hand_'+id].r
      const flat=spin(Y,-s*PI/2).multiply(restHand)
      const cradle=spin(Z,-s*PI/2).multiply(flat)
      const target=fromFigure(i?k.right:k.left)
      const relaxed=(m==='walk'||m==='idle')&&target.y<.53&&!lift
      const wrist=v()
      let hand
      if(relaxed){
        const cycle=walk*s*swing
        wrist.set(s*(.177+.014*rock),.418+shift.y+.051*cycle*cycle,.061-.125*cycle)
        wrist.lerp(v(s*.141,.495+shift.y,.146),tuck)
        hand=spin(X,mix(1.02+cycle*.74,.36,tuck)).multiply(flat)
      }else if(food){
        const settle=eat?Math.max(thanks,ramp(t,1.42,1.64)):0
        wrist.copy(food)
        wrist.x+=s*(.030+.113*portion+(s<0?.016*(1-portion):.009*ramp(1-portion,.55,.76)))
        wrist.y-=.022
        wrist.z-=.067+.006*bite
        hand=cradle.clone()
        if(eat){
          const wave=v(-.254-.024*sin(9*t),.734+.015*sin(8*t),.157)
          const end=v(.082,.507,.142)
          const bye=v(.181*s,.414,.095).lerp(i?wave:end,thanks)
          wrist.lerp(bye,settle)
          const greet=spin(X,i?-1.18:-.16).multiply(flat)
          hand.slerp(spin(X,.97).multiply(flat).slerp(greet,thanks),settle)
        }
      }else{
        // Map the game's task targets to the shorter hands. Solve both
        // forearms to their reachable limit, leaving the geometry intact.
        target.x=s*Math.max(.065,target.x*s)
        if(target.z<.145&&target.y<.665)target.x=s*Math.max(.181,Math.abs(target.x))
        if(target.y>.71)target.z=Math.max(.15,target.z)
        const dir=vec(shoulder,target).normalize()
        const pitch=clamp(Math.atan2(-dir.y,Math.max(.062,dir.z)),-1.08,1.23)
        hand=spin(X,pitch).multiply(flat)
        const g=vec(W.p,G.p).applyQuaternion(hand.clone().multiply(W.r.clone().invert()))
        wrist.copy(target).sub(g)
        if(seat){
          wrist.z=Math.min(wrist.z,.226)
          wrist.y=Math.max(wrist.y,.49)
        }
      }
      // Pick up the same crumb on the way in and out. Actor-local targets
      // are independent of dropping, consumption and item ownership.
      if(k.holdingCrumb || scoop>0 && !carry){
        // Meet the large, flat biscuit on the near arc. As it comes up,
        // roll the wrists around that arc and onto its opposite sides.
        const a=carry?scoop:1
        const radius=.321,tilt=biscuitPitch(a)
        const angle=.78+.054*sin(PI*a)+.01*a
        const frame=spin(X,tilt).multiply(spin(Y,s*angle))
        const aim=food?.clone()??v(0,.092,.37)
        aim.z+=k.crumbOffset||0
        const reach=.036-.0035*sin(PI*a)-.018*ramp(a,.53,1)
        const contact=v(s*(radius+reach),mix(.011,.14,a),-.058).applyQuaternion(frame).add(aim)
        const grip=frame.multiply(spin(X,1.25*a)).multiply(cradle)
        wrist.lerp(contact,carry?1:scoop)
        hand.slerp(grip,carry?1:scoop)
      }else if(scoop){
        const pitch=1.34*scoop
        const scoopHand=spin(X,pitch).multiply(cradle)
        const aim=food??v(0,.08,.37)
        const wristAtFood=v(.143*s,-.022,-.067).applyAxisAngle(X,food?pitch:1.34).add(aim)
        if(food){
          wrist.copy(wristAtFood)
          hand.copy(scoopHand)
        }else{
          wrist.lerp(wristAtFood,scoop)
          hand.slerp(spin(X,1.34).multiply(cradle),scoop)
        }
      }
      const axis=vec(shoulder,wrist)
      axis.setLength(clamp(axis.length(),.09,upper+lower-.0025))
      wrist.copy(shoulder).add(axis)
      const pole=v(s,-.8,-.31)
      const elbow=joint(shoulder,wrist,upper,lower,pole)
      set(A,delta(vec(A.p,E.p),vec(shoulder,elbow)).multiply(A.r))
      set(E,delta(vec(E.p,W.p),vec(elbow,wrist)).multiply(E.r))
      set(W,hand)
      const grip=vec(W.p,G.p).applyQuaternion(hand.clone().multiply(W.r.clone().invert())).add(wrist)
      result[key]=grip.toArray()
      if(i&&k.feast.props.visible){
        const cup=k.feast.props.getObjectByName('Toast')
        if(cup?.visible)toFigure(cup.position,grip).y+=.112
      }
    }
    fit.updateMatrixWorld(true)
    return result
  }
}

import * as T from 'three'
import {fitMark} from './mark.js'

const v=(...a)=>new T.Vector3(...a)
const q=()=>new T.Quaternion()
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1)
const {sin,cos,PI,sqrt}=Math
const {lerp,clamp,smoothstep}=T.MathUtils
const spin=(axis,angle)=>q().setFromAxisAngle(axis,angle)
const delta=(a,b)=>q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())
const vec=(a,b)=>b.clone().sub(a)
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

// Table-space footfalls for the recorded first trip. Each landing takes
// the weight from the other foot. Sampling by frame makes seeks repeatable.
function footprints(){
  const plan={L:[],R:[]}
  let last
  function arrive(id,t,x,z,yaw,leave=last){
    plan[id].push({t,leave,p:v(x,0,z),yaw})
    last=t
  }
  const incoming=Math.atan2(10.64,3.52),d=Math.hypot(10.64,3.52)
  const north=.57
  const atBed=(id,t)=>{
    const x=id==='L'?.074:-.074
    arrive(id,t,-4-x*cos(north),.7+x*sin(north),north)
  }
  // Straight stretches have 0.25 H between alternating heel strikes.
  for(let i=36;i<=42;i++){
    const x=i%2?-.074:.074,z=i*.25+.125-d
    arrive(i%2?'R':'L',5+i*.25/.075,
      -12.5-x*cos(incoming)-z*sin(incoming),.7+x*sin(incoming)-z*cos(incoming),incoming)
  }
  // Short closing steps keep the toes clear of the cap wall.
  arrive('R',148.33,-12.142,.777,.95)
  arrive('L',151.9,-12.485,.838,.30)
  arrive('R',154.4,-12.345,.782,.10)
  arrive('L',157.5,-12.574,.811,0)
  arrive('R',160.5,-12.426,.811,0)
  arrive('R',195.75,-12.310,.843,-1.24,192.5)
  arrive('L',199.2,-12.124,.657,-1.40)
  for(let i=47;i<=76;i++){
    const travel=i*.25-d
    arrive(i%2?'R':'L',195+travel/.06,-12.5+travel+.125,.7+(i%2?.074:-.074),-PI/2)
  }
  // Pivot toward the gap between seedlings without stepping on the ridge.
  arrive('R',329.05,-4.368,.791,-1.29)
  arrive('L',331.45,-4.355,.645,-1.18)
  arrive('R',333.9,-4.049,.79,-.48)
  arrive('L',336.4,-4.184,.708,.10)
  arrive('R',338.9,-3.93,.713,.27)
  atBed('L',341.4)
  atBed('R',344)
  arrive('L',377.5,-4.201,.806,1.25,374.5)
  arrive('R',380.75,-4.394,.635,1.40)
  arrive('L',383.95,-4.64,.774,PI/2)
  arrive('R',387.25,-4.894,.626,PI/2)
  arrive('L',390.58,-5.144,.774,PI/2)
  return function(cue,id){
    const path=plan[id],f=cue.frame
    const i=path.findIndex(a=>a.t>f)
    const prev=path[i<0?path.length-1:i-1],next=i<0?prev:path[i]
    const u=next===prev?0:clamp((f-next.leave)/(next.t-next.leave),0,1)
    const a=u*u*(3-2*u),swing=sin(PI*u)**2
    const p=prev.p.clone().lerp(next.p,a)
    // Swing around the boot carrying the load at the three tight pivots.
    if(next.t===151.9)p.z+=.062*swing
    if(next.t===199.2)p.z-=.037*swing
    if(next.t===383.95)p.z+=.024*swing
    p.sub(cue.position).applyAxisAngle(Y,-cue.yaw)
    const lift=clamp(.018+.107*prev.p.distanceTo(next.p),.035,.071)
    p.y=.103+lift*swing-(id==='R'?.00019:0)
    return {p,swing,pitch:.16*sin(2*PI*u)*swing,yaw:lerp(prev.yaw,next.yaw,a)-cue.yawDelta}
  }
}

export function makeRig(fit,animations,bowl){
  fitMark(bowl)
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
  const stepAt=footprints()
  function set(part,rotation){
    const b=part.bone,parent=placed[b.parent.name]
    if(parent)b.quaternion.copy(parent).invert().multiply(rotation)
    else b.quaternion.copy(rotation)
    placed[b.name]=rotation
  }
  return function update(cue){
    const f=cue.frame
    const S=(a,b)=>smoothstep(f,a,b)
    const cap=S(141,151)-S(201,208)
    const lift=S(138,148)-S(204,216)
    const scoop=S(161,177)-S(185,195)
    const reach=S(321,333)-S(383,389)
    const clear=S(326,333)-S(341,351)+S(372,379)-S(382,388)
    const pour=S(344,367)-S(369,380)
    const walk=1-S(146,155)+S(199,205)-S(330,337)+S(378,386)
    const tilt=.87*scoop+.94*pour
    const distance=cue.distance, stride=.50
    const cycle=distance/stride
    const sway=cos(2*PI*cycle),bounce=sway*sway*walk
    const support=sin(2*PI*cycle)
    const feet=sides.map(({id})=>stepAt(cue,id))
    const roll=.024*walk*support
    const lean=.028+.163*lift+.247*scoop+.096*reach+.113*pour
    const yaw=.038*walk*sway
    const torso=spin(Y,yaw).multiply(spin(X,lean)).multiply(spin(Z,roll))
    const shift=v(.012*support*walk, -.006-.040*scoop-.006*reach-.012*walk-.027*bounce,
      -.028*cap+.021*reach)
    for(const [i,{H,thigh,shin}] of sides.entries()){
      const foot=feet[i].p
      const dx=foot.x-H.p.x-shift.x,dz=foot.z-H.p.z-shift.z
      shift.y=Math.min(shift.y,foot.y-H.p.y+sqrt(Math.max(0,(thigh+shin-.001)**2-dx*dx-dz*dz)))
    }
    fit.position.copy(shift)
    set(rest.Pelvis,rest.Pelvis.r)
    set(rest.Spine,torso.clone().multiply(rest.Spine.r))
    const look=.055-.095*lift+.15*scoop-.095*reach+.10*pour+.015*walk*support
    const glance=.16*(S(182,193)-S(194,204))-.15*(S(324,332)-S(333,341))
    set(rest.Head,spin(Y,glance).multiply(spin(X,look)).multiply(rest.Head.r))
    for(const [i,{H,K,F,s,thigh,shin}] of sides.entries()){
      const hip=H.p.clone().add(shift),foot=feet[i].p
      const knee=joint(hip,foot,thigh,shin,v(.10*s,0,1))
      set(H,delta(vec(H.p,K.p),vec(hip,knee)).multiply(H.r))
      set(K,delta(vec(K.p,F.p),vec(knee,foot)).multiply(K.r))
      set(F,spin(Y,feet[i].yaw).multiply(spin(X,feet[i].pitch)).multiply(F.r))
    }
    // Keep the carried bowl horizontal. Dip the forward lip through the
    // full cap's waterline, then raise it clear of the shell before turning.
    const lowY=.397-.098*cos(.87)+.227*sin(.87)
    const center=v(.006*support*walk,.522-.007*bounce+.136*lift+(lowY-.658)*scoop+.136*reach-.094*pour+.078*clear,
      .368+.105*lift-.009*scoop+.105*reach-.053*pour)
    const angle=spin(X,tilt)
    const radius=cue.gripSpread??(.20-.39*(lift+reach)-.035*clear)
    const targets=sides.map(side=>{
      const {A,W,G,s,upper,lower}=side
      const shoulder=vec(rest.Spine.p,A.p).applyQuaternion(torso).add(rest.Spine.p).add(shift)
      // Roll the entire palm around the circular wall. Preserve the fitted
      // orientation and surface contact relative to the bowl as it tips.
      const turn=angle.clone().multiply(spin(Y,-s*radius))
      const wrist=vec(carried,W.p).applyQuaternion(turn)
      const grip=vec(carried,G.p).applyQuaternion(turn)
      const dx=wrist.x+center.x-shoulder.x,dy=wrist.y+center.y-shoulder.y
      const limit=shoulder.z-wrist.z+sqrt(Math.max(0,(upper+lower-.004)**2-dx*dx-dy*dy))
      center.z=Math.min(center.z,limit)
      return {shoulder,turn,wrist,grip}
    })
    bowl.position.copy(center)
    bowl.quaternion.copy(angle)
    const result={tilt,center:center.toArray(),stance:feet[0].swing>0?'right':feet[1].swing>0?'left':'both',
      rim:v(0,.098,.227).applyQuaternion(angle).add(center).toArray()}
    for(const [i,{s,A,E,W,key,upper,lower}] of sides.entries()){
      const {shoulder,turn,wrist,grip}=targets[i]
      wrist.add(center)
      const axis=vec(shoulder,wrist)
      const pole=vec(A.p,E.p).applyQuaternion(delta(vec(A.p,W.p),axis))
      pole.applyAxisAngle(axis.clone().normalize(),s*(.25+1.62*tilt))
      const elbow=joint(shoulder,wrist,upper,lower,pole)
      set(A,delta(vec(A.p,E.p),vec(shoulder,elbow)).multiply(A.r))
      set(E,delta(vec(E.p,W.p),vec(elbow,wrist)).multiply(E.r))
      set(W,turn.multiply(W.r))
      result[key]=grip.add(center).toArray()
    }
    fit.updateWorldMatrix(true,true)
    bowl.updateWorldMatrix(true,true)
    return result
  }
}

import * as T from 'three'

const v=(...a)=>new T.Vector3(...a)
const q=()=>new T.Quaternion()
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1)
const {sin,cos,PI,sqrt}=Math
const {smoothstep}=T.MathUtils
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

export function makePose(fit,animations){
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

  // Keep the feet in place at the R4b mark. The relief basket centre
  // is (.20, .67) ahead and right in the +Z facing frame. Rim y = .39.
  const faceBasket=Math.atan2(.20,.67)
  return function pose(seconds){
    const t=Math.max(0,Math.min(10,seconds))
    const S=(a,b)=>smoothstep(t,a,b)
    const check=S(.30,1.08)-S(1.55,2.20)
    const reach=S(.25,1.02)-S(1.62,2.25)
    const dip=S(.92,1.24)-S(1.43,1.78)
    const empty=S(1.70,2.29)-S(3.86,4.91)
    const shake=sin(2*PI*S(2.3,3.38))
    const palms=S(5.14,5.79)-S(8.54,9.24)
    const bow=S(5.56,6.34)-S(6.84,7.45)
    const gaze=S(7.10,7.85)-S(9.92,11.27)
    const breathe=sin(t*3.1+3.84)
    const twist=spin(Y,faceBasket*reach)
    const tilt=.04+.45*check+.178*bow-.054*gaze
    const torso=twist.clone().multiply(spin(X,tilt)).multiply(spin(Z,.028*shake))
    const shift=v(-.008*shake,-.009-.041*check-.018*bow+.002*breathe,.084*check).applyQuaternion(twist)
    fit.position.copy(shift)
    set(rest.Pelvis,rest.Pelvis.r)
    set(rest.Spine,torso.clone().multiply(rest.Spine.r))
    const nod=-.15+.70*check-.05*empty+.55*bow-.46*gaze+.024*breathe
    const look=faceBasket*reach+.49*shake+.067*breathe*(1-palms)
    set(rest.Head,spin(Y,look).multiply(spin(X,nod)).multiply(rest.Head.r))
    const result={t,check,palms,bow,gaze}
    for(const {A,E,W,G,H,K,F,id,s,key,thigh,shin,upper,lower} of sides){
      const hip=H.p.clone().add(shift),foot=F.p.clone()
      if(s<0)foot.y-=.00019
      const knee=joint(hip,foot,thigh,shin,v(.11*s,0,1))
      set(H,delta(vec(H.p,K.p),vec(hip,knee)).multiply(H.r))
      set(K,delta(vec(K.p,F.p),vec(knee,foot)).multiply(K.r))
      set(F,F.r)
      const shoulder=vec(rest.Spine.p,A.p).applyQuaternion(torso).add(rest.Spine.p).add(shift)
      const wrist=v(.18*s,.415,.088)
        .lerp(v(.093*s,.534-.073*dip,.391),reach)
        .lerp(v(.203*s,.55+.025*s*shake,.175),empty)
        .lerp(v(.0305*s,.556-.033*bow,.194+.035*bow),palms)
        .applyQuaternion(twist)
      wrist.y+=.004*breathe+.035*sin(PI*reach)
      const axis=vec(shoulder,wrist)
      if(axis.length()>upper+lower-.002){
        axis.setLength(upper+lower-.002)
        wrist.copy(shoulder).add(axis)
      }
      const pole=v(s,-1,.03).applyQuaternion(twist)
      const elbow=joint(shoulder,wrist,upper,lower,pole)
      set(A,delta(vec(A.p,E.p),vec(shoulder,elbow)).multiply(A.r))
      set(E,delta(vec(E.p,W.p),vec(elbow,wrist)).multiply(E.r))
      const flat=spin(Y,-s*PI/2).multiply(rest['Hand_'+id].r)
      const hand=spin(X,.77-.65*reach+.55*dip-1.01*empty).multiply(flat)
      hand.premultiply(twist)
      const prayer=spin(X,.41-.05*bow).multiply(spin(Z,s*PI/2)).multiply(rest['Hand_'+id].r)
      hand.slerp(prayer,palms)
      set(W,hand)
      result[key]=vec(W.p,G.p).applyQuaternion(hand.clone().multiply(W.r.clone().invert())).add(wrist).toArray()
    }
    fit.updateWorldMatrix(true,true)
    return result
  }
}

import * as T from 'three'

const v=(...a)=>new T.Vector3(...a)
const q=()=>new T.Quaternion()
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1)
const {sin,cos,PI,sqrt}=Math
const {lerp,clamp,smoothstep}=T.MathUtils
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

// The glove and the unscaled basket meet along their projected profiles.
 // For two projected triangles, the first contact along +Z occurs at a
 // vertex of their overlap, i.e. a projected corner or an edge crossing.
function trace(vertex,t){
  const [a,b,c]=t,x=vertex.x-a.x,y=vertex.y-a.y
  const u=b.x-a.x,w=c.x-a.x,k=b.y-a.y,m=c.y-a.y
  const den=u*m-w*k
  if(Math.abs(den)<1e-14)return null
  const s=(x*m-y*w)/den,r=(u*y-k*x)/den
  return s>=0 && r>=0 && s+r<=1 ? a.z+(b.z-a.z)*s+(c.z-a.z)*r : null
}
function reach(glove,shell,limit){
  for(let i=0;i<3;i++){
    const p=glove[i],e=glove[(i+1)%3]
    const d=trace(p,shell),b=trace(shell[i],glove)
    if(d!==null)limit=Math.min(limit,d-p.z)
    if(b!==null)limit=Math.min(limit,shell[i].z-b)
    for(let j=0;j<3;j++){
      const a=shell[j],c=shell[(j+1)%3]
      const x=a.x-p.x,y=a.y-p.y,u=e.x-p.x,w=c.x-a.x,k=e.y-p.y,m=c.y-a.y
      const den=u*m-w*k
      if(Math.abs(den)<1e-14)continue
      const s=(x*m-y*w)/den,r=(x*k-y*u)/den
      if(s>=0 && s<=1 && r>=0 && r<=1)limit=Math.min(limit,a.z+(c.z-a.z)*r-p.z-(e.z-p.z)*s)
    }
  }
  return limit
}
function surface(mesh,filter){
  const {index,attributes:{position}}=mesh.geometry
  const points=Array.from({length:position.count},(_,i)=>v().fromBufferAttribute(position,i))
  const updated=points.map(()=>v()),triangles=[],used=new Set()
  for(let k=0;k<(index?.count??position.count);k+=3){
    const ids=[k,k+1,k+2].map(n=>index?index.getX(n):n)
    if(filter && !ids.every(i=>filter(points[i])))continue
    ids.forEach(i=>used.add(i))
    triangles.push({pts:ids.map(i=>updated[i]),box:new T.Box3()})
  }
  const keys=[...used]
  return (q,origin=v(),move=v())=>{
    for(const i of keys)updated[i].copy(points[i]).sub(origin).applyQuaternion(q).add(move)
    for(const t of triangles)t.box.setFromPoints(t.pts)
    return triangles
  }
}
function stopAtWall(palm,wall){
  const bounds=palm.reduce((box,r)=>box.union(r.box),new T.Box3())
  let depth=Infinity
  const overlap=(a,b)=>a.min.x<=b.max.x && a.max.x>=b.min.x && a.min.y<=b.max.y && a.max.y>=b.min.y
  for(const w of wall){
    if(!overlap(w.box,bounds)||w.box.min.z-bounds.max.z>depth)continue
    for(const p of palm){
      if(!overlap(w.box,p.box)||w.box.min.z-p.box.max.z>depth)continue
      depth=reach(p.pts,w.pts,depth)
    }
  }
  if(!Number.isFinite(depth))throw Error('Basket out of hand')
  return depth-.0013
}

export function makeGesture(fit,animations,basket){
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
  const model=fit.getObjectByName('CH05_Tripo')
  const wallAt=surface(basket)
  for(const side of sides)side.palmAt=surface(model,a=>a.x*side.s>.348)
  return function update(seconds){
    const t=seconds%5
    const S=(a,b)=>smoothstep(t,a,b)
    const flip=S(.45,1.32)-S(2.62,3.45)
    const mid=sin(PI*flip)
    const wave=sin(17*t)*(S(1.32,1.59)-S(2.13,2.56))
    const angle=spin(X,.61*flip+.037*wave).multiply(spin(Z,PI*flip)).multiply(spin(Y,PI*(flip-.5)))
    const center=v(0,.446+.032*flip+.017*wave+.026*mid,
      .602+.057*smoothstep(flip,.27,.60)-.018*smoothstep(flip,.84,1))
    const lean=.044+.084*mid-.026*flip
    const shift=v(-.011*mid,-.012-.012*mid-.003*wave,.008*mid)
    const torso=spin(X,lean).multiply(spin(Z,.023*mid))
    fit.position.copy(shift)
    set(rest.Pelvis,rest.Pelvis.r)
    set(rest.Spine,torso.clone().multiply(rest.Spine.r))
    const eyes=.14-.28*(S(.92,1.55)-S(2.3,3.1))+.025*wave
    set(rest.Head,spin(Y,-.13*mid).multiply(spin(X,eyes)).multiply(rest.Head.r))
    const wall=wallAt(angle)
    const targets=sides.map(({W,A,G,palmAt,id,s,upper,lower,H,K,F,thigh,shin})=>{
      const hip=H.p.clone().add(shift),foot=F.p.clone()
      if(s<0)foot.y-=.00019
      const knee=joint(hip,foot,thigh,shin,v(.11*s,0,1))
      set(H,delta(vec(H.p,K.p),vec(hip,knee)).multiply(H.r))
      set(K,delta(vec(K.p,F.p),vec(knee,foot)).multiply(K.r))
      set(F,F.r)
      const shoulder=vec(rest.Spine.p,A.p).applyQuaternion(torso).add(rest.Spine.p).add(shift)
      const turn=spin(Z,.18*mid).multiply(spin(Y,-s*.16))
      const hand=turn.clone().multiply(W.r)
      const glove=hand.clone().multiply(rest['Hand_'+id].r.clone().invert())
      // Lift the hand on the high side first. This follows the broad
      // band as it rolls by without a snap across its projecting edge.
      const slide=.05*smoothstep(flip,s>0?.75:.51,s>0?.97:.77)
      const grip=v(s*(.193-.046*mid),.024+.016*mid*s+slide,0)
      grip.z=stopAtWall(palmAt(glove,rest['Grip_'+id].p,grip),wall)
      const wrist=vec(G.p,W.p).applyQuaternion(turn).add(grip)
      const dx=wrist.x+center.x-shoulder.x,dy=wrist.y+center.y-shoulder.y
      const reach=(upper+lower-.004)**2-dx*dx-dy*dy
      center.z=Math.min(center.z,shoulder.z-wrist.z+sqrt(Math.max(0,reach)))
      return {shoulder,wrist,grip,hand}
    })
    basket.quaternion.copy(angle)
    basket.position.copy(center)
    const result={t,flip,shake:wave,center:center.toArray(),bottom:v(0,-1,0).applyQuaternion(angle).toArray()}
    for(const [i,{s,A,E,W,key,upper,lower}] of sides.entries()){
      const {shoulder,hand,wrist,grip}=targets[i]
      wrist.add(center)
      const axis=vec(shoulder,wrist)
      const pole=vec(A.p,E.p).applyQuaternion(delta(vec(A.p,W.p),axis))
      pole.applyAxisAngle(axis.clone().normalize(),s*.44)
      const elbow=joint(shoulder,wrist,upper,lower,pole)
      set(A,delta(vec(A.p,E.p),vec(shoulder,elbow)).multiply(A.r))
      set(E,delta(vec(E.p,W.p),vec(elbow,wrist)).multiply(E.r))
      set(W,hand)
      result[key]=grip.add(center).toArray()
    }
    fit.updateWorldMatrix(true,true)
    basket.updateWorldMatrix(true,true)
    return result
  }
}

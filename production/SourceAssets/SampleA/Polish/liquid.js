// CH05, A5. The original prop, material and stream stay with the actor.
// Replace just the surface geometry on this one instance of the water bowl.
import * as T from 'three'
import {U} from '../../../Game/Prayer/src/hydro.ts'
const {min,max,sin,cos,PI}=Math
const {smoothstep}=T.MathUtils
const sections=new WeakMap()
const N=24
// Game/Prayer/src/actors/farm.ts, ceramic(): the actual 24-sided inner lathe.
const profile=[[.101,-.070],[.140,-.053],[.179,.014],[.207,.105]]
const vec=(...xyz)=>new T.Vector3(...xyz)

function basin(){
  const up=vec(),ab=vec(),ac=vec()
  const points=[],faces=[],edges=[]
  for(const [r,y] of profile)for(let i=0;i<N;i++){
    const a=i*2*PI/N
    points.push(vec(r*sin(a),y,r*cos(a)))
  }
  const bottom=points.push(vec(0,-.07,0))-1
  const tri=(a,b,c)=>faces.push({p:points[a],q:points[b],r:points[c],a:0,b:0,c:0,area:0})
  for(let i=0;i<N;i++){
    const next=(i+1)%N
    tri(bottom,next,i)
    for(let j=0;j<4;j++){
      const a=j*N+i,b=j*N+next
      edges.push([points[a],points[b]])
      if(j<3){
        edges.push([points[a],points[a+N]])
        tri(a,b,b+N)
        tri(a,b+N,a+N)
      }
    }
  }
  let floor,lip
  function orient(){
    floor=lip=Infinity
    for(let i=0;i<points.length;i++){
      const p=points[i]
      p.h=p.dot(up)
      floor=min(floor,p.h)
      if(i>=3*N&&i<4*N)lip=min(lip,p.h)
    }
    for(const f of faces){
      const {p,q,r}=f
      ab.subVectors(q,p);ac.subVectors(r,p)
      f.area=-.5*ab.cross(ac).dot(up)
      f.a=min(p.h,q.h,r.h)
      f.c=max(p.h,q.h,r.h)
      f.b=p.h+q.h+r.h-f.a-f.c
    }
  }
  // Same signed projected-area integral as Motion/water.js, but solved in
  // local coordinates. A clipped triangular corner has cubic displaced volume.
  function volume(h){
    let total=0
    for(const {a,b,c,area} of faces){
      if(h<=a)continue
      let d=3*h-a-b-c
      if(h<b)d=(h-a)**3/((b-a)*(c-a))
      else if(h<c)d+=(c-h)**3/((c-a)*(c-b))
      total+=area*d
    }
    return max(0,total/3)
  }
  up.set(0,1,0);orient()
  const full=volume(.084)
  function capacity(angle){
    up.set(0,cos(angle),-sin(angle));orient()
    return volume(lip)/full
  }
  return {up,orient,full,volume,capacity,edges,get floor(){return floor},get lip(){return lip}}
}

// R4b begins its visible jet when smoothstep(t,.46,1.87) crosses .17.
// Align the low lip with the liquid at that instant, even in a partly
// filled bowl. Limit peak pitch to the volume the target bed can accept.
const jetAt=.8294655212677269,peak=1.26
const solver=basin(),heel=solver.capacity(peak)
const angles=new Map()
function angleFor(amount){
  if(amount<=heel)return peak
  if(angles.has(amount))return angles.get(amount)
  let lo=0,hi=peak
  for(let i=0;i<24;i++){
    const mid=(lo+hi)/2
    if(solver.capacity(mid)<amount)hi=mid
    else lo=mid
  }
  if(angles.size>=32)angles.clear()
  angles.set(amount,lo)
  return lo
}
export function pourAngle(k,pour){
  const {s,t}=k
  const w=s.water,bed=w.plots[s.runtime.farm.field]
  if(!bed||bed.water>=2*U||!w.bowl)return 0
  const from=angleFor(w.bowl/U),to=angleFor(max(0,w.bowl+bed.water-2*U)/U)
  if(t<jetAt)return from*smoothstep(t,.35,jetAt)
  if(t>=1.74)return to*pour
  return from+(to-from)*smoothstep(t,jetAt,1.64)
}

function section(mesh){
  const basinShape=basin()
  const {up,orient,full,volume,edges}=basinShape
  const ab=vec(),center=vec()

  // A convex plane through this lathe can meet at most two edges per
  // side band and two bottom edges. Allocate once and reuse the draw range.
  const limit=2*(3*N+1)
  const pool=Array.from({length:limit},()=>vec()),cut=[]
  const g=new T.BufferGeometry(),index=[]
  const rings=[.49,.58,.65,.93,.985,1],stride=rings.length
  const count=1+(limit+1)*stride
  for(const name of ['position','normal','color']){
    g.setAttribute(name,new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage))
  }
  for(let i=0;i<limit;i++){
    const j=1+i*stride
    index.push(0,j+stride,j)
    for(let a=j;a<j+stride-1;a++)index.push(a,a+stride,a+1,a+1,a+stride,a+stride+1)
  }
  g.setIndex(index);g.setDrawRange(0,0)
  g.boundingSphere=new T.Sphere(vec(),.24)
  mesh.geometry=g
  const {position,normal,color}=g.attributes
  const ink=new T.Color(0x1baec5),glint=new T.Color(0xabf7f4),shade=new T.Color()
  const vertex=(i,p,r,k)=>{
    ab.lerpVectors(center,p,r)
    position.setXYZ(i,ab.x,ab.y,ab.z)
    normal.setXYZ(i,up.x,up.y,up.z)
    shade.copy(ink).lerp(glint,k)
    color.setXYZ(i,shade.r,shade.g,shade.b)
  }
  function draw(h){
    cut.length=0
    center.set(0,0,0)
    for(const [a,b] of edges){
      if((a.h<h)===(b.h<h))continue
      const v=pool[cut.length].lerpVectors(a,b,(h-a.h)/(b.h-a.h))
      cut.push(v)
      center.add(v)
    }
    const n=cut.length
    if(n<3){g.setDrawRange(0,0);return}
    center.multiplyScalar(1/n)
    for(const p of cut)p.angle=Math.atan2(p.z-center.z,p.x-center.x)
    cut.sort((a,b)=>a.angle-b.angle)
    vertex(0,center,0,0)
    for(let i=0;i<=n;i++){
      const p=cut[i%n],spark=.73*max(0,cos(p.angle+1.8))**10
      for(let j=0;j<stride;j++){
        // All six rings remain on the same gravity plane. No floating
        // torus, no disc thickness, no geometry outside the cut polygon.
        vertex(1+i*stride+j,p,rings[j],j===1?spark:j===4?.84:j===5?.49:0)
      }
    }
    g.setDrawRange(0,n*(stride*6-3))
    position.needsUpdate=normal.needsUpdate=color.needsUpdate=true
  }

  const axis=vec(),previous=vec(0,10,0)
  let prior=-1
  return (bowl,amount,remaining,drain)=>{
    // R4b poses the old unit cylinder every frame, including a parked bowl.
    mesh.position.setScalar(0);mesh.scale.setScalar(1)
    bowl.updateWorldMatrix(true,false)
    const e=bowl.matrixWorld.elements
    axis.set(e[1],e[5],e[9]).normalize()
    if(axis.distanceToSquared(previous)>1e-20){
      up.copy(axis);orient();previous.copy(up);prior=-1
    }
    if(drain>0)amount=min(amount,remaining+max(0,min(heel,amount)-remaining)*(1-drain))
    if(amount!==prior){
      prior=amount
      const {floor,lip}=basinShape
      let lo=floor,hi=lip
      const target=amount*full
      if(target<=1e-12||lip<=floor||up.y<=0)g.setDrawRange(0,0)
      else{
        if(target<volume(lip)){
          for(let i=0;i<21;i++){
            const mid=(lo+hi)/2
            if(volume(mid)<target)lo=mid
            else hi=mid
          }
        }
        draw(hi)
      }
    }
    mesh.visible=g.drawRange.count>0
  }
}

export function levelBowl(k){
  const {farm,s,motion,t}=k
  if(!farm.props.visible)return
  const bowl=farm.props.getObjectByName('Water bowl')
  if(!bowl?.visible)return
  const mesh=bowl.getObjectByName('Bowl water')
  const w=s.water,f=s.runtime.farm
  const need=max(0,2*U-(w.plots[f.field]?.water??2*U))
  // Preview the pending transfer only. farm.ts still owns every water unit,
  // decides the actual amount and makes both ledger entries at tick 40.
  let amount=f.carrier==='braids'?w.bowl/U:0,remaining=0,drain=0
  if(motion==='scoop'&&f.carrier==='braids'&&w.held!=='cap'&&w.capLeft>0){
    amount=min(U,w.capLeft,need)/U*smoothstep(t,1.10,1.95)
  }else if(motion==='pour'&&amount&&need>0){
    remaining=max(0,amount-need/U)
    drain=smoothstep(t,1.74,2)
  }
  if(!amount){mesh.visible=false;return}
  let fill=sections.get(mesh)
  if(!fill){fill=section(mesh);sections.set(mesh,fill)}
  fill(bowl,amount,remaining,drain)
}


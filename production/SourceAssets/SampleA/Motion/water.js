// A2 only. The bowl and all quantities still come from R4a. Dimensions in H.
// Echo the inner lathe from Game/src/actors/farm.ts, including its 24 flat sides.
import * as T from 'three'
const {sin,cos,PI,min,max}=Math
const {smoothstep:smooth,clamp,lerp}=T.MathUtils
const V=()=>new T.Vector3(), N=24
// R4a clip, rig.js: fullest downward tilt at step 367, lift at 369,
// transfer confirmed at 377. Derive the tail without remembering a prior frame.
const PEAK=.94, LIFT=369, TRANSFER=377
const shape=[[.101,-.070],[.140,-.053],[.179,.014],[.207,.105]]

// Polygonal basin in the instantaneous world frame. For volume below the
// horizontal plane y=h, integrate (h-y) over each signed XZ projection.
// Clipping through a triangle removes a similar triangle at one end. Its
// area scales quadratically and mean height linearly, hence the cubic term.
function basin(){
  const local=[],edges=[],faces=[]
  for(const [r,h] of shape)for(let i=0;i<N;i++){
    const a=2*PI*i/N
    local.push(V().set(r*sin(a),h,r*cos(a)))
  }
  const center=local.push(V().set(0,-.07,0))-1
  const p=local.map(V)
  const triangle=(a,b,c)=>faces.push({u:p[a],v:p[b],w:p[c],area:0,a:0,b:0,c:0})
  for(let i=0;i<N;i++){
    const next=(i+1)%N
    triangle(center,next,i)
    for(let j=0;j<4;j++){
      const a=i+N*j,b=next+N*j
      edges.push([p[a],p[b]])
      if(j===3)continue
      edges.push([p[a],p[a+N]])
      triangle(a,b,b+N)
      triangle(a,b+N,a+N)
    }
  }
  const pool=edges.map(V),section=[]
  function position(matrix){
    for(let i=0;i<p.length;i++)p[i].copy(local[i]).applyMatrix4(matrix)
    for(const f of faces){
      const {u,v,w}=f
      f.area=((v.x-u.x)*(w.z-u.z)-(w.x-u.x)*(v.z-u.z))*.5
      f.a=min(u.y,v.y,w.y)
      f.c=max(u.y,v.y,w.y)
      f.b=u.y+v.y+w.y-f.a-f.c
    }
  }
  function volume(h){
    let sum=0
    for(const {a,b,c,area} of faces){
      if(h<=a)continue
      let delta=3*h-a-b-c
      if(h<b)delta=(h-a)**3/((b-a)*(c-a))
      else if(h<c)delta+=(c-h)**3/((c-b)*(c-a))
      sum+=area*delta
    }
    return max(0,sum/3)
  }
  // The only open boundary is the inner lip. A full upright bowl is .084 H.
  position(new T.Matrix4())
  const full=volume(.084)
  position(new T.Matrix4().makeRotationX(PEAK))
  const residue=volume(.105*cos(PEAK)-.207*sin(PEAK))
  const mean=V()
  function fill(matrix,amount,drain,swell){
    position(matrix)
    let h=Infinity,lo=Infinity
    for(let i=0;i<p.length;i++){
      lo=min(lo,p[i].y)
      if(i>=3*N&&i<4*N)h=min(h,p[i].y)
    }
    const scale=Math.abs(matrix.determinant())
    const requested=amount*full*scale
    // When the bowl turns upright again it cannot regain spilled water.
    const capacity=min(volume(h),drain>0?residue*scale:Infinity)
    const target=min(requested,capacity)*(1-drain)
    const spill=requested>0?1-capacity/requested:0
    section.length=0
    if(target<1e-10)return 0
    const floor=lo,ceiling=h
    if(target<capacity)for(let i=0;i<18;i++){
      const m=(lo+h)/2
      if(volume(m)<target)lo=m
      else h=m
    }
    h=clamp(h+swell,floor+.000001,ceiling)
    mean.setScalar(0)
    for(const [a,b] of edges){
      if((a.y<=h)===(b.y<=h))continue
      const point=pool[section.length].lerpVectors(a,b,(h-a.y)/(b.y-a.y))
      section.push(point)
      mean.add(point)
    }
    if(section.length){
      mean.divideScalar(section.length)
      for(const v of section)v.azimuth=Math.atan2(v.z-mean.z,v.x-mean.x)
      section.sort((a,b)=>a.azimuth-b.azimuth)
    }
    return spill
  }
  return {fill,section,mean,slots:edges.length}
}

function dynamic(count,indices){
  const g=new T.BufferGeometry()
  for(const key of ['position','normal','color']){
    const a=new T.BufferAttribute(new Float32Array(count*3),3)
    g.setAttribute(key,a.setUsage(T.DynamicDrawUsage))
  }
  g.setIndex(indices)
  return g
}
function submit(geometry,n){
  geometry.setDrawRange(0,n)
  for(const a of Object.values(geometry.attributes))a.needsUpdate=true
}

function sheet(add,liquid){
  const {slots,section,mean,fill}=basin()
  // A narrow reflected arc and a meniscus share the horizontal surface.
  // All intermediate rings are convex combinations of the cut boundary.
  const radii=[.37,.51,.64,.92,.966,1]
  const stride=radii.length,indices=[]
  for(let i=0;i<slots;i++){
    const j=1+i*stride
    indices.push(0,j+stride,j)
    for(let k=j;k<j+stride-1;k++)indices.push(k,k+stride,k+1,k+1,k+stride,k+stride+1)
  }
  const g=dynamic(1+stride*(slots+1),indices)
  const mesh=add('A2 · bowl section',g,liquid)
  const {position,normal,color}=g.attributes
  const inner=new T.Color(0x21b2c9),edge=new T.Color(0xadf9f5),shade=new T.Color()
  color.setXYZ(0,inner.r,inner.g,inner.b)
  normal.setXYZ(0,0,1,0)
  return (matrix,cue)=>{
    const {frame,speed,distance,water}=cue
    const step=distance*12
    const gait=clamp(speed,0,1)
    // Avoid topping up during the short recovery, before the transfer tick.
    const drain=cue.phase==='pour'?smooth(frame,LIFT,TRANSFER):0
    const overflow=fill(matrix,water,drain,.0016*gait*sin(step))
    const n=section.length
    if(n<3)return 0
    mesh.visible=true
    position.setXYZ(0,mean.x,mean.y,mean.z)
    for(let i=0;i<=n;i++){
      const v=section[i%n],j=stride*i+1
      const pulse=sin(step+2*v.azimuth)*gait
      const sparkle=max(0,cos(v.azimuth+1.98+.13*gait*sin(step)))**9
      const a=.019+.034*gait
      for(let k=0;k<stride;k++){
        const r=radii[k]+(k===1?.034*pulse:k===4?.006*pulse:0)
        const glow=k===1?.83*sparkle:k===4?.57:k===5?.84:0
        position.setXYZ(j+k,lerp(mean.x,v.x,r),mean.y,lerp(mean.z,v.z,r))
        shade.copy(inner).lerp(edge,glow)
        color.setXYZ(j+k,shade.r,shade.g,shade.b)
        normal.setXYZ(j+k,a*sin(v.azimuth+step),1,a*cos(v.azimuth-step))
      }
    }
    submit(g,n*(stride*6-3))
    return overflow
  }
}

// A short curved connection rolls over the original .227 H ceramic bead.
// The free part then accelerates downwards to the actual field target.
function stream(add,liquid){
  const cuts=28,sides=10,indices=[]
  for(let i=0;i<cuts;i++)for(let k=0;k<sides;k++){
    const j=i*sides+k,next=i*sides+(k+1)%sides
    indices.push(j,next,j+sides,next,next+sides,j+sides)
  }
  const g=dynamic((cuts+1)*sides,indices)
  const mesh=add('A2 · pouring',g,liquid)
  const {position,normal,color}=g.attributes
  const line=Array.from({length:cuts+1},V)
  const side=V(),up=V(),tangent=V(),offset=V()
  const lip=V(),landing=V()
  const base=new T.Color(0x26bcd3),white=new T.Color(0xd3fffd),shade=new T.Color()
  return (matrix,dx,dz,cue,overflow)=>{
    const {frame,water,fieldTarget}=cue
    const flow=smooth(overflow,0,.085)*smooth(frame,348,351)*(1-smooth(frame,LIFT,TRANSFER))
    if(flow<=0)return 0
    mesh.visible=true
    const start=smooth(frame,LIFT+.5,TRANSFER),end=smooth(frame,349,352.5)
    lip.set(.245*dx,.103,.245*dz).applyMatrix4(matrix)
    landing.copy(fieldTarget)
    for(let i=0;i<=cuts;i++){
      const u=lerp(start,.24+.76*end,i/cuts)
      if(u<.24){
        const a=u/.24*PI
        const r=.225-.020*cos(a)
        line[i].set(r*dx,.103+.015*sin(a),r*dz).applyMatrix4(matrix)
      }else{
        const t=(u-.24)/.76
        line[i].lerpVectors(lip,landing,t)
        line[i].y=lerp(lip.y,landing.y,t*(.26+.74*t))
      }
    }
    side.set(-dz,0,dx).transformDirection(matrix)
    for(let i=0;i<=cuts;i++){
      const c=line[i],u=i/cuts
      tangent.subVectors(line[min(cuts,i+1)],line[max(0,i-1)]).normalize()
      up.crossVectors(tangent,side).normalize()
      side.crossVectors(up,tangent).normalize()
      const neck=1+.084*sin(frame*1.1-u*13)
      const nose=lerp(1,Math.sqrt(smooth(u,0,.095)),smooth(start,0,.10))
      const r=(.026-.011*u+.005*smooth(u,.89,1))*neck*nose*Math.sqrt(water*flow)
      for(let k=0;k<sides;k++){
        const a=k/sides*PI*2,j=i*sides+k
        offset.copy(side).multiplyScalar(cos(a)).addScaledVector(up,sin(a))
        position.setXYZ(j,c.x+offset.x*r,c.y+offset.y*r,c.z+offset.z*r)
        normal.setXYZ(j,offset.x,offset.y,offset.z)
        shade.copy(base).lerp(white,Math.pow(cos(a),8)*(.46+.15*sin(frame-u*13)))
        color.setXYZ(j,shade.r,shade.g,shade.b)
      }
    }
    submit(g,indices.length)
    return flow*smooth(end,.97,1)
  }
}

function spray(root,add){
  const bead=new T.InstancedMesh(new T.SphereGeometry(1,8,6),
    new T.MeshStandardMaterial({color:0x45d6e2,roughness:.18,emissive:0x095761}),6)
  bead.name='A2 · droplets'
  bead.frustumCulled=false
  bead.raycast=()=>{}
  root.add(bead)
  const ring=new T.TorusGeometry(1,.052,6,36)
  const circles=[0,1].map(i=>{
    const m=new T.MeshBasicMaterial({color:0xb1faff,transparent:true,depthWrite:false})
    const o=add('A2 · ripple '+i,ring,m)
    o.rotation.x=-PI/2
    return o
  })
  const center=V(),tmp=new T.Object3D()
  return (cue,lip,impact)=>{
    const {phase,frame,capY,capUnits}=cue
    const dipping=phase==='scoop'&&capUnits>0
    const strength=dipping?smooth(capY+.021-lip.y,0,.031):impact
    if(strength<=0)return
    if(dipping){
      center.copy(lip)
      center.y=capY+.012
    }else center.copy(cue.fieldTarget)
    let limit=dipping?.22:.122
    if(dipping&&cue.capCenter){
      const {x,z}=cue.capCenter
      const c=cos(cue.yaw),s=sin(cue.yaw)
      limit=min(limit,.899-Math.hypot(center.x-cue.position.x-c*x-s*z,center.z-cue.position.z+s*x-c*z))
    }
    if(limit<=0)return
    for(let i=0;i<circles.length;i++){
      const o=circles[i]
      const p=(frame/(dipping?13:8)+i*.5)%1
      o.position.copy(center)
      o.scale.setScalar(limit*(.18+.82*p))
      o.material.opacity=strength*sin(p*PI)*.90
      o.visible=true
    }
    bead.visible=true
    bead.count=dipping?3:6
    for(let i=0;i<bead.count;i++){
      const a=PI*2*i/bead.count+.24
      const p=(frame/(6+i%3)+.37*i)%1
      const spread=limit*(.14+.71*p)
      const height=(dipping?.038:.061)+.025*(i%3)
      const size=.014*(1+.18*(i%3))*strength*sin(p*PI)
      tmp.position.set(center.x+spread*cos(a),center.y+height*4*p*(1-p),center.z+spread*sin(a))
      tmp.scale.set(size,1.32*size,size)
      tmp.updateMatrix()
      bead.setMatrixAt(i,tmp.matrix)
    }
    bead.instanceMatrix.needsUpdate=true
  }
}

export function makeWater(scene,bowl){
  const root=new T.Group()
  root.name='A2 · gravity water'
  root.visible=false
  root.matrixAutoUpdate=false
  scene.add(root)
  const old=bowl.getObjectByName('Bowl water')
  const add=(name,g,m)=>{
    const o=new T.Mesh(g,m)
    o.name=name
    o.frustumCulled=false
    o.raycast=()=>{}
    root.add(o)
    return o
  }
  const liquid=new T.MeshStandardMaterial({
    vertexColors:true,color:0xffffff,roughness:.23,emissive:0x064551,side:T.DoubleSide
  })
  const section=sheet(add,liquid),pour=stream(add,liquid),splash=spray(root,add)
  const low=V()
  return (cue,enabled)=>{
    root.visible=!!enabled&&bowl.visible
    if(old)old.visible=!enabled&&cue.water>0
    if(!root.visible)return null
    for(const o of root.children)o.visible=false
    bowl.updateWorldMatrix(true,false)
    scene.updateWorldMatrix(true,false)
    root.matrix.copy(scene.matrixWorld).invert()
    root.matrixWorldNeedsUpdate=true
    const m=bowl.matrixWorld,e=m.elements
    const horizontal=Math.hypot(e[1],e[9])
    const dx=horizontal>1e-6?-e[1]/horizontal:0
    const dz=horizontal>1e-6?-e[9]/horizontal:1
    low.set(dx*.227,.098,dz*.227).applyMatrix4(m)
    const overflow=cue.water>0?section(m,cue):0
    const impact=cue.phase==='pour'&&overflow>0?pour(m,dx,dz,cue,overflow):0
    splash(cue,low,impact)
    const [surface,stream,,first]=root.children
    return {
      surface:surface.visible,surfaceY:surface.visible?surface.geometry.attributes.position.getY(0):null,
      rim:low.toArray(),stream:stream.visible,impact:impact>0,ripple:first.visible,
      landing:impact>0?cue.fieldTarget.toArray():null
    }
  }
}

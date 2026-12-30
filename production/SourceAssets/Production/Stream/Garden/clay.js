import * as T from 'three'
export const tau=2*Math.PI, cos=Math.cos, sin=Math.sin
export const angle=Math.atan2(11.9,13.5), c=cos(angle),d=sin(angle)
export const along=(s,t=0)=>[c*s-d*t,4-d*s-c*t]
export const across=(x,z)=>[x*c+(4-z)*d,(4-z)*c-x*d]
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
export function rng(seed=281){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function paint(base,key,edit){
 const m=base.clone(),hook=base.onBeforeCompile,variant=base.customProgramCacheKey()
 m.onBeforeCompile=function(shader,...args){hook.call(this,shader,...args);edit?.(shader)}
 m.customProgramCacheKey=()=>variant+'-garden-'+key
 m.roughness=.91
 return m
}
export function place(parent,name,geometry,material,shadow=false){
 const mesh=new T.Mesh(geometry,material)
 mesh.name=name
 mesh.castShadow=shadow
 mesh.receiveShadow=true
 mesh.raycast=()=>{}
 parent.add(mesh)
 return mesh
}
const color=new T.Color(),tmp=new T.Vector3(),euler=new T.Euler(),rot=new T.Quaternion()
const front=new T.Vector3(0,1,0),axis=new T.Vector3()
export class Clay {
 xyz=[]
 rgb=[]
 faces=[]
 constructor(seed){this.rand=rng(seed)}
 v(x,y,z,hex,k=1){
   if(hex.isColor)color.copy(hex)
   else color.setHex(hex)
   this.rgb.push(color.r*k,color.g*k,color.b*k)
   this.xyz.push(x,y,z)
   return this.xyz.length/3-1
 }
 // For a ring in X,Z-positive mathematical winding, bottom to top.
 join(a,b,rev=false){
   for(let j=0;j<a.length;j++){
     const i=(j+1)%a.length
     if(rev)this.faces.push(a[j],a[i],b[j],b[j],a[i],b[i])
     else this.faces.push(a[j],b[j],a[i],b[j],b[i],a[i])
   }
 }
 cap(r,center,up=true){
   for(let j=0;j<r.length;j++){
     const i=(j+1)%r.length
     if(up)this.faces.push(center,r[i],r[j])
     else this.faces.push(center,r[j],r[i])
   }
 }
 // Each lump shares its vertical seams; no separate objects for petals or stones.
 form(hex,x,y,z,w,h,b,profile,n=8,yaw=0,lean=0,noise=.09,q=null){
   if(q)rot.copy(q)
   else rot.setFromEuler(euler.set(0,yaw,lean,'YXZ'))
   const phase=this.rand()*tau
   const add=(u,v,t,k)=>{
     tmp.set(u*w,v*h,t*b).applyQuaternion(rot)
     return this.v(x+tmp.x,y+tmp.y,z+tmp.z,hex,k)
   }
   let prev
   for(let l=0;l<profile.length;l++){
     const [a,r,k]=profile[l],ring=[]
     for(let j=0;j<n;j++){
       const t=(j+.13*sin(phase+l*.4))*tau/n
       const radius=r*(1+noise*(.65*sin(3*t+phase)+.38*cos(2*t-.71*phase)+.28*this.rand()))
       ring.push(add(cos(t)*radius,a+noise*.24*sin(2*t+phase),sin(t)*radius,k*(.95+.072*this.rand())))
     }
     if(prev)this.join(prev,ring)
     else this.cap(ring,add(0,-1,0,.42),false)
     prev=ring
   }
   this.cap(prev,add(0,1,0,1.1))
 }
 pebble(hex,x,y,z,w,h,b,yaw=0,n=8,noise=.12){
   this.form(hex,x,y,z,w,h,b,[[-.72,.75,.47],[.04,1,.84],[.71,.807,1]],n,yaw,0,noise)
 }
 puff(hex,x,y,z,w,h,b=w,yaw=0,lean=0,n=7,noise=.077){
   this.form(hex,x,y,z,w,h,b,[[-.57,.81,.55],[.23,1,.87],[.773,.598,1.055]],n,yaw,lean,noise)
 }
 bud(hex,x,y,z,w,h,b=w,yaw=0,lean=0,n=6){
   if(h<.115 || w<.076){
     // Rounded triangular fans for the smallest petals and gravel particles.
     // Keep the same seed consumption as the normal bud to preserve spacing.
     this.form(hex,x,y,z,w,h,b,[[.057,1.079,.926]],n,yaw,lean,.051)
     for(let i=0;i<n;i++){this.rand();this.rand()}
   }else this.form(hex,x,y,z,w,h,b,[[-.33,1,.68],[.55,.81,1.012]],n,yaw,lean,.064)
 }
 rod(hex,a,b,w,t=w,n=8){
   const length=axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).length()
   rot.setFromUnitVectors(front,axis.normalize())
   this.form(hex,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,length/2,w,
     [[-.96,.88,.57],[-.79,1,.78],[.87,t/w,.97],[.982,.86*t/w,1]],n,0,0,.045,rot)
 }
 geo(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
   g.setIndex(this.faces)
   g.computeVertexNormals()
   return g
 }
}
// Surfaces with a free-form outline. Edge normals point out. Interior is flat
// so foot, wheel and tool anchors don't need to know about the rolled rim.
export function contour(list,res=5){
 const path=new T.CatmullRomCurve3(list.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal')
 const points=path.getPoints(list.length*res).slice(0,-1).map(v=>new T.Vector2(v.x,v.z))
 if(T.ShapeUtils.isClockWise(points))points.reverse()
 return points.map(({x,y:z},i)=>{
   const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length]
   const h=Math.hypot(b.x-a.x,b.y-a.y)||.1
   return {x,z,dx:(b.y-a.y)/h,dz:-(b.x-a.x)/h}
 })
}
export function slab(g,outline,profile,limit=()=>1){
 const f=outline.map(({x,z})=>limit(x,z))
 let prev
 for(const [offset,y,hex,k=1] of profile){
   const ring=outline.map(({x,z,dx,dz},i)=>{
     const weight=f[i]
     const y0=typeof y==='function'?y(weight,i):y
     const d=typeof offset==='function'?offset(weight,i):offset
     return g.v(x+d*dx,y0,z+d*dz,hex,k*(.981+.035*g.rand()))
   })
   if(prev)g.join(prev,ring)
   prev=ring
 }
 const cap=prev.map(i=>new T.Vector2(g.xyz[3*i],g.xyz[3*i+2]))
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(cap,[]))g.faces.push(prev[c],prev[b],prev[a])
}


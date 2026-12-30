import * as T from 'three'
import type {State,Point} from './contract'
import { MURAL } from './night'
import { PLOTS } from './hydro'
import {curve} from './cinema'
import {dishWorld} from './world/dish'
import {halo} from './world/evening'

export function makeReview(scene:T.Scene){
 const hand=new T.Group()
 scene.add(hand)
 const gold=new T.MeshStandardMaterial({color:0xffd486,emissive:0xff8828,emissiveIntensity:.68,roughness:.73,transparent:true,depthWrite:false})
 const sphere=new T.SphereGeometry(1,22,14)
 function pad(parent:T.Object3D,dx:number,dy:number,dz:number,x:number,y:number,z:number){
   const mesh=new T.Mesh(sphere,gold)
   mesh.position.set(x,y,z);mesh.scale.set(dx,dy,dz);parent.add(mesh)
   return mesh
 }
 pad(hand,.345,.11,.365,0,0,.072)
 pad(hand,.244,.10,.327,.007,-.027,.34).rotation.x=.15
 const fingers:T.Group[]=[]
 for(let i=0;i<4;i++){
   const length=[.31,.40,.45,.38][i],pivot=new T.Group()
   const radius=.075+i*.002
   hand.add(pivot)
   pivot.position.set((i-1.5)*.152,-.01,-.121)
   pivot.rotation.y=(1.5-i)*.13
   pad(pivot,radius,.075,length*.39,0,0,-length*.23)
   const tip=pad(pivot,radius*.94,.073,length*.33,0,.035,-length*.71)
   tip.rotation.x=.3
   fingers.push(pivot)
 }
 const thumb=new T.Group()
 hand.add(thumb);thumb.position.set(.233,-.013,.17);thumb.rotation.y=-.76
 pad(thumb,.118,.103,.223,0,0,-.085)
 pad(thumb,.093,.092,.169,-.04,.068,-.313).rotation.set(.38,.34,0)
 const light=halo(1.56,0xffbb4c);hand.add(light)
 const leads=Array.from({length:18},()=>{
   const star=halo(.17,0xffd785);scene.add(star);return star
 })
 const place=(a:Point,b:Point,start:number,h:number,h2=h)=>{
   for(let i=0;i<leads.length;i++){
     const obj=leads[i],f=start-i*.016
     obj.visible=f>=0&&f<=1
     if(!obj.visible)continue
     const k=Math.sin(Math.PI*f)
     obj.position.set(a.x+(b.x-a.x)*f,h+(h2-h)*f+.223*k,-(a.z+(b.z-a.z)*f))
     obj.material.opacity=(1-i/leads.length)*Math.min(1,k*6)
     obj.scale.setScalar((h2-h>.01?(i===0?.18:.093):(i===0?.4:.22))*(1-i/leads.length*.5))
   }
 }
 return (s:State)=>{
   const n=s.night,t=n.review
   hand.visible=t>=0&&t<60
   if(hand.visible){
     const p=dishWorld(s),k=curve(t/24),visibility=curve(t/14)*curve((60-t)/13)
     hand.position.set(p.x,p.y-.094-.26*(1-k),-p.z+.27*(1-k))
     hand.rotation.y=-.23*(1-k)-.16
     hand.rotation.x=.12*(1-k)
     hand.scale.setScalar(.77+.23*k)
     gold.opacity=.91*visibility
     light.material.opacity=.44*visibility
     for(const [i,o] of fingers.entries())o.rotation.x=.14+.22*curve((t-i*2)/29)
     thumb.rotation.x=.16+.26*k
   }
   if(t>=7&&t<=57){
     const p=dishWorld(s)
     place({x:p.x+.38,z:p.z-.34},{x:p.x-.34,z:p.z+.01},(t-7)/40,p.y+.04,p.y+.18)
   }else if(n.reviewLength>=200&&t>=74&&t<=119){
     place({x:MURAL.x-.47,z:MURAL.z-.655},{x:MURAL.x+.48,z:MURAL.z-.655},(t-74)/35,.78,.82)
   }else if(n.reviewLength===300&&t>=148&&t<220){
     if(n.story==='water')place(s.water.cap,PLOTS[1],(t-148)/56,.49,.27)
     else if(s.lamps.length)place(s.lamps[s.lamps.length-1],s.lamps[0],(t-148)/56,.99)
   }else for(const p of leads)p.visible=false
 }
}

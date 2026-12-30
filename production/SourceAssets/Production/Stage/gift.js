// One fitted RT01 follows the three original pick shells. Only presentation
// transforms change here. The simulation owns the meal, offer, take and review.
import * as T from 'three'
import {TABLE,PLATES} from '../../../Game/Prayer/src/night.ts'
import {LAND} from '../../../Game/Prayer/src/contract.ts'
import {dishWorld} from '../../../Game/Prayer/src/world/dish.ts'
const {lerp:mix,smoothstep:ramp}=T.MathUtils
const FOOT=.05998, REST=.700
const vec=()=>new T.Vector3()
let draw
const visible=o=>!o||o.visible&&visible(o.parent)
const list=(obj,f)=>{const a=[];obj.traverse(o=>{if(f(o))a.push(o)});return a}

// The old hand in review.ts is a pad, a wrist, four two-part fingers,
// a two-part thumb and a halo. Change only those joints, retaining its
// original lighting, opacity channel and the 60-step review window.
function findHand(scene,model){
 const h=scene.children.find(o=>o.isGroup&&o.children.length===8&&o.children[0].isMesh&&
   o.children[0].material?.color?.getHex()===0xffd486&&o.children.slice(2,7).every(g=>g.isGroup&&g.children.length===2))
 if(!h)throw Error('RT01 requires the review hand')
 if(model)return waxHand(h,model)
 const [pad,wrist,...f]=h.children
 const thumb=f[4],shine=f[5],digits=f.slice(0,4)
 // Fixed-step support heights from triangle contact with the finished
 // glaze. See giftCheck.mjs --quick --calibrate. The first and last
 // eight steps keep the contact fingers rolled under the near rim.
 const grip=[-.228336,-.228335,-.228335,-.228336,-.228336,-.228336,
   -.228335,-.229048,-.237231,-.246144,-.242793,-.218168,-.186406,
   -.154044,-.128211,-.120003,-.100115,-.103696,-.105547,
   ...Array(16).fill(-.105574),-.104546,-.111811,-.14192,-.207965,
   -.244538,-.233386,-.228336,-.228335,-.228336,-.228336]
 return (t,center,reach,lift)=>{
   const open=ramp(t,0,8)*ramp(60-t,0,8)
   const curl=ramp(lift,.15,.82)
   const yaw=.12*curl
   const k=.845+.082*curl
   h.scale.set(-k,k,k)
   h.rotation.set(.34-.39*curl,yaw,0)
   for(const [i,o] of digits.entries()){
     o.rotation.x=mix(.24,.06-.063*i,curl)+.035*Math.sin(i+1.13)*curl
   }
   thumb.rotation.x=.085-.32*curl
   h.position.set(.099-.058*curl,0,mix(.792,.138,curl))
   h.position.y=grip[T.MathUtils.clamp(t-8,0,grip.length-1)]
   h.position.add(center)
   h.position.z+=.344*(1-open)
   h.position.y-=.15*(1-open)
   pad.material.opacity=.91*open
   shine.material.opacity=.42*open
 }
}

// RT06 arrives as one unrigged mesh. Keep its UVs, articulation seams
// and local topology. Weights are fixed in the undeformed hand space.
// +Y runs from wrist to fingertips, +Z points out of the palm.
function waxHand(h,model){
 const mesh=list(model.scene,o=>o.isMesh)[0].clone()
 mesh.geometry=mesh.geometry.clone()
 mesh.material=mesh.material.clone()
 const g=mesh.geometry,m=mesh.material
 mesh.name='RT06 · supporting hand'
 mesh.raycast=()=>{}
 mesh.frustumCulled=false
 m.transparent=true
 m.depthWrite=true
 m.emissive.setHex(0xff9f3d)
 m.emissiveIntensity=.36
 m.roughness=.71
 m.metalness=0
 m.customProgramCacheKey=()=> 'RT06 wax'
 m.onBeforeCompile=shader=>{
   shader.vertexShader='varying float wristFade;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\nwristFade=position.y;')
   shader.fragmentShader='varying float wristFade;\n'+shader.fragmentShader.replace(
     '#include <opaque_fragment>','diffuseColor.a*=smoothstep(0.,.50,wristFade); if(diffuseColor.a<.015) discard;\n#include <opaque_fragment>')
 }
 const halo=h.children[7]
 for(const o of h.children)if(o!==halo)o.visible=false
 h.add(mesh)
 const pos=g.attributes.position,norm=g.attributes.normal,rest=pos.clone(),dir=norm.clone()
 const joints=[]
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i)
   const thumb=1-ramp(x,-.58,-.38)
   const axis=mix(1.075,.555,thumb)
   const reach=mix(.84,.685,thumb)
   const root=ramp(y,axis-.1,axis+.17)
   const end=ramp(y,axis+.31*reach,axis+.71*reach)
   // A little more curl on the pinky and the free thumb than the long fingers.
   const bend=(.115*root+.195*end)*(1+.58*x*x+.54*thumb)
   joints.push({axis,root,bend,thumb})
 }
 // Vertical offsets derived by bracketing non-intersecting contact at
 // every fixed step. Reproducible via giftCheck.mjs --wax --quick --calibrate.
 const height=[...Array(6).fill(-.062903),-.06515,-.076847,-.093188,-.101082,
   -.113152,-.10399,-.092277,-.101031,-.111644,-.118567,-.122394,-.124226,-.125036,
   ...Array(16).fill(-.125174),-.124564,-.120418,-.106785,-.094772,
   -.112856,-.088588,-.063731,-.062903,-.062903,-.062903]
 let curved=-1
 return (t,center,reach,lift)=>{
   const curl=ramp(lift,.12,.84)
   if(curved!==curl){
     for(let i=0;i<pos.count;i++){
       const {axis,root,bend,thumb}=joints[i]
       const x=rest.getX(i),y=rest.getY(i)-axis,z=rest.getZ(i)
       const angle=bend*(.53-.425*curl+thumb*.13)
       const c=Math.cos(angle),s=Math.sin(angle)
       pos.setXYZ(i,x*(1+root*.046*curl),axis+y*c-z*s,y*s+z*c)
       norm.setXYZ(i,dir.getX(i),dir.getY(i)*c-dir.getZ(i)*s,dir.getY(i)*s+dir.getZ(i)*c)
     }
     pos.needsUpdate=norm.needsUpdate=true
     curved=curl
   }
   const yaw=1.31*curl
   h.scale.setScalar(.495+.117*curl)
   h.rotation.set(-Math.PI/2-.025-.009*curl,yaw,0,'YXZ')
   const open=reach
   h.position.set(-.018+.604*curl,0,mix(1.365,.397,curl))
   // Keep the whole bracelet outside the desk until a fingertip reaches
   // the near edge. Once supported, roll the plate back into the palm.
   h.position.y=height[T.MathUtils.clamp(t-8,0,height.length-1)]
   h.position.add(center)
   h.position.z+=.31*(1-open)
   h.position.y-=.009*(1-open)
   m.opacity=.97*open
   halo.position.set(.01,.785,.04)
   halo.material.opacity=.4*open
 }
}

// The cloth and its embroidered stripe stand .008 and .015 above the
// exposed wood. Their last contact is with the back of the .215 H foot.
function floor(z){
 return .49502-.007*ramp(z,.560,.572)-.008*ramp(z,.602,.619)
}

export function setupGift(scene,models){
 const group=scene.getObjectByName('blue-rimmed dish')
 const sockets=list(scene,o=>o.name==='Blue rim'&&o.isMesh)
 const end=sockets.find(o=>o.parent===group)
 const seed=sockets.find(o=>o.parent.name==='shrine · offerings')
 const start=sockets.find(o=>o!==end&&o!==seed)
 if(!models.RT01||sockets.length!==3||!end||!seed||!start)throw Error('Missing RT01 socket')
 const skin=new Map()
 let active=start
 for(const o of sockets){
   const fit=o.children.find(c=>c.name==='RT01 · in play')
   if(!fit)throw Error('Call setupProps before setupGift')
   skin.set(o,list(fit,t=>t.isMesh).map(m=>m.material))
   if(o!==active)o.remove(fit)
 }
 const fit=active.getObjectByName('RT01 · in play')
 const faces=list(fit,t=>t.isMesh)
 const mount=target=>{
   if(target===active)return
   target.add(fit)
   const mats=skin.get(target)
   for(const [i,m] of faces.entries())m.material=mats[i]
   active=target
 }
 const after=group.getObjectByName('blue line')
 const plot=group.getObjectByName('plot portion')
 const trip=group.getObjectByName('trip portion')
 // Set the food on the recessed surface. The plot mound reaches a little
 // below its own pivot, while the biscuit's flat underside is above it.
 plot.position.y=.03855-FOOT
 trip.position.y=.0338-FOOT
 // Flatten the original reveal ring onto the bent paint instead of leaving
 // a second round rim. The original hover material and draw range still run.
 const band=after.geometry.attributes.position
 for(let i=0;i<band.count;i++){
   const x=band.getX(i),y=band.getY(i),z=band.getZ(i),r=Math.hypot(x,z)
   const a=(Math.atan2(-x,-z)-.565)/.24
   const rr=r-.015*Math.max(0,1-a*a)**2
   band.setXYZ(i,x*rr/r,.0695+.457*(rr-.357)+.18*(y-.054)-FOOT,z*rr/r)
 }
 band.needsUpdate=true
 after.geometry.computeBoundingSphere()
 const pose=findHand(scene,models.RT06)
 const center=vec()
 const stars=scene.children.filter(o=>o.isSprite&&o.material.color.getHex()===0xffd785)
 draw=(s,ui)=>{
   const n=s.night
   // end and seed sockets can be locally visible while their parent isn't.
   mount(visible(end)?end:visible(seed)?seed:start)
   if(!group.visible)return
   const altar=n.wary
   const pushing=T.MathUtils.clamp((n.offer-40)/40,0,1)
   const t=n.review
   const accepting=n.taken>=0&&t>=0&&t<60
   const reach=accepting?ramp(t,0,8)*ramp(60-t,0,8):0
   const lift=accepting?ramp(t,8,33)*ramp(60-t,8,21):0
   const slide=altar?0:mix(TABLE.z-PLATES[6].z,REST,pushing)
   const z=altar?-LAND.altar.z:-TABLE.z+slide
   const x=altar?LAND.altar.x:PLATES[6].x
   const base=altar?.32902:models.FE02?.48002:floor(slide)
   center.set(x,base,z)
   if(altar){
     // Offer from the altar in the cautious branch. Move toward the original
     // camera target only once the plate has cleared the raised altar lip.
     center.x-=.515*lift+.056*(1-pushing)
     center.z+=.228*reach+1.48*lift+.034*(1-pushing)
     center.y+=.585*lift+.0006*reach
   }else{
     center.z+=.233*reach+.524*lift
     center.y+=.45*lift
   }
   group.position.copy(center)
   group.position.y+=FOOT
   if(accepting){
     pose(t,center,reach,lift)
     if(t>=7&&t<=57){
       const p=dishWorld(s)
       for(const star of stars)if(star.visible){
         star.position.x+=center.x-p.x
         star.position.z+=center.z+p.z
         star.position.y+=group.position.y-p.y
       }
     }
   }
 }
}
export function frameGift(s,ui){draw?.(s,ui)}


// A5 visual bridge. Touch only visual transforms: no writes to State or controls.
import * as T from 'three'
import {makeFace} from './face.js'
import {makePose} from '../EmptyDish/pose.js'
import {makeBody} from './body.js'
import {makeCrumb} from './crumb.js'
import {makeWater} from './water.js'
import {levelBowl} from './liquid.js'
export {mealShape} from './share.js'
const {PI,sin,cos,atan2}=Math
const {smoothstep:ramp}=T.MathUtils
const v=(...x)=>new T.Vector3(...x)
const wrap=x=>atan2(sin(x),cos(x))
const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true}
let draw,report
export function artPose(k){draw(k)}
export function liveInfo(){return report()}

function dress(obj,from,preview=false){
 const materials=[]
 obj.traverse(o=>{
   if(!o.isMesh)return
   const shade=mat=>{
      const m=mat.clone()
      m.onBeforeCompile=from.onBeforeCompile
      m.customProgramCacheKey=from.customProgramCacheKey
      if(preview){m.transparent=true;m.depthWrite=false}
      materials.push(m)
      return m
   }
   o.castShadow=!preview;o.receiveShadow=!preview
   if(preview)o.renderOrder=6
   o.material=Array.isArray(o.material)?o.material.map(shade):shade(o.material)
   if(o.isSkinnedMesh)o.frustumCulled=false
 })
 return ()=>{
    for(const m of materials){
      m.emissive.copy(from.emissive)
      if(preview)m.opacity=from.opacity
    }
 }
}

export async function prepare(scene,loader){
 const data=JSON.parse(document.getElementById('local-art').textContent)
 const load=k=>loader.parseAsync(Uint8Array.from(atob(data[k]),c=>c.charCodeAt(0)).buffer,'')
 const [{scene:fit,animations},{scene:pen},stack]=await Promise.all(['body','pencil','stack'].map(load))
 document.getElementById('local-art').remove()
 const actor=scene.getObjectByName('braids'),holder=actor.children[0]
 const meals=['child','farmer','driver','artisan','braids','bun'].map(id=>scene.getObjectByName(id).children[0].getObjectByName('One portion'))
 const align=new T.Group()
 align.name='CH05 live'
 align.rotation.y=PI/2
 align.add(fit)
 const bones=[]
 fit.traverse(o=>{if(o.isBone)bones.push(o)})
 const crumb=makeCrumb(scene)
 const skinned=fit.getObjectByName('CH05_Tripo')
 if(bones.length!==17||!skinned?.isSkinnedMesh)throw Error('CH05 骨架不一致')
 const opening=makePose(fit,animations),body=makeBody(fit,animations),water=makeWater(fit,animations)
 dress(fit,holder.getObjectByName('Coat').material)
 const face=makeFace(fit)
 let expression
 holder.add(align)
 const penUpdate=[]
 for(const [key,object,preview] of [['pencil preview',pen.clone(true),true],['yellow pencil',pen,false]]){
    const ref=scene.getObjectByName(key)
    object.position.y=-.15
    penUpdate.push(dress(object,ref.material,preview))
    ref.add(object)
    ref.material.visible=false
    ref.castShadow=false
 }
 const was=bones.map(o=>o.quaternion.clone())
 const oldShift=v()
 let mode='',previous='',eyes=0,last=-1,start=-1,heldMode='',angle=0,previousAngle=0,eyeStart=0
 let lastState,lastContext,blending=false
 draw=k=>{
    const {s,now,cue,figure,root,lift,m,motion}=k
    lastContext=k
    for(const update of penUpdate)update()
    k.coat.visible=k.head.visible=k.limbs.mesh.visible=false
    const prayer=m==='basket'&&cue.active&&lift===0
    if(prayer)figure.rotation.y=0
    const carrying=crumb.prepare(k,lastState!==s||now<last-.03||now-last>.22)
    const hasBowl=k.motion!=='sow'&&k.farm.props.visible&&k.farm.props.getObjectByName('Water bowl')?.visible
    if(hasBowl&&mode==='water'&&lastState===s&&now>=last&&now-last<.22){
       // When the farmer reverses course, turn hands and bowl as a unit.
       // Only the visual child rotates; movement and water events stay fixed.
       const raw=root.rotation.y+figure.rotation.y

       const delta=wrap(raw-angle)
       const limit=k.motion==='thanks'?0:(now-last)*6.5
       figure.rotation.y+=T.MathUtils.clamp(delta,-limit,limit)-delta
    }
    const yaw=root.rotation.y+figure.rotation.y
    const reset=lastState!==s||now<last-.03||now-last>.22
    const next=prayer?'basket':hasBowl?'water':'body'
    const tag=next+'-'+motion
    // Retain the previous *displayed* pose only for the short time it
    // takes to release the gesture. Never use it as a simulation anchor.
    if(reset){start=-1;blending=false}
    else if(tag!==heldMode){
       previous=mode
       for(let i=0;i<bones.length;i++)was[i].copy(bones[i].quaternion)
       oldShift.copy(fit.position)
       start=now;eyeStart=eyes
       previousAngle=angle
       blending=previous==='basket'||next==='basket'||(next==='body'&&previous==='body'&&!k.held.visible&&!k.urgent)
    }
    heldMode=tag
    mode=next
    let closed=0
    if(prayer){
       const replay=cue.seated&&s.replay*.05>=9.15&&cue.replay>=0
       const clock=replay?Math.min(11.35,5+cue.replay*1.37):now
       closed=opening(clock).bow
    }else if(next==='water'&&water(k)){
       closed=k.appeal?.eyes??0
    }else{
       mode='body'
       body(k)
       closed=k.appeal?.eyes??0
    }
    levelBowl(k)
    crumb.display(k,carrying)
    let offset=0
    if(blending){
      const alpha=ramp(now,start,start+(previous==='basket'?.22:.14))
      if(alpha<1){
         for(let i=0;i<bones.length;i++)bones[i].quaternion.slerp(was[i],1-alpha)
         fit.position.lerp(oldShift,1-alpha)
         closed=T.MathUtils.lerp(eyeStart,closed,alpha)
         if(!k.held.visible)offset=wrap(previousAngle-yaw)*(1-alpha)
      }else blending=false
    }
    angle=yaw+offset
    align.rotation.y=PI/2+offset
    expression=face(k,closed,prayer)
    eyes=expression.closed
    last=now;lastState=s
    align.updateWorldMatrix(true,true)
    // Three.js caches animated bounding spheres. Invalidate them before
    // the next pointer hit-test, including after a lift or a pose change.
    fit.traverse(o=>{if(o.isSkinnedMesh)o.boundingSphere=null})
 }
 report=()=>{
    const k=lastContext
    const objects=[]
    actor.traverseVisible(o=>{if(o.isMesh)objects.push(o)})
    const count=n=>objects.filter(o=>o.name===n).length
    const prop=name=>objects.filter(o=>o.name===name).map(o=>o.getWorldPosition(v()).toArray())
    return {mode,fit:shown(skinned),gray:shown(k.coat)||shown(k.head)||shown(k.limbs.mesh),eyes,expression,
       biscuitScale:k.holdingCrumb?k.held.scale.toArray():null,
       shares:meals.filter(o=>shown(o)&&o.geometry.name.startsWith('Biscuit share ')).map(o=>o.geometry.name.slice(-1)),
       rig:bones.map(b=>b.matrixWorld.toArray()),names:bones.map(b=>b.name),
       water:count('Water bowl'),portion:count('One portion'),food:prop('One portion'),bowl:prop('Water bowl'),
       model:fit.uuid,point:actor.getWorldPosition(v()).toArray(),time:k.now,angle,blending,
       scoop:k.scoopCrumb,cookie:k.held.visible&&k.held.geometry===scene.getObjectByName('biscuit edge').geometry,p:k.p.motion,motion:k.motion,position:fit.getWorldPosition(v()).toArray(),
       pencil:shown(pen),pencilPoint:pen.getWorldPosition(v()).toArray(),
       meshCount:objects.filter(o=>o.isSkinnedMesh).length,eyesMaterial:fit.getObjectByName('CH05_Tripo_1').material.name}
 }
 return stack
}

// Lab-only portrait cameras. Normal gameplay always begins at desk scale.
export function inspectCamera(scene,cam,renderer,kind){
 const info=report()
 const eye=cam.clone(),center=v().fromArray(info.point)
 const t=info.time
 function look(point,yaw,pitch,dist){
   const d=dist*cos(pitch)
   eye.position.copy(point).add(v(sin(yaw)*d,dist*sin(pitch),cos(yaw)*d))
   eye.lookAt(point);eye.updateMatrixWorld()
 }
 if(kind==='pair'){
    const n=ramp(t,1,4.4),e=ramp(t,4.6,8)
    look(v(-2.398+.436*n,.50+.01*n,2.94-.17*n),.45-.26*n-.17*e,.47+.09*n-.038*e,4.99+.49*n-.16*e)
 }else if(kind==='fixed'){
    look(v(-2.71,.38,3.78),-.34,.65,7.6)
 }else if(kind==='day'){
    const a=ramp(t,1,4),e=ramp(t,5,8),back=ramp(t,8.2,10.2),thanks=ramp(t,11.1,13.5)
    look(v(-2.40+.65*a-1.08*back+.44*thanks,.5-.10*back+.025*thanks,2.94-.20*a+1.35*back-.97*thanks),
     .45-.29*a-.2*e-.18*back+.48*thanks,.47+.085*a+.115*back-.29*thanks,5+.10*a+2.34*back-.74*thanks)
 }else if(kind==='garden'){
    const end=ramp(center.x,-8.64,-6.5)

    const side=ramp(t,179,183)-ramp(t,184.4,187.2)
    const yaw=1.89+.27*side-.18*end
    const pull=ramp(t,180.6,183)-ramp(t,184.2,187.1)
    center.x+=.18*side
    center.y=.41+.072*pull
    center.z-=.29-.235*side
    look(center,yaw,.51-.14*pull,4.65-.64*pull+.21*end)
 }else if(kind==='desk'){
    look(v(.45,.35,-.45),0,38*PI/180,32)
 }else if(kind==='side'||kind==='front'||kind==='close'){
    const yaw=info.angle+PI/2
    center.y+=.47
    center.x+=sin(yaw)*.18
    center.z+=cos(yaw)*.18
    look(center,yaw+(kind==='side'?1.36:kind==='close'?.50:0),kind==='front'?.24:.46,kind==='side'?3.85:3.08)
 }else throw Error('未知镜头')
 renderer.render(scene,eye)
 return {at:eye.position.toArray(),quaternion:eye.quaternion.toArray(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...info}
}

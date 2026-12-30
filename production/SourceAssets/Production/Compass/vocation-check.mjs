// Offline probes. Run node vocation-check.mjs in Atlas with Game dependencies.
import {createRequire} from 'node:module'
import {readFileSync as read,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {tradePose} from './trade.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const edit=(s,a,b)=>{assert.equal(s.split(a).length,2);return s.replace(a,()=>b)}
const {build}=createRequire(resolve('../../../Game/Prayer/package.json'))('esbuild')
const code=`
import {kidPose} from '${resolve('../Stage/kid.js').replaceAll('\\','/')}'
import {adultPose} from '${resolve('../Stage/adults.js').replaceAll('\\','/')}'
function artPose(k){globalThis.braids(k)}
`
const add=`    limbs.finish()
    const params={id,index,dish,ticks,back,response,s,ui,p,now,t,m,motion,assignment,distance,moving,bounce,bob,step,phase,travel,seat,sit,kick,probe,wet,urgent,lift,lean,look,turn,left,right,root,figure,held,lamp,wheel,farm,feast,rescue,tip,pointer,cue,appeal,tuck,coat,head,limbs}
    if(id==='braids')artPose(params)
    else if(id==='child')kidPose(params)
    else adultPose(params)`
const {outputFiles}=await build({stdin:{contents:
  "export * as T from 'three';export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';export {setupKid} from '../Stage/kid.js';export {setupAdults} from '../Stage/adults.js';export {makeBody} from '../../SampleA/Polish/body.js';export {createActors} from '../../../Game/Prayer/src/actors/index.ts';export {create} from '../../../Game/Prayer/src/sim/index.ts';export {installTrades} from './vocation.js'",
 resolveDir:resolve('.')},plugins:[{name:'jobs',setup(api){
  api.onLoad({filter:/actors[\\/]pose.ts$/},({path})=>({
    contents:code+tradePose(edit(read(path,'utf8'),'    limbs.finish()',add),edit),loader:'ts'}))
}}],nodePaths:[resolve('../../../Game/Prayer/node_modules'),resolve('../../../Game/node_modules')],bundle:true,platform:'node',format:'esm',write:false})
const {T,GLTFLoader,setupKid,setupAdults,makeBody,createActors,create,installTrades}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const loader=new GLTFLoader()
loader.register(()=>({name:'LocalTexture',loadTexture:()=>Promise.resolve(new T.Texture())}))
const load=path=>loader.parseAsync(Uint8Array.from(read(path)).buffer,'')
const v=(...a)=>new T.Vector3(...a)
const scene=new T.Scene(),comp=createActors(scene),s=create()
const paint=()=>new T.MeshStandardMaterial({vertexColors:true})
const glbs={}
for(const id of ['CH01','CH02','CH03','CH04','CH06'])glbs[id]=await load('../B/'+id+'/'+id+'-fit.glb')
setupKid(glbs.CH01)
setupAdults(glbs)
const {scene:fit,animations}=await load('../../SampleA/Lean/CH05-lean.glb')
const align=new T.Group()
align.rotation.y=Math.PI/2
align.add(fit)
globalThis.braids=makeBody(fit,animations)
scene.getObjectByName('braids').children[0].add(align)
const hammer=scene.getObjectByName('artisan').getObjectByName('Mallet')
const source=await load('../Assembly/tools/WK07a.glb')
let actual
source.scene.traverse(o=>{if(o.isMesh)actual=o})
actual.position.set(0,-.134,-.0012)
hammer.add(actual)
hammer.material=paint();hammer.material.visible=false
const tick=installTrades(scene,paint,false)
const spots=[
 {farmer:[-6.65,-1,1.25],artisan:[-1.84,1.08,-.03],bun:[.095,1.14,-.58],braids:[-5.5,-4.58,-2.38],child:[-3.53,-4.94,-1.08],driver:[-.46,-4.58,.86]},
 {farmer:[-4.45,-1,1.85],artisan:[-1.67,.49,.99],bun:[.89,1.15,-2.12],braids:[-6.69,-4.52,-.71],child:[-1.76,-5.08,-2.12],driver:[.47,-4.68,2.15]}]
const ui={time:0,hover:null,lifted:null,follow:null,preview:null,debug:false,eye:{x:-2.51,y:1,z:-8.62}}
const report={location:'Atlas. Synthetic exact stops on the real actors and Tripo grips. 60 Hz. Game jobs and lighting not exercised.',spots:[]}
let triangles=0
scene.getObjectByName('Village crafts').traverse(o=>{if(o.isMesh&&o.material.visible)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3})
report.triangles=triangles
const items=Object.keys(spots[0])
const parts=Object.fromEntries(items.map(id=>[id,scene.getObjectByName('Trade · '+id)]))
const at=new T.Vector3()
const arr=p=>p.toArray().map(x=>+x.toFixed(4))
for(const [i,spot] of spots.entries()){
 const info={mins:{},moments:{},gripGap:0}
 const start=500+i*300
 for(const [id,[x,z,angle]] of Object.entries(spot)){
    Object.assign(s.people[id],{x,z,angle,motion:'idle',since:start,job:id,doing:true})
 }
 for(let f=0;f<319;f++){
   s.tick=start+Math.floor(f/3)
   ui.time=start*.05+f/60
   comp.update(s,ui);tick(s,ui);scene.updateMatrixWorld(true)
   if(f<17)continue
   for(const id of items){
     const item=parts[id]
     if(!item.visible){assert.equal(id,'braids');continue}
     const actor=scene.getObjectByName(id),hand=actor.getObjectByName('Grip_R')
     info.gripGap=Math.max(info.gripGap,hand.getWorldPosition(at).distanceTo(item.position))
     let low=Infinity,hit,radial=Infinity
     const head=id==='artisan'?actor.getObjectByName('Head').getWorldPosition(v()):null
     item.traverseVisible(o=>{
       if(!o.isMesh||!o.material.visible)return
       const xyz=o.geometry.attributes.position
       for(let j=0;j<xyz.count;j++){
         at.fromBufferAttribute(xyz,j).applyMatrix4(o.matrixWorld)
         if(head)info.malletHeadJoint=Math.min(at.distanceTo(head),info.malletHeadJoint??Infinity)
         if(id==='bun'&&at.y>.527&&at.y<.787)radial=Math.min(radial,Math.hypot(at.x-.5,at.z+.727))
         if(at.y<low){low=at.y;hit=arr(at)}
       }
     })
     if(low<(info.mins[id]?.y??Infinity))info.mins[id]={y:low,f,hit}
     if(radial<(info.rag??Infinity))info.rag=radial
     if(([24,36,44,55,74,94,120,160].includes(f))){
       info.moments[f]??={}
       info.moments[f][id]={right:arr(item.position),left:arr(actor.getObjectByName('Grip_L').getWorldPosition(at)),hit}
     }
   }
 }
 console.log(i,JSON.stringify(info.mins),info.rag,info.gripGap,triangles,info.malletHeadJoint)
 assert.ok(info.gripGap<1e-6)
 report.spots.push(info)
 for(const id of items)Object.assign(s.people[id],{motion:'walk',doing:false})
 comp.update(s,ui);tick(s,ui)
 for(const id of items)assert.equal(parts[id].visible,false)
}
writeFileSync('vocation-results.json',JSON.stringify(report,null,2)+'\n')

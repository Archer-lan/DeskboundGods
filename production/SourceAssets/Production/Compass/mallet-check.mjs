// Offline RC18/RC19 comparison. Run from Compass.
import {createRequire} from 'node:module'
import {readFileSync as read,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const base=process.argv.includes('--base')?'../Atlas':'.'
const {tradePose}=await import(base+'/trade.mjs')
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
  "export * as T from 'three';export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';export {setupKid} from '../Stage/kid.js';export {setupAdults} from '../Stage/adults.js';export {makeBody} from '../../SampleA/Polish/body.js';export {createActors} from '../../../Game/Prayer/src/actors/index.ts';export {create} from '../../../Game/Prayer/src/sim/index.ts';export {installTrades} from '"+base+"/vocation.js'",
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

const worker=scene.getObjectByName('artisan'),tool=scene.getObjectByName('Trade · artisan')
const peg=v(-1.23,.456,-.94)
let head,mesh
glbs.CH04.scene.traverse(o=>{if(o.isSkinnedMesh)head=o})
tool.traverse(o=>{if(o.isMesh&&o.material.visible)mesh=o})
const {position}=head.geometry.attributes
const facets=[]
for(let j=0;j<position.count;j++){
 const p=v().fromBufferAttribute(position,j)
 if(Math.abs(p.x)<.085&&p.y>.811&&p.y<.894&&p.z>.080)facets.push(j)
}
console.log('face samples',facets.length,'bounds',new T.Box3().setFromBufferAttribute(position))
const ray=new T.Raycaster()
const obstacle=new T.Mesh(mesh.geometry,mesh.material)
obstacle.matrixAutoUpdate=false
const results=[]
const point=v(),a=v(),startPos=v(),nail=v()
const r7=x=>+x.toFixed(7)
for(const [i,spot] of spots.entries()){
 const start=500+i*300
 for(const [id,[x,z,angle]] of Object.entries(spot))Object.assign(s.people[id],{x,z,angle,motion:'idle',since:start,job:id,doing:true})
 const views=[[23,30],[23,27],[23,38],[0,38],[42,38]]
 const sample=views.map(([yaw,pitch])=>({yaw,pitch,frames:0,peak:0}))
 let seen=0,minY=Infinity,minHeadDistance=Infinity,first=0
 const contact=[],path=[],frames=[]
 for(let f=0;f<460;f++){
  s.tick=start+Math.floor(f/6)
  ui.time=start*.05+f/120
  comp.update(s,ui);tick(s,ui);scene.updateMatrixWorld(true)
  const hand=worker.getObjectByName('Grip_R').getWorldPosition(v())
  if(!tool.visible)continue
  const headJoint=worker.getObjectByName('Head').getWorldPosition(v())
  assert.ok(hand.distanceTo(tool.position)<1e-6)
  seen++
  obstacle.matrixWorld.copy(mesh.matrixWorld)
  let low=Infinity
  for(let j=0;j<mesh.geometry.attributes.position.count;j++){
    point.fromBufferAttribute(mesh.geometry.attributes.position,j).applyMatrix4(mesh.matrixWorld)
    minHeadDistance=Math.min(minHeadDistance,point.distanceTo(headJoint))
    low=Math.min(low,point.y)
  }
  minY=Math.min(minY,low)
  // Cast upward over the nail head against the original mallet mesh.
  ray.set(startPos.copy(peg).setY(.28),a.set(0,1,0))
  const face=ray.intersectObject(obstacle,false)[0]?.point.y
  const impact=face===undefined?null:r7(face-.456)
  const covered=[]
  for(const q of sample){
    const y=q.yaw*Math.PI/180,p=q.pitch*Math.PI/180
    const eye=worker.position.clone().add(v(7.1*Math.sin(y)*Math.cos(p),.52+7.1*Math.sin(p),7.1*Math.cos(y)*Math.cos(p)))
    let hidden=0
    for(const j of facets){
      head.getVertexPosition(j,point).applyMatrix4(head.matrixWorld)
      ray.set(eye,a.subVectors(point,eye).normalize())
      const hit=ray.intersectObject(obstacle,false)[0]
      if(hit&&hit.distance<eye.distanceTo(point))hidden++
    }
    if(hidden)q.frames++
    covered.push(hidden)
    q.peak=Math.max(q.peak,hidden)
  }
  const brief={f,hand:hand.toArray().map(r7),bottom:r7(low),impact,covered}
  if(f%12===0)path.push(brief)
  if(impact!==null&&impact<.002)contact.push(brief)
  frames.push(brief)
 }
 const result={i,seen,contact:contact.length,minY,minHeadDistance,faceSample:facets.length,sample,closest:frames.filter(o=>o.impact!==null).sort((a,b)=>a.impact-b.impact)[0],path}
 console.log(JSON.stringify({...result,path:0}))
 results.push(result)
 if(base==='.') {
   assert.ok(sample[0].frames===0)
   assert.ok(contact.length>0)
   assert.ok(minY>=.456-1e-6)
 }
 for (const k of ['walk','hammer','carry']) {
    s.people.artisan.motion=k
    comp.update(s,ui);tick(s,ui)
    assert.equal(tool.visible,false)
 }
}
writeFileSync('test-output/mallet-'+(base==='.'?'after':'before')+'.json',JSON.stringify(results,null,2)+'\n')

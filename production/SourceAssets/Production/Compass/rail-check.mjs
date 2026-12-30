import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const req=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))
const {buildSync}=req('esbuild')
const js=buildSync({bundle:true,write:false,platform:'node',format:'cjs',nodePaths:[resolve('../../../Game/Prayer/node_modules'),resolve('../../../Game/node_modules')],stdin:{contents:`import * as T from "three";export {T};export {installDesk} from './desk.js';`,resolveDir:process.cwd()}}).outputFiles[0].text
const mod={exports:{}}
new Function('module','exports','require',js)(mod,mod.exports,req)
const {T,installDesk}=mod.exports
const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1280/720,.1,120)
camera.position.set(0,28,25)
const state={on:true,water:{cup:{x:-11.8,z:5.3},cap:{x:-12.5,z:.5},paper:{x:8.69,z:-3.9,angle:-.4},ruler:{x:10.18,z:-5.8,angle:.12}},
  night:{homes:[{x:-4.1,z:4.7},{x:-.4,z:5.55},{x:2.85,z:4.7}],granary:{start:-1},station:{start:-1}},
  gifts:[],people:{one:{x:0,z:2}},pencil:{x:3.4,z:-7.1},eraser:{x:-6.6,z:6.65}}
globalThis.document={getElementById:()=>null}
let wall=0
Object.defineProperty(globalThis,'performance',{value:{now:()=>wall}})
const desk={camera},update=installDesk(scene,()=>new T.MeshStandardMaterial({vertexColors:true}),false,desk)
const [engine,parcel,tail,rod,plume,sun,arm,castle,windows]=['Juniper express','Parcel wagon','Flower wagon','Brass connecting rods','Cotton steam','Sun','Planetarium','Once upon a time','Rear paper windows'].map(x=>scene.getObjectByName('Desk · '+x))
const ambient=scene.getObjectByName('Lamplighter · ambient')
const report={frames:0,fullMotionError:0,consistError:0,ambient:[],stops:[]}
function sample(time,preview=null){
  wall+=1000/60
  update(state,{time,preview})
  report.frames++
  const x=engine.position.x
  const e=Math.max(Math.abs(x-parcel.position.x-2.319),Math.abs(x-tail.position.x-4.638))
  report.consistError=Math.max(e,report.consistError)
  assert.ok(e<1e-9)
  for(const o of [parcel,tail,rod]){
    assert.equal(o.visible,engine.visible)
    assert.equal(o.material,engine.material)
  }
  if(!engine.visible)assert.ok(!plume.visible)
  return x
}
for(let i=0;i<=1920;i++){
 const t=i/60,p=(t+5.62)%32,u=Math.max(0,Math.min(1,(Math.min(p,32-p)-.72)/14.56))
 const error=Math.abs(sample(t)-(-8.084+19.159*u*u*(3-2*u)))
 report.fullMotionError=Math.max(report.fullMotionError,error)
 assert.ok(error<1e-8&&engine.visible)
}
const home=state.water.cap
function obstacle(t,x,end,dir){
 sample(t)
 state.water.cap={x,z:-11.51}
 let v=sample(t),speeds=[]
 for(let i=1;i<=900;i++){
   const u=sample(t+i/60)
   assert.ok(engine.visible)
   speeds.push((u-v)*60*dir)
   v=u
 }
 assert.ok(Math.abs(end-v)<.0001,JSON.stringify({end,v}))
 assert.equal(Math.abs(speeds.at(-1)),0)
 const start=speeds.findLastIndex(v=>v>.00001)+1
 state.water.cap=home
 const speed=[1,4,15,60].map(f=>(sample(t+15+f/60)-v)*60*dir/f)
 assert.ok(speed[3]>speed[0]&&speed[0]>0)
 report.stops.push({x,expected:end,stop:v,braking:[36,24,12,0].map(n=>speeds[start-n]),resuming:speed})
}
obstacle(0,3,3-1.05-1.185-.18,1)
obstacle(11,-4,-4+1.05+1.185+4.638+.18,-1)
const x=sample(0)
let alpha=[]
for(let i=0;i<20;i++){
  const pos=sample(0,{id:'eraser',pose:{x:x-2,z:-11.51}})
  assert.equal(x,pos)
  alpha.push(engine.visible?engine.material.opacity:0)
}
assert.ok(!engine.visible)
for(let i=0;i<20;i++)sample(0)
assert.ok(engine.visible)
report.fade=alpha
const matrix=new T.Matrix4()
const shown=()=>{
 let n=0
 for(let i=0;i<ambient.count;i++){
   ambient.getMatrixAt(i,matrix)
   if(matrix.elements[0]!==0)n++
 }
 return n
}
for(const [m,attached,removed] of [[sun,arm,2],[castle,windows,1]]){
 const n=shown()
 sample(0,{id:'cap',pose:{x:m.position.x,z:-m.position.z}})
 assert.ok(!m.visible&&!attached.visible)
 const diff=n-shown()
 assert.equal(diff,removed)
 sample(0);assert.ok(m.visible&&attached.visible&&shown()===n)
 report.ambient.push({owner:m.name,removed:diff})
}
const normal=state.pencil
state.pencil={x:4.8,z:-10.56,angle:Math.PI/4}
const diag=sample(301)
const target=4.8-(11.51-10.56+.651+.55*Math.sqrt(2))-1.185-.18
assert.ok(Math.abs(diag-target)<.0001)
state.pencil=normal
camera.position.set(diag-2,1,11.7)
for(let i=0;i<19;i++)sample(301+i/60)
assert.ok(!engine.visible)
camera.position.set(0,28,25)
for(let i=0;i<28;i++)sample(301.33+i/60)
assert.ok(engine.visible&&engine.position.x>diag)
report.diagonal={target,diag,cameraRestored:true}
desk.calm=true
const fixed=sample(1)
assert.equal(sample(13),fixed)
const frame=scene.getObjectByName('Desk · Inlaid border and artist papers')
frame.updateMatrixWorld(true)
const hits=[]
T.Mesh.prototype.raycast.call(frame,new T.Raycaster(new T.Vector3(0,1,11.854),new T.Vector3(0,-1,0)),hits)
const railTop=Math.max(...hits.map(h=>h.point.y))
const wheels=[engine,parcel,tail].map(o=>new T.Box3().setFromObject(o,true).min.y)
assert.ok(Math.abs(railTop-.025)<1e-5)
const capFloor=JSON.parse(readFileSync('../B/PR05/PR05-play.json','utf8')).centreRay[0]
report.contact={railTop,wheels,capSourceFloor:capFloor}
assert.ok(wheels.every(y=>Math.abs(y-railTop)<.01))
assert.ok(capFloor-railTop>.05)
report.success=true
mkdirSync('test-output',{recursive:true})
writeFileSync('test-output/rail-check.json',JSON.stringify(report,null,2))
console.log(report)


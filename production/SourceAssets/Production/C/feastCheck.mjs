// Run node feastCheck.mjs to measure actual game-space geometry after glTF export.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const build=createRequire(resolve('../../../Game/package.json'))('esbuild').buildSync
const code=build({stdin:{resolveDir:resolve('.'),contents:`
 export * as T from 'three'
 export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 export {TABLE,TABLE_Y,PLATES} from '../../../Game/Prayer/src/night.ts'`},
 nodePaths:[resolve('../../../Game/node_modules')],platform:'node',format:'esm',bundle:true,write:false}).outputFiles[0].text
const {T,GLTFLoader,TABLE,TABLE_Y,PLATES}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const files={}
const xyz=(...v)=>new T.Vector3(...v)
async function load(id,suffix='play'){
 const path=(id.startsWith('RT')||id==='FE03'?'../B/':'')+id+'/'+id+'-'+suffix+'.glb'
 const bytes=readFileSync(path)
 const loader=new GLTFLoader()
 loader.register(()=>({name:'NoImages',loadTexture:()=>Promise.resolve(new T.Texture())}))
 const scene=(await loader.parseAsync(Uint8Array.from(bytes).buffer,'')).scene
 scene.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(scene,true),p=[]
 let draws=0
 scene.traverse(o=>{
   if(!o.isMesh)return
   draws++
   const a=o.geometry.attributes.position
   for(let i=0;i<a.count;i++)p.push(xyz().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld))
 })
 const sha256=createHash('sha256').update(bytes).digest('hex')
 files[id]={path,sha256,draws,bounds:[box.min.toArray(),box.max.toArray()]}
 if(id==='FE02'||id==='FE04b'){
   const meta=JSON.parse(readFileSync(path.replace('.glb','.json'),'utf8'))
   assert.equal(meta.glb.sha256,sha256)
   assert.equal(draws,1)
   assert.ok(Math.abs(box.min.y)<1e-7)
   const [w,d,h]=meta.sizeWDH
   assert.ok(box.getSize(xyz()).distanceTo(xyz(w,h,d))<1e-6)
 }
 return {scene,p,box}
}
const [table,cup,dish,gift]=await Promise.all([load('FE02'),load('FE04b'),load('FE03'),load('RT01','fit')])
function hit(s,x,z){
 const rc=new T.Raycaster(xyz(x,1,z),xyz(0,-1,0))
 const y=rc.intersectObject(s.scene,true)[0]?.point.y
 assert.ok(Number.isFinite(y),x+','+z+' missing')
 return y
}
function seat(s,x,z){
 let error=0,rays=0
 for(const p of s.p){
   if(p.y>s.box.min.y+.00025)continue
   rays++
   error=Math.max(error,Math.abs(hit(table,p.x+x,p.z+z)-TABLE_Y))
 }
 assert.ok(rays>0&&error<2e-6)
 return {rays,error}
}
const plateChecks=PLATES.slice(0,6).map(p=>seat(dish,p.x-TABLE.x,TABLE.z-p.z))
const start=TABLE.z-PLATES[6].z,stop=.700
const movement=Array.from({length:41},(_,i)=>seat(gift,PLATES[6].x-TABLE.x,start+(stop-start)*i/40))
const rimY=hit(cup,0,0),heights=[]
assert.ok(Math.abs(rimY-.024)<1e-6)
for(let j=0;j<96;j++){
 const a=j*2*Math.PI/96
 heights.push(hit(cup,.051*Math.sin(a),.051*Math.cos(a)))
}
assert.ok(Math.max(...heights)<.042)
const flags=[]
for(const sx of [-1,1])for(const sz of [-1,1])flags.push(table.p.some(v=>sx*v.x>1.63&&sz*v.z>.72&&Math.abs(v.y)<1e-6))
assert.ok(flags.every(Boolean))
const report={files,feetOnPlane:flags,plateChecks,rt01:{start,stop,steps:movement.length,rays:movement.reduce((sum,v)=>sum+v.rays,0),tableHeight:TABLE_Y,maxError:Math.max(...movement.map(p=>p.error))},
 cup:{centerFloor:rimY,clearRadius:.051,rays:heights.length,maxHit:Math.max(...heights)},
 scope:'Checks the exported models and flat support under the feet of FE03 and RT01. The gift path ends at the visual target in Stage/gift.js. No live hand, seat, tray or simulation tests.'}
console.log(JSON.stringify(report))
writeFileSync('feastCheck.json',JSON.stringify(report,null,2)+'\n')

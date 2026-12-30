// Re-use the same three front sections as check_fit.mjs, with moving shoulders.
import {readFileSync, writeFileSync} from 'node:fs'
import {buildSync} from '../../../Game/node_modules/esbuild/lib/main.js'
import {resolve} from 'node:path'
const out=buildSync({stdin:{resolveDir:resolve('.'),contents:`
  export * as T from 'three'
  export { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
  export { makeTimeline } from './route.js'
  export { makeRig } from './rig.js'
`},platform:'node',format:'esm',nodePaths:[resolve('../../../Game/node_modules')],write:false,bundle:true})
const {T,GLTFLoader,makeTimeline,makeRig}=await import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'))
const {scene:fit,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync('../Lean/CH05-lean.glb')).buffer,'')
const {cue}=makeTimeline(JSON.parse(readFileSync('../../../Builds/SampleA_Evidence/Actor/inputs.json')).inputs)
const rig=makeRig(fit,animations,new T.Object3D())
const mesh=fit.getObjectByName('CH05_Tripo')
const {index,attributes:{position}}=mesh.geometry
const pts=Array.from({length:position.count},(_,i)=>({i,r:new T.Vector3().fromBufferAttribute(position,i),v:new T.Vector3()}))
const filter=({x,y})=>Math.abs(x)<.14&&y>.38&&y<.54?'body':Math.abs(x)>.21&&Math.abs(x)<.335&&y>.54&&y<.67?(x>0?'l':'r'):null
const edges=[]
for(let i=0;i<index.count;i++){
 const a=pts[index.getX(i)],b=pts[index.getX(i%3===2?i-2:i+1)]
 const k=filter(a.r)
 if(k&&k===filter(b.r))edges.push([k,a.v,b.v])
}
const section=y=>{
 const x={body:[],l:[],r:[]}
 for(const [k,a,b] of edges){
   if((a.y>y)===(b.y>y))continue
   x[k].push(a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y))
 }
 if(!x.body.length||!x.l.length||!x.r.length)return null
 return [Math.min(...x.l)-Math.max(...x.body),Math.min(...x.body)-Math.max(...x.r)]
}
const values=[]
for(let t=216;t<=323;t++){
 const row=cue(t)
 rig(row)
 fit.updateMatrixWorld(true)
 for(const {i,v} of pts)mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld)
 values.push({tick:t,gap:[.48,.50,.52].map(section)})
}
const measured=values.flatMap(x=>x.gap.flat()).filter(Number.isFinite).sort((a,b)=>a-b)
const stats={frames:values.length,sections:measured.length,missing:values.length*6-measured.length,
  min:measured[0],median:measured[Math.floor(measured.length/2)],max:measured.at(-1),pass:measured.filter(n=>n>=.12).length,
  overlapped:measured.filter(n=>n<0).length,frame244:values.find(v=>v.tick===244)}
console.log(stats)
writeFileSync('sleeves.json',JSON.stringify({stats,limits:'正视腰部高度 0.48 / 0.50 / 0.52 H，左右前臂投影的有符号水平净隙。null 表示这一高度没有同时切到躯干和双袖，未将缺失截面记为通过。未计碗遮挡。',values},null,2)+'\n')


// Run node poseProbe.mjs. The basket and self-contact checks use check.mjs.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const require=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))
const {buildSync}=require('esbuild')
const T=await import(pathToFileURL(require.resolve('three').replace('three.cjs','three.module.js')))
const {GLTFLoader}=await import(pathToFileURL(require.resolve('three/examples/jsm/loaders/GLTFLoader.js')))
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const code=buildSync({entryPoints:[resolve('pose.js')],nodePaths:[resolve('../../../Game/Prayer/node_modules'),resolve('../../../Game/node_modules')],
  write:false,platform:'node',format:'esm',bundle:true}).outputFiles[0].text
const {makePose}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const bytes=fs.readFileSync('../Lean/CH05-lean.glb')
const {scene:fit,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const pose=makePose(fit,animations)
const v=()=>new T.Vector3()
const mesh=fit.getObjectByName('CH05_Tripo')
const src=mesh.geometry.attributes.position
const skin=mesh.material.userData.regions.find(r=>r.name==='CH05_Skin')
const palms=['L','R'].map((_,i)=>Array.from({length:skin.vertices},(_,j)=>j+skin.firstVertex).filter(j=>src.getX(j)*(i?-1:1)>.32))
const side=n=>fit.getObjectByName(n).getWorldPosition(v())
const round=x=>+x.toFixed(4)
const frames=[],wrists=[],elbows=[]
let maxDelta=0,maxTarget=0
const reference=pose(1.2)
for(let i=0;i<=600;i++){
  const x=pose(i/60)
  fit.updateMatrixWorld(true)
  const arms=['L','R'].map((s,j)=>{
    const [a,e,w,g,h,k,f]=['Arm','Forearm','Hand','Grip','Thigh','Shin','Foot'].map(n=>side(n+'_'+s))
    maxDelta=Math.max(maxDelta,Math.abs(a.distanceTo(e)-.124),Math.abs(e.distanceTo(w)-.121))
    maxTarget=Math.max(maxTarget,g.distanceTo(v().fromArray(x[j?'right':'left'])))
    const pts=palms[j].map(n=>mesh.getVertexPosition(n,v()).applyMatrix4(mesh.matrixWorld))
    const palm=new T.Box3().setFromPoints(pts)
    const inside=pts.filter(p=>p.y<.39&&Math.hypot(p.x-.20,p.z-.67)<.348)
    const insideY=inside.reduce((d,p)=>Math.min(d,p.y),.39)
    const elbow=a.clone().sub(e).angleTo(w.clone().sub(e))*180/Math.PI
    const wrist=e.clone().sub(w).angleTo(g.clone().sub(w))*180/Math.PI
    wrists.push(wrist)
    elbows.push(elbow)
    return {palm,wrist,elbow,insideY}
  })
  const l=arms[0].palm,r=arms[1].palm
  const sep=l.min.x-r.max.x
  frames.push({t:round(i/60),sep:round(sep),wrist:round(Math.min(...arms.map(a=>a.wrist))),
    elbow:round(Math.max(...arms.map(a=>a.elbow))),
    dipL:round(.39-arms[0].insideY),dipR:round(.39-arms[1].insideY)})
}
assert.deepEqual(pose(1.2),reference)
assert.ok(maxDelta<1e-6&&maxTarget<1e-6)
assert.ok(frames.every(f=>f.sep>0))
assert.ok(frames.some(f=>Math.min(f.dipL,f.dipR)>.01))
const range=a=>[round(Math.min(...a)),round(Math.max(...a))]
console.table(frames.filter((f,i)=>[0,72,153,378,459,600].includes(i)))
console.log({samples:frames.length,maxDelta,maxTarget,palmXgap:range(frames.map(f=>f.sep)),wrist:range(wrists),
  elbow:range(elbows),belowLipL:range(frames.map(f=>f.dipL)),belowLipR:range(frames.map(f=>f.dipR))})

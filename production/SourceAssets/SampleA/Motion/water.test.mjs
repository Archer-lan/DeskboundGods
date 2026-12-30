// node water.test.mjs — in-memory integration using the recorded inputs,
// original bowl, local Three.js, pose solver and timeline. Writes waterResults.json.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
const here=new URL('./',import.meta.url)
const game=new URL('../../../Game/',here)
const {buildSync}=createRequire(new URL('package.json',game))('esbuild')
const bundle=buildSync({
  stdin:{resolveDir:fileURLToPath(here),contents:`
    export * as T from 'three'
    export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
    export {makeTimeline} from './route.js'
    export {makeRig} from './rig.js'
    export {makeWater} from './water.js'
    export {farmKit} from '../../../Game/src/actors/farm.ts'
  `},
  nodePaths:[fileURLToPath(new URL('node_modules/',game))],
  bundle:true,platform:'node',format:'esm',minify:true,write:false
})
const {T,GLTFLoader,makeTimeline,makeRig,makeWater,farmKit}=await import(
  'data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const raw=readFileSync(new URL('../Lean/CH05-lean.glb',here))
const {scene:fit,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'')
const inputs=JSON.parse(readFileSync(new URL('../../../Builds/SampleA_Evidence/Actor/inputs.json',here))).inputs
const {cue}=makeTimeline(inputs)
const scene=new T.Scene(),anchor=new T.Group()
const original=farmKit().props.getObjectByName('Water bowl')
const bowl=original.clone(true)
anchor.add(bowl,fit)
scene.add(anchor)
const pose=makeRig(fit,animations,bowl)
const draw=makeWater(scene,bowl)
const sheet=scene.getObjectByName('A2 · bowl section')
const jet=scene.getObjectByName('A2 · pouring')
const V=(...args)=>new T.Vector3(...args)
const profile=[[.101,-.070],[.140,-.053],[.179,.014],[.207,.105]]
let err=0,lipErr=0,maxJetGap=0,maxArrivalGap=0,points=0,instances=0
const ranges={surface:[],ripple:[],stream:[],impact:[]}
function sample(frame,amount,track=false){
  const c=cue(frame)
  if(amount!==undefined)c.water=amount
  anchor.position.copy(c.position)
  anchor.rotation.y=c.yaw
  pose(c)
  const effect=draw(c,true)
  if(track)for(const key of Object.keys(ranges))
    if(effect[key] && (key!=='ripple'||c.phase==='scoop'))ranges[key].push(frame)
  if(!c.water)assert(!effect.surface&&!effect.stream)
  if(c.phase==='water'&&c.water>0)assert(effect.surface)
  const inv=bowl.matrixWorld.clone().invert()
  if(sheet.visible){
    const g=sheet.geometry,attr=g.attributes.position
    let rimY=Infinity
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12
      rimY=Math.min(rimY,V(.207*Math.sin(a),.105,.207*Math.cos(a)).applyMatrix4(bowl.matrixWorld).y)
    }
    lipErr=Math.max(lipErr,effect.surfaceY-rimY)
    const maxIndex=g.index.getX(g.drawRange.count-1)
    for(let i=0;i<=maxIndex;i++){
      const p=V().fromBufferAttribute(attr,i)
      assert.equal(p.y,effect.surfaceY)
      p.applyMatrix4(inv)
      assert(p.y>=-.07001&&p.y<=.10501)
      const j=Math.max(1,profile.findLastIndex(([,h])=>p.y>h)+1)
      const [r0,h0]=profile[Math.min(j,3)-1],[r1,h1]=profile[Math.min(j,3)]
      const r=r0+(r1-r0)*(p.y-h0)/(h1-h0)
      const angle=Math.atan2(p.x,p.z)
      const side=Math.PI/12
      const mid=(Math.floor(angle/side)+.5)*side
      err=Math.max(err,Math.hypot(p.x,p.z)-r*Math.cos(side/2)/Math.cos(angle-mid))
      points++
    }
  }
  if(jet.visible){
    const jetPos=jet.geometry.attributes.position
    function axis(offset){
      const v=V()
      for(let i=0;i<10;i++)v.add(V().fromBufferAttribute(jetPos,i+offset))
      return v.divideScalar(10)
    }
    if(c.frame<=369.5){
      const expected=V(0,.103,.205).applyMatrix4(bowl.matrixWorld)
      maxJetGap=Math.max(maxJetGap,axis(0).distanceTo(expected))
    }
    if(c.frame>=353)maxArrivalGap=Math.max(maxArrivalGap,axis(jetPos.count-10).distanceTo(c.fieldTarget))
  }
  instances++
  return effect
}
for(let i=132*4;i<=389*4;i++)sample(i/4,undefined,true)
// Independent upright volume check from sums of truncated cones. The common
// cross-section factor of the regular 24-gon cancels in the ratio.
function volumeAt(height){
  let sum=0
  for(let i=1;i<profile.length;i++){
    const [a,y]=profile[i-1], [b,top]=profile[i]
    if(height<=y)break
    const h=Math.min(top,height)-y
    const r=a+(b-a)*h/(top-y)
    sum+=h*(a*a+a*r+r*r)
  }
  return sum
}
let volumeError=0
for(const amount of [.01,.07,.19,.28,.45,.68,.79,.93,1]){
  const effect=sample(337,amount)
  const height=effect.surfaceY-bowl.getWorldPosition(V()).y
  const measured=volumeAt(height)/volumeAt(.084)
  volumeError=Math.max(volumeError,Math.abs(measured-amount))
}
assert(volumeError<1e-5)
assert.deepEqual([ranges.surface[0],ranges.surface.at(-1)],[195,376.75])
for(let t=344;t<=374;t+=.25)for(const w of [.01,.15,.44,.8])sample(t,w)
for(const t of [195,177,352,364,373,375,244,389]){
  const a=sample(t,undefined)
  sample(t+1,.25)
  assert.deepEqual(sample(t,undefined),a)
}
const originalVisible=original.getObjectByName('Bowl water').visible
assert.equal(draw(cue(244),false),null)
assert.equal(sheet.parent.visible,false)
assert.equal(original.getObjectByName('Bowl water').visible,originalVisible)
const spans=Object.fromEntries(Object.entries(ranges).map(([key,frames])=>{
  const n=key==='impact'||key==='stream'
  const first=frames[0],last=frames.at(-1)
  if(n)assert(frames.length>=60)
  assert(frames.length&&frames.every((f,i)=>!i||f-frames[i-1]===.25))
  return [key,[first,last]]
}))
assert(err<.000002&&lipErr<.000002&&maxJetGap<.000002&&maxArrivalGap<.000002)
const files=['water.js','water.test.mjs','route.js','rig.js','../Lean/CH05-lean.glb',
  '../../../Game/src/actors/farm.ts','../../../Builds/SampleA_Evidence/Actor/inputs.json']
const sources=Object.fromEntries(files.map(f=>[
  f,createHash('sha256').update(readFileSync(new URL(f,here))).digest('hex')
]))
const results={
  revision:'A2',three:T.REVISION,sources,
  steps:[132,389],stepInterval:.25,instances,points,spans,
  err,lipErr,volumeError,maxJetGap,maxArrivalGap,
  physicalUnits:'H',
  notes:{
    instances:'含首趟逐四分之一步采样、不同水量、跳转和重放。',
    points:'渲染液面顶点数，逐点检查同一世界高度与原碗 24 边内壁。',
    spans:'首趟连续可见步号，surface 为碗内液面，ripple 为舀水小圈，stream 为水柱，impact 为抵达田垄。',
    err:'最大径向越过内壁的距离。',
    lipErr:'液面高于最低内沿的最大距离。',
    volumeError:'直立碗 9 档水量与独立截锥积分的最大差值，以一整碗为单位。',
    maxJetGap:'离碗前，水柱中心线起点与预定内沿搭接点的最大距离。',
    maxArrivalGap:'稳定落地后，水柱末端中心线与目标落点的最大距离。'
  }
}
writeFileSync(new URL('waterResults.json',here),JSON.stringify(results,null,2)+'\n')
console.log(results)

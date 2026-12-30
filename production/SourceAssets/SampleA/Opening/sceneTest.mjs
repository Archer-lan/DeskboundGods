// node sceneTest.mjs. Loads the two local GLBs and replays both R4a branches.
// Uses the same gesture solver and basket geometry as the browser replay.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
const here=new URL('./',import.meta.url),game=new URL('../../../Game/',here)
const {buildSync}=createRequire(new URL('package.json',game))('esbuild')
const read=p=>readFileSync(new URL(p,here))
const bundle=buildSync({
  stdin:{resolveDir:fileURLToPath(here),contents:`
    export * as T from 'three'
    export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
    export {create,dispatch,step,valid} from '../../../Game/src/sim/index.ts'
    export {makeOpening} from './scene.js'
    export {makeGesture} from './gesture.js'
  `},
  nodePaths:[fileURLToPath(new URL('node_modules/',game))],
  platform:'node',format:'esm',bundle:true,minify:true,write:false
})
const {T,GLTFLoader,create,dispatch,step,valid,makeOpening,makeGesture}=await import(
  'data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const body='../Lean/CH05-lean.glb',pen='../PR03/PR03-fit.glb',loader=new GLTFLoader()
const load=p=>loader.parseAsync(Uint8Array.from(read(p)).buffer,'')
const [{scene:fit,animations},{scene:pencil}]=await Promise.all([load(body),load(pen)])
const scene=new T.Scene()
let calls=0,lastAge=-1,lastPose
const opening=makeOpening(scene,fit,pencil,(obj,basket)=>{
  assert.equal(obj,fit)
  assert.equal(obj.parent,basket.parent)
  const update=makeGesture(obj,animations,basket)
  return age=>{calls++;lastAge=age;return lastPose=update(age)}
})
const {sample,events,inputs,anchor,basket,figure,relief,original}=opening
const root=scene.getObjectByName('braids')
const publicBasket=scene.getObjectByName('public basket')
const joints=root.getObjectByName('Joints')
assert.deepEqual(inputs,{idle:[],fed:[{tick:40,intent:{type:'feed',at:{x:-3.75,z:-5.18}}}]})
assert.equal(figure.parent,root)
assert.notEqual(basket,original)
assert.ok(figure!==root&&basket.parent===anchor&&anchor.parent===scene)
assert.equal(pencil.parent,opening.pen)

function replay(key){
  const s=create('normal'),frames=[]
  for(let i=0;i<=200;i++){
    if(i)step(s)
    for(const {tick,intent} of inputs[key])if(i===tick){
      assert.equal(s.people.braids.motion,'basket')
      assert.ok(valid(s,'cookie',{...intent.at,angle:0}))
      dispatch(s,intent)
    }
    frames.push(structuredClone(s))
  }
  assert.deepEqual(s.log,events[key])
  return frames
}
const references={idle:replay('idle'),fed:replay('fed')}
assert.deepEqual(references.idle.slice(0,40),references.fed.slice(0,40))
assert.deepEqual(events.fed.find(e=>e.kind==='collect').served,6)
const compact=v=>v.toArray().map(n=>+n.toFixed(6))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8)
let checks=0,seeks=0
const records={idle:[],fed:[]}
function inspect(key,frame,enabled,log=false){
  const fed=key==='fed',tick=Math.floor(frame),states=references[key],s=states[tick]
  const p=s.people.braids,from=states[Math.max(0,tick-1)].people.braids
  const held=p.motion==='basket',using=held&&enabled,previous=calls
  const cue=sample(frame,enabled,fed)
  scene.updateMatrixWorld(true)
  assert.equal(cue.tick,tick)
  near(cue.seconds,frame/20)
  near(cue.age,(frame-p.since)/20)
  near(cue.angle,p.angle)
  near(cue.yaw,p.angle+Math.PI/2)
  assert.equal(cue.motion,p.motion)
  assert.equal(cue.usingFit,using)
  assert.equal(calls-previous,Number(using))
  if(using){near(lastAge,cue.age);assert.equal(cue.pose,lastPose)}
  else assert.equal(cue.pose,null)
  assert.equal(figure.visible,!using)
  assert.equal(anchor.visible,using)
  assert.equal(pencil.visible,enabled)
  assert.equal(opening.pen.material.visible,!enabled)
  assert.equal(root.children[1].visible,true)
  assert.deepEqual(cue.simulationPosition.toArray(),[p.x,0,-p.z])
  near(cue.position.x,T.MathUtils.lerp(from.x,p.x,frame-tick))
  near(cue.position.z,-T.MathUtils.lerp(from.z,p.z,frame-tick))
  near(cue.position.distanceTo(root.position),0)
  near(cue.position.distanceTo(anchor.position),0)
  const items=[],portions=[],gifts=[]
  scene.traverseVisible(o=>{
    if(o.name==='Empty basket'||o.name==='relief basket'||o.name==='public basket')items.push(o)
    if(o.name==='One portion')portions.push(o.parent.parent.name)
    if(o.name==='relief biscuit')gifts.push(o)
  })
  assert.equal(items.length,2)
  assert.ok(items.includes(publicBasket))
  assert.ok(items.includes(held?using?basket:original:relief))
  assert.equal(relief.visible,!held)
  assert.deepEqual(relief.position.toArray(),[-2.68,0,3.47])
  assert.deepEqual(publicBasket.position.toArray(),[-2.27,0,2.22])
  assert.equal(gifts.length,s.gifts.length)
  if(gifts.length)assert.deepEqual([gifts[0].position.x,gifts[0].position.z],[-3.75,5.18])
  assert.deepEqual([cue.gifts,cue.inHand,cue.eaten,cue.aid,cue.stock,cue.pieces],
    [s.gifts.length,s.runtime.giftInHand,s.eaten,s.aid,s.stock,s.pieces])
  assert.equal(6*(cue.gifts+Number(Boolean(cue.inHand)))+cue.aid+cue.eaten,6*cue.pieces)
  assert.equal(cue.stock,0)
  assert.equal(cue.aid,0)
  if(s.runtime.giftInHand)assert.deepEqual(portions,['braids'])
  if(fed&&tick===93)assert.equal(new Set(portions).size,6)
  if(log){
    const now={motion:p.motion,holder:held?'braids':'ground',gifts:cue.gifts,
      inHand:cue.inHand,eaten:cue.eaten,aid:cue.aid,stock:cue.stock}
    if(JSON.stringify(now)!==JSON.stringify(records[key].at(-1)?.state))
      records[key].push({tick,seconds:tick/20,state:now})
  }
  checks++
  return {position:compact(cue.position),angle:cue.angle,motion:cue.motion,usingFit:using,
    joints:Array.from(joints.instanceMatrix.array),basket:held?(using?basket:original).matrixWorld.toArray():null}
}

const observations=new Map()
for(const key of ['idle','fed'])for(let i=0;i<=800;i++)for(const enabled of [true,false]){
  observations.set(key+i+enabled,inspect(key,i/4,enabled,enabled&&i%4===0))
}
assert.deepEqual(records.idle.map(e=>[e.tick,e.state.motion]),[[0,'basket']])
assert.deepEqual(records.fed.map(e=>[e.tick,e.state.motion]),[
  [0,'basket'],[40,'basket'],[41,'walk'],[64,'carry'],[93,'eat'],[158,'idle']])
for(const frame of [200,93,64,41,40.99,40,39.75,0,158,41.25,63.75,92.75,157.75,125.5,15.25,196]){
  for(const enabled of [false,true])for(const key of ['fed','idle']){
    const actual=inspect(key,frame,enabled)
    if(Number.isInteger(frame*4))assert.deepEqual(actual,observations.get(key+frame*4+enabled))
    seeks++
  }
}
const sources=['scene.js','gesture.js',body,pen]
const palmChecks=[0,40,100,140,200].map(frame=>{
  const m=new T.Matrix4().fromArray(observations.get('idle'+frame*4+true).basket)
  const bottom=new T.Vector3(0,-1,0).transformDirection(m)
  const side=new T.Vector3(1,0,0).transformDirection(m)
  if(frame%100===0)assert.ok(side.z>.98&&bottom.y<-.98)
  else assert.ok(bottom.y>.45&&bottom.z>.35)
  return {frame,sideNormal:compact(side),bottomNormal:compact(bottom)}
})
const hashes=Object.fromEntries(sources.map(p=>[p,createHash('sha256').update(read(p)).digest('hex')]))
const report={base:'R4a · 0.4.1',three:T.REVISION,hashes,
  gesture:'actual',palmChecks,inputs,events:Object.fromEntries(
    Object.entries(events).map(([key,list])=>[key,list.map(({step,kind,detail})=>({step,kind,detail}))])),
  samples:{range:[0,200],periodTicks:.25,views:['sample','graybox'],checks,seeks,
    invariant:'At each sampled instant one relief basket, held or on the ground, and one separate public basket.',
    position:'R4a interpolated render pose. simulationPosition records the completed state separately.'},
  records}
writeFileSync(new URL('sceneResults.json',here),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({gesture:report.gesture,checks,seeks,records}))


// Run node gestureTest.mjs in Opening. CH05-lean and the live R4a basket.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {buildSync} from '../../../Game/node_modules/esbuild/lib/main.js'
import * as T from '../../../Game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../Game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const bundle=buildSync({stdin:{contents:"export {makeGesture} from './gesture.js'; export {makeBasket} from '../../../Game/src/actors/models.ts'",resolveDir:resolve('.')},
  bundle:true,write:false,platform:'node',format:'esm',nodePaths:[resolve('../../../Game/node_modules')]}).outputFiles[0].text
const {makeGesture,makeBasket}=await import('data:text/javascript;base64,'+Buffer.from(bundle).toString('base64'))
const bytes=fs.readFileSync('../Lean/CH05-lean.glb')
const {scene:fit,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const basket=makeBasket()
const root=new T.Group()
root.add(fit,basket)
const pose=makeGesture(fit,animations,basket)
const V=(...a)=>new T.Vector3(...a)
const meshes=[fit.getObjectByName('CH05_Tripo'),fit.getObjectByName('CH05_Tripo_1')]
function points(geometry){
  const p=geometry.attributes.position
  return Array.from({length:p.count},(_,i)=>V().fromBufferAttribute(p,i))
}
const wicker=points(basket.geometry)
const source=meshes.flatMap(m=>points(m.geometry))
const indices=meshes.flatMap((m,i)=>Array.from(m.geometry.index.array,j=>j+(i?meshes[0].geometry.attributes.position.count:0)))
assert.equal(indices.length/3,11078)
const move=source.map(()=>V())
const side=id=>fit.getObjectByName(id).getWorldPosition(V())
const inv=new T.Matrix4(), deg=new T.Triangle()
const tiles=new Map(), ray=new T.Ray(), q=V(), hit=V()
const grid=(box,visit)=>{
  const a=box.min,b=box.max
  const start=x=>Math.floor(x*25),end=start
  for(let i=start(a.x);i<=end(b.x);i++)for(let j=start(a.y);j<=end(b.y);j++)for(let k=start(a.z);k<=end(b.z);k++)visit(i*4096+j*64+k)
}
let wickerCount=0
for(let i=0;i<wicker.length;i+=3){
  const tri=new T.Triangle(...wicker.slice(i,i+3))
  if(tri.getArea()<1e-10)continue
  const box=new T.Box3().setFromPoints([tri.a,tri.b,tri.c])
  const o={tri,box,key:0}
  wickerCount++
  grid(box,k=>{if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(o)})
}
let serial=0
const vertices=t=>[t.a,t.b,t.c]
function gap(a,b){
  let g=Infinity
  for(let s=0;s<2;s++){
    const t=s?a:b, vv=vertices(s?b:a), other=vertices(t)
    for(let i=0;i<3;i++){
      const p=vv[i],e=vv[(i+1)%3],n=p.distanceToSquared(e)
      ray.origin.copy(p)
      ray.direction.subVectors(e,p).normalize()
      if(ray.intersectTriangle(t.a,t.b,t.c,false,hit)&&hit.distanceToSquared(p)<=n+1e-15)return 0
      g=Math.min(g,t.closestPointToPoint(p,q).distanceToSquared(p))
      if(s===0)for(let j=0;j<3;j++){
        const r=ray.distanceSqToSegment(other[j],other[(j+1)%3],q)
        if(r<g && q.distanceToSquared(p)<=n+1e-15)g=Math.max(0,r)
      }
    }
  }
  return g
}
const local=source.map(()=>V()),box=new T.Box3()
const clip=new T.Box3().setFromPoints(wicker).expandByScalar(.04)
const palmBound=.006,headBound=.04
function contact(){
  const a=indices
  inv.copy(basket.matrix).invert()
  for(let i=0;i<move.length;i++)local[i].copy(move[i]).applyMatrix4(inv)
  const result={left:Infinity,right:Infinity,palm:0,head:0,cuff:0,other:0,headClearance:headBound}
  for(let i=0;i<a.length;i+=3){
    const j=a[i]
    deg.a=local[j];deg.b=local[a[i+1]];deg.c=local[a[i+2]]
    box.setFromPoints(vertices(deg))
    if(!clip.intersectsBox(box)||deg.getArea()<1e-12)continue
    const side=source[j].x>0?'left':'right'
    const part=source[j].y>.68?'head':Math.abs(source[j].x)>.331?'palm':Math.abs(source[j].x)>.25?'cuff':'other'
    const eps=part==='palm'?palmBound:part==='head'?headBound:0
    box.expandByScalar(eps)
    serial++
    grid(box,k=>{
      for(const o of tiles.get(k)??[]){
        if(o.key===serial)continue
        o.key=serial
        if(!o.box.intersectsBox(box))continue
        const d=gap(deg,o.tri)
        if(d<=1e-16)result[part]++
        if(part==='palm')result[side]=Math.min(result[side],Math.sqrt(Math.max(0,d)))
        if(part==='head')result.headClearance=Math.min(result.headClearance,Math.sqrt(Math.max(0,d)))
      }
    })
  }
  return result
}

function check(seconds){
  const x=pose(seconds)
  root.updateMatrixWorld(true)
  let i=0
  for(const mesh of meshes)for(let j=0;j<mesh.geometry.attributes.position.count;j++,i++)
     mesh.getVertexPosition(j,move[i]).applyMatrix4(mesh.matrixWorld)
  const arms=['L','R'].map((id,i)=>{
    const [A,E,W,G,H,K,F]=['Arm','Forearm','Hand','Grip','Thigh','Shin','Foot'].map(n=>side(n+'_'+id))
    return {grip:G.distanceTo(V(...x[i?'right':'left'])),elbow:A.clone().sub(E).angleTo(W.clone().sub(E))*180/Math.PI,
      wrist:E.clone().sub(W).angleTo(G.clone().sub(W))*180/Math.PI,
      lengths:[A.distanceTo(E),E.distanceTo(W),W.distanceTo(G),H.distanceTo(K),K.distanceTo(F)],
      hand:G.toArray(),ankle:F.toArray()}
  })
  const d=contact()
  const feet=[1,1]
  let crown=0
  for(let i=0;i<move.length;i++){
    const s=source[i].x>0?0:1
    feet[s]=Math.min(feet[s],move[i].y)
    crown=Math.max(crown,move[i].y)
  }
  let low=Infinity
  for(const p of wicker)low=Math.min(low,q.copy(p).applyMatrix4(basket.matrix).y)
  const frontGap=levels.map(level=>{
    const left=[],right=[],body=[]
    for(const e of edges){
      const [a,b,k]=e
      if((a.y>level)===(b.y>level))continue
      const x=a.x+(b.x-a.x)*(level-a.y)/(b.y-a.y)
      ;(k===0?body:k===1?left:right).push(x)
    }
    return [body.some(x=>x>0)&&left.length?Math.min(...left)-Math.max(...body):null,
      body.some(x=>x<0)&&right.length?Math.min(...body)-Math.max(...right):null]
  })
  return {seconds,arms,feet,frontGap,crown,low,sideDirection:V(1,0,0).applyQuaternion(basket.quaternion).toArray(),...x,...d}
}
const levels=[.48,.50,.52],edges=[]
function part(p){
  const r=Math.abs(p.x)
  return p.y>.38 && p.y<.54 && r<.14?0:p.y>.54 && p.y<.67 && r>.21 && r<.335?p.x>0?1:2:null
}
for(let i=0;i<indices.length;i++){
  const a=indices[i],b=indices[i%3===2?i-2:i+1],k=part(source[a])
  if(k!==null&&k===part(source[b]))edges.push([move[a],move[b],k])
}
function signature(){
  const r=basket.matrix.elements.slice()
  fit.traverse(b=>{if(b.isBone)r.push(...b.matrixWorld.elements)})
  return r
}
const samples=[],reference=[]
const hz=120
for(let i=0;i<=5*hz;i++){
  samples.push(check(i/hz))
  reference.push(signature())
}
const hits=samples.filter(s=>s.head+s.cuff+s.palm+s.other>0)
const allArms=samples.flatMap(x=>x.arms)
const range=a=>[Math.min(...a),Math.max(...a)]
const speed=samples.slice(1).map((s,i)=>({time:s.seconds,v:Math.max(...s.arms.map((p,j)=>V(...p.hand).distanceTo(V(...samples[i].arms[j].hand))*hz))})).sort((a,b)=>b.v-a.v)
let drift=0
for(let i=0;i<samples.length;i++){
  const j=i*157%samples.length
  pose((j/hz)+5*(i%4))
  root.updateMatrixWorld(true)
  const actual=signature()
  drift=Math.max(drift,...actual.map((x,k)=>Math.abs(x-reference[j][k])))
}
const stats=list=>{
  const gaps=list.flatMap(s=>s.frontGap.flat()).filter(Number.isFinite).sort((a,b)=>a-b)
  const count=gaps.length
  return {samples:list.length,leftPalmGapH:range(list.map(s=>s.left)),rightPalmGapH:range(list.map(s=>s.right)),
    front:{levelsH:levels,count,missing:list.length*6-count,rangeH:count?range(gaps):null,
      medianH:count?gaps[Math.floor(count/2)]:null,overlap:gaps.filter(a=>a<0).length,
      atLeast012:gaps.filter(a=>a>=.12).length}}
}
const phases=[['ready',0,.45],['turn',.45,1.32],['show',1.32,2.62],['return',2.62,3.45],['hold',3.45,5]]
const checkpoints=[0,.45,.885,1.32,1.55,1.85,2.23,2.62,3.035,3.45,5].map(time=>{
  const s=check(time)
  return {time,center:s.center,baseNormal:s.bottom,sideNormal:s.sideDirection,
    left:s.arms[0].hand,right:s.arms[1].hand,palmGapH:[s.left,s.right],frontGapH:s.frontGap}
})
const sources=Object.fromEntries(['gesture.js','gestureTest.mjs','../Lean/CH05-lean.glb',
  '../../../Game/src/actors/models.ts','../../../Game/src/world/clay.ts']
  .map(file=>[file,createHash('sha256').update(fs.readFileSync(file)).digest('hex')]))
const report={
  actor:'CH05',prop:'WK03',three:T.REVISION,sources,
  seconds:5,hz,samples:samples.length,seekChecks:samples.length,seekMatrixMaxDifference:drift,
  characterTriangles:indices.length/3,basketTriangles:wicker.length/3,validBasketTriangles:wickerCount,
  basketScale:basket.scale.toArray(),actorScale:fit.scale.toArray(),
  intersections:hits.map(s=>[s.seconds,s.head,s.cuff,s.palm,s.other]),
  wristDegrees:range(allArms.map(a=>a.wrist)),elbowDegrees:range(allArms.map(a=>a.elbow)),
  boneLengthDriftH:Math.max(...allArms.flatMap((a,i)=>a.lengths.map((x,k)=>Math.abs(x-samples[0].arms[i%2].lengths[k])))),
  ankleTravelH:Math.max(...allArms.map((a,i)=>V(...a.ankle).distanceTo(V(...samples[0].arms[i%2].ankle)))),
  gripErrorH:Math.max(...allArms.map(a=>a.grip)),palmGapH:range(samples.flatMap(s=>[s.left,s.right])),
  soleHeightH:range(samples.flatMap(s=>s.feet)),headTopH:range(samples.map(s=>s.crown)),
  headAndBraidClearanceLowerBoundH:Math.min(...samples.map(s=>s.headClearance)),
  basketLowestH:Math.min(...samples.map(s=>s.low)),maxGripSpeedHPerSecond:speed[0].v,
  all:stats(samples),phases:Object.fromEntries(phases.map(([name,a,b])=>[name,stats(samples.filter(s=>s.seconds>=a&&s.seconds<b))])),
  checkpoints,
  method:'用真实蒙皮表面与原篮非退化三角面双向检查边面相交，取最小点面及边边距离。手掌取原 T 姿横向超出 0.331 H 的手部区域。头发、辫子与篮体净距只核验至 0.04 H。腕角取肘、腕、掌心三点内角，180° 为伸直。以 0.48、0.50、0.52 H 正视截面记录前臂与身体的有符号水平净隙，未切到双侧的对应项为空，负值表示投影重叠。另按打乱次序跳播本轮和后三轮进行矩阵比较。',
  limits:'同一双连指手掌沿编带换支点，未做分指抓握。离散采样不保证两帧之间无相交，正视留白未扣除篮子遮挡。掌纹的实机可见性另测。'}
console.log(JSON.stringify({...report,checkpoints:undefined,sources:undefined,method:undefined,limits:undefined}))
assert.equal(hits.length,0)
assert.ok(report.palmGapH[1]<.002 && report.gripErrorH<1e-6)
assert.ok(report.ankleTravelH<1e-6 && report.boneLengthDriftH<1e-6 && Math.max(...report.soleHeightH.map(Math.abs))<1e-6)
assert.ok(drift<1e-7 && samples[0].sideDirection[2]>.9999 && samples[240].bottom[1]>.7 && samples[240].bottom[2]>.45)
assert.ok(basket.scale.equals(V(1,1,1)) && fit.scale.equals(V(1,1,1)) && report.basketLowestH>0)
fs.writeFileSync('gestureResults.json',JSON.stringify(report,null,2)+'\n','utf8')

// node routeTest.mjs. Read the R4a source, recorded controls and A2 skinned
// mesh directly. Only the local report is written, no game build is required.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
const here=new URL('./',import.meta.url),game=new URL('../../../Game/',here)
const {buildSync}=createRequire(new URL('package.json',game))('esbuild')
const read=file=>readFileSync(new URL(file,here))
const script=buildSync({
  stdin:{resolveDir:fileURLToPath(here),contents:`
    export * as T from 'three'
    export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
    export {makeTimeline,makeRoute} from './route.js'
    export {makeRig} from './rig.js'
    export {makeWater} from './water.js'
  `},
  nodePaths:[fileURLToPath(new URL('node_modules/',game))],
  platform:'node',format:'esm',bundle:true,minify:true,write:false
})
const {T,GLTFLoader,makeRoute,makeTimeline,makeRig,makeWater}=await import(
  'data:text/javascript;base64,'+Buffer.from(script.outputFiles[0].contents).toString('base64'))
const recording='../../../Builds/SampleA_Evidence/Actor/inputs.json',glb='../Lean/CH05-lean.glb'
const inputs=JSON.parse(read(recording)).inputs,scene=new T.Scene()
const {scene:fit,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(read(glb)).buffer,'')
const {cue,states,events}=makeTimeline(inputs)
const route=makeRoute(scene,fit,inputs),{anchor,bowl}=route
const animate=makeRig(fit,animations,bowl), water=makeWater(scene,bowl)
const hashes=Object.fromEntries(['route.js','rig.js','mark.js','water.js',recording,glb].map(file=>
  [file,createHash('sha256').update(read(file)).digest('hex')]))

// Toggle before every redraw, then revisit an out-of-order subset. Check
// positions, water ownership, landmarks and the original graybox rig.
const counts={}
function verify(frame,on){
  const c=route.sample(frame,on)
  const s=states[c.tick],w=s.water,root=scene.getObjectByName("braids")
  assert.equal(c.tick,Math.floor(frame))
  assert.equal(c.capUnits+c.bowlUnits+c.plotUnits,80000)
  assert.equal(c.phase,s.people.braids.motion)
  assert.ok(Math.abs(c.capY-.095-.33*w.capLeft/80000)<1e-10)
  assert.equal(route.anchor.visible,on)
  const q=route.anchor.worldToLocal(new T.Vector3(w.cap.x,0,-w.cap.z))
  assert.ok(Math.hypot(q.x-c.capCenter.x,q.z-c.capCenter.z)<1e-6)
  const oldBowl=root.getObjectByName("Water bowl")
  assert.notEqual(oldBowl.geometry,route.bowl.geometry)
  const vis=[]
  scene.traverseVisible(o=>{if(o.name==="Water bowl")vis.push(o)})
  assert.ok(vis.length===1||(c.phase==="thanks"&&!on&&vis.length===0))
  if(on)assert.equal(vis[0].uuid,route.bowl.uuid)
  if(!on&&c.phase!=="thanks")assert.equal(vis[0].uuid,oldBowl.uuid)
  if(!on&&c.phase==='water')assert.equal(oldBowl.getObjectByName("Bowl water").visible,true)
  assert.ok(root.position.distanceTo(c.position)<1e-8)
  if(Number.isInteger(frame))assert.ok(Math.hypot(c.position.x-s.people.braids.x,c.position.z+s.people.braids.z)<1e-8)
  return {pose:c.position.toArray(),angle:c.yaw,phase:c.phase,d:c.distance,b:oldBowl.position.toArray(),q:oldBowl.quaternion.toArray(),
     bones:Array.from(root.getObjectByName("Joints").instanceMatrix.array).slice(0,160)}
}
const snapshots=new Map()
for(let i=132*4;i<=389*4;i++) {
  const c=verify(i/4,true),d=verify(i/4,false)
  assert.deepEqual(d,c)
  counts[c.phase]=(counts[c.phase]??0)+1
  snapshots.set(i,c)
}
let seeks=0
for(let i=132*4;i<=389*4;i+=11){
  seeks++
  const k=132*4+Math.floor((i*4889)%(257*4))
  const actual=verify(k/4,k%2===0)
  assert.deepEqual(actual,snapshots.get(k))
}

const plot=scene.getObjectByName('plot 1')
const seeds=plot.getObjectByName('seedlings'),ridge=plot.getObjectByName('dry furrows')
const farmer=scene.getObjectByName('farmer').children[0]
const stream=scene.getObjectByName('A2 · pouring')
const arr=v=>v.toArray().map(n=>+n.toFixed(5))
const fmt=b=>[arr(b.min),arr(b.max)]
const m=new T.Matrix4(),v=new T.Vector3()
function instance(o,i){
 o.getMatrixAt(i,m)
 m.premultiply(o.matrixWorld)
 const b=new T.Box3()
 for(let j=0;j<o.geometry.attributes.position.count;j++)b.expandByPoint(v.fromBufferAttribute(o.geometry.attributes.position,j).applyMatrix4(m))
 return b
}
const {Ray,Vector3,Triangle,Box3}=T

// Exact surface tests on the sampled frame. Check edge/face crossings in
// both directions, plus vertex/face and all nine bounded edge/edge gaps.
// Distances refer to the current deformed triangles in H, not joint centres.
const ray=new Ray(),q=new Vector3(),hit=new Vector3()
const verts=t=>[t.a,t.b,t.c]
function gap2(a,b){
  let best=Infinity
  for(let side=0;side<2;side++){
    const face=side?a:b, other=verts(face),v=verts(side?b:a)
    for(let i=0;i<3;i++){
      const p=v[i],end=v[(i+1)%3],len=p.distanceToSquared(end)
      best=Math.min(best,face.closestPointToPoint(p,q).distanceToSquared(p))
      ray.origin.copy(p)
      ray.direction.subVectors(end,p).normalize()
      if(ray.intersectTriangle(face.a,face.b,face.c,false,hit)&&hit.distanceToSquared(p)<=len+1e-15)return 0
      if(!side)for(let j=0;j<3;j++){
        const d=ray.distanceSqToSegment(other[j],other[(j+1)%3],q)
        if(d<best&&q.distanceToSquared(p)<=len+1e-15)best=Math.max(0,d)
      }
    }
  }
  return best
}

function mesh(o){
 let all=new Box3(),tris=[]
 o.traverseVisible(q=>{
  if(!q.isMesh)return
  const g=q.geometry, idx=g.index?.array
  for(let i=0;i<(q.isInstancedMesh?q.count:1);i++) {
    if(q.isInstancedMesh){q.getMatrixAt(i,m); m.premultiply(q.matrixWorld)}
    else m.copy(q.matrixWorld)
    const pts=Array.from({length:g.attributes.position.count},(_,j)=>q.getVertexPosition(j,new Vector3()).applyMatrix4(m))
    const part=new Box3().setFromPoints(pts)
    all.union(part)
    for(let j=0;j<(idx?.length??pts.length);j+=3){
      const a=pts[idx?.[j]??j],b=pts[idx?.[j+1]??j+1],c=pts[idx?.[j+2]??j+2]
      const box=new Box3().expandByPoint(a).expandByPoint(b).expandByPoint(c)
      const tri=new Triangle(a,b,c)
      if(tri.getArea()>1e-12)tris.push({box,tri,id:q.name+'-'+i})
    }
  }
 })
 return {all,tris}
}
function check(a,b,tol=.012){
  let min=tol*tol,hit,id
  if(!a.all.clone().expandByScalar(tol).intersectsBox(b.all))return
  const bounds=a.all.clone().expandByScalar(tol)
  const c=b.tris.filter(o=>bounds.intersectsBox(o.box))
  const box=new Box3(),boundsB=b.all.clone().expandByScalar(tol)
  outer:for(const x of a.tris){
    if(!boundsB.intersectsBox(x.box))continue
    box.copy(x.box).expandByScalar(tol)
    for(const y of c){
      if(!box.intersectsBox(y.box))continue
      const d=gap2(x.tri,y.tri)
      if(d<min){
        min=d;hit=x.tri;id=y.id
        if(d<1e-16)break outer
      }
    }
  }
  if(hit)return {gap:+Math.sqrt(min).toFixed(6),id,at:arr(hit.getMidpoint(q))}
}

const first=305,last=389,period=.25,cutoff=.02,closest={},hits=[]
let observed,frames=0,streamFrames=0
for(let frame=first;frame<=last;frame+=period){
  const c=route.sample(frame,true)
  animate(c)
  anchor.updateMatrixWorld(true)
  water(c,true)
  scene.updateMatrixWorld(true)
  const subjects={bowl:mesh(bowl),CH05:mesh(fit)}
  const obstacles={seedlings:mesh(seeds),furrows:mesh(ridge),farmer:mesh(farmer)}
  assert.ok(obstacles.seedlings.tris.length>0&&obstacles.farmer.tris.length>0)
  if(stream.visible){subjects.stream=mesh(stream);streamFrames++}
  if(frame===360)observed={
    step:frame,anchor:arr(c.position),yawWestOfNorthRadians:c.yawDelta,target:arr(c.fieldTarget),
    frontShoots:[0,1,2].map(i=>fmt(instance(seeds,i))),
    bounds:Object.fromEntries(Object.entries({...subjects,...obstacles}).map(([key,item])=>[key,fmt(item.all)]))
  }
  for(const [a,x] of Object.entries(subjects))for(const [b,y] of Object.entries(obstacles)){
    if(a==='stream'&&b!=='seedlings')continue
    const id=a+' vs '+b
    const r=check(x,y,cutoff)
    if(!r){closest[id]??={atLeastH:cutoff};continue}
    if(!r.gap)hits.push({frame,id,obstacle:r.id,at:r.at})
    if(r.gap<(closest[id]?.gapH??cutoff))closest[id]={frame,gapH:r.gap,obstacle:r.id}
  }
  frames++
}
const loadedDistance=cue(337).distance-cue(195).distance
assert.ok(Math.abs(loadedDistance-8.5)<1e-9)
assert.ok(streamFrames>0)
const report={
  base:'R4a · 0.4.1',hashes,renderer:T.REVISION,
  route:{range:[132,389],period,frames:snapshots.size,grayboxComparisons:snapshots.size,
    seekChecks:seeks,phaseCounts:counts,loadedDistanceH:+loadedDistance.toFixed(6),
    events:events.map(({kind,step})=>[step,kind])},
  surfaces:{range:[first,last],period,frames,streamFrames,closest,hits,
    scope:'World-space triangles at sampled instants, front plot only. Stream tested against seedlings. Excludes ground shadow, drops and non-rendered geometry. No continuous collision guarantee.'},
  observed
}
writeFileSync(new URL('routeResults.json',here),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({frames,streamFrames,closest,hits:hits.length}))
assert.equal(hits.length,0)
for(const pair of Object.values(closest))assert.ok((pair.gapH??pair.atLeastH)>.004)


// node check.mjs. Sample the two real R4b baskets, not collision proxies.
// Everything is loaded locally. This file writes only check.json.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const here=new URL('./',import.meta.url),game=new URL('../../../Game/',here)
const {buildSync}=createRequire(new URL('Prayer/package.json',game))('esbuild')
const read=p=>readFileSync(new URL(p,here)),hash=data=>createHash('sha256').update(data).digest('hex')
const code=buildSync({stdin:{resolveDir:fileURLToPath(here),contents:`
  export * as T from 'three'
  export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
  export {makePose} from './pose.js'
  export {createWorld} from '../../../Game/Prayer/src/world/index.ts'
  export {create,step} from '../../../Game/Prayer/src/sim/index.ts'
`},nodePaths:[fileURLToPath(new URL('Prayer/node_modules/',game)),fileURLToPath(new URL('node_modules/',game))],
  bundle:true,platform:'node',format:'esm',minify:true,write:false}).outputFiles[0].contents
const {T,GLTFLoader,makePose,create,step,createWorld}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const glb='../Lean/CH05-lean.glb',bytes=read(glb),modelHash=hash(bytes)
assert.equal(modelHash,JSON.parse(read('../Lean/CH05-lean.json')).target.sha256)
const files=[glb,'check.mjs','pose.js','../../../Game/Prayer/src/world/kiln.ts',
  '../../../Game/Prayer/src/world/village.ts','../../../Game/Prayer/src/sim/state.ts','../../../Game/Prayer/src/sim/village.ts']
const hashes=Object.fromEntries(files.map(p=>[p,hash(read(p))]))
const {scene:fit,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
const scene=new T.Scene(),s=create('normal'),world=createWorld(scene),anchor=new T.Group()
const ui={time:0,hover:null,lifted:null,follow:null,preview:null,debug:false}
world.update(s,ui)
scene.add(anchor)
anchor.position.set(-2.88,0,2.8)
anchor.add(fit)
const pose=makePose(fit,animations)
const {Triangle,Box3,Vector3,Ray}=T
const v=()=>new Vector3(),round=n=>+n.toFixed(7),xyz=p=>p.toArray().map(round)
scene.updateMatrixWorld(true)
const wicker=scene.getObjectByName('relief basket'),store=scene.getObjectByName('public basket')
assert.deepEqual(xyz(wicker.position),[-2.68,0,3.47])
assert.deepEqual(xyz(store.position),[-2.27,0,2.22])
assert.deepEqual(xyz(store.scale),[1.34,1.2,1.34])
const fixed=[wicker,store].map(o=>({o,matrix:o.matrixWorld.clone()}))

// Assign skin triangles from the preserved material ranges and bind pose.
// The two detached skin patches beyond the cuffs are the actual hands.
// Include the face, eyes, hair, tunic and legs in the central body test.
// Exclude sleeve/hand seam faces on the same side.
function label(mesh,j,raw){
  const region=mesh.material.userData.regions?.find(r=>j>=r.firstVertex&&j<r.firstVertex+r.vertices)?.name
  const x=Math.abs(raw.x),side=raw.x>0?'L':'R'
  if(region==='CH05_Skin'&&x>.32)return 'hand'+side
  if(['CH05_Skin','CH05_Hair','CH05_Ribbon','CH05_Mouth'].includes(region)||mesh.name==='CH05_Tripo_1')return 'head'
  if(region==='CH05_Boots')return 'boot'+side
  if((region==='CH05_Apron'||region==='CH05_Smock')&&x>.12&&raw.y>.54)return 'sleeve'+side
  return 'body'
}
const group=()=>({all:new Box3(),tris:[]})
const actor=group(),parts={},soles={L:[],R:[]},palms={L:[],R:[]}
function attach(object,main,dynamic){
  const g=object.geometry,a=g.attributes.position,idx=g.index?.array
  const raw=Array.from({length:a.count},(_,i)=>v().fromBufferAttribute(a,i))
  const tags=raw.map((p,j)=>dynamic?label(object,j,p):object.name)
  const pts=raw.map((p,j)=>{
    const point=v()
    if(tags[j]==='bootL'||tags[j]==='bootR')soles[tags[j].at(-1)].push(point)
    if(tags[j]==='handL'||tags[j]==='handR')palms[tags[j].at(-1)].push(point)
    return point
  })
  for(let i=0;i<(idx?.length??a.count);i+=3){
    const j=idx?.[i]??i,k=idx?.[i+1]??i+1,l=idx?.[i+2]??i+2
    const tag=tags[j]===tags[k]||tags[j]===tags[l]?tags[j]:tags[k]
    const face={tri:new Triangle(pts[j],pts[k],pts[l]),box:new Box3(),tag}
    main.tris.push(face)
    if(dynamic)(parts[tag]??=group()).tris.push(face)
  }
  return ()=>{
    for(let i=0;i<pts.length;i++)object.getVertexPosition(i,pts[i]).applyMatrix4(object.matrixWorld)
  }
}
function refresh(main){
  main.all.makeEmpty()
  for(const {tri,box} of main.tris){
    box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c)
    main.all.union(box)
  }
}
const update=[]
fit.traverse(o=>{if(o.isSkinnedMesh)update.push(attach(o,actor,true))})
const baskets=fixed.map(({o})=>{
  const b=group()
  attach(o,b,false)()
  refresh(b)
  return b
})
assert.equal(actor.tris.length,11078)
assert.ok(parts.handL&&parts.handR&&parts.body&&parts.sleeveL&&parts.sleeveR)
for(const set of Object.values(soles))assert.ok(set.length>200)

// AABB overlap is only a broad phase. An edge piercing a triangle's
// interior counts as a crossing. Coplanar or grazing contact is tracked
// separately. Positive gaps use vertex/face and finite edge/edge distances.
const ray=new Ray(),q=v(),hit=v(),bary=v(),intersection=v()
const vertices=t=>[t.a,t.b,t.c]
function gap2(a,b){
  if(a.getArea()<1e-12||b.getArea()<1e-12)return Infinity
  let best=Infinity
  for(let side=0;side<2;side++){
    const face=side?a:b,edges=vertices(side?b:a),other=vertices(face)
    for(let i=0;i<3;i++){
      const p=edges[i],e=edges[(i+1)%3],len=p.distanceToSquared(e)
      best=Math.min(best,face.closestPointToPoint(p,q).distanceToSquared(p))
      ray.origin.copy(p)
      ray.direction.subVectors(e,p).normalize()
      if(ray.intersectTriangle(face.a,face.b,face.c,false,hit)){
        const d=hit.distanceToSquared(p)
        if(d<=len+1e-16){
          best=0
          if(d>1e-16&&d<len-1e-16&&face.getBarycoord(hit,bary)&&Math.min(bary.x,bary.y,bary.z)>1e-8){
            intersection.copy(hit)
            return -1
          }
        }
      }
      if(!side)for(let j=0;j<3;j++){
        const d=ray.distanceSqToSegment(other[j],other[(j+1)%3],q)
        if(d<best&&q.distanceToSquared(p)<=len+1e-16)best=Math.max(0,d)
      }
    }
  }
  return best
}
const near=new Box3(),box=new Box3(),out={}
function compare(label,a,b,fpsFrame,cutoff=.01){
  const stat=out[label]??={aabbOverlap:0,closest:{atLeastH:cutoff},crossings:[],touches:[]}
  if(a.all.intersectsBox(b.all))stat.aabbOverlap++
  if(!near.copy(a.all).expandByScalar(cutoff).intersectsBox(b.all))return
  const possible=b.tris.filter(x=>near.intersectsBox(x.box))
  let best=cutoff**2,pair=''
  outer:for(const x of a.tris){
    if(!box.copy(x.box).expandByScalar(Math.sqrt(best)).intersectsBox(b.all))continue
    for(const y of possible){
      if(!box.intersectsBox(y.box))continue
      const d=gap2(x.tri,y.tri)
      if(d<best){
        best=d;pair=x.tag+' / '+y.tag
        if(d===-1)break outer
      }
    }
  }
  const t=round(fpsFrame/fps)
  if(best<0){
    stat.firstPiercing??={seconds:t,pair,world:xyz(intersection)}
    stat.crossings.push(fpsFrame)
  }else if(best<=1e-16)stat.touches.push(fpsFrame)
  if(best<cutoff**2 && Math.max(0,best)<(stat.closest.gapH??cutoff)**2)
    stat.closest={seconds:t,pair,gapH:round(Math.sqrt(Math.max(0,best)))}
}
const fps=120,duration=10,frames=fps*duration+1
const foot={},probe={}
for(let i=0;i<frames;i++){
  const t=i/fps
  while(s.tick<Math.floor(20*t+1e-8))step(s)
  assert.equal(s.people.braids.motion,'basket')
  assert.deepEqual([s.people.braids.x,s.people.braids.z],[-2.88,-2.8])
  assert.equal(s.people.braids.angle,-Math.PI/2)
  ui.time=t
  world.update(s,ui)
  pose(t)
  scene.updateMatrixWorld(true)
  for(const {o,matrix} of fixed)assert.ok(o.visible&&o.matrixWorld.equals(matrix))
  for(const apply of update)apply()
  refresh(actor)
  for(const group of Object.values(parts)){
    group.all.makeEmpty()
    for(const face of group.tris)group.all.union(face.box)
  }
  for(const [j,name] of ['relief','public'].entries())compare(name,actor,baskets[j],i,.04)
  compare('palms',parts.handL,parts.handR,i)
  compare('sleeves',parts.sleeveL,parts.sleeveR,i)
  for(const side of ['L','R']){
    const h=parts['hand'+side],sleeve=parts['sleeve'+side]
    compare('handHead'+side,h,parts.head,i)
    compare('handTorso'+side,h,parts.body,i)
    compare('handOtherSleeve'+side,h,parts[side==='L'?'sleeveR':'sleeveL'],i)
    compare('sleeveHead'+side,sleeve,parts.head,i)
    // The relief rim is y=.39 H and has a .354 H inner radius in kiln.ts.
    const dip=probe[side]??={insideFrames:0}
    let lowest
    for(const p of palms[side]){
      const r=Math.hypot(p.x-wicker.position.x,p.z-wicker.position.z)
      if(r<.354&&(!lowest||p.y<lowest.y))lowest=p
    }
    if(lowest){
      if(lowest.y<.39)dip.insideFrames++
      if(!dip.lowestInAperture||lowest.y<dip.lowestInAperture.world[1])
        dip.lowestInAperture={seconds:round(t),world:xyz(lowest),depthBelowRimH:round(.39-lowest.y)}
    }
    const sole=soles[side].reduce((h,p)=>Math.min(h,p.y),Infinity)
    const ankle=fit.getObjectByName('Foot_'+side).getWorldPosition(q)
    const f=foot[side]??={minSoleY:Infinity,maxSoleY:-Infinity,origin:ankle.clone(),maxAnkleDriftXZ:0}
    f.minSoleY=Math.min(f.minSoleY,sole)
    f.maxSoleY=Math.max(f.maxSoleY,sole)
    f.maxAnkleDriftXZ=Math.max(f.maxAnkleDriftXZ,Math.hypot(ankle.x-f.origin.x,ankle.z-f.origin.z))
  }
}
for(const f of Object.values(foot)){
  delete f.origin
  for(const k of Object.keys(f))f[k]=round(f[k])
}
function intervals(list){
  const ranges=[]
  for(const i of list){
    if(ranges.at(-1)?.[1]===i-1)ranges.at(-1)[1]=i
    else ranges.push([i,i])
  }
  return ranges.map(([a,b])=>[round(a/fps),round(b/fps)])
}
for(const stat of Object.values(out))for(const k of ['crossings','touches']){
  const list=stat[k]
  stat[k]={frames:list.length,intervalsSeconds:intervals(list)}
}
const report={
  algorithm:'SHA-256',hashes,three:T.REVISION,r4b:JSON.parse(read('../../../Game/Prayer/package.json')).version,
  samples:{durationSeconds:duration,fps,frames,input:[],anchor:xyz(anchor.position),
    baskets:fixed.map(({o},i)=>({name:o.name,position:xyz(o.position),scale:xyz(o.scale),triangles:baskets[i].tris.length})),
    triangles:actor.tris.length,regions:Object.fromEntries(Object.entries(parts).map(([k,g])=>[k,g.tris.length]))},
  scope:'World-space triangles at sampled instants. AABB counts are candidate frames only. Piercing requires strict edge/face intersection. Distances at or below 1e-8 H without such piercing count as contact. Feet use the lowest boot vertex against y=0. Body regions follow the bind pose. Coverage is limited to the listed pairs and excludes intervals between samples.',
  pairFrameChecks:frames*Object.keys(out).length,
  crossingPairFrames:Object.values(out).reduce((n,a)=>n+a.crossings.frames,0),
  touchingPairFrames:Object.values(out).reduce((n,a)=>n+a.touches.frames,0),
  foot,probe,pairs:out
}
writeFileSync(new URL('check.json',here),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({frames,foot,probe,pairs:Object.fromEntries(Object.entries(out).map(([k,a])=>[k,[a.closest,a.crossings,a.touches]]))}))
assert.equal(report.crossingPairFrames,0,'Strict surface crossings recorded in check.json')


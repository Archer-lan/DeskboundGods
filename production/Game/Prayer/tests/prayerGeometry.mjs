// From Game/Prayer run node tests/prayerGeometry.mjs. No browser, real R4b
// state + actor + world updates. Only writes test-output/r4b/contacts.json.
import assert from 'node:assert/strict'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {buildSync} from 'esbuild'

const root=new URL('../',import.meta.url)
const bundle=buildSync({
  stdin:{resolveDir:fileURLToPath(root),contents:`
    export * as T from 'three'
    export {create,dispatch,step,valid} from './src/sim/index.ts'
    export {LAND,STEP} from './src/contract.ts'
    export {createWorld} from './src/world/index.ts'
    export {createActors} from './src/actors/index.ts'
  `},bundle:true,format:'esm',platform:'node',write:false,
  minify:true
})
const {T,create,dispatch,step,valid,createWorld,createActors,LAND,STEP}=await import(
  'data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))

const read=file=>readFileSync(new URL(file,root))
const files=['src/sim/state.ts','src/sim/village.ts','src/ritual.ts','src/actors/index.ts',
  'src/actors/models.ts','src/actors/pose.ts','src/actors/asking.ts','src/world/village.ts','src/world/kiln.ts']
const hashes=Object.fromEntries(files.map(p=>[p,createHash('sha256').update(read(p)).digest('hex')]))
const m=new T.Matrix4(), arr=v=>v.toArray().map(n=>+n.toFixed(4))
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
        min=d;hit=x.tri;id=x.id+' vs '+y.id
        if(d<1e-16)break outer
      }
    }
  }
  if(hit)return {gap:+Math.sqrt(min).toFixed(6),id,at:arr(hit.getMidpoint(q))}
}

const props=['public basket','relief basket','altar · replay']
function run(fed){
  const scene=new T.Scene(),world=createWorld(scene),actors=createActors(scene,world.paint),s=create()
  const ui={time:0,hover:null,lifted:null,follow:null,preview:null,debug:false}
  const draw=t=>{
    ui.time=t*STEP
    world.update(s,ui)
    actors.update(s,ui)
    scene.updateMatrixWorld(true)
  }
  draw(0)
  const get=name=>scene.getObjectByName(name)
  const figure=name=>mesh(get(name).children[0])
  // These three surfaces are stationary in both scenarios. The empty
  // dish is a separate, intentionally handled object, not part of a figure.
  const fixed=Object.fromEntries(props.map(name=>[name,mesh(get(name))]))
  const matrices=props.map(name=>get(name).matrixWorld.clone())
  for(const body of Object.values(fixed))assert.ok(body.tris.length>0)
  if(fed)dispatch(s,{type:'feed',at:LAND.village})
  const first=fed?1:0,end=fed?203:225,interval=.5
  const tolerance=fed?.0005:.0001,cutoff=.012
  let frames=0,pairChecks=0,footAt605
  const contacts=[],closest={}
  for(let frame=first;frame<=end;frame+=interval){
    if(frame&&Number.isInteger(frame))step(s)
    draw(frame)
    frames++
    for(const [i,key] of props.entries()){
      assert.ok(get(key).visible&&matrices[i].equals(get(key).matrixWorld))
    }
    const obstacles=fed?{...fixed,driver:figure('driver')}:fixed
    for(const name of fed?['braids']:['braids','child']){
      const actor=figure(name)
      assert.ok(actor.tris.length>0)
      for(const [obstacle,body] of Object.entries(obstacles)){
        const key=name+' vs '+obstacle
        pairChecks++
        const hit=check(actor,body,cutoff)
        if(hit&&hit.gap<tolerance)contacts.push({frame,key,...hit})
        if(!closest[key])closest[key]={atLeastH:cutoff}
        if(hit&&hit.gap<(closest[key].gapH??cutoff))
          closest[key]={frame,gapH:hit.gap,parts:hit.id}
        if(frame===60.5&&name==='child'&&obstacle==='altar · replay'){
          const foot=actor.tris.filter(t=>t.id==='Joints-4')
          assert.ok(foot.length>0)
          const d=check({all:actor.all,tris:foot},body,.05)
          footAt605=d?{gapH:d.gap,parts:d.id}:{atLeastH:.05}
        }
      }
    }
  }
  const events=s.log.filter(e=>['feed','pickup','collect','eat','emptyDish'].includes(e.kind))
    .map(({step,kind})=>({step,kind}))
  return {input:fed?{tick:0,type:'feed',at:LAND.village}:null,
    rangeTicks:[first,end],intervalTicks:interval,frames,pairChecks,toleranceH:tolerance,
    contacts,closest,footAt605,events}
}

function grid(){
  const times=[],failures=[],rows=[]
  for(let x=-5;x<=.5;x+=.25){
    const row=[]
    for(let z=-6;z<=-.5;z+=.25){
      const s=create(),at={x,z}
      assert.ok(valid(s,'cookie',{...at,angle:0}))
      dispatch(s,{type:'feed',at})
      assert.equal(s.gifts.length,1)
      const walker=s.people.braids
      let stalls=0
      while(!s.eaten&&s.tick<420){
        const before={x:walker.x,z:walker.z}
        step(s)
        if(!s.eaten&&before.x===walker.x&&before.z===walker.z&&walker.motion==='walk')stalls++
      }
      const pickups=s.log.filter(f=>f.kind==='pickup').length
      const deposits=s.log.filter(f=>f.kind==='collect').length
      if(s.eaten!==6||s.aid||s.stock||s.gifts.length||s.runtime.giftInHand||
          s.pieces!==1||stalls||pickups!==1||deposits!==1){
        failures.push({at,tick:s.tick,stalls,pickups,deposits,eaten:s.eaten})
        row.push(null)
      }else{
        times.push(s.tick)
        row.push(s.tick)
      }
    }
    rows.push(row)
  }
  times.sort((a,b)=>a-b)
  return {x:[-5,.5],z:[-6,-.5],pitchH:.25,runs:times.length+failures.length,
    success:times.length,failures,deadlineTicks:420,within100:times.filter(n=>n<=100).length,
    receiptTicks:{min:times[0],median:times[Math.floor(times.length/2)],max:times.at(-1)},
    rowsByIncreasingXColumnsByIncreasingZ:rows}
}
const observation=run(false),villageFeed=run(true),cookies=grid()
const report={version:JSON.parse(read('package.json')).version,three:T.REVISION,hashes,
  clockHz:1/STEP,observation,villageFeed,cookies,
  scope:'World-space body triangles at the listed instants. Observation checks child and braids against both baskets and the altar. Feeding checks braids against those props and the driver. Excludes detached dish and shadows. The 529 legal drop points test simulation, ownership and liveness only. No continuous collision guarantee.'}
const out=new URL('test-output/r4b/',root)
mkdirSync(out,{recursive:true})
writeFileSync(new URL('contacts.json',out),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({frames:[observation.frames,villageFeed.frames],checks:observation.pairChecks+villageFeed.pairChecks,
  foot:observation.footAt605,contacts:[observation.contacts.length,villageFeed.contacts.length],
  cookies:cookies.success,times:cookies.receiptTicks}))
assert.equal(observation.contacts.length,0)
assert.equal(villageFeed.contacts.length,0)
assert.equal(cookies.success,529)
assert.equal(cookies.failures.length,0)


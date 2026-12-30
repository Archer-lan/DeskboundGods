// node check_rt01.mjs runs the R4b world, real child skin and current Stage/kid.js.
// --quick samples each integer tick and prints diagnostics only.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here=n=>new URL(n,import.meta.url),path=n=>fileURLToPath(here(n))
const read=n=>fs.readFileSync(here(n)),text=n=>read(n).toString('utf8')
const sha=n=>createHash('sha256').update(read(n)).digest('hex')
const fast=process.argv.includes('--quick')
const game='../../../../Game/Prayer/',stage='../../Stage/'
const {build}=createRequire(here(game+'package.json'))('esbuild')
const fields=text(stage+'build.mjs').match(/const fields='([^']+)'/)[1]
const bundle=await build({stdin:{resolveDir:path('.'),contents:
  "export * as T from 'three'; export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';"+
  "export {setupKid} from '../../Stage/kid.js';"+
  "export {create,step} from '../../../../Game/Prayer/src/sim/index.ts';"+
  "export {createWorld} from '../../../../Game/Prayer/src/world/index.ts';"+
  "export {createActors} from '../../../../Game/Prayer/src/actors/index.ts'"},
  nodePaths:[path(game+'node_modules'),path(game+'../node_modules')],bundle:true,format:'esm',
  platform:'node',write:false,minify:true,plugins:[{name:'CH01',setup(api){
    api.onLoad({filter:/[\\/]actors[\\/]pose\.ts$/},({path:p})=>{
      let src=fs.readFileSync(p,'utf8')
      assert.ok(src.includes('    limbs.finish()'))
      src=src.replace('    limbs.finish()',"    limbs.finish()\n    if(id==='child'){const params={"+fields+"};kidPose(params);globalThis.plateParams=params}")
      return {loader:'ts',contents:"import {kidPose} from '../../../../SourceAssets/Production/Stage/kid.js'\n"+src}
    })
  }}]})
const {T,setupKid,create,step,createWorld,createActors,GLTFLoader}=await import(
  'data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const loader=new GLTFLoader()
loader.register(()=>({name:'NoImagesInNode',loadTexture:()=>Promise.resolve(new T.Texture())}))
const load=async name=>{const b=read(name);return await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')}
const plate=await load('RT01-fit.glb'),kid=await load('../CH01/CH01-fit.glb')
const hashes=Object.fromEntries(['RT01-fit.glb','RT01-raw.glb','../CH01/CH01-fit.glb',stage+'kid.js',
  game+'src/ritual.ts',game+'src/actors/pose.ts',game+'src/actors/asking.ts',game+'src/world/kiln.ts',
  'fit_rt01.py','check_rt01.mjs'].map(n=>[n,sha(n)]))
const meta=JSON.parse(text('RT01-fit.json'))
assert.equal(hashes['RT01-fit.glb'],meta.export.sha256)
assert.equal(hashes['RT01-raw.glb'],meta.source.sha256)
const v=(...a)=>new T.Vector3(...a)
const round=n=>+n.toFixed(7),arr=p=>p.toArray().map(round)
const radius=p=>Math.hypot(p.x,p.z)
const scene=new T.Scene(),world=createWorld(scene),actors=createActors(scene,world.paint)
setupKid(kid)
const state=create(),ui={time:0,hover:null,lifted:null,follow:null,preview:null,debug:false}
const figure=kid.scene,fit=plate.scene
const mesh=g=>{const a=[];g.traverse(o=>{if(o.isMesh)a.push(o)});assert.equal(a.length,1);return a[0]}
const body=mesh(figure),dish=mesh(fit)
fit.updateMatrixWorld(true)
const size=new T.Box3().setFromObject(fit,true)
assert.ok(size.getSize(v()).distanceTo(v(.85,.095,.85))<1e-6)
const cast=new T.Raycaster()
dish.material.side=T.DoubleSide
const profile=[0,.175,.198,.203,.207,.211,.215,.235,.31,.342,.357,.38,.413].map(r=>{
  const rays=Array.from({length:128},(_,i)=>{
    const a=i*Math.PI/64
    cast.set(v(r*Math.cos(a),1,r*Math.sin(a)),v(0,-1,0))
    const hits=cast.intersectObject(dish)
    return [hits[0].point.y,hits.at(-1).point.y]
  })
  const stats=k=>{const a=rays.map(p=>p[k]);return [Math.min(...a),a.reduce((s,x)=>s+x,0)/a.length,Math.max(...a)].map(round)}
  return {r,above:stats(0),below:stats(1)}
})
assert.ok(profile[0].above[0]<.038&&profile.at(-1).above[0]>.092)
const foot=[]
for(let i=0;i<dish.geometry.attributes.position.count;i++){
 const p=dish.getVertexPosition(i,v()).applyMatrix4(dish.matrixWorld)
 if(p.y<1e-6)foot.push(p)
}
const radii=foot.map(radius)
const support={vertices:foot.length,rMin:round(Math.min(...radii)),rMax:round(Math.max(...radii)),
  sectors:new Set(foot.map(p=>Math.floor(Math.atan2(p.x,p.z)*6/Math.PI))).size}
assert.ok(support.sectors===12&&support.rMin>.185&&support.rMax<.228)
const report={hashes,profile,support,bounds:{min:arr(size.min),max:arr(size.max)},samples:[]}
const ray=new T.Ray(),q=v(),hit=v(),bary=v()
const points=t=>[t.a,t.b,t.c]
function gap(a,b){
 let best=Infinity
 for(let side=0;side<2;side++){
  const tri=side?a:b,other=points(tri),v=points(side?b:a)
  for(let i=0;i<3;i++){
   const start=v[i],end=v[(i+1)%3],len=start.distanceToSquared(end)
   best=Math.min(best,tri.closestPointToPoint(start,q).distanceToSquared(start))
   ray.origin.copy(start);ray.direction.subVectors(end,start).normalize()
   if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit)){
    const d=hit.distanceToSquared(start)
    if(d<=len+1e-16){
      best=0
      if(d>1e-16&&d<len-1e-16&&tri.getBarycoord(hit,bary)&&Math.min(...bary.toArray())>1e-8)return -1
    }
   }
   if(!side)for(let j=0;j<3;j++){
    const d=ray.distanceSqToSegment(other[j],other[(j+1)%3],q)
    if(d<best&&q.distanceToSquared(start)<len+1e-16)best=Math.max(0,d)
   }
  }
 }
 return best
}
function surface(obj,tag=false){
 const g=obj.geometry,idx=g.index?.array,pos=g.attributes.position
 const pts=Array.from({length:pos.count},(_,i)=>v())
 const all=new T.Box3(),tris=[],stat=new T.Vector3()
 const region=i=>{
  const p=stat.fromBufferAttribute(pos,i)
  return Math.abs(p.x)>.246&&p.y>.355&&p.y<.50?(p.x>0?'L':'R'):p.y>.493?'head':'body'
 }
 for(let i=0;i<(idx?.length??pts.length);i+=3){
  const a=idx?.[i]??i,b=idx?.[i+1]??i+1,c=idx?.[i+2]??i+2
  const tri=new T.Triangle(pts[a],pts[b],pts[c])
  tris.push({tri,box:new T.Box3(),region:tag?region(a):'object'})
 }
 const update=()=>{
   all.makeEmpty()
   for(let i=0;i<pts.length;i++)all.expandByPoint(obj.getVertexPosition(i,pts[i]).applyMatrix4(obj.matrixWorld))
   for(const {tri:t,box} of tris)box.makeEmpty().expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c)
 }
 update()
 return {all,tris,update}
}
const tol=.016
function check(a,b){
 const box=new T.Box3()
 const near=b.tris.filter(t=>box.copy(a.all).expandByScalar(tol).intersectsBox(t.box))
 const limit=b.all.clone().expandByScalar(tol)
 const results={}
 for(const {tri,box:bounds,region} of a.tris){
   if(!bounds.intersectsBox(limit))continue
   const d=results[region]??={gap:tol,x:0}
   box.copy(bounds).expandByScalar(d.gap)
   for(const face of near){
    if(!box.intersectsBox(face.box)||tri.getArea()<1e-12||face.tri.getArea()<1e-12)continue
    const z=gap(tri,face.tri)
    if(z<0){d.x++;d.last=arr(hit)}
    if(z<d.gap*d.gap){d.gap=Math.sqrt(Math.max(0,z));d.at=arr(tri.getMidpoint(q))}
   }
 }
 for(const r of Object.values(results))r.gap=round(r.gap)
 return results
}

const gate=Number(process.env.DISPLAY_Y??-.05998)
const start=Number(process.env.START??0),end=Number(process.env.END??115)
const increment=fast?1:.5
let altar,actor,bowl,seat
const diagnostic=[]
for(let frame=0;frame<=end;frame+=increment){
 if(frame&&Number.isInteger(frame))step(state)
 ui.time=frame/20
 world.update(state,ui)
 actors.update(state,ui)
 const p=globalThis.plateParams
 if(!frame){
   p.dish.add(fit)
   fit.position.y=gate
 }
 scene.updateMatrixWorld(true)
 if(!frame){
   actor=surface(body,true)
   bowl=surface(dish)
   altar=surface(scene.getObjectByName('altar · replay'))
 }
 if(frame<start||!p.dish.visible)continue
 actor.update()
 bowl.update()
 const cd=check(actor,bowl),ca=check(actor,altar),da=p.cue.seated&&seat?seat:check(bowl,altar)
 if(p.cue.seated)seat=da
 const row={frame,base:arr(fit.getWorldPosition(v())),standingY:round(actor.all.min.y),seated:p.cue.seated,childDish:cd,childAltar:ca,dishAltar:da}
 report.samples.push(row)
 const issue=Object.values({...cd,...Object.fromEntries(Object.entries(ca).map(([k,v])=>['altar'+k,v])),...da}).some(t=>t.x>0)
 if(issue||frame%5===0)diagnostic.push([frame,cd.L?.gap,cd.R?.gap,cd.L?.x,cd.R?.x,cd.body?.x,cd.head?.x,Object.values(ca).reduce((s,x)=>s+x.x,0),da.object?.x,da.object?.gap])
 if(frame===65||frame===60||frame===89||frame===93)console.log(JSON.stringify(row))
}
report.scope='R4b 未操作开场。按 Stage/kid.js 实际蒙皮后 CH01 与 RT01、R4b 祭坛表面取样。左右手按绑定网格位置分区，x 表示非共面边穿面的三角形对数，gap 上限为 0.016 H，at 是最近侧三角面中点。未测帧间、共面包含和其他剧情。'
report.offsetY=gate
report.crossingFrames=Object.fromEntries(['childDish','childAltar','dishAltar'].map(k=>[k,report.samples.filter(p=>Object.values(p[k]).some(t=>t.x>0)).map(p=>p.frame)]))
console.log('frame L R Lx Rx body head toAltar dishToAltar gapAltar\n'+diagnostic.map(a=>a.map(x=>x===undefined?'–':x).join(' ')).join('\n'))
console.log(report.support,report.crossingFrames)
if(!fast&&start===0&&end===115&&gate===-.05998)fs.writeFileSync(here('RT01-check.json'),JSON.stringify(report,null,2)+'\n')


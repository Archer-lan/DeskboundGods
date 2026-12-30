// Run node sceneryCheck.mjs in C. Tests GLB triangle surfaces against the
// movable R4b shutters, shelf lighting, PR06 paper and the actual PR07 ruler.
import assert from 'node:assert/strict'
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const build=createRequire(resolve('../../../Game/Prayer/package.json'))('esbuild').buildSync
const code=build({stdin:{resolveDir:resolve('.'),contents:`
 export * as T from 'three'
 export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 export {create} from '../../../Game/Prayer/src/sim/index.ts'
 export {stationery} from '../../../Game/Prayer/src/world/stationery.ts'
 export {buildings} from '../../../Game/Prayer/src/world/buildings.ts'
 export {LAND} from '../../../Game/Prayer/src/contract.ts'`},
 nodePaths:[resolve('../../../Game/node_modules')],platform:'node',format:'esm',bundle:true,write:false}).outputFiles[0].text
const {T,GLTFLoader,create,stationery,buildings,LAND}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const files={}
const load=async id=>{
 const path=['play','fit'].map(k=>(id.startsWith('PR')?'../B/':'')+id+'/'+id+'-'+k+'.glb').find(existsSync)
 const loader=new GLTFLoader()
 loader.register(()=>({name:'OfflineProbe',loadTexture:()=>Promise.resolve(new T.Texture())}))
 const bytes=read(path)
 files[id]={path,sha256:createHash('sha256').update(bytes).digest('hex')}
 return (await loader.parseAsync(Uint8Array.from(bytes).buffer,'')).scene
}
const [book,cottage,rule,paper]=await Promise.all(['EN03','EN04','PR07','PR06'].map(load))
const v=(...a)=>new T.Vector3(...a)
// AABB overlap is only a broad phase. An edge piercing a triangle's
// interior counts as a crossing. Coplanar or grazing contact is tracked
// separately. Positive gaps use vertex/face and finite edge/edge distances.
const ray=new T.Ray(),q=v(),hit=v(),bary=v(),intersection=v()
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

function surfaces(g,points,tag){
  const ret=[]
  for(let i=0;i<(g.index?.count??points.length);i+=3){
    const a=g.index?.getX(i)??i,b=g.index?.getX(i+1)??i+1,c=g.index?.getX(i+2)??i+2
    const tri=new T.Triangle(points[a],points[b],points[c])
    ret.push({tri,box:new T.Box3().setFromPoints(vertices(tri)),region:tag?.[a]})
  }
  return ret
}


function dist(a,b,tol=.012){
 const ba=new T.Box3(),bb=new T.Box3()
 for(const f of a)ba.union(f.box)
 for(const f of b)bb.union(f.box)
 ba.expandByScalar(tol);bb.expandByScalar(tol)
 if(!ba.intersectsBox(bb))return null
 const ss=b.filter(f=>ba.intersectsBox(f.box))
 let d=tol*tol
 const test=new T.Box3()
 for(const f of a)if(bb.intersectsBox(f.box)){
   test.copy(f.box).expandByScalar(Math.sqrt(d))
   for(const g of ss){
    if(test.intersectsBox(g.box)){
     d=Math.min(d,gap2(f.tri,g.tri))
     if(d<0)return -1
    }
   }
 }
 return d>=tol*tol?null:+Math.sqrt(d).toFixed(7)
}

function tris(object){
 const arr=[]
 object.updateWorldMatrix(true,true)
 object.traverse(o=>{
   if(!o.isMesh)return
   const g=o.geometry
   const pts=Array.from({length:g.attributes.position.count},(_,i)=>v().fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrixWorld))
   arr.push(...surfaces(g,pts))
 })
 return arr
}
const scene=new T.Scene(),paint=()=>new T.MeshStandardMaterial({vertexColors:true})
const state=create('normal')
stationery(scene,paint)(state,{})
buildings(scene,paint)
book.position.set(LAND.book.x,0,-LAND.book.z)
scene.add(book)
const ruler=scene.getObjectByName('short ruler'),paperHolder=scene.getObjectByName('folded paper')
ruler.add(rule)
rule.position.y=-.025
paperHolder.add(paper)
paper.position.y=-.05
const bb=o=>{o.updateWorldMatrix(true,true);return new T.Box3().setFromObject(o,true)}
const bookMesh=tris(book),ruleMesh=tris(rule),paperMesh=tris(paper),bookBox=bb(book),rulerBox=bb(rule)
const patch=scene.getObjectByName('absorbed into paper')
patch.scale.set(1,1,1)
patch.position.set(0,0,0)
const paperCheck={
 footprint:bookBox.getSize(v()).toArray(),ruler:state.water.ruler,depthToRuler:rulerBox.min.y-bookBox.max.y,
 paperGap:dist(bookMesh,paperMesh,.03),dampPatchGap:dist(bookMesh,tris(patch),.03),
 levelSamples:0,overhang:0,
}
for(let i=0;i<61;i++)for(let j=0;j<15;j++){
 const p=v(-1.98+3.96*i/60,0,-.594+1.188*j/14).applyMatrix4(rule.matrixWorld)
 const ray=new T.Raycaster(v(p.x,4,p.z),v(0,-1,0))
 const hit=ray.intersectObject(book,true)[0]
 if(!hit){paperCheck.overhang++;continue}
 if(Math.abs(hit.point.y-p.y)<1e-5)paperCheck.levelSamples++
}
const body=scene.getObjectByName('house0').children[0]
const info=JSON.parse(read('EN04/EN04-play.json','utf8')).frontWindow
const glow=body.getObjectByName('house0 · window')
body.position.set(0,0,0)
body.add(cottage)
glow.position.fromArray(info.glowPosition)
glow.scale.fromArray(info.glowScale)
const hinges=body.children.filter(o=>o.children.some(mesh=>mesh.name==='shutter'))
const house=tris(cottage)
const houseCheck={
 size:bb(cottage).getSize(v()).toArray(),triangles:house.length,flatBase:house.filter(f=>f.box.max.y<.0002).length,
 baseMin:bb(cottage).min.y,glowClearance:dist(house,tris(glow),.02),hinges:hinges.length,frames:41,
 minShutterGap:.02,minLampGap:.02,crossings:[],
}
for(let tick=0;tick<41;tick++)for(let i=0;i<hinges.length;i++){
 const hinge=hinges[i]
 hinge.position.fromArray(info.hinges[i])
 hinge.scale.y=info.hingeScaleY
 hinge.rotation.y=info.yawSigns[i]*(.08+Math.sin(tick*Math.PI/40)*1.4)
 const gr=tris(hinge),lamp=tris(glow)
 const a=dist(house,gr,.02),b=dist(lamp,gr,.02)
 if(a===-1||b===-1)houseCheck.crossings.push({tick,i})
 if(a!==null)houseCheck.minShutterGap=Math.min(a,houseCheck.minShutterGap)
 if(b!==null)houseCheck.minLampGap=Math.min(b,houseCheck.minLampGap)
}
const summary={files,paperCheck,houseCheck,
 limits:'普通开局摆位，位置按接入说明。三角面非共面穿越记为 -1，未进入检测间距记为 null。百叶和夜灯仅测 0 至 40 步。尺子均匀取 915 处，另记录超出封面的位置。'}
console.log(JSON.stringify({paperCheck,houseCheck}))
assert(Math.abs(paperCheck.depthToRuler)<1e-6)
assert(paperCheck.paperGap>0&&paperCheck.dampPatchGap>0&&paperCheck.levelSamples>550)
assert(houseCheck.triangles<=3500&&houseCheck.glowClearance>0&&houseCheck.hinges===2)
assert(houseCheck.crossings.length===0&&houseCheck.baseMin===0)
write('EN03/BookAndHouseCheck.json',JSON.stringify(summary,null,2)+'\n')

// Independent geometry review, using the deployed Three.js GLTFLoader.
// An in-memory image placeholder keeps this Node check offline. The bitmap
// itself is retained in the GLB and inspected in Blender's front/side renders.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import * as T from '../../../../Game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../Game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'

const here=name=>new URL(name,import.meta.url)
const {buildSync}=createRequire(here('../../../../Game/Prayer/package.json'))('esbuild')
const code=buildSync({stdin:{resolveDir:fileURLToPath(here('.')),
    contents:"export {makeDish} from '../../../../Game/Prayer/src/actors/models.ts'"},
    bundle:true,platform:'node',format:'esm',minify:true,write:false}).outputFiles[0].contents
const {makeDish}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const bytes=fs.readFileSync(here('CH01-fit.glb'))
const meta=JSON.parse(fs.readFileSync(here('CH01-fit.json'),'utf8'))
const sha=b=>createHash('sha256').update(b).digest('hex')
const loader=new GLTFLoader()
loader.register(()=>({name:'LocalBitmapPlaceholder',loadTexture:()=>Promise.resolve(new T.Texture())}))
const {scene,animations}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const v=(...a)=>new T.Vector3(...a)
const round=x=>+x.toFixed(8),arr=p=>p.toArray().map(round)
const node=name=>scene.getObjectByName(name)
const bone=name=>node(name).getWorldPosition(v())
const meshes=[]
scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)})
const joints=meshes[0].skeleton.bones
const rest=joints.filter(b=>b.parent.isBone).map(b=>({b,length:b.position.length()}))
const count=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)
const report={source:meta.source,rawHash:sha(fs.readFileSync(here(meta.source))),file:'CH01-fit.glb',sha256:sha(bytes),
    triangles:count,draws:meshes.length,joints:joints.map(b=>b.name),maxWeightError:0,maxLengthChange:0,clips:[]}
assert.equal(report.rawHash,meta.raw.sha256)
assert.equal(count,meta.glb.triangles)
assert.ok(count<=8200&&count>=7400)
const refs=[]
for(const mesh of meshes){
  const {position:p,skinWeight:w,uv}=mesh.geometry.attributes
  assert.ok(uv&&w)
  for(let i=0;i<p.count;i++){
    const a=v().fromBufferAttribute(p,i)
    const weights=new T.Vector4().fromBufferAttribute(w,i).toArray()
    report.maxWeightError=Math.max(report.maxWeightError,Math.abs(weights.reduce((x,y)=>x+y,0)-1))
    assert.ok(weights.every(x=>x>=0))
    const region=Math.abs(a.x)>.246&&a.y>.355&&a.y<.50?(a.x>0?'left':'right'):a.y>.493?'head':'body'
    const part=region==='body'&&Math.abs(a.x)>.121&&a.y>.383&&a.y<.48?'sleeve':region
    refs.push({mesh,i,rest:a,region,part,out:v()})
  }
}
function sample(){
  scene.updateMatrixWorld(true)
  for(const {b,length} of rest)report.maxLengthChange=Math.max(report.maxLengthChange,Math.abs(length-b.position.length()))
  const box=new T.Box3()
  for(const {mesh,i,out} of refs){
    mesh.getVertexPosition(i,out).applyMatrix4(mesh.matrixWorld)
    box.expandByPoint(out)
  }
  return {min:arr(box.min),max:arr(box.max),size:arr(box.getSize(v()))}
}
report.bind=sample()
assert.ok(Math.abs(report.bind.size[1]-.84)<2e-6&&Math.abs(report.bind.min[1])<2e-6)
for(const id of ['L','R'])for(const n of ['Arm','Forearm','Hand','Grip','Foot','Shin','Thigh'])assert.ok(node(n+'_'+id)?.isBone)
assert.ok(bone('Grip_L').x>0&&bone('Grip_R').x<0)
assert.ok(report.maxWeightError<1e-4)
const mixer=new T.AnimationMixer(scene)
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
const actor=meshes.flatMap(o=>{
  const rows=refs.filter(t=>t.mesh===o)
  return surfaces(o.geometry,rows.map(r=>r.out),rows.map(r=>r.part))
})
const plate=makeDish()
const clearance=(dish,center)=>{
  const gaps={left:.012,right:.012,body:.012,head:.012,sleeve:.012},crossings={}
  const check=new T.Box3()
  const head=actor.filter(t=>t.region==='head')
  const headArea=new T.Box3().makeEmpty()
  for(const {tri,box} of head)headArea.union(box.setFromPoints(vertices(tri)))
  let headGap=.012,headCrossings=0
  for(const {tri,box,region} of actor){
    if(['sleeve','left','right'].includes(region)){
      check.setFromPoints(vertices(tri)).expandByScalar(headGap)
      if(check.intersectsBox(headArea))for(const p of head){
        if(!check.intersectsBox(p.box))continue
        const d=gap2(tri,p.tri)
        if(d<0)headCrossings++
        headGap=Math.min(headGap,Math.sqrt(Math.max(0,d)))
      }
    }
    if(Math.max(tri.a.z,tri.b.z,tri.c.z)<center[2]-.442)continue
    check.setFromPoints(vertices(tri)).expandByScalar(gaps[region])
    for(const p of dish){
      if(!check.intersectsBox(p.box))continue
      const d=gap2(tri,p.tri)
      if(d<0)crossings[region]=(crossings[region]??0)+1
      gaps[region]=Math.min(gaps[region],Math.sqrt(Math.max(0,d)))
    }
  }
  return {gapH:Object.fromEntries(Object.entries(gaps).map(([k,v])=>[k,round(v)])),crossings,
    armHeadGapH:round(headGap),armHeadCrossings:headCrossings}
}
for(const clip of animations){
  const pose=meta.poses.find(p=>p.name===clip.name)
  const geom=plate.geometry.clone().translate(...pose.center)
  const dish=surfaces(geom,Array.from({length:geom.attributes.position.count},(_,i)=>v().fromBufferAttribute(geom.attributes.position,i)))
  report.plateTriangles=dish.length
  const action=mixer.clipAction(clip).setLoop(T.LoopOnce,1)
  action.clampWhenFinished=true
  action.play()
  const measurements=[]
  for(let frame=0;frame<=Math.round(clip.duration*24);frame++){
    mixer.setTime(frame/24)
    const box=sample()
    const clear={left:Infinity,right:Infinity,head:Infinity,body:Infinity}
    const [cx,cy,cz]=pose.center
    for(const {region,out:p} of refs){
      const r=Math.hypot(p.x-cx,p.z-cz),y=p.y-cy
      // Analytic outer limits of RT01 from actors/models.ts. Torus radii
      // include the blue line, cream rim and small ring underneath.
      const cone=Math.max(Math.abs(y)-.038,(r-.3715-y*(.107/.076))/Math.hypot(1,.107/.076))
      clear[region]=Math.min(clear[region],cone,Math.hypot(r-.357,y-.041)-.035,
        Math.hypot(r-.402,y-.040)-.023,Math.hypot(r-.206,y+.042)-.018)
    }
    measurements.push({frame,left:arr(bone('Grip_L')),right:arr(bone('Grip_R')),footY:box.min[1],
      ...clearance(dish,pose.center),
      clearance:Object.fromEntries(Object.entries(clear).map(([key,gap])=>[key,round(gap)]))})
  }
  report.clips.push({name:clip.name,duration:clip.duration,measurements})
  action.stop()
}
assert.ok(report.maxLengthChange<1e-5)
report.scope='原件摘要、导出尺寸、权重和骨长核验。按每秒 24 帧测 RT01 实际三角面间距 gapH，.012 表示至少 .012 H，crossings 记录非共面穿越。clearance 为顶点至平滑圆环及碟身的解析距离。未测帧间碰撞。材质由 Blender 预览复核。'
fs.writeFileSync(here('CH01-check.json'),JSON.stringify(report,null,2)+'\n')
console.log(report.bind,report.triangles,report.draws,report.joints.length,report.maxWeightError,report.maxLengthChange)
for(const clip of report.clips){
  console.log(clip.name,clip.measurements.slice(0,7).map(p=>[p.frame,p.gapH.left,p.gapH.right,p.crossings,p.armHeadGapH,p.armHeadCrossings]))
}

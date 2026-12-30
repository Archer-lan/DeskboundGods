// Run node rigTest.mjs in Motion. Read-only inputs from R4a and Sample A.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {buildSync} from '../../../Game/node_modules/esbuild/lib/main.js'
import * as T from '../../../Game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../Game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
const bundle=buildSync({stdin:{contents:"export {makeTimeline} from './route.js';export {makeRig} from './rig.js';export {farmKit} from '../../../Game/src/actors/farm.ts'",resolveDir:resolve('.')},
  bundle:true,write:false,platform:'node',format:'esm',nodePaths:[resolve('../../../Game/node_modules')]}).outputFiles[0].text
const {makeTimeline,makeRig,farmKit}=await import('data:text/javascript;base64,'+Buffer.from(bundle).toString('base64'))
const inputs=JSON.parse(fs.readFileSync('../../../Builds/SampleA_Evidence/Actor/inputs.json','utf8')).inputs
const {cue}=makeTimeline(inputs)
const bytes=fs.readFileSync('../Lean/CH05-lean.glb')
const {scene:fit,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const bowl=farmKit().props.children[0]
const root=new T.Group()
root.add(fit,bowl)
const pose=makeRig(fit,animations,bowl)
assert.ok(bowl.userData.a2Drop?.vertices)
const V=(...a)=>new T.Vector3(...a)
const meshes=[fit.getObjectByName('CH05_Tripo'),fit.getObjectByName('CH05_Tripo_1')]
function points(geometry){
  const p=geometry.attributes.position
  return Array.from({length:p.count},(_,i)=>V().fromBufferAttribute(p,i))
}
const ceramic=points(bowl.geometry)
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
let ceramicCount=0
for(let i=0;i<ceramic.length;i+=3){
  const tri=new T.Triangle(...ceramic.slice(i,i+3))
  if(tri.getArea()<1e-10)continue
  const box=new T.Box3().setFromPoints([tri.a,tri.b,tri.c])
  const o={tri,box,key:0}
  ceramicCount++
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
const clip=new T.Box3(V(-.254,-.17,-.254),V(.254,.126,.254))
function contact(){
  const a=indices
  inv.copy(bowl.matrix).invert()
  for(let i=0;i<move.length;i++)local[i].copy(move[i]).applyMatrix4(inv)
  const result={left:Infinity,right:Infinity,palm:0,head:0,cuff:0,other:0}
  for(let i=0;i<a.length;i+=3){
    const j=a[i]
    deg.a=local[j];deg.b=local[a[i+1]];deg.c=local[a[i+2]]
    box.setFromPoints(vertices(deg))
    if(!clip.intersectsBox(box)||deg.getArea()<1e-12)continue
    const side=source[j].x>0?'left':'right'
    const part=source[j].y>.68?'head':Math.abs(source[j].x)>.32?'palm':Math.abs(source[j].x)>.25?'cuff':'other'
    const eps=part==='palm'?.004:0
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
      }
    })
  }
  return result
}
function measure(frame,gripSpread) {
  const c=cue(frame), r=pose({...c,gripSpread})
  root.updateMatrixWorld(true)
  const grip=Math.max(side('Grip_L').distanceTo(V(...r.left)),side('Grip_R').distanceTo(V(...r.right)))
  const {x,z}=c.capCenter
  const shell=p=>{
    const d=Math.hypot(p.x-x,p.z-z)
    const wall=Math.max(p.y-.42,d-1.067,.935-d)
    return Math.min(wall,Math.hypot(p.y-.418,d-1)-.069)
  }
  let l=1,rfoot=1,bodyCap=100,bowlCap=100
  const p=V()
  for(const a of ceramic){
    p.copy(a).applyMatrix4(bowl.matrix)
    const d=shell(p)
    bowlCap=Math.min(bowlCap,d)
  }
  let i=0
  for(const mesh of meshes)for(let j=0;j<mesh.geometry.attributes.position.count;j++,i++){
    const a=mesh.getVertexPosition(j,move[i]).applyMatrix4(mesh.matrixWorld)
    if(source[i].x>0)l=Math.min(l,a.y)
    else rfoot=Math.min(rfoot,a.y)
    const d=shell(a)
    bodyCap=Math.min(bodyCap,d)
  }
  const stations={}
  for(const name of ['L','R']){
    const [hip,knee,boot,shoulder,elbow,wrist,grip]=['Thigh','Shin','Foot','Arm','Forearm','Hand','Grip'].map(k=>side(k+'_'+name))
    const flex=(a,b,c)=>a.clone().sub(b).angleTo(c.clone().sub(b))*180/Math.PI
    stations[name]={knee:flex(hip,knee,boot),elbow:flex(shoulder,elbow,wrist),wrist:flex(elbow,wrist,grip),
      lengths:[hip.distanceTo(knee),knee.distanceTo(boot),shoulder.distanceTo(elbow),elbow.distanceTo(wrist),wrist.distanceTo(grip)],
      boot:boot.applyAxisAngle(V(0,1,0),c.yaw).add(c.position)}
  }
  return {frame,grip,l,rfoot,bodyCap,bowlCap,lip:r.rim[1],tilt:r.tilt,
    stations,capY:c.capY,inner:V(0,.105,.207).applyMatrix4(bowl.matrix).y,...contact()}
}
// Match the static Elbow review at the carry sample. Measure front
// projections in the actual cut planes, not distances between joints.
function compare(gripSpread) {
  const row=measure(244,gripSpread)
  const gaps=[]
  for(const y of [.48,.50,.52]){
    const arm=[1,1],body=[0,0]
    for(let i=0;i<indices.length;i++){
      const j=indices[i],k=indices[i%3===2?i-2:i+1]
      const a=move[j],b=move[k]
      if((a.y>y)===(b.y>y))continue
      const ends=[source[j],source[k]]
      const x=a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y)
      const side=x>0?0:1
      if(ends.every(p=>Math.abs(p.x)<.14 && p.y>.38 && p.y<.54))body[side]=Math.max(body[side],Math.abs(x))
      if(ends.every(p=>Math.abs(p.x)>.21 && Math.abs(p.x)<.335 && p.y>.54 && p.y<.67))arm[side]=Math.min(arm[side],Math.abs(x))
    }
    gaps.push({y,left:arm[0]===1?null:arm[0]-body[0],right:arm[1]===1?null:arm[1]-body[1]})
  }
  return {gripSpread,gripX:side('Grip_L').x-bowl.position.x,
    leftGap:row.left,rightGap:row.right,crossings:row.palm+row.head+row.cuff+row.other,gaps}
}
const compareAt244=[compare(0),compare(.13),compare(.20)]
console.log(JSON.stringify(compareAt244))
const rows=[]
const step=.25
for(let f=132;f<=389;f+=step)rows.push(measure(f))
const low=k=>rows.reduce((a,b)=>a[k]<b[k]?a:b)
const high=k=>rows.reduce((a,b)=>a[k]>b[k]?a:b)
const wet=rows.filter(r=>r.frame>=155 && r.frame<195 && r.inner<r.capY)
const joints=rows.flatMap(r=>Object.values(r.stations))
const angles=['elbow','wrist','knee'].map(k=>({name:k,worstAngleFrame:rows.reduce((r,a)=>Math.min(a.stations.L[k],a.stations.R[k])<Math.min(r.stations.L[k],r.stations.R[k])?a:r).frame,
  min:Math.min(...joints.map(j=>j[k])),max:Math.max(...joints.map(j=>j[k]))}))
const boneDriftH=Math.max(...joints.flatMap(j=>j.lengths.map((v,i)=>Math.abs(v-joints[0].lengths[i]))))
const supportingFootErrorH=Math.max(...rows.map(r=>Math.abs(Math.min(r.l,r.rfoot))))
let straightDrift=0
for(let i=1;i<rows.length;i++){
  const r=rows[i],p=rows[i-1]
  if(p.frame<217 || r.frame>324)continue
  for(const [key,side] of [['l','L'],['rfoot','R']]){
    if(r[key]<1e-6 && p[key]<1e-6)
      straightDrift=Math.max(straightDrift,r.stations[side].boot.distanceTo(p.stations[side].boot))
  }
}
// Turning and stop/start include sliding and pivoting. Summarize lateral
// travel during continuous sole contact, independently of the straight run.
const turnTravel=[[141,156],[193,208],[326,343],[376,389]].map(([from,to])=>{
 const spans=[]
 for(const [k,side] of [['l','L'],['rfoot','R']]){
   let first=null
   for(const row of rows){
     if(row.frame<from||row.frame>to||Math.abs(row[k])>1e-6){first=null;continue}
     if(!first){first=row;continue}
     spans.push({side,from:first.frame,to:row.frame,deltaH:first.stations[side].boot.distanceTo(row.stations[side].boot)})
   }
 }
 return {range:[from,to],maxAnkleTranslation:spans.sort((a,b)=>b.deltaH-a.deltaH)[0]??null}
})
const results={turnTravel,frames:[132,389],step,samples:rows.length,mark:bowl.userData.a2Drop,compareAt244,
  bodyTriangles:indices.length/3,ceramicTriangles:ceramic.length/3,ceramicNondegenerate:ceramicCount,
  maxGripErrorH:high('grip').grip,maxPalmGapH:Math.max(high('left').left,high('right').right),
  crossings:rows.reduce((n,r)=>n+r.head+r.palm+r.cuff+r.other,0),
  crossingFrames:rows.filter(r=>r.head+r.palm+r.cuff+r.other).map(r=>r.frame),
  anglesDegrees:angles,boneDriftH,supportingFootErrorH,maxStraightSupportTravelPerSampleH:straightDrift,
  minBootY:[low('l').l,low('rfoot').rfoot],
  supportSampleInterval:[217,324],maxBootLiftH:[high('l').l,high('rfoot').rfoot],
  capEnvelopeH:{actor:low('bodyCap').bodyCap,bowl:low('bowlCap').bowlCap},
  scoop:{innerImmersedFrames:[wet[0]?.frame,wet.at(-1)?.frame],waterY:wet[0]?.capY,
    rimY:Math.min(...wet.map(r=>r.lip)),innerY:Math.min(...wet.map(r=>r.inner))},
  carryMaxTilt:Math.max(...rows.filter(r=>r.frame>=195&&r.frame<337).map(r=>r.tilt)),
  pour:rows.find(r=>r.frame===367).tilt,
  limits:'按 0.25 步复测角色与碗的三角面、鞋底和骨段。掌面取手部三角面，瓶盖按轴对称盖壁与环沿包络抽查顶点。直线支撑只统计相邻两次鞋底都贴地时的脚踝位移，另列转向时鞋底持续接地期间相对起点的最大踝位移，含转脚与平移，仍须结合画面判断。'}
console.log(JSON.stringify(results))
assert.ok(results.crossings===0 && results.maxPalmGapH<.02 && results.maxGripErrorH<1e-5)
assert.ok(results.supportingFootErrorH<1e-5 && results.boneDriftH<1e-5 && straightDrift<1e-5)
assert.ok(results.capEnvelopeH.actor>0 && results.capEnvelopeH.bowl>0 && wet.length>0 && !results.carryMaxTilt)
fs.writeFileSync('rigResults.json',JSON.stringify(results,null,2)+'\n')

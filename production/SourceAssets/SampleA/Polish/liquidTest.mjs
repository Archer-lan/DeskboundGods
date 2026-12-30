// node liquidTest.mjs > report.json   (stdout only, no browser/build output)
// Check against the actual R4b ceramic triangles and the current A5 arm pose.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('.',import.meta.url))
const read=p=>fs.readFileSync(resolve(here,p))
const hash=b=>createHash('sha256').update(b).digest('hex')
const {buildSync}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('esbuild')
const app=buildSync({stdin:{resolveDir:here,contents:`
  import * as T from 'three'
  export {T}
  export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
  export {farmKit} from '../../../Game/Prayer/src/actors/farm.ts'
  export {U,initWater,PLOTS} from '../../../Game/Prayer/src/hydro.ts'
  export {makeWater} from './water.js'
  export {levelBowl} from './liquid.js'
`},platform:'node',format:'esm',bundle:true,write:false,nodePaths:[resolve(here,'../../../Game/node_modules')]})
const {T,GLTFLoader,farmKit,U,initWater,PLOTS,makeWater,levelBowl}=await import(
  'data:text/javascript;base64,'+Buffer.from(app.outputFiles[0].contents).toString('base64'))
const bytes=read('../Lean/CH05-lean.glb')
const {scene:fit,animations}=await new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const report={
  scope:'In-memory A5 arm and original R4b farm props. Visual pose fixtures, 80 Hz samples, not browser/player telemetry.',
  source:Object.fromEntries(['liquid.js','liquidTest.mjs','water.js','../Lean/CH05-lean.glb','../../../Game/Prayer/src/actors/farm.ts'].map(file=>[file,hash(read(file))])),
  samples:0,wet:0,trianglesMax:0,verticesChecked:0,maxYSpreadH:0,aboveLipH:0,outsideCeramicH:0,
  maxUprightErrorBowls:0,streamFrames:0,maxStreamStartErrorH:0,maxStreamEndErrorH:0,examples:{}
}
const V=(...args)=>new T.Vector3(...args)
const {min,max,abs,PI}=Math
const root=new T.Group(),figure=new T.Group(),mount=new T.Group()
const farm=farmKit(),bowl=farm.props.getObjectByName('Water bowl')
const surface=bowl.children[0],stream=farm.props.getObjectByName('Pouring')
const shared=farmKit().props.getObjectByName('Bowl water')
assert.equal(shared.geometry,surface.geometry)
const sharedGeometry=shared.geometry,original=hash(sharedGeometry.attributes.position.array)
root.add(figure);figure.add(mount,farm.props);mount.add(fit)
mount.rotation.y=PI/2
const arm=makeWater(fit,animations)
const p={angle:PI/2,x:0,z:0}
const s={tick:0,people:{braids:p},water:initWater(),runtime:{farm:{carrier:'braids',field:0,lastPour:-1}},bridge:{stable:false}}
const water=s.water

// Select the cavity from the real mesh by glaze color. The horizontal rim
// is excluded. These triangles define all inward half-planes of the convex
// basin. A convex combination of contained vertices cannot cross a wall.
const {position:pos,color:rgb}=bowl.geometry.attributes
const glaze=new T.Color(0xfff1d4),inside=V()
const walls=[],lip=[]
for(let i=0;i<pos.count;i+=3){
 const c=new T.Color().fromBufferAttribute(rgb,i)
 if(abs(c.r-glaze.r)+abs(c.g-glaze.g)+abs(c.b-glaze.b)>1e-5)continue
 const vs=[0,1,2].map(j=>V().fromBufferAttribute(pos,i+j))
 const tri=new T.Triangle(...vs)
 if(tri.getArea()<1e-12||vs.every(v=>v.y>.1049))continue
 const plane=tri.getPlane(new T.Plane())
 if(plane.distanceToPoint(inside)<0)plane.negate()
 walls.push({vs,plane})
 for(const v of vs)if(v.y>.1049)lip.push(v)
}
assert.equal(walls.length,168)
report.innerTriangles=walls.length
// Independent volume check. Clip the original triangles against the world
// water plane, then sum signed tetrahedra with an apex in the same plane.
function volume(matrix,height){
 const origin=V(matrix.elements[12],height,matrix.elements[14])
 let sum=0
 for(const {vs} of walls){
   const a=vs.map(v=>v.clone().applyMatrix4(matrix).sub(origin)),poly=[]
   for(let i=0;i<3;i++){
      const p=a[i],q=a[(i+1)%3]
      if(p.y<=0)poly.push(p)
      if((p.y<=0)!==(q.y<=0))poly.push(p.clone().lerp(q,-p.y/(q.y-p.y)))
   }
   for(let j=2;j<poly.length;j++)sum+=poly[0].dot(V().crossVectors(poly[j-1],poly[j]))
 }
 return abs(sum)/6
}
const full=volume(new T.Matrix4(),.084)
assert.ok(full>.01&&full<.02)
report.fullVolumeH3=full
const unique=new Set()
const close=(a,b,tol=5e-6)=>assert.ok(abs(a-b)<tol,a+' != '+b)
function frame(m,t,units=0,control={}){
 report.samples++
 const source=m==='scoop'||m==='bowl'?water.cap:PLOTS[0]
 p.x=source.x;p.z=source.z-1.2;p.motion=m
 water.bowl=units
 s.tick=Math.floor(t*20)+1
 root.rotation.y=control.yaw??PI/2
 root.position.set(p.x,0,-p.z)
 farm.pose(s,'braids',t,0,0,V(),V(),V())
 const moving=m==='water'||m==='bowl'
 const k={s,p,root,figure,farm,t,motion:m,moving,lift:0,distance:t*1.2,turn:0}
 arm(k)
 if(control.rotation)bowl.rotation.set(...control.rotation)
 const before=JSON.stringify(s),jet={visible:stream.visible,point:stream.position.clone(),scale:stream.scale.clone()}
 levelBowl(k)
 assert.equal(JSON.stringify(s),before)
 assert.equal(jet.visible,stream.visible)
 assert.ok(jet.point.equals(stream.position)&&jet.scale.equals(stream.scale))
 root.updateMatrixWorld(true)
 const mtx=bowl.matrixWorld,lipY=min(...lip.map(v=>v.clone().applyMatrix4(mtx).y))
 if(stream.visible){
   report.streamFrames++
   const start=V(0,.098,.227).applyMatrix4(mtx)
   const end=V(.247,-1,0).applyMatrix4(stream.matrixWorld)
   report.maxStreamStartErrorH=max(report.maxStreamStartErrorH,start.distanceTo(stream.getWorldPosition(V())))
   report.maxStreamEndErrorH=max(report.maxStreamEndErrorH,abs(end.y-.22))
 }
 if(!farm.props.visible||!bowl.visible||!surface.visible)return 0
 report.wet++
 unique.add(surface.geometry)
 const g=surface.geometry,idx=g.index.array,n=g.drawRange.count
 assert.ok(n>0&&n%3===0&&n<=idx.length)
 report.trianglesMax=max(report.trianglesMax,n/3)
 const vertices=new Set(idx.subarray(0,n))
 let y0=Infinity,y1=-Infinity
 const local=V(),world=V()
 for(const i of vertices){
   local.fromBufferAttribute(g.attributes.position,i).applyMatrix4(surface.matrix)
   for(const {plane} of walls)report.outsideCeramicH=max(report.outsideCeramicH,-plane.distanceToPoint(local))
   world.copy(local).applyMatrix4(mtx)
   y0=min(y0,world.y);y1=max(y1,world.y)
 }
 assert.ok(Number.isFinite(y0)&&Number.isFinite(y1))
 report.maxYSpreadH=max(report.maxYSpreadH,y1-y0)
 report.aboveLipH=max(report.aboveLipH,y1-lipY)
 report.verticesChecked+=vertices.size
 return volume(mtx,(y0+y1)/2)/full
}

for(const units of [1,.001*U,.05*U,U/4,U/2,3*U/4,U]){
 for(const name of ['water','blocked','sow','thanks']){
   const fraction=frame(name,.73,units)
   report.maxUprightErrorBowls=max(report.maxUprightErrorBowls,abs(fraction-units/U))
   close(fraction,units/U)
 }
}
for(const m of ['bowl','sow','thanks','blocked','dry'])close(frame(m,2.4,0),0)
assert.equal(frame('sow',1,U)>.999,true)
assert.equal(bowl.position.y,.114)
const version=surface.geometry.attributes.position.version
for(let i=1;i<=12;i++)frame('water',.15*i,U,{yaw:.51*i})
assert.equal(surface.geometry.attributes.position.version,version,'same local gravity plane should reuse buffers')
for(let i=0;i<80;i++){
 const a=i*PI/40
 const q=frame('water',.5,U/8,{rotation:[.31*Math.sin(a),a*.37,.29*Math.cos(a)],yaw:a})
 close(q,.125)
}
function sequence(m,source,bed=0,units=0){
 water.capLeft=source
 water.plots[0].water=bed
 const rows=[]
 for(let i=0;i<160;i++){
   const t=i/80
   const fraction=frame(m,t,units)
   rows.push({t,fraction,jet:stream.visible})
 }
 return rows
}
const sample=rows=>rows.filter((_,i)=>i%20===0||i===159).map(x=>[x.t,+x.fraction.toFixed(6),x.jet])
for(const f of [2.5,1.5,1,.5,.05,.001,1/U]){
 const rows=sequence('scoop',U*f)
 const amounts=rows.map(x=>x.fraction)
 for(let i=1;i<rows.length;i++)assert.ok(amounts[i]+5e-6>=amounts[i-1],'scoop volume fell '+f+' '+i)
 close(amounts[0],0)
 close(amounts.at(-1),min(f,1))
 assert.ok(amounts.some(q=>q>0&&q<.97*min(1,f)))
 if(f===2.5||f===.5)report.examples['scoop-'+f]=sample(rows)
}
water.held='cap'
close(frame('scoop',1.95),0)
water.held=null
report.pourCases=[]
for(const [f,left] of [[1,0],[.5,0],[.05,0],[.001,0],[1/U,0],[1,.75],[.50,.25],[.05,.04],[1,.999],[1,1-1/U]]){
 const rows=sequence('pour',0,left?(2-f+left)*U:0,f*U)
 const amounts=rows.map(x=>x.fraction)
 for(let i=1;i<rows.length;i++)assert.ok(amounts[i]<=amounts[i-1]+5e-6,'pour volume rose '+f+' '+i)
 close(amounts[0],f)
 const firstJet=rows.findIndex(x=>x.jet)
 assert.ok(firstJet>0)
 close(rows[firstJet-1].fraction,f)
 close(amounts.at(-1),left,1e-5)
 report.pourCases.push({start:f,remaining:left,firstJetSec:rows[firstJet].t,
   preJet:rows[firstJet-1].fraction,atPeak:rows[136].fraction,lastFrame:amounts.at(-1)})
 if(!left&&[1,.05].includes(f))report.examples['pour-'+f]=sample(rows)
 if(left===.75)report.examples.partial=sample(rows)
}
close(frame('thanks',0,.75*U),.75)
const stopped=sequence('pour',0,2*U,U)
assert.ok(stopped.every(x=>!x.jet&&x.fraction>.99999))
assert.equal(unique.size,1)
assert.equal(shared.geometry,sharedGeometry)
assert.notEqual(surface.geometry,sharedGeometry)
assert.equal(hash(sharedGeometry.attributes.position.array),original)
for(const value of [report.maxYSpreadH,report.aboveLipH,report.outsideCeramicH,
  report.maxStreamStartErrorH,report.maxStreamEndErrorH])assert.ok(value<1e-6,String(value))
assert.ok(report.streamFrames>0)
report.geometryCount=unique.size
report.pass=true
console.log(JSON.stringify(report))


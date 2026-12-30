// Run node bodyTest.mjs. Inspect the R4b prop against actual skinned triangles.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
const {buildSync}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('esbuild')
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const code=buildSync({stdin:{resolveDir:resolve('.'),contents:`export * as T from 'three'
 export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
 export {makeBody} from './body.js'
 export {makeFood} from '../../../Game/Prayer/src/actors/models.ts'
 export {create} from '../../../Game/Prayer/src/sim/index.ts'`},
 nodePaths:[resolve('../../../Game/Prayer/node_modules'),resolve('../../../Game/node_modules')],write:false,platform:'node',format:'esm',bundle:true}).outputFiles[0].text
const {makeBody,makeFood,create,GLTFLoader,T}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const bytes=fs.readFileSync('../Lean/CH05-lean.glb')
const {scene:fit,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const mesh=fit.getObjectByName('CH05_Tripo'),s=create('normal')
const root=new T.Group(),figure=new T.Group(),anchor=new T.Group(),held=makeFood()
root.rotation.y=-Math.PI/2
root.add(figure)
figure.add(anchor,held)
anchor.rotation.y=Math.PI/2
anchor.add(fit)
root.updateMatrixWorld(true)
const pose=makeBody(fit,animations)
const v=(...a)=>new T.Vector3(...a)
const k={s,root,figure,held,cue:{thanks:0},feast:{props:new T.Group()},tuck:0,
 moving:true,wet:false,urgent:false,kick:0,bounce:0,bob:0,lean:0,look:.1,turn:0,probe:0,
 lift:0,seat:0,sit:0,left:v(.02,.29,-.216),right:v(.02,.29,.216)}
const g=mesh.geometry,raw=g.attributes.position
const points=Array.from({length:raw.count},()=>v())
const hands=[[],[]],torso=[],head=[],boots=[[],[]]
const need=new Set()
for(let i=0;i<g.index.count;i+=3){
  const ids=[i,i+1,i+2].map(n=>g.index.getX(n)),j=ids[0]
  const label=mesh.material.userData.regions.find(r=>j>=r.firstVertex&&j<r.firstVertex+r.vertices)?.name
  const x=raw.getX(j),y=raw.getY(j)
  const part=label==='CH05_Skin'&&Math.abs(x)>.32?hands[x>0?0:1]:label==='CH05_Boots'?boots[x>0?0:1]:y>.67?head:torso
  part.push(ids)
  ids.forEach(id=>need.add(id))
}
// Signed separation from the outer mathematical surfaces of the four clay
// ellipsoids. Their inscribed polygonal mesh is slightly smaller.
const balls=[[0,0,0,.133,.122,.113],[-.05,.08,.025,.09,.09,.09],[.054,.067,-.048,.084,.084,.084],[.054,.083,.05,.052,.052,.052]]
const tri=new T.Triangle(),zero=v(),tmp=v(),scale=v(),center=v()
function clear(part){
  if(!held.visible)return Infinity
  let min=Infinity
  for(const [x,y,z,a,b,c] of balls){
    center.set(x,y,z).applyMatrix4(held.matrixWorld)
    scale.set(c,b,a).multiplyScalar(held.scale.x)
    for(const ids of part){
      if(points[ids[0]].distanceTo(center)>.25)continue
      tri.a.copy(points[ids[0]]).sub(center).divide(scale)
      tri.b.copy(points[ids[1]]).sub(center).divide(scale)
      tri.c.copy(points[ids[2]]).sub(center).divide(scale)
      tri.closestPointToPoint(zero,tmp)
      min=Math.min(min,(tmp.length()-1)*Math.min(a,b,c)*held.scale.x)
    }
  }
  return min
}
const bone=id=>fit.getObjectByName(id).getWorldPosition(v())
let maxSlide=0,maxLengthError=0,maxFloor=0,maxExpected=0
const sample=(motion,t)=>{
  k.motion=motion;k.t=k.now=t
  k.moving=motion==='carry'||motion==='walk'
  k.distance=1.2*t
  k.lean=motion==='carry'?.072:0
  k.bob=motion==='eat'?-.071:0
  k.cue.thanks=motion==='eat'?T.MathUtils.smoothstep(t,1.25,1.68)-T.MathUtils.smoothstep(t,2.02,2.65):0
  held.visible=motion==='eat'||motion==='carry'
  root.position.z=k.moving?k.distance:0
  root.position.x=0
  if(motion==='eat'&&process.argv.includes('near')){
    root.position.x=-2.12
    root.position.z=3.89
  }
  k.look=motion==='eat'?-.221+.183*(.5+.5*Math.sin(t*5.3)):.1
  k.turn=.17*Math.sin(t+1.7)
  root.updateMatrixWorld(true)
  const out=pose(k)
  root.updateMatrixWorld(true)
  for(const i of need)mesh.getVertexPosition(i,points[i]).applyMatrix4(mesh.matrixWorld)
  let minsole=1
  for(const [side,id] of ['L','R'].entries()){
    const [a,e,w,h,f]=['Arm','Forearm','Hand','Grip','Foot'].map(n=>bone(n+'_'+id))
    maxLengthError=Math.max(maxLengthError,Math.abs(a.distanceTo(e)-.124),Math.abs(e.distanceTo(w)-.121))
    maxExpected=Math.max(maxExpected,v(...out[side?'right':'left']).add(root.position).distanceTo(h))
    const floor=boots[side].reduce((min,ids)=>Math.min(min,...ids.map(n=>points[n].y)),1)
    minsole=Math.min(minsole,floor)
    const u=T.MathUtils.euclideanModulo(k.distance/.235+side,2)
    if(k.moving&&u<1)maxSlide=Math.max(maxSlide,Math.abs(f.z-(k.distance+.235*(.5-u))))
  }
  maxFloor=Math.max(maxFloor,Math.abs(minsole))
  return [t,held.visible?held.scale.x:0,clear(hands[0]),clear(hands[1]),clear(torso),clear(head)]
}
for(const m of ['walk','carry','eat']){
 const rows=Array.from({length:m==='eat'?121:61},(_,i)=>sample(m,i/40))
 console.log(m,rows[0].map((_,j)=>Math.min(...rows.map(r=>r[j]))))
 if(m!=='walk')assert.ok(rows.every(row=>row.slice(2).every(d=>d>=0)))
 if(m!=='walk')console.table(rows.filter((r,i)=>i%7===0&&r[1]>0).map(r=>r.map(a=>+a.toFixed(4))))
}
console.log({maxSlide,maxLengthError,maxFloor,maxExpected})
assert.ok(maxLengthError<1e-6&&maxExpected<1e-6&&maxSlide<1e-6&&maxFloor<1e-5)
let low=1
let approach
for(const m of ['walk','carry']){
  k.holdingCrumb=m==='carry'
  for(let j=0;j<=40;j++){
    k.scoopCrumb=j/40
    const row=sample(m,j/100)
    for(const ids of hands.flat())for(const id of ids)low=Math.min(low,points[id].y)
    if(j===40){
      const grip=['L','R'].map(h=>bone('Grip_'+h).sub(root.position))
      if(approach)assert.ok(grip.every((g,i)=>g.distanceTo(approach[i])<1e-6))
      else approach=grip
      console.log(m,'lowest',low,'grips',...grip.map(g=>g.toArray()))
    }
  }
}
assert.ok(low>=0)
// Outer envelope of the two cookie cylinders. Measure vertex distances
// in their actual tilted frame, independent of the food prop above.
const biscuit=(a,offset,group)=>{
  const o=v(0,held.position.y,held.position.x+offset).add(root.position)
  const r=.46+.54*a,h=.95+.05*a
  const test=p=>{
    const q=p.clone().sub(o).applyAxisAngle(v(1,0,0),-Math.PI*.32*(1-a))
    const x=Math.hypot(q.x,q.z)
    return Math.min(Math.max(x-.321*r,Math.abs(q.y-.035*h)-.0395*h),Math.max(x-.312*r,Math.abs(q.y+.026*h)-.0485*h))
  }
  let min=1
  let at=0
  for(const ids of group)for(const i of ids)if(test(points[i])<min){min=test(points[i]);at=i}
  if(process.argv.includes('verbose')&&min<0)console.log('hit',a,min.toFixed(3),v().fromBufferAttribute(raw,at).toArray().map(x=>x.toFixed(2)).join(','),points[at].clone().sub(root.position).toArray().map(x=>x.toFixed(2)).join(','))
  return +min.toFixed(4)
}
k.holdingCrumb=true
for(const dz of [-.06,.06,.12]){
  const table=[]
  for(let i=0;i<=10;i++){
    k.scoopCrumb=i/10;k.crumbOffset=dz*k.scoopCrumb
    sample('carry',i/30)
    const [L,R,body,face,shoes]=[...hands,torso,head,boots.flat()].map(list=>biscuit(k.scoopCrumb,k.crumbOffset,list))
    table.push({a:k.scoopCrumb,L,R,body,face,shoes})
  }
  console.log('cookie',dz)
  console.table(table)
  assert.ok(table.every(r=>Math.min(r.L,r.R,r.body,r.face,r.shoes)>=0))
}

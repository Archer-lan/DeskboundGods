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
 export {makeCrumb} from './crumb.js'
 export {tools} from '../../../Game/Prayer/src/world/tools.ts'
 export {makeFood} from '../../../Game/Prayer/src/actors/models.ts'
 export {wicker} from '../../../Game/Prayer/src/world/kiln.ts'
 export {create,step,dispatch} from '../../../Game/Prayer/src/sim/index.ts'`},
 nodePaths:[resolve('../../../Game/Prayer/node_modules'),resolve('../../../Game/node_modules')],write:false,platform:'node',format:'esm',bundle:true}).outputFiles[0].text
const {makeBody,makeCrumb,tools,wicker,makeFood,create,step,dispatch,GLTFLoader,T}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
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
const sample=(motion,t,geometryOnly=false)=>{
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
  if(geometryOnly)return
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
const scene=new T.Scene(),paint=()=>new T.MeshStandardMaterial()
const renderTools=tools(scene,paint),crumb=makeCrumb(scene)
const original=held.geometry,pattern=scene.getObjectByName('biscuit edge').geometry
const unique=new Map()
const chips=[[.025,.04,.044],[-.16,.104,.055],[.17,-.06,.046],[-.08,-.13,.043],[.066,.17,.036]]
const biscuit=(a,group)=>{
  const inverse=held.matrixWorld.clone().invert(),q=v()
  if(!unique.has(group))unique.set(group,new Set(group.flat()))
  const test=p=>{
    q.copy(p).applyMatrix4(inverse)
    const x=Math.hypot(q.x,q.z)
    let separation=Math.min(Math.max(x-.321,Math.abs(q.y-.035)-.0395),Math.max(x-.312,Math.abs(q.y+.026)-.0485))
    if(q.y>.0745&&x<.30)for(const [cx,cz,r] of chips){
      const d=Math.hypot((q.x-cx)/r,(q.y-.079)/.027,(q.z-cz)/r)
      separation=Math.min(separation,(d-1)*.027)
    }
    return separation
  }
  let min=1
  let at=0
  for(const i of unique.get(group)){const d=test(points[i]);if(d<min){min=d;at=i}}
  if(process.argv.includes('verbose')&&min<0)console.log('hit',a,min.toFixed(3),v().fromBufferAttribute(raw,at).toArray().map(x=>x.toFixed(2)).join(','),points[at].clone().sub(root.position).toArray().map(x=>x.toFixed(2)).join(','))
  return min
}
function display(){
  crumb.display(k,true)
  held.updateMatrixWorld(true)
  assert.ok(held.geometry===pattern)
  assert.deepEqual(held.scale.toArray(),[1,1,1])
}
const groups=[...hands,torso,head,boots.flat()]
k.holdingCrumb=true
for(const dz of [-.06,.06,.12]){
  const table=[]
  for(let i=0;i<=10;i++){
    k.scoopCrumb=i/10;k.crumbOffset=dz*k.scoopCrumb
    sample('carry',i/30)
    display()
    const [L,R,body,face,shoes]=groups.map(list=>biscuit(k.scoopCrumb,list))
    table.push({a:k.scoopCrumb,L,R,body,face,shoes})
  }
  console.log('cookie',dz)
  console.table(table.map(row=>Object.fromEntries(Object.entries(row).map(([k,x])=>[k,+x.toFixed(5)]))))
  assert.ok(table.every(r=>Math.min(r.L,r.R,r.body,r.face,r.shoes)>=0))
}

// Reproduce the 9 s feed at 120 Hz. R4b interpolates the most recent
// two sim positions and drives the walk clock by signed distance.
const game=create('normal'),ui={time:0},actor=game.people.braids
const basket=(aid,x,z)=>{
  const mesh=wicker(aid,paint)
  if(!aid)mesh.scale.set(1.34,1.2,1.34)
  mesh.position.set(x,0,z)
  mesh.updateMatrixWorld()
  const pts=mesh.geometry.attributes.position
  let radius=0,top=0
  for(let i=0;i<pts.count;i++){
    const p=v().fromBufferAttribute(pts,i).applyMatrix4(mesh.matrixWorld)
    radius=Math.max(radius,Math.hypot(p.x-x,p.z-z))
    top=Math.max(top,p.y)
  }
  return {x,z,radius,top,clear:Infinity,at:0}
}
const baskets=[basket(true,-2.68,3.47),basket(false,-2.27,2.22)]
const pickup=makeCrumb(scene)
let signed=0,prev={...actor},count=0,first=0,switched=false
let base=Infinity,handGap=Infinity,sleeveGap=Infinity,shoeGap=Infinity,headGap=Infinity
const localPattern=pattern.attributes.position
let matrixBefore,change=0
for(let frame=1;frame<=236;frame++){
  step(game)
  if(frame===180)dispatch(game,{type:'feed',at:{x:-3.7499999276317286,z:-5.179999739824776}})
  const dx=actor.x-prev.x,dz=actor.z-prev.z
  const d=Math.hypot(dx,dz)*(dx*Math.cos(actor.angle)+dz*Math.sin(actor.angle)<0?-1:1)
  signed+=d
  if(frame>=180)for(let j=0;j<6;j++){
    const f=j/6,now=(frame+f)/20,t=now-actor.since*.05
    root.position.set(prev.x+f*dx,0,-prev.z-f*dz)
    root.rotation.y=actor.angle
    figure.rotation.y=0
    const m=actor.motion,stepSine=d?Math.sin((signed-d*(1-f))*Math.PI/.325):0
    const bounce=d?.036*Math.abs(stepSine):.009*Math.sin(now*3.1+3.84)
    Object.assign(k,{motion:m,now,t,s:game,moving:!!d,distance:signed-d*(1-f),bob:bounce,bounce,
      look:m==='carry'?.25+.04*Math.sin(now*3.1+3.84):.051,lean:m==='carry'?.072:0,turn:.17*Math.sin(1.3*now+4)})
    held.visible=m==='eat'||m==='carry'
    held.geometry=original
    ui.time=now
    renderTools(game,ui)
    const carrying=pickup.prepare(k,frame===180&&j===0)
    root.updateMatrixWorld(true)
    if(!carrying){
      const gift=scene.getObjectByName('relief biscuit')
      if(gift?.visible){gift.updateMatrixWorld(true);matrixBefore=gift.matrixWorld.clone()}
      if(count>0){
        assert.equal(held.geometry,original)
        switched=true
      }
      continue
    }
    pose(k)
    pickup.display(k,true)
    root.updateMatrixWorld(true)
    if(!count){
      first=frame
      change=Math.max(...held.matrixWorld.elements.map((x,i)=>Math.abs(x-matrixBefore.elements[i])))
    }
    assert.equal(held.geometry,pattern)
    assert.deepEqual(held.scale.toArray(),[1,1,1])
    assert.ok(!scene.getObjectByName('relief biscuit').visible)
    count++
    for(const n of need)mesh.getVertexPosition(n,points[n]).applyMatrix4(mesh.matrixWorld)
    const [L,R,D,H,B]=groups.map(group=>biscuit(k.scoopCrumb,group))
    handGap=Math.min(handGap,L,R)
    sleeveGap=Math.min(sleeveGap,D)
    shoeGap=Math.min(shoeGap,B)
    headGap=Math.min(headGap,H)
    const o=held.getWorldPosition(v())
    let bottom=Infinity,radius=0
    for(let i=0;i<localPattern.count;i++){
      const p=tmp.fromBufferAttribute(localPattern,i).applyMatrix4(held.matrixWorld)
      bottom=Math.min(bottom,p.y)
      radius=Math.max(radius,Math.hypot(p.x-o.x,p.z-o.z))
    }
    base=Math.min(base,bottom)
    for(const b of baskets){
      const gap=Math.max(Math.hypot(o.x-b.x,o.z-b.z)-radius-b.radius,bottom-b.top)
      if(gap<b.clear){b.clear=gap;b.at=frame+f}
    }
  }
  prev={...actor}
}
console.log('R4b feed',{first,count,switched,change,base,handGap,sleeveGap,shoeGap,headGap,baskets})
assert.equal(first,213)
assert.equal(count,23*6)
assert.ok(switched&&change<1e-5&&base>0)
assert.ok(Math.min(handGap,sleeveGap,shoeGap,headGap)>=0&&baskets.every(b=>b.clear>0))

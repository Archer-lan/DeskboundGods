// Run node waterProbe.mjs .20 .42 for two alternate grips and the live one.
// Flat ground fixtures exercise real R4b ceramic
// geometry and props. No game state, release bundle or evidence is written.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const {buildSync}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('esbuild')
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const text=fs.readFileSync('./water.js','utf8')
const SIDE=Number(text.match(/const SIDE=([\d.]+)/)[1])
async function test(spread,extended,baseline=null,legacy=false){
const setup=text.replace('const SIDE='+text.match(/const SIDE=([\d.]+)/)[1],'const SIDE='+spread)
  .replace('const CARRY=true','const CARRY='+!legacy)
const out=buildSync({stdin:{resolveDir:resolve('.'),contents:setup+`
 export {T}
 export { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
 export { farmKit } from '../../../Game/Prayer/src/actors/farm.ts'
 export { U,initWater,PLOTS } from '../../../Game/Prayer/src/hydro.ts'
`},platform:'node',format:'esm',nodePaths:[resolve('../../../Game/Prayer/node_modules'),resolve('../../../Game/node_modules')],write:false,bundle:true})
const {T,GLTFLoader,makeWater,farmKit,U,initWater,PLOTS}=await import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'))
const bytes=fs.readFileSync('../Lean/CH05-lean.glb')
const {scene:fit,animations}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')

const root=new T.Group(),figure=new T.Group(),mount=new T.Group()
const farm=farmKit(),bowl=farm.props.getObjectByName('Water bowl'),surface=bowl.children[0]
root.add(figure)
figure.add(mount,farm.props)
mount.rotation.y=Math.PI/2
root.rotation.y=-Math.PI/2
mount.add(fit)
const pose=makeWater(fit,animations)
const other=farmKit().props.getObjectByName('Water bowl')
const shared=other.geometry,unchanged=shared.attributes.position.array.slice()
assert.equal(bowl.geometry,shared)
const p={angle:Math.PI/2,x:0,z:0}
const s={people:{braids:p},water:initWater(),runtime:{farm:{field:0,carrier:'braids',lastPour:-1}},tick:1,bridge:{stable:false}}
const step=(m,t,distance=0,wet=U)=>{
  p.motion=m
  s.water.bowl=wet
  const moving=m==='water'||m==='walk'||m==='bowl'
  farm.pose(s,'braids',t,0,0,V(),V(),V())
  const before=surface.visible
  const active=pose({motion:m,s,p,t,moving,root,figure,distance,farm,lift:0,turn:0})
  assert.equal(active,bowl.visible&&m!=='sow')
  assert.equal(surface.visible,before)
  root.updateMatrixWorld(true)
}
const V=(...a)=>new T.Vector3(...a)
assert.equal(pose({farm}),false)
step('water',0)
assert.ok(bowl.userData.a2Drop?.vertices)
assert.notEqual(bowl.geometry,shared)
assert.equal(other.geometry,shared)
assert.deepEqual(shared.attributes.position.array,unchanged)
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
// March each rest-space ceramic triangle through the same grid as the posed actor.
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
  inv.copy(bowl.matrixWorld).invert()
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

const mesh=fit.getObjectByName('CH05_Tripo')
const {index,attributes:{position}}=mesh.geometry
const pts=Array.from({length:position.count},(_,i)=>({i,r:new T.Vector3().fromBufferAttribute(position,i),v:new T.Vector3()}))
const filter=({x,y})=>Math.abs(x)<.14&&y>.38&&y<.54?'body':Math.abs(x)>.21&&Math.abs(x)<.335&&y>.54&&y<.67?(x>0?'l':'r'):null
const edges=[]
for(let i=0;i<index.count;i++){
 const a=pts[index.getX(i)],b=pts[index.getX(i%3===2?i-2:i+1)]
 const k=filter(a.r)
 if(k&&k===filter(b.r))edges.push([k,a.v,b.v])
}
// §12.6 signed front silhouettes, matching Motion/sleeves.mjs. A missing
// body or forearm edge counts as missing, not a pass. No bowl occlusion.
let offCenter=0,centeredBothPass=0
const section=y=>{
 const x={body:[],l:[],r:[]}
 for(const [k,a,b] of edges){
   if((a.y>y)===(b.y>y))continue
   x[k].push(a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y))
 }
 if(!x.body.length||!x.l.length||!x.r.length)return null
 // Retain the original signed distances even if this horizontal cut
 // samples only one side of the torso. Report those cases separately.
 const pair=[Math.min(...x.l)-Math.max(...x.body),Math.min(...x.body)-Math.max(...x.r)]
 if(Math.min(...x.body)>0||Math.max(...x.body)<0)offCenter++
 else if(Math.min(...pair)>=.12)centeredBothPass++
 return pair
}

function deform(){
  let i=0
  for(const m of meshes)for(let j=0;j<m.geometry.attributes.position.count;j++,i++){
    m.getVertexPosition(j,move[i]).applyMatrix4(m.matrixWorld)
    if(i<pts.length)pts[i].v.copy(move[i])
  }
}
const gaps=[],pairs=[]
const heights=[.48,.50,.52].map(y=>({y,bothValid:0,bothPass:0}))
const measures={}
function record(action,cap=false){
  const stat=measures[action]??={frames:0,overlap:0,nonPalm:0,maxGap:0}
  const c=contact()
  stat.frames++
  stat.overlap+=+(c.palm>0)
  stat.nonPalm+=+(c.cuff+c.other+c.head>0)
  stat.head=(stat.head||0)+ +(c.head>0)
  stat.cuff=(stat.cuff||0)+ +(c.cuff>0)
  stat.minCenterZ=Math.min(stat.minCenterZ??1,bowl.position.x)
  stat.maxGap=Math.max(stat.maxGap,c.left,c.right)
  if(cap){
    const shell=a=>{
      const d=Math.hypot(a.x,a.z-1.2)
      return Math.min(Math.max(a.y-.42,d-1.067,.935-d),Math.hypot(a.y-.418,d-1)-.069)
    }
    const shellBody=Math.min(...move.map(shell))
    const shellBowl=Math.min(...ceramic.map(o=>shell(o.clone().applyMatrix4(bowl.matrixWorld))))
    const level=.095+.33*s.water.capLeft/(2.5*U)
    const lip=V(0,.098,.227).applyMatrix4(bowl.matrixWorld)
    stat.minShellDistance=Math.min(stat.minShellDistance??1,shellBody,shellBowl)
    stat.shellBowl=Math.min(stat.shellBowl??1,shellBowl)
    stat.shellBody=Math.min(stat.shellBody??1,shellBody)
    stat.lipBelowWater=Math.max(stat.lipBelowWater??-1,level-lip.y)
  }
}
for(let i=0;i<108;i++){
  step('water',i/20,i*.06)
  deform()
  for(const row of heights){
    const pair=section(row.y)
    if(!pair)continue
    row.bothValid++
    if(Math.min(...pair)>=.12)row.bothPass++
    pairs.push(Math.min(...pair))
    gaps.push(...pair)
  }
  record('carry')
}
gaps.sort((a,b)=>a-b)
const stats={spread,valid:gaps.length,missing:648-gaps.length,min:gaps[0],median:gaps[gaps.length>>1],max:gaps.at(-1),pass:gaps.filter(g=>g>=.12).length,negative:gaps.filter(g=>g<0).length}
stats.offCenter=offCenter
stats.centeredValid=pairs.length-offCenter
stats.centeredBothPass=centeredBothPass
stats.bothValid=pairs.length
stats.bothPass=pairs.filter(g=>g>=.12).length
stats.bothMissing=324-pairs.length
stats.heights=heights
assert.equal(2*stats.bothValid,stats.valid)
if(extended){
  for(const amount of [2.5,1.5,.5,.05,.001]){
    s.water.capLeft=amount*U
    p.x=s.water.cap.x
    p.z=s.water.cap.z-1.2
    for(let t=0;t<40;t++){step('scoop',t/20,0,0);deform();record('scoop'+amount,true)}
  }
  for(const m of ['water','bowl']){
    for(let n=0;n<45;n++){
      p.x=s.water.cap.x
      p.z=s.water.cap.z-1.2-.70*n/44
      step(m,n/20,n*.06,m==='water'?U:0)
      deform()
      record('approach-'+m)
    }
  }
  p.x=PLOTS[0].x
  p.z=PLOTS[0].z-1.2
  for(let t=0;t<40;t++){
    step('pour',t/20)
    deform()
    record('pour')
    const stream=farm.props.getObjectByName('Pouring')
    if(stream.visible){
      const lip=V(0,.098,.227).applyMatrix4(bowl.matrixWorld)
      assert.ok(stream.getWorldPosition(V()).distanceTo(lip)<1e-6)
      assert.ok(Math.abs(V(.247,-1,0).applyMatrix4(stream.matrixWorld).y-.22)<1e-6)
    }
  }
  for(const pt of [PLOTS[0],s.water.cap]){
    p.x=pt.x
    p.z=pt.z-1.2
    const cap=pt===s.water.cap
    for(const m of ['blocked','dry']){
      for(let t=0;t<105;t++){
        step(m,t/20,0,0)
        if(bowl.visible){deform();record(m+(cap?'Cap':'Bed'),cap)}
      }
    }
  }
  for(const [name,m] of Object.entries(measures)){
    assert.ok(m.overlap===0&&m.nonPalm===0&&m.maxGap<.002,name+' bowl contact')
    if(m.minShellDistance!==undefined)assert.ok(m.minShellDistance>0,name+' shell clearance')
    if(name.startsWith('scoop'))assert.ok(m.lipBelowWater>0,name+' dip')
  }
  step('sow',3)
  assert.equal(bowl.position.y,.114)
  step('thanks',2,0,0)
  assert.ok(!bowl.visible)
}
const summary={spread,stats,measures}
if(legacy)return summary
if(baseline)summary.baseline=baseline
console.log(JSON.stringify(summary,(k,val)=>typeof val==='number'?Number.isFinite(val)?+val.toFixed(6):String(val):val))
}
for(const value of process.argv.slice(2).map(Number))await test(value,false)
// A4's original .235 grip, elbow roll, height and distance, on the
// same 108 samples. The selected A5 pose retains all 808 checks.
const baseline=await test(.235,false,null,true)
await test(SIDE,true,baseline)


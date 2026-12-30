// node elbow.mjs. Read CH05, write only Elbow/results.json. No GLB export.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as T from '../../../Game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../Game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
const url = path => new URL(path,import.meta.url)
const source='../CH05/CH05-fit.glb'
const data=fs.readFileSync(url(source))
assert.equal(data.length,413064)
const fit=JSON.parse(fs.readFileSync(url('../CH05/CH05-fit.json'),'utf8'))
const reference=JSON.parse(fs.readFileSync(url('../CH05/CH05-check.json'),'utf8'))
const pose=fit.poses.find(p=>p.name==='Bowl')
const {scene,animations}=await new GLTFLoader().parseAsync(
  data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
const V=()=>new T.Vector3(), Q=()=>new T.Quaternion()
const radians=d=>d*Math.PI/180
const point=b=>b.getWorldPosition(V()), orient=b=>b.getWorldQuaternion(Q()).normalize()
const mixer=new T.AnimationMixer(scene)
mixer.clipAction(T.AnimationClip.findByName(animations,pose.name)).play()
mixer.setTime(pose.time)
scene.updateMatrixWorld(true)
const arms=['L','R'].map((side,i)=>{
  const [arm,fore,hand,grip]=['Arm','Forearm','Hand','Grip'].map(n=>scene.getObjectByName(n+'_'+side))
  const [S,E,W,G]=[arm,fore,hand,grip].map(point)
  return {arm,fore,hand,grip,S,E,W,G,upper:orient(arm),palm:orient(hand),s:i?-1:1}
})
const heights=[.48,.50,.52]
// Same rest-coordinate filters and plane cuts as CH05/check_fit.mjs. Keep
// each edge once. Faces on both sides of a shared edge give the same cut.
const edgeSets={body:[],left:[],right:[],cuff:[],shoulder:[]}, verts=new Set()
scene.traverse(obj=>{
  if(!obj.isSkinnedMesh)return
  const {index,attributes:{position}}=obj.geometry
  const samples=Array.from({length:position.count},(_,i)=>{
    const v=V().fromBufferAttribute(position,i),x=Math.abs(v.x)
    const region=x<.14 && v.y>.38 && v.y<.54?'body':
      x>.21 && x<.335 && v.y>.54 && v.y<.67?(v.x>0?'left':'right'):null
    const seam=v.y>.54 && v.y<.67 ? (
       x>.285 && x<.35 ? 'cuff' : x>.06 && x<.14 ? 'shoulder' : null) : null
    return {obj,i,rest:v,region,seam}
  })
  const seen=new Set()
  for(let k=0;k<index.count;k++){
    const a=samples[index.getX(k)],b=samples[index.getX(k%3===2?k-2:k+1)]
    const id=Math.min(a.i,b.i)*position.count+Math.max(a.i,b.i)
    if(seen.has(id))continue
    seen.add(id)
    const d=a.rest.distanceTo(b.rest)
    if(a.seam && a.seam===b.seam && d>.008)edgeSets[a.seam].push([a,b])
    else if(!a.region || a.region!==b.region)continue
    if(a.region && a.region===b.region)edgeSets[a.region].push([a,b])
    verts.add(a); verts.add(b)
  }
})
const setWorld=(bone,q)=>bone.quaternion.copy(orient(bone.parent).invert().multiply(q))
function experiment(lockPalm){
  // With the palm fixed, the elbow lies on a circle normal to S-W. In
  // the relaxed control the original forearm and hand rotate together
  // about S-G. This second case can turn the palm away from the bowl.
  const arc=arms.map(a=>{
    const axis=(lockPalm?a.W:a.G).clone().sub(a.S).normalize()
    const center=a.S.clone().addScaledVector(axis,a.E.clone().sub(a.S).dot(axis))
    const radial=a.E.clone().sub(center),radius=radial.length()
    const outside=new T.Vector3(a.s,0,0).addScaledVector(axis,-a.s*axis.x).normalize()
    const angleDeg=a.s*Math.atan2(radial.clone().cross(outside).dot(axis),radial.dot(outside))*180/Math.PI
    const maxX=a.s*center.x+radius*Math.sqrt(1-axis.x**2)
    return {axis,center,radius,angleDeg,maxX}
  })
  let gripDrift=0,lengthDrift=0,palmTurnDeg=0
  function turn(deg){
    for(const [i,a] of arms.entries()){
      const q=Q().setFromAxisAngle(arc[i].axis,a.s*radians(deg))
      setWorld(a.arm,q.clone().multiply(a.upper))
      setWorld(a.hand,lockPalm?a.palm:q.multiply(a.palm))
    }
    scene.updateMatrixWorld(true)
    for(const a of arms){
      const [s,e,w,g]=[a.arm,a.fore,a.hand,a.grip].map(point)
      gripDrift=Math.max(gripDrift,g.distanceTo(a.G))
      lengthDrift=Math.max(lengthDrift,Math.abs(e.distanceTo(s)-a.E.distanceTo(a.S)),
        Math.abs(w.distanceTo(e)-a.W.distanceTo(a.E)),Math.abs(g.distanceTo(w)-a.G.distanceTo(a.W)))
      palmTurnDeg=Math.max(palmTurnDeg,orient(a.hand).angleTo(a.palm)*180/Math.PI)
    }
    for(const v of verts)v.live=v.obj.getVertexPosition(v.i,V()).applyMatrix4(v.obj.matrixWorld)
  }
  // Linear blend skinning under a single rotation gives each vertex
  // C + A cos(theta) + B sin(theta). Fit it from three actual poses.
  turn(0)
  for(const v of verts)v.u=v.live
  const deformation=edges=>{
    const ratios=edges.map(([a,b])=>a.live.distanceTo(b.live)/a.u.distanceTo(b.u)).sort((a,b)=>a-b)
    return {count:ratios.length,p05:ratios[Math.floor(ratios.length*.05)],p95:ratios[Math.floor(ratios.length*.95)]}
  }
  turn(180)
  for(const v of verts){
    v.c=v.u.clone().lerp(v.live,.5)
    v.a=v.u.clone().sub(v.c)
  }
  turn(90)
  const step=1
  for(const v of verts){
    v.b=v.live.clone().sub(v.c)
    // A point moves at most half a step times its greatest coordinate
    // speed. Include a small margin for floating point roundoff.
    v.err=radians(step/2)*Math.max(Math.hypot(v.a.x,v.b.x),Math.hypot(v.a.y,v.b.y))+1e-8
  }
  function measure(deg){
    turn(deg)
    const cos=Math.cos(radians(deg)),sin=Math.sin(radians(deg))
    for(const v of verts){
      const model=v.c.clone().addScaledVector(v.a,cos).addScaledVector(v.b,sin)
      assert.ok(model.distanceTo(v.live)<1e-8)
    }
    const rows=heights.map(y=>{
      const row={y}
      for(const [side,s] of [['left',1],['right',-1]]){
        let inner=Infinity,outer=-Infinity,upperInner=Infinity,lowerOuter=-Infinity
        let possibleMax=-Infinity
        for(const key of ['body',side]){
          const arm=key===side
          for(const [a,b] of edgeSets[key]){
            const pa=a.live,pb=b.live
            if(arm && Math.min(pa.y-a.err,pb.y-b.err)<=y && Math.max(pa.y+a.err,pb.y+b.err)>=y)
              possibleMax=Math.max(possibleMax,s*pa.x+a.err,s*pb.x+b.err)
            if((pa.y>y)===(pb.y>y))continue
            const x=s*(pa.x+(pb.x-pa.x)*(y-pa.y)/(pb.y-pa.y))
            if(arm)inner=Math.min(inner,x)
            else outer=Math.max(outer,x)
            // A crossing with both endpoints clear of the plane by their
            // travel bounds survives throughout this angular interval. The
            // interpolated x remains between its two moving endpoints.
            if(Math.abs(pa.y-y)<=a.err || Math.abs(pb.y-y)<=b.err)continue
            if(arm)upperInner=Math.min(upperInner,Math.max(s*pa.x+a.err,s*pb.x+b.err))
            else lowerOuter=Math.max(lowerOuter,Math.min(s*pa.x-a.err,s*pb.x-b.err))
          }
        }
        // In some relaxed poses the sleeve misses the low plane. If
        // no crossing is stable, bound every edge which could touch it.
        // A missing section cannot qualify as visible elbow clearance.
        assert.ok(Number.isFinite(lowerOuter))
        if (!Number.isFinite(upperInner))upperInner=possibleMax
        row[side]={gap:Number.isFinite(inner)?inner-outer:null,upper:upperInner-lowerOuter,bodyX:outer}
      }
      return row
    })
    const gaps=rows.flatMap(r=>[r.left.gap,r.right.gap])
    return {deg,elbowX:point(arms[0].fore).x,minimum:gaps.includes(null)?-Infinity:Math.min(...gaps),maximum:Math.max(...gaps),
      cuff:deformation(edgeSets.cuff),shoulder:deformation(edgeSets.shoulder),rows}
  }
  const scan=[]
  for(let d=-180;d<180;d+=step)scan.push(measure(d))
  const best=scan.reduce((a,b)=>a.minimum>b.minimum?a:b)
  const bounds=heights.map((y,i)=>{
    const cases=scan.flatMap(t=>[t.rows[i].left,t.rows[i].right])
    return {y,missing:cases.filter(c=>c.gap===null).length,maxSample:Math.max(...cases.map(c=>c.gap??-Infinity)),upperAllAngles:Math.max(...cases.map(c=>c.upper))}
  })
  const compare=[0,15,30,45,arc[0].angleDeg,best.deg].map(measure)
  const baseline=reference.poses.find(p=>p.name==='Bowl').forearmBodySections
  for(const [i,row] of compare[0].rows.entries())for(const key of ['left','right'])
    assert.ok(Math.abs(row[key].gap-baseline[i][key].frontGapH)<1e-7)
  assert.ok(gripDrift<1e-7 && lengthDrift<1e-7 && (!lockPalm || palmTurnDeg<.00001),
    JSON.stringify({gripDrift,lengthDrift,palmTurnDeg,bounds}))
  return {lockPalm,step,gripDrift,lengthDrift,palmTurnDeg,arc,bounds,compare}
}
const report={source,bytes:data.length,three:T.REVISION,clip:pose.name,time:pose.time,
  unit:'H',goal:.12,restInBowl:arms.map(({S,E,W,G})=>({S,E,W,G})),
  fixed:experiment(true),relaxed:experiment(false)}
fs.writeFileSync(url('results.json'),JSON.stringify(report,(_,v)=>typeof v==='number'?+v.toPrecision(9):v,2)+'\n')
for(const result of [report.fixed,report.relaxed]){
  const {lockPalm,gripDrift,lengthDrift,palmTurnDeg,bounds}=result
  console.log({lockPalm,gripDrift,lengthDrift,palmTurnDeg,bounds})
  console.table(result.compare.map(({deg,minimum,maximum,shoulder,cuff})=>
    [deg,minimum,maximum,shoulder.p05,shoulder.p95,cuff.p05,cuff.p95].map(x=>+x.toFixed(5))))
}

// Run "node check_fit.mjs" after "fit_ch05.py -- fit". Uses the project's
// actual three.js loader. No browser, network, image or prop is required.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from '../../../Game/node_modules/three/build/three.module.js'
import { GLTFLoader } from '../../../Game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'

const here = name => new URL(name, import.meta.url)
const fit = JSON.parse(fs.readFileSync(here('CH05-fit.json'), 'utf8'))
const b = fs.readFileSync(here(fit.output))
const {scene, animations} = await new GLTFLoader().parseAsync(
  b.buffer.slice(b.byteOffset, b.byteOffset+b.byteLength), '')
const vec = a => new T.Vector3(...a)
const num = n => +n.toFixed(9)
const arr = v => v.toArray().map(num)
const meshes = []
scene.traverse(obj => { if (obj.isSkinnedMesh) meshes.push(obj) })
const triangles = meshes.reduce((n,m) => n+m.geometry.index.count/3,0)
const joints = meshes[0].skeleton.bones.length
const materials = new Set(meshes.map(o => o.material.name)).size
const vertices = meshes.reduce((n,m) => n+m.geometry.attributes.position.count,0)
assert.equal(triangles,fit.glb.triangles)
assert.ok(triangles>=8000 && triangles<=12000)
assert.equal(materials,fit.glb.materials)
assert.equal(joints,fit.glb.joints)
assert.equal(animations.length,fit.poses.length)

// Track the same vertex samples in all poses. Identify sleeve and braid
// vertices in bind pose, excluding the neck, scalp, skirt and waist belt.
const parts = {braid:[],sleeve:[],legs:[]}
const edges = []
for (const obj of meshes) {
  const {index,attributes:{position}} = obj.geometry
  const rest = Array.from({length:position.count}, (_,i) =>
    new T.Vector3().fromBufferAttribute(position,i))
  const key = obj.material.name.replace(/^CH05_/,'')
  const refs = rest.map((v,i) => {
    const tag = {i,rest:v,p:new T.Vector3()}
    const x = Math.abs(v.x)
    if ((key==='Ribbon'||key==='Hair') && x>.16 && v.z<-.08 && v.y<.79)
      parts.braid.push(tag)
    if ((key==='Smock'||key==='Apron') && x>.13 && v.y>.54 && v.y<.68)
      parts.sleeve.push(tag)
    if (key==='Trousers' && v.y>.17 && v.y<.33) parts.legs.push(tag)
    return tag
  })
  if (key==='Smock') {
    const seen = new Set()
    for (let k=0; k<index.count; k++) {
      const a=index.getX(k), b=index.getX(k%3===2?k-2:k+1)
      const id=Math.min(a,b)*position.count+Math.max(a,b)
      const d=rest[a].distanceTo(rest[b])
      if (!seen.has(id) && d>.008 && [a,b].every(i=>Math.abs(rest[i].x)>.13 && rest[i].y>.54)) {
        edges.push([refs[a],refs[b],d])
        seen.add(id)
      }
    }
  }
  obj.userData.samples=refs
}
function sample() {
  scene.updateMatrixWorld(true)
  const bounds = new T.Box3()
  for (const obj of meshes) {
    obj.skeleton.update()
    for (const {i,p} of obj.userData.samples) {
      obj.getVertexPosition(i,p).applyMatrix4(obj.matrixWorld)
      bounds.expandByPoint(p)
    }
  }
  assert.ok(Math.abs(bounds.min.y)<.00001 && Math.abs(bounds.max.y-1.02)<.00001)
  let minSq=Infinity
  for (const a of parts.braid)
    for (const b of parts.sleeve)
      minSq=Math.min(minSq, a.p.distanceToSquared(b.p))
  const stretch=edges.map(([a,b,d]) => a.p.distanceTo(b.p)/d).sort((a,b)=>a-b)
  return {boundsH:[arr(bounds.min),arr(bounds.max)],braidSleeveMinH:num(Math.sqrt(minSq)),
    sleeveEdgeRatioP95:num(stretch[Math.floor(stretch.length*.95)]),
    sleeveEdgeRatioMax:num(stretch.at(-1))}
}
// Section 11.2 specifies a visible gap between the body and forearm for
// Bowl. Check edge crossings at waist level in orthographic front view.
function waist(y) {
  const body=[], left=[], right=[]
  for (const obj of meshes) {
    const index=obj.geometry.index, pts=obj.userData.samples
    for (let i=0; i<index.count; i++) {
      const a=pts[index.getX(i)], b=pts[index.getX(i%3===2?i-2:i+1)]
      if ((a.p.y>y)===(b.p.y>y)) continue
      const q=a.p.clone().lerp(b.p,(y-a.p.y)/(b.p.y-a.p.y))
      const ends=[a.rest,b.rest]
      if (ends.every(v=>Math.abs(v.x)<.14 && v.y>.38 && v.y<.54)) body.push(q)
      if (ends.every(v=>Math.abs(v.x)>.21 && Math.abs(v.x)<.335 && v.y>.54 && v.y<.67))
        (a.rest.x>0 ? left : right).push(q)
    }
  }
  function gaps(arm,s) {
    assert.ok(arm.length && body.length)
    let nearest=Infinity
    for (const a of arm) for (const t of body) nearest=Math.min(nearest,a.distanceTo(t))
    const front=Math.min(...arm.map(v=>s*v.x))-Math.max(...body.map(v=>s*v.x))
    return {frontGapH:num(front),nearestSectionPointsH:num(nearest),armSamples:arm.length}
  }
  return {y,bodySamples:body.length,left:gaps(left,1),right:gaps(right,-1)}
}
const rest=sample()
rest.frontBraidSleeveYGapH=num(Math.min(...parts.braid.map(v=>v.p.y))-Math.max(...parts.sleeve.map(v=>v.p.y)))
rest.frontLegXGapH=num(Math.min(...parts.legs.filter(v=>v.p.x>0).map(v=>v.p.x))
  -Math.max(...parts.legs.filter(v=>v.p.x<0).map(v=>v.p.x)))
const poses=[]
for (const pose of fit.poses) {
  const clip=T.AnimationClip.findByName(animations,pose.name)
  assert.equal(clip.duration,1)
  const mixer=new T.AnimationMixer(scene)
  mixer.clipAction(clip).play()
  mixer.setTime(pose.time)
  const result={name:clip.name,seconds:clip.duration,time:pose.time, ...sample()}
  if (pose.name==='Bowl') result.forearmBodySections=[.48,.50,.52].map(waist)
  for (const side of ['left','right']) {
    const grip=scene.getObjectByName(fit.bones[side]).getWorldPosition(new T.Vector3())
    const target=vec(pose[side])
    if (pose.name==='Basket') {
      const rim=vec(side==='left'?pose.localLeft:pose.localRight)
      assert.ok(Math.abs(Math.hypot(rim.x,rim.z)-pose.diameter/2)<1e-7)
      rim.applyAxisAngle(new T.Vector3(1,0,0),pose.rotationX).add(vec(pose.center))
      assert.ok(rim.distanceTo(target)<1e-7)
    }
    result[side]={target:arr(target),measured:arr(grip),errorH:num(target.distanceTo(grip))}
    assert.ok(result[side].errorH<.02)
  }
  poses.push(result)
  mixer.stopAllAction()
}
const data={source:fit.output,bytes:b.byteLength,threeRevision:T.REVISION,
  triangles,joints,materials,verticesIncludingMaterialSeams:vertices,rest,poses,
  sampling:{braid:parts.braid.length,sleeve:parts.sleeve.length,legs:parts.legs.length,
    longSleeveEdges:edges.length},
  method:'按 Three.js 蒙皮结果取样。发辫与袖子的间隔为采样顶点对的最短距离，正视留白取投影范围之差。袖边长度比以 T 姿中长度超过 0.008 H 的罩衫袖面边为样本。握点为骨节点相对目标的距离，未计算道具表面穿插。',
  bowlGap:'按《10》试验端碗时前臂与躯干之间留 0.12 H。三个腰部平面与前臂及躯干的网格边相交取样，frontGapH 为正视横向留白，负数表示投影重合，nearestSectionPointsH 为截面取样点间的最短距离。此样件未达到留白目标。'}
fs.writeFileSync(here('CH05-check.json'),JSON.stringify(data,null,2)+'\n')
console.log(JSON.stringify({triangles,joints,materials,rest,poses}))

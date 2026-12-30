// Run node adultCheck.mjs [CH02 CH03 CH04 CH06]. Read-only GLB inputs.
// The Three.js loader evaluates the actual skin. JPEG dimensions and the
// material link are checked separately without a browser image decoder.
import * as T from '../../../Game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../Game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const numbers=v=>v.toArray().map(n=>+n.toFixed(7))
const round=x=>+x.toFixed(8)
const roles=['CH02','CH03','CH04','CH06']
const wanted=process.argv.slice(2)
const names=['Pelvis','Spine','Head',...['L','R'].flatMap(s=>['Arm','Forearm','Hand','Grip','Thigh','Shin','Foot'].map(n=>n+'_'+s))]
const eps=1e-5

function jpegSize(bytes){
  assert.equal(bytes.readUInt16BE(0),0xffd8)
  for(let j=2;j+8<bytes.length;){
    assert.equal(bytes[j],255)
    const marker=bytes[j+1]
    if([0xc0,0xc1,0xc2].includes(marker))return [bytes.readUInt16BE(j+7),bytes.readUInt16BE(j+5)]
    assert.notEqual(marker,0xda)
    const n=bytes.readUInt16BE(j+2)
    assert.ok(n>1)
    j+=2+n
  }
  throw Error('JPEG size marker missing')
}

async function check(id){
  assert.ok(roles.includes(id))
  const dir=new URL('./'+id+'/',import.meta.url)
  const file=s=>new URL(id+'-'+s,dir)
  const fit=JSON.parse(fs.readFileSync(file('fit.json'),'utf8'))
  const origin=JSON.parse(fs.readFileSync(new URL('origin.json',dir),'utf8').replace(/^\uFEFF/,''))
  const b=fs.readFileSync(file('fit.glb'))
  assert.equal(hash(b),fit.glb.sha256)
  assert.equal(hash(fs.readFileSync(file('raw.glb'))),origin.rawMetadata.sha256)
  assert.equal(fit.rawSHA256,origin.rawMetadata.sha256)
  assert.equal(b.readUInt32LE(8),b.length)
  const end=20+b.readUInt32LE(12)
  const data=JSON.parse(b.subarray(20,end).toString())
  const albedo=data.materials[0].pbrMetallicRoughness
  const image=data.images[data.textures[albedo.baseColorTexture.index].source]
  assert.equal(image.mimeType,'image/jpeg')
  const view=data.bufferViews[image.bufferView]
  const start=end+8+(view.byteOffset||0)
  const jpeg=b.subarray(start,start+view.byteLength)
  const size=jpegSize(jpeg)
  assert.deepEqual(size,[1024,1024])
  // Strip only the image link in a private copy for the Node environment.
  delete albedo.baseColorTexture
  const copy=Buffer.from(b)
  copy.fill(32,20,end)
  const json=JSON.stringify(data)
  assert.ok(Buffer.byteLength(json)<=end-20)
  copy.write(json,20)
  const {scene,animations}=await new GLTFLoader().parseAsync(copy.buffer.slice(copy.byteOffset,copy.byteOffset+copy.length),'')
  const meshes=[]
  scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)})
  assert.equal(meshes.length,1)
  const mesh=meshes[0],bones=mesh.skeleton.bones,g=mesh.geometry
  assert.deepEqual(bones.map(b=>b.name).sort(),names.slice().sort())
  assert.equal(g.index.count/3,fit.glb.triangles)
  assert.ok(fit.glb.triangles>=8000&&fit.glb.triangles<=9000)
  assert.equal(data.materials.length,1)
  assert.ok(g.attributes.uv && g.attributes.normal && g.attributes.skinWeight)
  const {position,skinIndex,skinWeight}=g.attributes
  let maxWeightError=0,unused=0
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
  for(let i=0;i<position.count;i++){
    let sum=0
    for(let j=0;j<4;j++){
      const w=skinWeight.getComponent(i,j),index=skinIndex.getComponent(i,j)
      assert.ok(w>=0&&w<=1&&index>=0&&index<17)
      sum+=w
    }
    if(sum===0)unused++
    maxWeightError=Math.max(maxWeightError,Math.abs(sum-1))
  }
  assert.equal(unused,0)
  assert.ok(maxWeightError<eps)
  const point=name=>scene.getObjectByName(name).getWorldPosition(new T.Vector3())
  const verts=Array.from({length:position.count},()=>new T.Vector3())
  const sample=()=>{
    scene.updateMatrixWorld(true)
    mesh.skeleton.update()
    const box=new T.Box3()
    verts.forEach((v,i)=>box.expandByPoint(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld)))
    return box
  }
  const rest=sample()
  const footY=side=>Math.min(...verts.filter(p=>p.x*side>0).map(p=>p.y))
  const soles={left:footY(1),right:footY(-1)}
  assert.ok(Math.abs(soles.left)<eps&&Math.abs(soles.right)<eps)
  assert.ok(Math.abs(rest.max.y-fit.height.hatTarget)<eps)
  assert.ok(point('Grip_L').x>0&&point('Grip_R').x<0)
  const edges=[]
  for(let i=0;i<g.index.count;i++){
    const a=verts[g.index.getX(i)],b=verts[g.index.getX(i%3===2?i-2:i+1)]
    const length=a.distanceTo(b)
    if(length>.01)edges.push([a,b,length])
  }
  const clips=[]
  const mixer=new T.AnimationMixer(scene)
  for(const spec of fit.poses){
    const clip=T.AnimationClip.findByName(animations,spec.name)
    assert.ok(clip && Math.abs(clip.duration-spec.duration)<eps)
    const action=mixer.clipAction(clip)
    action.setLoop(T.LoopOnce,1)
    action.clampWhenFinished=true
    action.play()
    let maxGripError=0,minY=1,maxY=-1,worstRatio=0,maxSoleError=0
    const frames=[]
    for(let f=0;f<=spec.duration*24;f++){
      mixer.setTime(f/24)
      const bounds=sample()
      assert.ok(bounds.min.toArray().concat(bounds.max.toArray()).every(Number.isFinite))
      minY=Math.min(minY,bounds.min.y)
      maxY=Math.max(maxY,bounds.max.y)
      maxSoleError=Math.max(maxSoleError,Math.abs(bounds.min.y))
      for(const [a,b,base] of edges)worstRatio=Math.max(worstRatio,a.distanceTo(b)/base)
      const marker=spec.frames.find(it=>it.frame===f)
      if(marker){
        const grips={}
        for(const side of ['L','R']){
          const p=point('Grip_'+side)
          maxGripError=Math.max(maxGripError,p.distanceTo(new T.Vector3(...marker.targets[side])))
          grips[side]=numbers(p)
        }
        frames.push({frame:f,grips,leftSole:round(footY(1)),rightSole:round(footY(-1))})
      }
    }
    mixer.stopAllAction()
    clips.push({name:spec.name,duration:clip.duration,frameCount:spec.duration*24+1,maxGripError:round(maxGripError),
      boundsY:[round(minY),round(maxY)],maxSoleError:round(maxSoleError),maxEdgeStretchAbove01H:round(worstRatio),frames})
  }
  const report={id,source:fit.source,sha256:fit.glb.sha256,renderer:'Three.js r'+T.REVISION,
    triangles:fit.glb.triangles,vertices:position.count,bones:bones.map(b=>b.name),joints:bones.length,materials:data.materials.length,
    albedo:{size,bytes:jpeg.length,mimeType:image.mimeType},maxWeightError:round(maxWeightError),unweighted:unused,
    tPose:{minXYZ:numbers(rest.min),maxXYZ:numbers(rest.max),sizeXYZ:numbers(rest.getSize(new T.Vector3())),soles},
    clips,notes:'每秒 24 步，含两端。核对实际 GLB 蒙皮与骨骼握点，未装配道具。贴图单验内嵌引用和尺寸，浏览器成像另验。'}
  fs.writeFileSync(file('check.json'),JSON.stringify(report,null,2)+'\n')
  console.log(id,report.triangles,'triangles',report.joints,'bones',clips.map(c=>[c.name,c.maxGripError,c.maxSoleError,c.maxEdgeStretchAbove01H]))
  for(const c of clips){
    assert.ok(c.maxGripError<eps,id+' '+c.name+' grip drift')
    assert.ok(c.maxSoleError<.01,id+' '+c.name+' support drift')
  }
}
for(const id of wanted.length?wanted:roles)await check(id)


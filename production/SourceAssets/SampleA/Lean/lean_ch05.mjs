// Node 24, no packages. Run node lean_ch05.mjs after a fresh CH05-fit.glb export.
// Only the two sibling output files are written. Importing this module has no side effects.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';

const source = new URL('../CH05/CH05-fit.glb', import.meta.url);
const target = new URL('CH05-lean.glb', import.meta.url);
const stats = new URL('CH05-lean.json', import.meta.url);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const align = length => (length + 3) & ~3;
const stride = a => ({VEC3:3,VEC4:4,SCALAR:1,MAT4:16})[a.type]
                  * ({5121:1,5123:2,5125:4,5126:4})[a.componentType];
const attrNames = ['POSITION','NORMAL','JOINTS_0','WEIGHTS_0'];

function readGlb(bytes) {
  assert.equal(bytes.toString('ascii',0,4),'glTF');
  assert.equal(bytes.readUInt32LE(4),2);
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  assert.equal(bytes.toString('ascii',16,20),'JSON');
  const end = 20+bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.toString('utf8',20,end));
  assert.equal(bytes.toString('ascii',end+4,end+8),'BIN\0');
  const bin = bytes.subarray(end+8);
  assert.equal(bytes.readUInt32LE(end),bin.length);
  assert.equal(doc.buffers.length,1);
  assert.equal(align(doc.buffers[0].byteLength),bin.length);
  // This is a Blender export, with no sparse/interleaved or compressed streams.
  function data(id) {
    const a = doc.accessors[id];
    const v = doc.bufferViews[a.bufferView];
    assert(v.buffer===0 && !a.sparse && !v.byteStride && !v.extensions);
    const start = (v.byteOffset??0) + (a.byteOffset??0);
    const length = stride(a)*a.count;
    assert(length>0 && start+length<=bin.length && (a.byteOffset??0)+length<=v.byteLength);
    return bin.subarray(start,start+length);
  }
  return {doc,data};
}

function writeGlb(doc, bin) {
  const json = Buffer.from(JSON.stringify(doc));
  const end = 20+align(json.length);
  const out = Buffer.alloc(end+8+bin.length);
  out.write('glTF');
  out.writeUInt32LE(2,4);
  out.writeUInt32LE(out.length,8);
  out.writeUInt32LE(end-20,12);
  out.write('JSON',16);
  json.copy(out,20);
  out.fill(32,20+json.length,end);
  out.writeUInt32LE(bin.length,end);
  out.write('BIN\0',end+4);
  bin.copy(out,end+8);
  return out;
}

function reflectance(material) {
  const m = structuredClone(material);
  delete m.name;
  delete m.pbrMetallicRoughness.baseColorFactor;
  return m;
}

function split(d) {
  const parts = d.meshes[0].primitives;
  const eye = p => d.materials[p.material].name==='CH05_Eyes';
  assert.equal(parts.filter(eye).length,1);
  return {body:parts.filter(p=>!eye(p)),eyes:parts.find(eye)};
}

function encode(input) {
  const {doc:d,data} = input;
  assert(!d.extensionsUsed && !d.textures && !d.images && d.meshes.length===1);
  assert.equal(d.materials.length,9);
  const {body,eyes} = split(d);
  assert.equal(body.length,8);
  const out = structuredClone(d);
  out.accessors = [];
  out.bufferViews = [];
  const chunks = [];
  let size = 0;
  function push(template, bytes, target) {
    const id = out.accessors.length;
    const {byteOffset,bufferView,...desc} = template;
    assert.equal(bytes.length,stride(desc)*desc.count);
    out.accessors.push({...desc,bufferView:id});
    out.bufferViews.push({buffer:0,byteOffset:size,byteLength:bytes.length,target});
    chunks.push(bytes, Buffer.alloc(align(bytes.length)-bytes.length));
    size += align(bytes.length);
    return id;
  }
  const copies = new Map();
  function copy(id) {
    const a = d.accessors[id];
    if (!copies.has(id)) copies.set(id,push(a,data(id),d.bufferViews[a.bufferView].target));
    return copies.get(id);
  }
  const clay = reflectance(d.materials[body[0].material]);
  const regions = [];
  let count=0, corners=0;
  for (const p of [...body,eyes]) {
    assert.deepEqual(Object.keys(p).sort(),['attributes','indices','material']);
    assert.deepEqual(Object.keys(p.attributes).sort(),[...attrNames].sort());
    const ia = d.accessors[p.indices];
    assert(ia.type==='SCALAR' && ia.componentType===5123 && ia.count%3===0);
    if (p===eyes) continue;
    const material = d.materials[p.material];
    assert.deepEqual(reflectance(material),clay);
    const [r,g,b,alpha] = material.pbrMetallicRoughness.baseColorFactor;
    assert.equal(alpha,1);
    const vertices = d.accessors[p.attributes.POSITION].count;
    regions.push({name:material.name,firstVertex:count,vertices,firstIndex:corners,
                  triangles:ia.count/3,linearRGB:[r,g,b]});
    count+=vertices;
    corners+=ia.count;
  }
  assert(count<65535);
  const attrs = {};
  for (const key of attrNames) {
    const streams = body.map(p=>p.attributes[key]);
    const first = d.accessors[streams[0]];
    const merged = {...first,count};
    streams.forEach((id,i)=>{
      const a = d.accessors[id];
      assert(a.count===regions[i].vertices && a.componentType===first.componentType
          && a.type===first.type && a.normalized===first.normalized);
    });
    if (key==='POSITION') {
      merged.min=[0,1,2].map(j=>Math.min(...streams.map(id=>d.accessors[id].min[j])));
      merged.max=[0,1,2].map(j=>Math.max(...streams.map(id=>d.accessors[id].max[j])));
    }
    attrs[key]=push(merged,Buffer.concat(streams.map(data)),34962);
  }
  // glTF baseColorFactor is already linear. Never apply an sRGB transfer function.
  const colors=Buffer.alloc(12*count);
  const indices=Buffer.alloc(2*corners);
  body.forEach((p,i)=>{
    const r=regions[i];
    const triplet=Buffer.alloc(12);
    r.linearRGB.forEach((v,k)=>triplet.writeFloatLE(v,4*k));
    colors.fill(triplet,12*r.firstVertex,12*(r.firstVertex+r.vertices));
    const old=data(p.indices);
    for(let k=0;k<old.length;k+=2) {
      const v=old.readUInt16LE(k);
      assert(v<r.vertices);
      indices.writeUInt16LE(v+r.firstVertex,2*r.firstIndex+k);
    }
  });
  attrs.COLOR_0=push({type:'VEC3',componentType:5126,count},colors,34962);
  const index=push({type:'SCALAR',componentType:5123,count:corners},indices,34963);
  out.materials=[
    {name:'CH05_Clay',...clay,extras:{regions}},
    d.materials[eyes.material]
  ];
  out.meshes[0].primitives=[
    {attributes:attrs,indices:index,material:0},
    {attributes:Object.fromEntries(attrNames.map(k=>[k,copy(eyes.attributes[k])])),
     indices:copy(eyes.indices),material:1}
  ];
  for (const skin of out.skins) skin.inverseBindMatrices=copy(skin.inverseBindMatrices);
  for (const clip of out.animations) for (const s of clip.samplers) {
    s.input=copy(s.input);
    s.output=copy(s.output);
  }
  out.buffers=[{byteLength:size}];
  return writeGlb(out,Buffer.concat(chunks));
}

// Independently unpack the result and compare each material range to its input.
function verify(src,dst) {
  const d=src.doc, o=dst.doc;
  const {body,eyes}=split(d);
  const [clay,eye]=o.meshes[0].primitives;
  assert.equal(o.meshes[0].primitives.length,2);
  assert.equal(o.materials.length,2);
  assert.equal(o.meshes[0].name,d.meshes[0].name);
  assert.deepEqual(o.nodes,d.nodes);
  assert.deepEqual(o.scenes,d.scenes);
  assert.deepEqual(o.materials[eye.material],d.materials[eyes.material]);
  assert.deepEqual(o.materials[clay.material].pbrMetallicRoughness.baseColorFactor??[1,1,1,1],[1,1,1,1]);
  const color=dst.data(clay.attributes.COLOR_0);
  let vertex=0, corner=0, maxError=0;
  for (const p of body) {
    const matte=reflectance(o.materials[clay.material]);
    delete matte.extras;
    assert.deepEqual(matte,reflectance(d.materials[p.material]));
    const rgb=d.materials[p.material].pbrMetallicRoughness.baseColorFactor;
    const n=d.accessors[p.attributes.POSITION].count;
    for (const key of attrNames) {
      const expected=src.data(p.attributes[key]);
      const offset=vertex*stride(d.accessors[p.attributes[key]]);
      const actual=dst.data(clay.attributes[key]).subarray(offset,offset+expected.length);
      assert(actual.equals(expected),key+' differs');
    }
    for(let i=0;i<n;i++) for(let k=0;k<3;k++) {
      const v=color.readFloatLE((vertex+i)*12+k*4);
      assert.equal(v,Math.fround(rgb[k]));
      maxError=Math.max(maxError,Math.abs(v-rgb[k]));
    }
    const before=src.data(p.indices), after=dst.data(clay.indices);
    for(let j=0;j<before.length;j+=2) assert.equal(after.readUInt16LE(corner*2+j)-vertex,before.readUInt16LE(j));
    vertex+=n;
    corner+=before.length/2;
  }
  assert.equal(corner,o.accessors[clay.indices].count);
  assert.equal(vertex,o.accessors[clay.attributes.COLOR_0].count);
  function identical(a,b) {
    const {bufferView:va,byteOffset:oa,...before}=d.accessors[a];
    const {bufferView:vb,byteOffset:ob,...after}=o.accessors[b];
    assert.deepEqual(before,after);
    assert(src.data(a).equals(dst.data(b)));
    return a;
  }
  for (const key of attrNames) identical(eyes.attributes[key],eye.attributes[key]);
  identical(eyes.indices,eye.indices);
  const skins=structuredClone(o.skins);
  skins.forEach((skin,i)=>{
    skin.inverseBindMatrices=identical(d.skins[i].inverseBindMatrices,skin.inverseBindMatrices);
  });
  assert.deepEqual(skins,d.skins);
  const animations=structuredClone(o.animations);
  animations.forEach((clip,i)=>clip.samplers.forEach((s,j)=>{
    const srcSampler=d.animations[i].samplers[j];
    s.input=identical(srcSampler.input,s.input);
    s.output=identical(srcSampler.output,s.output);
  }));
  assert.deepEqual(animations,d.animations);
  return {linearRgbVertices:vertex,maxAbsLinearRgbError:maxError,comparedIndices:corner+d.accessors[eyes.indices].count,
    exactVertexStreams:attrNames,eyeMaterialAndStreamsExact:true,rigAndInverseBindsExact:true,
    animationChannelsAndKeyframesExact:true,nodesAndSceneExact:true};
}

function summary(bytes,d) {
  const parts=d.meshes[0].primitives;
  return {sha256:hash(bytes),bytes:bytes.length,gzip9Bytes:gzipSync(bytes,{level:9}).length,
    vertices:parts.reduce((n,p)=>n+d.accessors[p.attributes.POSITION].count,0),
    triangles:parts.reduce((n,p)=>n+d.accessors[p.indices].count/3,0),
    materials:d.materials.length,primitives:parts.length,
    projectedSixCharactersMainPass:6*parts.length};
}

export function convert(sourceBytes) {
  const input=readGlb(sourceBytes);
  const bytes=encode(input);
  const result=readGlb(bytes);
  const checks=verify(input,result);
  const report={
    asset:'CH05',revision:'Sample A · Lean 1',sourceFile:'../CH05/CH05-fit.glb',targetFile:'CH05-lean.glb',
    source:summary(sourceBytes,input.doc),target:summary(bytes,result.doc),
    method:'按原材质范围连续拼接八组顶点与三角形，索引加顶点偏移。保持色缝，直接写入线性 RGB 浮点数，眼睛单独保留。',
    scope:'六人绘制次数按六个同结构实例的一次主视渲染估算，不含道具、阴影或其他场景物件。gzip 为单文件压缩对照。',
    mesh:result.doc.meshes[0].name,nodes:result.doc.nodes.map(n=>n.name),joints:result.doc.skins[0].joints.length,
    clips:result.doc.animations.map(a=>({name:a.name,channels:a.channels.length})),
    materials:result.doc.materials,checks
  };
  return {bytes,report};
}

// Optional runtime test with the project's local Three.js installation.
// Run node lean_ch05.mjs --three to include posed vertex comparisons in the report.
async function testThree(sourceBytes, leanBytes) {
  const T=await import('../../../Game/node_modules/three/build/three.module.js');
  const {GLTFLoader}=await import('../../../Game/node_modules/three/examples/jsm/loaders/GLTFLoader.js');
  async function load(bytes) {
    const b=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
    const g=await new GLTFLoader().parseAsync(b,'');
    const parts=new Map();
    g.scene.traverse(o=>{if(o.isSkinnedMesh) parts.set(o.material.name,o)});
    const mixer=new T.AnimationMixer(g.scene);
    return {...g,parts,mixer};
  }
  const a=await load(sourceBytes), b=await load(leanBytes);
  assert.equal(a.parts.size,9);
  assert.equal(b.parts.size,2);
  const clay=b.parts.get('CH05_Clay');
  assert(clay.material.vertexColors);
  assert.equal(clay.material.color.getHex(),0xffffff);
  const groups=clay.material.userData.regions.map(r=>[a.parts.get(r.name),clay,r.firstVertex]);
  groups.push([a.parts.get('CH05_Eyes'),b.parts.get('CH05_Eyes'),0]);
  const x=new T.Vector3(), y=new T.Vector3();
  const results=[];
  for (const i of [-1,...a.animations.keys()]) {
    for(const g of [a,b]) {
      g.mixer.stopAllAction();
      if(i>=0) {
        g.mixer.clipAction(g.animations[i]).play();
        g.mixer.update(g.animations[i].duration*.5);
      }
      g.scene.updateMatrixWorld(true);
    }
    let maxError=0,vertices=0;
    for(const [from,to,start] of groups) {
      assert.equal(from.material.roughness,to.material.roughness);
      for(let j=0;j<from.geometry.attributes.position.count;j++) {
        from.getVertexPosition(j,x).applyMatrix4(from.matrixWorld);
        to.getVertexPosition(start+j,y).applyMatrix4(to.matrixWorld);
        maxError=Math.max(maxError,x.distanceTo(y));
        vertices++;
      }
    }
    assert.equal(maxError,0);
    results.push({pose:i<0?'Rest':a.animations[i].name,vertices,maxWorldDistanceH:maxError});
  }
  return {revision:T.REVISION,check:'加载原版和合并版，在静止和各片段中点逐顶点对照蒙皮后世界坐标。',results};
}

if (import.meta.main) {
  const input=readFileSync(source);
  const {bytes,report}=convert(input);
  if (process.argv.includes('--three')) {
    report.three=await testThree(input,bytes);
    console.log(report.three);
  }
  assert(input.equals(readFileSync(source)),'CH05-fit.glb changed during conversion. Run again.');
  writeFileSync(target,bytes);
  assert(readFileSync(target).equals(bytes));
  writeFileSync(stats,JSON.stringify(report,null,2)+'\n');
  console.log(report.source,report.target,report.checks);
}

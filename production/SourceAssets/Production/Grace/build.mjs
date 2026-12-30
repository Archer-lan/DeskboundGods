import fs from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const req=createRequire(resolve('../../../Game/Prayer/package.json')),es=req('esbuild')
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
const out='../../../Builds/',root=out+'Production/Grace/',archive=out+'神明的桌面-空碟-RC43.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Wishlight'})
let g=read(archive)
const source=h(g)
assert.equal(source,'c229e1763d60d0ad5fd390278f74b787330d5e631d1dcfafa54e5e5a646fd083')
const assets=s=>Array.from(s.matchAll(/<script [^>]*type="application\/json">([\s\S]*?)<\/script>/g),m=>h(m[1]))
const original=assets(g)
assert.equal(original.length,4)
const transform=s=>{
 const m=es.transformSync(s,{minify:true,legalComments:'inline',charset:'utf8',target:'es2022'})
 assert.equal(m.warnings.length,0)
 return m.code.trimEnd()
}
const patch=(a,b)=>{
 assert.equal(g.split(a).length,2,a)
 g=g.replace(a,()=>b)
}
const tools=transform('const sharedGrace='+read('prayer.inc')+';const rimFlecks='+read('stars.inc'))
patch('function $5(n,e,t){',tools+'function $5(n,e,t){')
patch('Vt(n,e,r,"walk",TC[e])','Vt(n,e,r,"walk",sharedGrace.stride(n,e,t))')
patch('let M=gi(u,y.pose);nt(g.root,y.pose,M,y.pose.angle)', 'if(g.id==="child")sharedGrace.face(g.track,y.pose,sharedGrace.age(u,f.time));let M=gi(u,y.pose);nt(g.root,y.pose,M,y.pose.angle)')
patch('const r=N(),s=wr(-1.66,-3.6,.51,9.1*r,5,34);if(!v()){t.take(s);return}const f=wr(-1.17,-2.66,.59,4.63*r,9,22,31),g=Math.hypot(o.x+1.2,o.z+2.245),h=1-cl(g,.06,2.36),p=Zg(s,f,h);',`
  const s=wr(-1.66,-3.6,.51,9.1*N(),5,34),p=sharedGrace.portrait(o,t.camera.aspect,!v(),sharedGrace.age(e,c.time),l);
  if(!v()){t.take(p);return}
`)
// Suppress the invocation-time line for this cinematic only. Ordinary
// altar replays and all other requests retain the existing flow.
patch('function ce(e,t,r){if(A.follow', 'let saidAt=-1,untilLine=-1;function ce(e,t,r){if(A.follow')
patch('O=-1),se(e,t,r);let i=t.time;', 'O=-1,saidAt=untilLine=-1),se(e,t,r);let i=t.time;')
patch('u&&k(r==="listen"&&o.prayer===1?"「要是有一口能分给大家就好了。」":u[1],i,"prayer"+o.prayer)','u&&(r!=="listen"||o.prayer!==1)&&k(u[1],i,"prayer"+o.prayer)')
patch('let n=i-P,s=K&&w&&!g.active&&!!Z&&n>=0&&n<3.9',`
 if(r==="listen"&&saidAt!==e.replay&&sharedGrace.age(e,i)>=.085&&!g.active){
    saidAt=e.replay;k("「要是有一口能分给大家就好了。」",i,"prayer1");untilLine=P
 }
 let duration=P===untilLine?Math.min(3.9,6.32-(P-saidAt/20)):3.9
 let n=i-P,s=K&&w&&!g.active&&!!Z&&n>=0&&n<duration`)
patch('(3.9-n)/.65','(duration-n)/.65')
// Preserve the existing draw count, foreground depth and occlusion around faces.
patch('return{time:t,active:i,stopped:r,seated:s,replay:c,thanks:h','return{time:t,active:i,stopped:r,seated:s,replay:c,bless:sharedGrace.age(n,t),thanks:h')
patch('smoothstep(4.,31.,-eye.z),light.y);','smoothstep(4.,31.,-eye.z),min(light.y,1.));')
patch('vec2(1.,.88+.38*light.y);','vec2(1.,.88+.38*min(light.y,1.));')
patch('float alpha=intensity.x*(.22*falloff+.92*seed);',`float alpha=intensity.x*(.22*falloff+.92*seed);
if(intensity.y>1.5){
 vec2 p=abs(radius);
 float ray=max(0.,1.-pow(p.x,.52)-pow(p.y,.52));
 alpha=intensity.x*(.35*falloff+smoothstep(.0,.19,ray));
 honey=mix(vec3(1.,.47,.062),vec3(1.,.986,.72),smoothstep(.0,.18,ray));
}`)
patch('a.setXY(T,M*L,1)}return s.needsUpdate','a.setXY(T,M*L,1)}if(h.bless>=0&&g>0)rimFlecks(h.bless,g,s,a);return s.needsUpdate')
patch('M=y=performance.mark("desk-start").startTime','M=y=performance.mark("desk-start")?.startTime??performance.now()')
assert.equal(g.split("performance.mark(").length,5)
g=g.replaceAll("performance.mark(","performance.mark?.(")
for(const key of ['Af="RC43 ','DeskboundGods-RC43-'])patch(key,key.replace('RC43','RC44'))
for(let entry of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(entry[1])
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC44',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:original,parts:Object.fromEntries(['prayer.inc','stars.inc','build.mjs'].map(k=>[k,h(read(k))])),esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
 fs.writeFileSync(out+'神明的桌面-空碟-RC44.html',g)
 fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))
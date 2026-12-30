import fs from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Wellspring/',file=root+'神明的桌面-空碟-RC59.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Footlight'})
const prev=JSON.parse(read(root+'Production/Footlight/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'ae8c9dc20d02e6ac9993982daf06b0982c694864066600f849334166c1bb0f10')
assert.equal(prev.sha256,source)
const start=old.indexOf('<script id="engine"'),p=old.indexOf('>',start)+1,end=old.indexOf('</script>',p)
const main=old.slice(p,end)
assert.equal(h(main),data.digest)
const raw=Buffer.alloc(data.compressed)
let bits=0,n=0,k=0
for(let j=0;j<main.length;j+=2){
 bits|=(alphabet.indexOf(main[j])+91*alphabet.indexOf(main[j+1]))<<n
 n+=13
 while(n>=8&&k<raw.length){raw[k++]=bits&255;bits>>>=8;n-=8}
}
assert.equal(pack(raw),main)
const input=gunzipSync(raw).toString('utf8')
assert.equal(h(input),data.source)
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,a.slice(0,115));return s.replace(a,()=>b)}
let engine=input
for(const flag of ['Af="RC59 ','DeskboundGods-RC59-'])engine=replace(engine,flag,flag.replace('59','60'))
// Prepare the unattached study while the GPU compiles the miniature village.
// The day uniform, animated parts and textures are shared with the final scene.
// Ev currently ignores its fourth argument. Do not attach input while the file is incomplete.
const effects=engine.slice(engine.indexOf('function Ev('),engine.indexOf('function Cv('))
assert.ok(effects.startsWith('function Ev(n,e,t,i){')&&effects.match(/\bi\b/g).length===1)
engine=replace(engine,"let breathing=a4(n,a,e);","let breathing=s?.decor?.update\nif(breathing){\n n.background?.dispose();n.background=null\n n.add(...s.decor.layer.children)\n}else breathing=a4(n,a,e);")
engine=replace(engine,"e.compile(n,t.camera);let d=Gg(t,l);d.prime(e),Wg.set(e,{lens:d,day:l})","e.compile(n,t.camera)\nconst layer=new st,update=a4(layer,l,t)\ne.compile(layer,t.camera,n)\nlet d=Gg(t,l);d.prime(e),Wg.set(e,{lens:d,day:l,decor:{layer,update}})")
engine=replace(engine,"if(so.dataset.step===\"4\"){","let craftScene\nif(so.dataset.step===\"4\"){")
engine=replace(engine,"Xg.get(e)?.queue(e,n,Nt.camera)","{\n  craftScene=Cv(n,h.paint,r,Nt)\n  Xg.get(e)?.queue(e,n,Nt.camera)\n  for(const program of e.info.programs){program.getUniforms();program.getAttributes()}\n }")
engine=replace(engine,"T=Cv(n,h.paint,r,Nt,w)","T=craftScene??Cv(n,h.paint,r,Nt,w)")
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
let page=old.slice(0,p)+payload+old.slice(end)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
page=replace(page,counts(data),counts(spec))
const bytes=Buffer.byteLength(page)
const files=['build.mjs','tour.json','subjects.json','../Parchment/book.mjs']
const report={id:'RC60',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC60.html',page)
console.log(report.sha256,bytes,bytes-prev.bytes,'gzip',gzipSync(page,{level:9}).length)

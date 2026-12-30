import fs from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const es=createRequire(resolve('../../../Game/Prayer/package.json'))('esbuild')
const root='../../../Builds/',out=root+'Production/Lacquer/',file=root+'神明的桌面-空碟-RC54.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Alcove'})
const prev=JSON.parse(read(root+'Production/Alcove/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'d0e1bd3ba9e453a66de9e4da748f4a0146bc193aefd4befcf3d26953ae72c170')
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
const combine=s=>{
 const q=es.transformSync(s.replace(/\n +/g,'\n'),{minify:true,legalComments:'inline',target:'es2022',charset:'utf8'})
 assert.equal(q.warnings.length,0)
 return q.code.trimEnd()
}
const previous=combine('const cabinetLens='+read('../Alcove/tour.inc'))
const places=JSON.parse(read('subjects.json')),tour=JSON.parse(read('tour.json'))
assert.deepEqual(places,prev.room.places)
assert.deepEqual(tour,prev.room.tour.map((d,i)=>i!==2?d:d.map((v,j)=>j===4?14:v)))
const ui=combine('const cabinetLens='+read('tour.inc'))
let engine=replace(input,previous,ui)
engine=replace(engine,JSON.stringify(prev.room.tour),JSON.stringify(tour))
// Refresh the live goal after the projection is updated. A native resize event
// fires before the game camera sees the new aspect.
engine=replace(engine,'this.wanted=this.zoom=this.maxZoom()),this.sync()}reset(t=!1)', 'this.wanted=this.zoom=this.maxZoom()),this.sync(),this.study?.reframe()}reset(t=!1)')
for(const flag of ['Af="RC54 ','DeskboundGods-RC54-'])engine=replace(engine,flag,flag.replace('54','55'))
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
let page=old.slice(0,p)+payload+old.slice(end)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
page=replace(page,counts(data),counts(spec))
page=replace(page,read('../Alcove/tour.css'),read('tour.css'))
const bytes=Buffer.byteLength(page)
const files=['build.mjs','../Alcove/tour.inc','../Alcove/tour.css','tour.inc','tour.css','tour.json','subjects.json','../Parchment/book.mjs']
const report={id:'RC55',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{old:h(previous),new:h(ui),places,tour},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC55.html',page)
console.log(report.sha256,bytes,bytes-prev.bytes,'gzip',gzipSync(page,{level:9}).length)

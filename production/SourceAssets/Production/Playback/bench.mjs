import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'

import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Playback/',file=out+'release/index.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
const prev=JSON.parse(read(root+'Production/Relay/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'9e16fd1ce9dc759bdbf36d7738fff9c434c8c37901fba1c28fadb39af3489fd9')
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
function edit(a,b){engine=replace(engine,a,b)}



// Diagnostic copy only. Only read timings, never control simulated time, state, input or display.
edit('var Ld=class{rest=0;skipped=0;', 'const probeRC75=window.__costs75={steps:[],saves:[],drops:[]};var Ld=class{rest=0;skipped=0;')
edit('this.skipped+=50*Math.max(0,i-4);', 'this.skipped+=50*Math.max(0,i-4);if(i>4)probeRC75.drops.push([performance.now(),e,i,this.skipped]);')
edit('Td(qe);let X=qe.log.length>B','const startCost75=performance.now();Td(qe);probeRC75.steps.push([qe.tick,startCost75,performance.now()-startCost75]);let X=qe.log.length>B')
edit('bytes:new TextEncoder().encode(u).length},this.serial++', 'bytes:new TextEncoder().encode(u).length},probeRC75.saves.push([e.tick,o,this.stats.encode,this.stats.write,performance.now()-o,this.stats.bytes]),this.serial++')
edit('Af="RC75 ', 'Af="RC75-bench ')
edit('localStorage.getItem(Rv)','localStorage.getItem("bench75-"+Rv)')
for(const key of ['F','fM','uM'])edit('localStorage.getItem('+key+')','localStorage.getItem("bench75-"+'+key+')')
for(const key of ['Rv','F','fM','uM'])edit('localStorage.setItem('+key+',','localStorage.setItem("bench75-"+'+key+',')
edit('od(e,n,Nt.camera),sunWalk.present(qe)', 'od(e,n,Nt.camera),window.__localGauge?.paint(B,performance.now(),qe,yn,r||deskResolution.usesLite(),Ji.skipped,sunWalk.active(),fr),sunWalk.present(qe)')
edit('function W(){serviceBell.clear()', 'function W(){window.__localGauge?.cut();serviceBell.clear()')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))


page=replace(page,'</head>','<style>'+read('portable.css')+'</style></head>')
page=replace(page,'<h1 id="pausedTitle">稍歇片刻</h1>','<div class="testHead"><h1 id="pausedTitle">稍歇片刻</h1><button id="testOpen">查看验机报告</button></div>')
page=replace(page,'<script id="engine"', read('portable.html')+'<script>'+read('portable.js')+'</script><script id="engine"')
const report={source,sha256:h(page),file:'空碟验机-RC75.html',bytes:Buffer.byteLength(page),parts:Object.fromEntries(['bench.mjs','portable.js','portable.css','portable.html'].map(f=>[f,h(read(f))])),engine:spec}
fs.writeFileSync(root+report.file,page)
fs.writeFileSync(out+'bench.json',JSON.stringify(report,null,2))
console.log(report.file,report.sha256,report.bytes)

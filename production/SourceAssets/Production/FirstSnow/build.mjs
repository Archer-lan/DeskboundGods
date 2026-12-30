import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/FirstSnow/',file=root+'神明的桌面-空碟-RC72.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Span'})
const prev=JSON.parse(read(root+'Production/Span/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'5146a179aa6b0057ea031e23c463f364383056b7a8b900a8c25a4b676e16556d')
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


for(const flag of ['Af="RC72 ','DeskboundGods-RC72-'])edit(flag,flag.replace('72','73'))
edit('function Iv(n=!1){',read('opening.inc')+';\nfunction Iv(n=!1){')
edit('return {sample,restart,automatic,choose,manual,usesLite,bind:fn=>{paint=fn}}','return {sample,restart,automatic,choose,manual,usesLite,lower:resize=>{if(!manual()&&!lite){lite=true;restart();resize();paint()}},bind:fn=>{paint=fn}}')
// Reuse the three warm-up draws. Give the compositor three frames to paint
// the title before measuring the GPU, even when there is no launch animation.
edit('so.classList.add("set");let B=t.fenceSync','so.classList.add("set");let fit=!r&&!entry.stopped&&!deskResolution.manual()&&t.drawingBufferWidth*t.drawingBufferHeight>921600;let B=t.fenceSync')
edit('X<=3&&P(performance.now(),0),X===0&&_.title()', 'X<=3&&(!fit||!X)&&P(performance.now(),0),X===0&&_.title()')
edit('document.body.classList.add("ready")),!(!(X>=3', 'document.body.classList.add("ready")),X===3&&fit&&!entry.stopped&&await openingBudget(t,()=>od(e,n,Nt.camera),o),!(!(X>=3')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('cover.css')+'</style></head>')
// RC72 inserted a second, disconnected quality switch. The in-world
// greeting and the enlarged letter also shared the same DOM id.
const toggle='<button id="autoDetail" type="button"><span>自动调节画质</span><span>开</span></button>'
page=replace(page,toggle+toggle,toggle)
page=replace(page,'<h2 id="greeting"></h2>','<h2 id="folioGreeting"></h2>')
page=replace(page,"['greeting','words','signed']","['folioGreeting','words','signed']")
page=replace(page,"$('greeting').textContent=lines.shift()","$('folioGreeting').textContent=lines.shift()")
page=page.replaceAll('#typed #greeting','#typed #folioGreeting')
const ids=Array.from(page.matchAll(/ id="([^"]+)"/g),m=>m[1])
assert.equal(new Set(ids).size,ids.length)
for(const name of ['autoDetail','greeting','folioGreeting'])assert.ok(ids.includes(name))
const bytes=Buffer.byteLength(page)
const files=['build.mjs','opening.inc','cover.css','../Parchment/book.mjs']
const report={id:'RC73',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
if(process.argv.includes('--lens')){fs.writeFileSync(out+'trial.html',page);console.log(report.sha256);process.exit(0)}
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC73.html',page)
console.log('RC73',report.sha256,bytes)

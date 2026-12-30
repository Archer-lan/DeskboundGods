import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Waypost/',file=root+'神明的桌面-空碟-RC73.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../FirstSnow'})
const prev=JSON.parse(read(root+'Production/FirstSnow/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'534ceb46c7e6349802c3a4832bc0223ff3ebc87c86bccbbf8c43385eb1eed95c')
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


const dial=input.slice(input.indexOf('const workingHours=(()'),input.indexOf('return {mount,draw,advance,clear,reset,work}')+44)
edit(dial,dial.replaceAll('\r\n','\n'))
for(const flag of ['Af="RC73 ','DeskboundGods-RC73-'])edit(flag,flag.replace('73','74'))
edit('let fast=false,button,scene,startedAt=0,was="",fraction=-1', 'let fast=false,button,scene,startedAt=0,was="",fraction=-1;\n'+read('waypost.inc'))
edit('function clear(){reset();if(button)button.hidden=true}', 'function clear(){reset();waypost.hide();if(button)button.hidden=true}')
edit('root.appendChild(button)\n   button.onclick=()=>{\n     if(fast)', 'root.appendChild(button);waypost.mount(root)\n   button.onclick=()=>{\n     waypost.skip(scene);if(fast)')
edit('fast=true;startedAt=performance.now();button.setAttribute("aria-pressed","true")\n     button.title="恢复原速";button.querySelector("b").textContent="×3"', 'speed(performance.now())')
edit('if(!fast)return\n   fast=false\n   button?.setAttribute("aria-pressed","false")', 'waypost.cancel();if(!fast)return\n   fast=false\n   button?.setAttribute("aria-label","三倍快进，遇到需要操作的事会自动恢复原速");button?.setAttribute("aria-pressed","false")')
edit('if(fast&&!button.contains(e.target)&&!e.target.closest?.("#sunGo"))reset()', 'if(!button.contains(e.target)&&!waypost.inside(e)&&!e.target.closest?.("#sunGo"))reset()')
edit('if(e.target===button&&(e.code==="Enter"||e.code==="Space"))','if(waypost.inside(e))return;if(e.target===button&&(e.code==="Enter"||e.code==="Space"))')
edit('if(fast)reset()\n   },true)\n   window.addEventListener("blur",reset)', 'reset()\n   },true)\n   window.addEventListener("blur",reset)')
edit('if(button.hidden)button.hidden=false\n   if(row[0]!==was)', 'if(button.hidden)button.hidden=false;waypost.present(n)\n   if(row[0]!==was)')
edit('if(!fast||scene!==n||!work(n)){reset();clock.advance(dt,step);return}', 'waypost.clock(dt,n,now);if(!fast||scene!==n||!work(n)){if(fast)reset();clock.advance(dt,step);return}')
edit('return {mount,draw,advance,clear,reset,work}', 'return {mount,draw,advance,clear,reset,work,skip:waypost.skip}')
edit('qe=H.snapshot,Rl=H.generation','qe=H.snapshot,workingHours.skip(qe),Rl=H.generation')
edit("function TR(n) {",read("harvest.inc")+";\nfunction TR(n) {")
edit("else if(f.active&&f.stuck>=80) {","else if(villageCrop(n)) next=0; else if(f.active&&f.stuck>=80) {")
edit("function fieldNote(n){","function fieldNote(n){const ready=villageCrop(n);if(ready)return harvestNews(ready);")
edit("&&n.water.capLeft<2*ke&&n.water.cupLeft", "&&!villageCrop(n)&&n.water.capLeft<2*ke&&n.water.cupLeft")
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('waypost.css')+'</style></head>')
const ids=Array.from(page.matchAll(/ id="([^"]+)"/g),m=>m[1])
assert.equal(new Set(ids).size,ids.length)
for(const name of ['autoDetail','greeting','folioGreeting'])assert.ok(ids.includes(name))
const bytes=Buffer.byteLength(page)
const files=['build.mjs','waypost.inc','waypost.css','harvest.inc','../Parchment/book.mjs']
const report={id:'RC74',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
if(process.argv.includes('--lens')){fs.writeFileSync(out+'trial.html',page);console.log(report.sha256);process.exit(0)}
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC74.html',page)
console.log('RC74',report.sha256,bytes)

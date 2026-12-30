import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Supperbell/',file=root+'神明的桌面-空碟-RC69.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Dipper'})
const prev=JSON.parse(read(root+'Production/Dipper/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'749cb737bb625d7e53f8ed67a2a77e03ec4575d8c2f9f77c6b378ab775dc3ac1')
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


for(const flag of ['Af="RC69 ','DeskboundGods-RC69-'])edit(flag,flag.replace('69','70'))
// Supper is a separate view. Explicitly drop the faster clock when leaving it.
edit('function moonTable(view){',read('feast.inc')+';\nfunction moonTable(view){')
edit('   if(hide||k.setup<112','   serviceBell.bind(veil,n,view);\n   if(hide||k.setup<112')
edit('     if(!veil.hidden)veil.hidden=true\r\n     return\r\n   }\r\n   const a=view.project(Zr[0]', '     serviceBell.clear();if(!veil.hidden)veil.hidden=true\r\n     return\r\n   }\r\n   const a=view.project(Zr[0]')
edit('span<Math.min(innerWidth,innerHeight)*.21){\r\n      veil.hidden=true;', 'span<Math.min(innerWidth,innerHeight)*.21){\r\n      serviceBell.clear();veil.hidden=true;')
edit('   twinkle(n)\r\n }','   twinkle(n)\r\n   serviceBell.draw(n)\r\n }')
edit('if(sunWalk.clock(dt,clock,step,n))return;', 'if(sunWalk.clock(dt,clock,step,n)||serviceBell.clock(dt,clock,step,n,now))return;')
edit('sunWalk.leave(true);workingHours.clear();','sunWalk.leave(true);serviceBell.clear();workingHours.clear();')
edit('function W(){workingHours.clear();Nt.study', 'function W(){serviceBell.clear();workingHours.clear();Nt.study')
// Stop the star message from obscuring the final delivery. Never imply another
// portion is coming when the table actually lacks a seventh.
edit('    if(say.textContent!==words)say.textContent=words', '    if(chosen<0&&!supperGap(n)&&!k.wary&&(!stars||celebrate<0||n.tick-celebrate>90)){const note=serviceBell.note(n);if(note)words=note}\n    if(say.textContent!==words)say.textContent=words')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('feast.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','feast.inc','feast.css','../Parchment/book.mjs']
const report={id:'RC70',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
if(process.argv.includes('--lens')){fs.writeFileSync(out+'trial.html',page);console.log(report.sha256);process.exit(0)}
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC70.html',page)
console.log('RC70',report.sha256,bytes)

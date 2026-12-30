import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Dipper/',file=root+'神明的桌面-空碟-RC68.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Darkroom'})
const prev=JSON.parse(read(root+'Production/Darkroom/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'d8e3e7dc478f1afa6ddff8ea0f3c8b793893cf51aaef3681bdb3aadba66e9d1d')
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


for(const flag of ['Af="RC68 ','DeskboundGods-RC68-'])edit(flag,flag.replace('68','69'))
// Reuse the same query and waypoint calculation as the village notes.
edit('function mealTrail(trail,view) {',read('reply.inc')+';\nfunction mealTrail(trail,view) {')
edit('return (n,hide)=>{\n   const r=n.runtime\n   if(n!==lastState','const report=(n,hide)=>{\n   const r=n.runtime\n   if(n!==lastState')
edit('   paint()\n }\n}\n\nfunction Kg(n)',`   paint()
 }
 report.ask=(n,lane)=>situation(n)?null:(lane==='road'?roadNote(n):fieldNote(n))
 return report
}

function Kg(n)`)
edit("if(level?.due>=1)return w.tilting?", "if(level?.due>=.8)return w.tilting?")
edit('reportToPlayer=mealTrail(thread,A),moonSeats=', 'reportToPlayer=mealTrail(thread,A),reply=wishReply(A,thread,reportToPlayer),moonSeats=')
edit('_.note(h,c.time,"prayer"+o.id)', '_.note(h,c.time,"prayer"+o.id),_.answer(e,o.id)')
edit('m=e.startsWith("leaf:")?t.frame():m4(i,e,t.camera.aspect,wr)||l[e];','if(e==="kindle")_.answer(i,"kindle");m=e.startsWith("leaf:")?t.frame():m4(i,e,t.camera.aspect,wr)||l[e];')
edit('se(e,t,r);let i=t.time;for(;T<e.log.length;T++)','reply.draw(e,r,!K||!w||j()||g.isPaused()||t.debug||!!t.follow||A1(e),g.active,t.preview);se(e,t,r);let i=t.time;for(;T<e.log.length;T++)')
edit('return{page:te,tick:ce,note:k}', 'return{page:te,tick:ce,note:k,answer:reply.hear}')
edit('offer(n,visible&&paper.hidden,fieldNote','offer(n,visible&&paper.hidden&&document.getElementById("vow").hidden,fieldNote')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('reply.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','reply.inc','reply.css','../Parchment/book.mjs']
const report={id:'RC69',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
if(process.argv.includes('--lens')){fs.writeFileSync(out+'trial.html',page);console.log(report.sha256);process.exit(0)}
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC69.html',page)
console.log('RC69',report.sha256,bytes)

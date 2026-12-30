import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Sunprint/',file=root+'神明的桌面-空碟-RC65.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Kindlewing'})
const prev=JSON.parse(read(root+'Production/Kindlewing/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'4abd2862c6d7a872219c3b260dc78dfaa129951a2d633b88ef9abe5dec3b89c6')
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


for(const flag of ['Af="RC65 ','DeskboundGods-RC65-'])edit(flag,flag.replace('65','66'))
edit('const workingHours=(()=>{',read('print.inc')+';\n'+read('tracking.inc')+';\nconst workingHours=(()=>{')
edit('return {mount,draw,advance,clear,reset}', 'return {mount,draw,advance,clear,reset,work}')
edit('function advance(dt,clock,step,n,now){', 'function advance(dt,clock,step,n,now){if(sunWalk.clock(dt,clock,step,n))return;')
edit('bookmark(){return{stars:this.visit?.book.read()', 'bookmark(){if(sunWalk.active()){const shot=this.overview();return {stars:this.visit?.book.read()??0,peek:null,frame:shot,target:{...shot.focus},wanted:shot.zoom,home:true,follow:null,framed:false,lensDetail:false,lensMoving:false,seated:false,roll:null,returning:null,flight:null,arrival:null}}return{stars:this.visit?.book.read()')
edit('Nt.update(qe,I,w.frozen||_.filming()||!!Nt.visit?.state.travel),Nt.frameHands(yn.lifted,I)', 'sunWalk.frame(qe,I)||Nt.update(qe,I,w.frozen||_.filming()||!!Nt.visit?.state.travel),Nt.frameHands(yn.lifted,I)')
edit('od(e,n,Nt.camera),L||(L=', 'od(e,n,Nt.camera),sunWalk.present(qe),L||(L=')
edit('function k(B="menu"){workingHours.clear();','function k(B="menu"){sunWalk.leave(true);workingHours.clear();')
edit('No.newRun(),qe=br(O3)', 'No.newRun(),sunWalk.clear(),qe=br(O3)')
edit('["menu","manual","confirm","lost","card","settings","memories"]','["menu","manual","confirm","lost","card","settings","memories","sunBook"]')
edit('jn("restart").onclick=()=>R("confirm")', 'sunWalk.bind(Nt,fr,No,()=>g,()=>k(),()=>R("sunBook")),jn("restart").onclick=()=>R("confirm")')
edit('const outside=e=>{if(fast&&!button.contains(e.target))reset()}', 'const outside=e=>{if(fast&&!button.contains(e.target)&&!e.target.closest?.("#sunGo"))reset()}')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('sun.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','print.inc','tracking.inc','sun.css','../Parchment/book.mjs']
const report={id:'RC66',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
if(process.argv.includes('--lens')){fs.writeFileSync(out+'trial.html',page);console.log(report.sha256);process.exit(0)}
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC66.html',page)
console.log('RC66',report.sha256,bytes)

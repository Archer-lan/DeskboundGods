import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Thimble/',file=root+'神明的桌面-空碟-RC66.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Sunprint'})
const prev=JSON.parse(read(root+'Production/Sunprint/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'c48d6d66b9320ab5a3fe589fc901db1f6f3357593f6682258b06ce7eab6b05d9')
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


for(const flag of ['Af="RC66 ','DeskboundGods-RC66-'])edit(flag,flag.replace('66','67'))
const priorPath=read('../Kindlewing/path.inc').trim()
edit(priorPath,read('path.inc').trim())
edit('function mealTrail(trail) {',read('paper.inc')+';\nfunction mealTrail(trail,view) {')
edit('reportToPlayer=mealTrail(thread)','reportToPlayer=mealTrail(thread,A)')
edit('workingHours.mount(root);let selected=', 'const offer=paperPlea(view,trail);workingHours.mount(root);let selected=')
edit('workingHours.draw(n,!visible||!paper.hidden);','workingHours.draw(n,!visible||!paper.hidden);offer(n,visible&&paper.hidden,fieldNote,roadNote,situation);')
edit('const id=[mark,label,line,how,detail,key,paper.hidden]', 'const id=[mark,label,line,how,detail,key,paper.hidden,trail.plan(n,key,row)]')
// Use the original pickup, including its pending-action cancellation.
// Turning with the button held is an unambiguous drag, even below 6 px.
const a='track(t,e,i,s){this.mouse={x:e,y:i},!t.handled&&!t.crossed&&Math.hypot(e-t.x,i-t.y0)>=6&&'
const b=',this.longPress(t,s),t.button===2&&this.view.spin'
const startDrag=engine.slice(engine.indexOf(a)+a.length,engine.indexOf(b))
assert.ok(startDrag.startsWith('(t.crossed=!0,')&&startDrag.length<450)
edit(a+startDrag,'startDrag(t){'+startDrag+'}primePencil(t){if(t?.target==="pencil"&&t.button===0&&!t.handled&&!t.crossed)this.startDrag(t)}'+a+'this.startDrag(t)')
edit('&&!t.isComposing&&e?.crossed&&e.button===0&&vm(e.target)', '&&!t.isComposing&&(t.repeat||this.primePencil(e),e?.crossed)&&e.button===0&&vm(e.target)')
edit('r=Math.sign(s);if(!r||e&&(!e.crossed||!vm(e.target)))return;', 'r=Math.sign(s);if(r&&Math.abs(s)>=(i===0?100:i===1?3:1))this.primePencil(e);if(!r||e&&(!e.crossed||!vm(e.target)))return;')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('paper.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','path.inc','paper.inc','../Kindlewing/path.inc','paper.css','../Parchment/book.mjs']
const report={id:'RC67',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
if(process.argv.includes('--lens')){fs.writeFileSync(out+'trial.html',page);console.log(report.sha256);process.exit(0)}
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC67.html',page)
console.log('RC67',report.sha256,bytes)

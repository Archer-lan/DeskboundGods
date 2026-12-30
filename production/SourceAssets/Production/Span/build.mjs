import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Span/',file=root+'神明的桌面-空碟-RC71.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Iris'})
const prev=JSON.parse(read(root+'Production/Iris/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'79ffe8ff3614429613dc6c56233f4f3c68e988d74aed60dc03e650b567dd71dd')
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


for(const flag of ['Af="RC71 ','DeskboundGods-RC71-'])edit(flag,flag.replace('71','72'))
edit('function mealTrail(trail,view) {','function mealTrail(trail,view) {\n queueMicrotask(()=>fitTableLine(root))')
edit('function wishReply(view,path,notes){',read('caption.inc')+'\nfunction wishReply(view,path,notes){')
edit('function wishPath(view){', 'function wishPath(view){\n'+read('span.inc')+'\n')
edit('if(!visible||trail.busy()||document.hidden||innerWidth<555||innerHeight<335){','if(document.hidden||innerWidth<555||innerHeight<335)return close()\n   if(!visible||trail.busy()){')
edit('run={kind,n,t:n.tick,day:n.on,used:false}', 'nextHelp=null;run={kind,n,t:n.tick,day:n.on,used:false,already:n.bridge.cart,x:n.light.x,z:n.light.z}')
edit('function draw(n,input,quiet,preview){', 'function draw(n,input,quiet,preview,guide){')
edit('if(quiet||n.on!==run.day||n!==run.n||n.tick<run.t||n.tick-run.t>280||input&&!held||run.used&&!held||', 'if(!quiet&&!input&&run.used)afterGrip(n,run)\n   if(quiet||n.on!==run.day||n!==run.n||n.tick<run.t||(!held&&n.tick-run.t>280)||input&&!held||run.used&&!held||')
edit('return {start,draw,plan,clear,busy:()=>!!run}', 'return {start,draw,plan,clear,sooner,busy:()=>!!run}')
edit('!!e.runtime.giftInHand,t.preview);if(fitting)', '!!e.runtime.giftInHand,t.preview,g.guide);if(fitting)')
edit(engine.slice(engine.indexOf('   function bridgeCue(){'),engine.indexOf('   const points=held?{')), '')
edit('bridgeCue(),16]', 'pencilNote(input,preview,guide),16]')
edit('const dot=bridge?bridgeGrip():b',`const dot=bridge?bridgeGrip():b
   if(bridge){
     const above=Math.min(a.y,b.y,dot.y)-48,below=Math.max(a.y,b.y,dot.y)+18
     const y=above>=53?above:below+40<innerHeight?below:above
     tag.style.top=Math.round(Math.max(7,Math.min(innerHeight-42,y)))+'px'
     tag.style.left=Math.round(Math.max(87,Math.min(innerWidth-87,left)))+'px'
   }`)
edit("kind==='lamp'?[n.cart.driver||'driver','对岸太暗了','dark',205]","kind==='lamp'?[n.cart.driver||'driver','对岸太暗了','dark',trail.sooner(n,kind)?28:205]")
edit("kind==='return'?['artisan','换我来掌灯','lamp',200]","kind==='return'?['artisan','换我来掌灯','lamp',trail.sooner(n,kind)?35:200]")
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'<button id="detail">','<button id="autoDetail" type="button"><span>自动调节画质</span><span>开</span></button><button id="detail">')
page=replace(page,'</head>','<style>'+read('span.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','span.inc','span.css','caption.inc','../Parchment/book.mjs']
const report={id:'RC72',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
if(process.argv.includes('--lens')){fs.writeFileSync(out+'trial.html',page);console.log(report.sha256);process.exit(0)}
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC72.html',page)
console.log('RC72',report.sha256,bytes)

import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Kindlewing/',file=root+'神明的桌面-空碟-RC64.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Reedlight'})
const prev=JSON.parse(read(root+'Production/Reedlight/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'db4edeacb47f2863df3f02c798a2ee38f7dd190833c067e2a19b5c3563408c74')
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


for(const flag of ['Af="RC64 ','DeskboundGods-RC64-'])edit(flag,flag.replace('64','65'))
edit('function mealTrail() {', ['path.inc','wind.inc','joinery.inc'].map(read).join(';\n')+';\nfunction mealTrail(trail) {')
edit('再说详细点</button><div class="method"', '再说详细点</button><button type="button" class="point" hidden>指给我看</button><div class="method"')
edit('function choose(route){selected=route;', 'let point=find(".point"),give=null;point.onclick=()=>{if(give){give();fold();news.focus({preventScroll:true})}};function choose(route){trail.clear();selected=route;')
edit('title.textContent=who+"的口信"', 'point.hidden=!trail.plan(n,key,row);give=()=>trail.start(n,key,row);title.textContent=who+"的口信"')
edit('reportToPlayer=mealTrail(),moonSeats=moonTable(A);', 'thread=wishPath(A),reportToPlayer=mealTrail(thread),moonSeats=moonTable(A),workshop=villageWorkshop(A,R);')
edit('const brief=leaf(e,a||j(),s,u===Q,i);', 'const fitting=workshop(e,a||g.isPaused(),!!r&&r!=="look"||!!t.follow||A1(e)||!!g.active||g.isPaused(),j());thread.draw(e,g.active,!K||!w||!!r||fitting||g.isPaused()||j()||!!t.follow||!A.atTable()||A1(e)||t.debug||!!e.gifts.length||!!e.runtime.giftInHand,t.preview);if(fitting)a=true;const brief=leaf(e,a||j(),s,u===Q,i);')
edit('if(e==="carrier"||e==="water"){let s=e==="water"?i.runtime.farm.carrier:i.cart.driver;', 'if(e==="windvane"&&gust.current){const a=gust.current,p=i.night[a.key].pose;l.windvane=a.roof?wr(p.x,p.z+.67,innerHeight<465?3.01:3.17,5.21*Math.max(1,1.02/t.camera.aspect),12,20):wr(-1.23,.94,innerHeight<465?.87:1.04,4.72*Math.max(1,1.06/t.camera.aspect),-14,20)}if(e==="carrier"||e==="water"){let s=e==="water"?i.runtime.farm.carrier:i.cart.driver;')
edit('let o=uI(e,t()),s=D_(n,e,o,t),a=new ie;', 'let o=uI(e,t()),s=D_(n,e,o,t),a=new ie,topper=null;')
edit('}),s(u,f,x)}}function k_(n,e)', '}),s(u,f,x);if(!topper&&(h.vane||gust.current?.key===e))topper=makeVanes(n,t);topper?.(u,f,e)}}function k_(n,e)')

// Do not start a fresh plot on the tail of the last refill. The existing
// cooperative flag is sticky for the whole crop after a mid-trip top-up.
// Keep genuine route help, direct watering and every real scoop intact.
edit('if(o>=0&&(t.bowl||t.capLeft>0&&t.held!=="cap"))mC(n,o);','if(o>=0&&(t.bowl||t.capLeft>0&&t.held!=="cap"&&(t.plots[o].water>0||t.capLeft>=2*ke)))mC(n,o);')
edit('if(f.harvested||plots.some(q=>q.growth>0)||w.capLeft||f.learned)','if(w.capLeft>0&&plots.find(q=>q.planted&&q.water<2*ke)?.water===0)return ["water","再添一点水","双辫子","再添点水吧。攒够两碗，这畦麦就交给我。",cap+" 不必挪动蓝瓶盖。"];if(f.harvested||plots.some(q=>q.growth>0)||w.capLeft||f.learned)')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('wing.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','wind.inc','joinery.inc','path.inc','wing.css','../Parchment/book.mjs']
const report={id:'RC65',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC65.html',page)
console.log('RC65',report.sha256,bytes)

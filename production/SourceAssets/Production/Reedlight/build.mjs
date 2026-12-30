import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Reedlight/',file=root+'神明的桌面-空碟-RC63.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Moonseed'})
const prev=JSON.parse(read(root+'Production/Moonseed/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'40d9a6eb7b1194a1554fc01bef24342933067a955fdd1954424a01ba0358bb4e')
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


for(const flag of ['Af="RC63 ','DeskboundGods-RC63-'])edit(flag,flag.replace('63','64'))
edit('function moonStatus(n){',read('reed.inc')+';\nfunction moonStatus(n){')
edit('if(n.on)return ["letter","月亮信"','if(supperGap(n))return supperHelp(n);if(n.on&&k.setup>0)return ["letter","继续上菜","黄帽子","七份都齐了，来吃饭吧！","再拉一下台灯的红绳关灯。大家会接着端菜，不用重摆。"];if(n.on)return ["letter","月亮信"')
edit('if(n.independent&&n.stock<7', 'if(r.town.builder&&n.independent&&n.stock<7&&r.cartIndependent&&!n.bridge.foot)return ["wheel","驿站还差粮","红头巾","驿站快盖好了，开席还缺"+(7-n.stock)+"份粮。","沿着水沟两岸的车辙架好黄铅笔。驿站建好后，我就能再过桥取粮。"];if(n.independent&&n.stock<7')
edit('n.stock>=7||r.town.builder&&r.town.sites.granary.sack)){','n.stock>=7||r.town.builder&&(r.cartIndependent||r.town.sites.granary.sack))){')
edit('if($h(n)){words="还缺粮食。回到全桌，开灯帮帮他们吧。";end=null}', 'if(supperGap(n)&&!end){words=waitingCart(n)?"粮在路上。村灯亮着，我们等一等。":n.runtime.cartIndependent&&!n.bridge.foot?"还差"+supperGap(n)+"份粮。回到全桌，把桥接上吧。":n.runtime.cartIndependent?"等下一车粮。回到全桌看看粮路吧。":"回到全桌，拉红绳开灯，帮麦田补水吧。";end=null}')
edit('if(n.eaten!==6||k.invited>=0||n.pending','const refill=k.invited>=0&&k.invited<n.tick&&n.on&&supperGap(n)&&(waitingCart(n)||!r.cartIndependent&&f.active);if(n.eaten!==6||k.invited>=0&&!refill||n.pending')
edit(input.match(/if\(b\)\{\s+const a=k\[b\]/)[0],'if(b&&!refill){\n     const a=k[b]')
edit('if(canDrive&&(!r.unlit||justLit)&&!r.cartIndependent)','if(refill&&waitingCart(n)||!refill&&canDrive&&(!r.unlit||justLit)&&!r.cartIndependent)')
edit('cP={serving:', 'cP={altarGift:"dish",supplyRoad:"cart",supplyField:"crop",serving:')
edit('let l={serving:wr(', 'let l={altarGift:wr(-1.28,-2.95,.57,4.65*N(),12,36),supplyRoad:wr(5.24,.81,.44,17.4*N(),-9,43),supplyField:wr(-7.94,.35,.68,16.65*N(),7,36),serving:wr(')
edit(':n.served>=0?h("feast","看看你的座位"',':supperLens(e)?h(supperLens(e),supperTitle(e,supperLens(e)),n.served+"."+n.invited+"."+waitingCart(e)):n.served>=0?h("feast","看看你的座位"')
edit('if(s==="feast"&&n.served<0&&A.atTable()', 'if((s==="feast"&&n.served<0||s==="altarGift"||s==="invite"&&n.setup>0||s==="supplyRoad"||s==="supplyField")&&A.atTable()')
edit('if(n.night.taken>=0)return uP(n);if(n.night.served>=0)', 'if(n.night.taken>=0)return uP(n);if(supperDiary(n))return supperDiary(n);if(n.night.served>=0)')
edit('let r=t.prayer>1?null:U(t),[i,n]=r?', 'let r=t.prayer>1||t.night.invited>=0?null:U(t),[i,n]=r?')
edit('let s=A1(t)?"rescue":t.night.served>=0||t.night.setup>0?"feast":t.night.invited>=0?"invite":r?.lens||(t.prayer?"wish":null);','let s=A1(t)?"rescue":supperLens(t)||(t.night.served>=0||!t.on&&t.night.setup>0?"feast":t.night.invited>=0?"invite":r?.lens||(t.prayer?"wish":null));')
edit('B.textContent=r?.title||{rescue:', 'B.textContent=s!=="rescue"&&supperLens(t)?supperTitle(t,s):r?.title||{rescue:')
edit('return e.served>=0?["第七个座位"', 'if(supperDiary(n))return supperDiary(n);return e.served>=0?["第七个座位"')
edit('function uP(n){let e=', 'function uP(n){if(n.night.wary)return ["给你的那一份","你最初放下食物的地方，大家也给你留了一碟。"];let e=')
// Leave the rim clear behind the plate. Once it has lifted, slide the carving
// toward the review camera without changing its established close-up pose.
edit('if(g.visible=!!f,!f){D(x);return}', 'if(g.visible=!!f,!f){D(x);return}const space=x.night.wary?(x.night.taken<0?1:M<0?0:1-Ee.smoothstep(M,42,72)):0;g.position.z=.475-xr.z-.79*space;g.position.x=xr.x+.35*space;')
edit('function V5(n,e,t){',read('walk.inc')+';\nfunction V5(n,e,t){')
edit('if(i===r)return{lane:"dry",points:[t]', 'if(i===r)return{lane:"dry",points:lightPath(n,e,t)')
edit('u.leg===1&&!u.crossing&&(u.crossing=!0,Ae(n,"waterCross"', 'u.lane!=="dry"&&u.leg===1&&!u.crossing&&(u.crossing=!0,Ae(n,"waterCross"')
edit('if(!Ui(n,d))return qu(n,"缺光")','if(!Ui(n,d)){if(u.lane==="dry"&&n.night.granary.done>=0&&t.stuck%20===0)t.path=null;return qu(n,"缺光")}')
edit('if(r.signal>=0&&!r.relay&&!r.cartIndependent&&!b)', 'if(r.signal>=0&&!r.relay&&!r.cartIndependent&&!b&&!refill)')
edit('if(f.wait==="取水路断了"||f.wait==="瓶盖未放稳"||f.wait==="缺光")return null','if(f.wait==="取水路断了"||f.wait==="瓶盖未放稳"||f.wait==="缺光"||refill&&k.couriers.some(person=>person.id===f.carrier||person.id==="farmer"))return null')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
const bytes=Buffer.byteLength(page)
const files=['build.mjs','reed.inc','walk.inc','../Parchment/book.mjs']
const report={id:'RC64',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC64.html',page)
console.log('RC64',report.sha256,bytes)

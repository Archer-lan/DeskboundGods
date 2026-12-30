import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Waybread/',file=root+'神明的桌面-空碟-RC60.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Wellspring'})
const prev=JSON.parse(read(root+'Production/Wellspring/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'e56759829010e5b278e2f6e8dfbb89c9feb926ea27745908cd12c157f8f326b1')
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
for(const flag of ['Af="RC60 ','DeskboundGods-RC60-']) edit(flag,flag.replace('60','61'))
const startPrayer=engine.indexOf("function TR(n){")
const endPrayer=engine.indexOf("var AR=",startPrayer)
assert.ok(startPrayer>0&&endPrayer>startPrayer)
edit(engine.slice(startPrayer,endPrayer),read('petition.inc')+'\n')
edit('n.prayer===3||n.prayer===4?n.prayer===4?', 'n.prayer===2||n.prayer===3||n.prayer===4?n.prayer===4?')
edit('Ge(t,n.prayer===3?ve.field:ve.lamp)', 'Ge(t,n.prayer===4?n.water.cap:n.prayer===2||n.prayer===3?ve.field:ve.lamp)')
edit('祭坛上放着嫩芽。运粮的小车还没能走完第一趟。','可以给麦田浇水，也可以帮小车过河取粮。')
edit('这粒小小的种子，\n能长出一桌饭吗？','种子已经埋进土里了。\n能让它喝一口水吗？')
edit('两岸都有车辙，\n中间这段路呢？','两道车辙隔着水沟。\n能搭一座稳稳的桥吗？')
edit('我看得见脚边，\n却看不清前面的路。','桥已经搭好了。\n能借台灯照亮对岸吗？')
edit('土块和水滴摆在一起。田里的小苗还在等。','田里还有小苗需要照料。')
edit('case 2:return[o,"宽檐帽在田埂上，等着第一茬麦子。"]','case 2:return[wr(-7.94,.35,.68,16.65*i,7,36),"种子已经下地了。小苗在等一场雨。"]')
edit('"这点水，还没能把土浇透。"','e.runtime.farm.harvested?"把水留在蓝瓶盖里，下一茬我们自己浇。":"小苗还渴着。蓝瓶盖也能替我们存水。"')
edit('水这边的车辙，在对岸又出现了。','两岸的车辙之间，缺一座能过车的桥。')
edit('路已经接上了。可那头的车辙还藏在暗处。','请把灯光借给对岸的车辙。')
edit('车上的粮还在往下搬。大胡子举起小灯，抬头望着台灯。','车上的粮还在往下搬。大胡子举起小灯，准备接手照明。')
edit('大胡子仰着头，把自己的小灯也举了起来。','把台灯转回麦田吧，下一程我们自己照亮。')
edit('这一车出发时，还借过你的光。','小灯亮了。再等一趟，让他们自己把粮运回来。')
edit('大胡子举起小灯，抬头望着台灯。','大胡子说，把台灯转回田边吧。下一趟我们自己点灯。')
edit('function Kg(n){',read('trail.inc')+'\nfunction Kg(n){')
edit('const leaf=bindWishLeaf(v,A);','const leaf=bindWishLeaf(v,A),reportToPlayer=mealTrail();')
edit('const brief=leaf(e,a||j(),s,u===Q,i);','reportToPlayer(e,a||j()||!A.atTable()||g.isPaused()||!!e.gifts.length||!!e.runtime.giftInHand);const brief=leaf(e,a||j(),s,u===Q,i);')

const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('trail.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','petition.inc','trail.inc','trail.css','../Parchment/book.mjs']
const report={id:'RC61',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC61.html',page)
console.log('RC61',report.sha256,bytes)

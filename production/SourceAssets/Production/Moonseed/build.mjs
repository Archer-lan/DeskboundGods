import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Moonseed/',file=root+'神明的桌面-空碟-RC62.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Sundial'})
const prev=JSON.parse(read(root+'Production/Sundial/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'2b720d0ca69a0691fcfe29dc71b7bcaa8847dc14d6fce737dbd8ba142e11a254')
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


for(const flag of ['Af="RC62 ','DeskboundGods-RC62-'])edit(flag,flag.replace('62','63'))
edit('function mealTrail() {',read('moon.inc')+';\nfunction mealTrail() {')
edit('const leaf=bindWishLeaf(v,A),reportToPlayer=mealTrail();','const leaf=bindWishLeaf(v,A),reportToPlayer=mealTrail(),moonSeats=moonTable(A);')
edit('reportToPlayer(e,a||j()','moonSeats(e,a||j()||g.isPaused());reportToPlayer(e,a||j()')
edit('return ["dish","张罗夜宴","黄帽子","还要端上最后一份。","等大家把食物端上长桌，留心送到你面前的蓝边小碟。"]','return moonStatus(n)')
edit('n.setup>0&&e.tick-n.invited>90?h("feast","去看夜宴",n.invited)','n.setup>0&&!e.on&&e.tick-n.invited>90?h("feast","去看夜宴",n.invited)')
edit('moonSeats(e,a||j()||g.isPaused());','if(s==="feast"&&n.served<0&&A.atTable()&&!j()&&u===Q)Q="";moonSeats(e,a||j()||g.isPaused());')
edit('if(k.served>=0)return ["dish","给你的那一份"','if(k.served>=0&&k.wary)return ["dish","给你的那一份","黄帽子","这份晚餐留在祭坛旁。","轻点祭坛旁的蓝边小碟，收下这份晚餐。"];if(k.served>=0)return ["dish","给你的那一份"')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('moon.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','moon.inc','moon.css','../Parchment/book.mjs']
const report={id:'RC63',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC63.html',page)
console.log('RC63',report.sha256,bytes)

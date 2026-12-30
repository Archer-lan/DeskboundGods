import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Iris/',file=root+'神明的桌面-空碟-RC70.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Supperbell'})
const prev=JSON.parse(read(root+'Production/Supperbell/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'3345b434a16131d6f2c48ce2424daff32a34ca4e64f3a2b6ee654a8b8e95e487')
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


for(const flag of ['Af="RC70 ','DeskboundGods-RC70-'])edit(flag,flag.replace('70','71'))

edit('function Iv(n=!1){', read('resolution.inc')+';\nfunction Iv(n=!1){')
edit('let e=n||ha.lite===!0?921600:2073600;return Math.min(n||ha.lite===!0?', 'let e=n||deskResolution.usesLite()?921600:2073600;return Math.min(n||deskResolution.usesLite()?')
edit('a=Yh("detail"),c=Yh("displayTip")','a=Yh("detail"),auto=Yh("autoDetail"),c=Yh("displayTip")')
edit('h(a,!t&&!ha.lite,t||ha.lite?"轻量":"精细"),','h(a,!t&&!deskResolution.usesLite(),t||deskResolution.usesLite()?"轻量":"精细"),h(auto,!t&&!deskResolution.manual()),auto.hidden=t,')
edit('切换视角会直接到达。":f};function p(){d();','切换视角会直接到达。":deskResolution.manual()?"画质已固定。打开自动调节，可以重新按流畅度选择。":deskResolution.usesLite()?"已自动切换到轻量，画面更流畅。手动选择渲染精度即可固定。":"持续卡顿时会切换到轻量。手动选择渲染精度即可固定。"};deskResolution.bind(d);function p(){d();')
edit('a.onclick=()=>{ha.lite=!ha.lite,p(),i()};','a.onclick=()=>{deskResolution.choose();p();i()};auto.onclick=()=>{if(deskResolution.manual())deskResolution.automatic();else ha.lite=deskResolution.usesLite();p();i()};')
edit('let I=Math.min(.12,(B-M)/1e3);!Pr&&!_.title()', 'let I=Math.min(.12,(B-M)/1e3);if(!r&&!Pr)deskResolution.sample(B,!!w.active||!!Nt.follow||Nt.lensMoving||sunWalk.active()||_.filming()||qe.night.review>=0||qe.night.gift&&qe.night.taken<0,o);!Pr&&!_.title()')
edit('sunWalk.leave(true);serviceBell.clear();workingHours.clear();','deskResolution.restart();sunWalk.leave(true);serviceBell.clear();workingHours.clear();')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'<button id="detail">','<button id="autoDetail" type="button"><span>自动调节画质</span><span>开</span></button><button id="detail">')
page=replace(page,'</head>','<style>'+read('enamel.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','resolution.inc','enamel.css','../Parchment/book.mjs']
const report={id:'RC71',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
if(process.argv.includes('--lens')){fs.writeFileSync(out+'trial.html',page);console.log(report.sha256);process.exit(0)}
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC71.html',page)
console.log('RC71',report.sha256,bytes)

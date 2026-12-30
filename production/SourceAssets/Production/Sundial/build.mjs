import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Sundial/',file=root+'神明的桌面-空碟-RC61.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Waybread'})
const prev=JSON.parse(read(root+'Production/Waybread/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'80163ca94f1b0f7938eee4aa2f9d5e54e5dfa3c9a7854b9937b278b791c4e521')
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

for(const flag of ['Af="RC61 ','DeskboundGods-RC61-'])edit(flag,flag.replace('61','62'))
edit('function mealTrail() {',read('sundial.inc')+';\nfunction mealTrail() {')
edit('let selected="", detail=false, old="", lastState=null','workingHours.mount(root);let selected="", detail=false, old="", lastState=null')
edit('if(!visible){if(!root.hidden){root.hidden=true;fold()}age=n.tick;return}', 'workingHours.draw(n,!visible||!paper.hidden);if(!visible){if(!root.hidden){root.hidden=true;fold()}age=n.tick;return}')
edit('Ji.advance(B-y,C)','workingHours.advance(B-y,Ji,C,qe,B)')
edit('function k(B="menu"){if(!_.title()){','function k(B="menu"){workingHours.clear();if(!_.title()){')
edit('function W(){Nt.study?.end(),_.stop()', 'function W(){workingHours.clear();Nt.study?.end(),_.stop()')
edit('等小车完整往返。先前借过光的那一趟仍算协作运粮。','等小车独立往返一趟。沙漏可以快进，点一下桌面就恢复原速。')
edit('["lamp","小车自己走","红头巾","这趟靠自己的灯，粮食回来就能动工。",','["lamp",n.cart.borrowed?"送完这一车":"小车自己走","红头巾",n.cart.borrowed?"这车还借过光，下一趟让我们自己来。":"这趟靠自己的灯，粮食回来就能动工。",')
edit('const name=f.independent?"粮仓":"驿站"','const name=(r.town.builder==="granary"||!r.town.builder&&f.independent)?"粮仓":"驿站"')
edit('保持门前畅通。留意台灯拉绳，月亮信会挂在那里。','先试门，再备齐四捆木料。可以点沙漏快进，快完工时记得看看台灯的红绳。')
edit('轻点右上方的台灯罩，再点左边两块田之间。等三盏村灯全部亮起，再让小车自己跑完一趟。','点台灯罩，再点左边两块田之间。等三盏村灯亮起，小车会自己再跑一趟。可以点沙漏快进。')
edit('if(n.independent&&n.stock>=7){','if(n.independent&&(n.stock>=7||r.town.builder&&r.town.sites.granary.sack)){')
edit('else if(n.independent&&n.stock>=7) next=0','else if(n.independent&&(n.stock>=7||r.town.builder&&r.town.sites.granary.sack)) next=0')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('sundial.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','sundial.inc','sundial.css','../Parchment/book.mjs']
const report={id:'RC62',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{...prev.room,old:prev.room.new},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC62.html',page)
console.log('RC62',report.sha256,bytes)

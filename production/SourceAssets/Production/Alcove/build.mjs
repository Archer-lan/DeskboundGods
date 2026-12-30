import fs from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const es=createRequire(resolve('../../../Game/Prayer/package.json'))('esbuild')
const root='../../../Builds/',out=root+'Production/Alcove/',file=root+'神明的桌面-空碟-RC53.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Cabinet'})
const prev=JSON.parse(read(root+'Production/Cabinet/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'6d265ce478007d92dbb7a456eaf832c18115c5d890138ca4c6809524e8844205')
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
const combine=s=>{
 const q=es.transformSync(s.replace(/\n +/g,'\n'),{minify:true,legalComments:'inline',target:'es2022',charset:'utf8'})
 assert.equal(q.warnings.length,0)
 return q.code.trimEnd()
}
const previous=combine('const cabinetLens='+read('../Cabinet/portrait.inc'))
const places=JSON.parse(read('subjects.json')),tour=JSON.parse(read('tour.json'))
assert.deepEqual(places,prev.room.places)
assert.equal(tour.length,20)
assert.equal(new Set(tour.map(t=>t[1])).size,20)
for(const [name,x,z,y,zoom] of tour){
 assert.ok(input.includes(JSON.stringify([x,name]))&&input.includes(JSON.stringify([x,z,y]).slice(0,-1).replace(',-0.6',',-.6')+','),name)
}
const ui=combine('const cabinetLens='+read('tour.inc'))
let engine=replace(input,previous,ui)
engine=replace(engine,'shelfTip(e,l,A,k),'+JSON.stringify(places),'shelfTip(e,l,A,k),'+JSON.stringify(tour))
// Route short taps through the same capture and 6px drag threshold as the rest of the desk.
engine=replace(engine,'this.active={cat:!n','this.active={study:!n&&t.button===0?this.view.study?.hit(e,i):null,cat:!n')
engine=replace(engine,'else if(s===null){let r=this.lastBlank;', 'else if(s===null&&e.study!=null&&this.view.study.open(e.study,e.cx,e.cy))this.lastBlank.time=-1e3;else if(s===null){let r=this.lastBlank;')
for(const flag of ['Af="RC53 ','DeskboundGods-RC53-'])engine=replace(engine,flag,flag.replace('53','54'))
// Re-focus the macro lens to the actual height of the item in the shot.
engine=replace(engine,'r.focus.value=a.zoom,','r.focus.value=a.zoom+(E.study?.shift()||0),')
// When orbiting a low subject, keep the intended sight line inside room bounds.
// The lamp and hourglass beside the atlas require a higher side view.
engine=replace(engine,'this.atSurvey()){const h=(this.y-i.h)/Math.tan(ym(this.pitch)),e=ym(this.yaw);','this.atSurvey()){this.pitch=this.study?.floor(i,this.yaw,this.pitch)??this.pitch;const h=(this.y-i.h)/Math.tan(ym(this.pitch)),e=ym(this.yaw);')
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
let page=old.slice(0,p)+payload+old.slice(end)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
page=replace(page,counts(data),counts(spec))
// The old return cue was a single hidden div. Its :has rule also matches
// a permanently mounted child of a hidden toolbar, suppressing game hints.
const css=read('../Cabinet/caption.css')
page=replace(page,css,css.slice(css.indexOf('@media(max-width:820px)')))
page=replace(page,'</head>','<style>'+read('tour.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','../Cabinet/portrait.inc','../Cabinet/caption.css','tour.inc','tour.css','tour.json','subjects.json','../Parchment/book.mjs']
const report={id:'RC54',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{old:h(previous),new:h(ui),places,tour},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC54.html',page)
console.log(report.sha256,bytes,bytes-prev.bytes,'gzip',gzipSync(page,{level:9}).length)

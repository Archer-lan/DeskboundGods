import fs from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const req=createRequire(resolve('../../../Game/Prayer/package.json')),ts=req('typescript'),es=req('esbuild')
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
const out='../../../Builds/',root=out+'Production/Parlor/',archive=out+'神明的桌面-空碟-RC38.html'
const previous=out+'神明的桌面-空碟-RC39.html'
if(!fs.existsSync(previous))execFileSync(process.execPath,['build.mjs'],{cwd:'../Hearthside'})
if(!fs.existsSync(archive))execFileSync('python',['build.py'],{cwd:'../Cartography'})
const prior=h(read(previous))
assert.equal(prior,'14fe65a247d0fa2070562b851d40bfba9d62fa197c34bb6d5250c577c6773e05')
let g=read(archive)
const source=h(g)
assert.equal(source,'5841ca8e7aa4249c24c6cb73e292a1cdf9f9166112b78f573ec12f597843dc69')
const assets=s=>Array.from(s.matchAll(/<script [^>]*type="application\/json">([\s\S]*?)<\/script>/g),m=>h(m[1]))
const original=assets(g)
assert.equal(original.length,4)
const transform=s=>{
 const m=es.transformSync(s,{minify:true,legalComments:'inline',charset:'utf8',target:'es2022'})
 assert.equal(m.warnings.length,0)
 return m.code.trimEnd()
}
// Only shorten project functions. The engine, asset payloads and their licenses stay byte-for-byte intact.
let start=g.indexOf('"use strict";(()=>{'),end=g.indexOf('</script>',start),body=g.slice(start,end)
const tree=ts.createSourceFile('game.js',body,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS)
assert.equal(tree.parseDiagnostics.length,0)
const names=new Set('bindTableVisits needlework butterCrust I_ pictureAtWork deskChronicle tableChoreography buildPencil uw villageWoodcut SI eveningEcho divideWafer browseHistory inlayPencil nibShadows carvingPrint nibWater dressTokens A4 _4 W_ Gg SR z3 WC L4 besideWafer sunbeam BM EM SP smallHistory bv honeySculpt Dv'.split(' '))
const patches=[]
function descend(n){
 if(ts.isFunctionDeclaration(n)&&n.name&&names.has(n.name.text)){
  const name=n.name.text
  names.delete(name)
  const begin=n.getStart()+start,finish=n.end+start
  const code=transform(g.slice(begin,finish))
  assert.ok(begin>770000&&code.startsWith('function '+name+'('),name)
  patches.push({begin,finish,name,code})
  return
 }
 ts.forEachChild(n,descend)
}
descend(tree)
assert.equal(names.size,0)
const savings={}
for(const p of patches.reverse()){
 savings[p.name]=Buffer.byteLength(g.slice(p.begin,p.finish))-Buffer.byteLength(p.code)
 g=g.slice(0,p.begin)+p.code+g.slice(p.finish)
}
const part=read('room.inc')
const payload=transform(part.replace(/\n +/g,'\n'))
const first=g.indexOf('function a4(n,e){let t=new Mn({depthWrite:'),last=g.indexOf('var jC=',first)
assert.ok(first>0&&last>first&&last-first<1400)
let delta=Buffer.byteLength(payload)-Buffer.byteLength(g.slice(first,last))
g=g.slice(0,first)+payload+'\n'+g.slice(last)
for(const [a,b] of [
 ['farClip=Math.max(120,this.zoom+36)','farClip=Math.max(120,this.zoom+68)'],
 ['!!i.target&&(!D3(i.target)||this.overLip)','i.target?(!D3(i.target)||this.overLip):Sf(e,t)&&this.view.kitten?.(e,t)'],
 ['this.active={spot:!s&&e.button===0?', 'this.active={cat:!s&&e.button===0&&this.view.kitten?.(t,i),spot:!s&&e.button===0?'],
 ['this.view.visit.move(t.spot)}else if(r===null){','this.view.visit.move(t.spot)}else if(t.cat&&this.view.kitten?.(t.cx,t.cy,true)){this.lastBlank.time=-1e3}else if(r===null){'],
 ['a4(n,a);let d=$C(n)','let breathing=a4(n,a,e);let d=$C(n)'],
 ['let E=A.time-_;if(T!==v||E<0||E>.82','breathing(A.time,e.calm);let E=A.time-_;if(T!==v||E<0||E>.82']
]){
 assert.equal(g.split(a).length,2)
 g=g.replace(a,b)
}
for(const key of ['Af="RC38 ','DeskboundGods-RC38-']){
 assert.equal(g.split(key).length,2)
 g=g.replace(key,key.replace('RC38','RC40'))
}
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC40',source:prior,upstream:source,sha256:h(g),bytes,delta,headroom:8388608-bytes,embedded:original,parts:{'room.inc':h(part),'build.mjs':h(read('build.mjs'))},savings,esbuild:es.version,typescript:ts.version}
console.log(report.sha256,bytes,'scene',delta,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
fs.writeFileSync(out+'神明的桌面-空碟-RC40.html',g)
fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))

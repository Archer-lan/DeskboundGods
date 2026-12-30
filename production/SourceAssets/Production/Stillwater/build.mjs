import fs from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const req=createRequire(resolve('../../../Game/Prayer/package.json')),es=req('esbuild')
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
const out='../../../Builds/',root=out+'Production/Stillwater/',archive=out+'神明的桌面-空碟-RC41.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Viewfinder'})
let g=read(archive)
const source=h(g)
assert.equal(source,'934ed9b6f064b16ec30721ba237f44786ff2f557d5cb3101501574425329e78a')
const assets=s=>Array.from(s.matchAll(/<script [^>]*type="application\/json">([\s\S]*?)<\/script>/g),m=>h(m[1]))
const original=assets(g)
assert.equal(original.length,4)
const transform=s=>{
 const m=es.transformSync(s,{minify:true,legalComments:'inline',charset:'utf8',target:'es2022'})
 assert.equal(m.warnings.length,0)
 return m.code.trimEnd()
}
const patch=(a,b)=>{
 assert.equal(g.split(a).length,2,a)
 g=g.replace(a,()=>b)
}
const ts=req('typescript')
const from=g.indexOf('"use strict";(()=>{'),to=g.indexOf('</script>',from)
const tree=ts.createSourceFile('bundle.js',g.slice(from,to),ts.ScriptTarget.Latest,true,ts.ScriptKind.JS)
assert.equal(tree.parseDiagnostics.length,0)
const targets=new Set(['Mm','bm','G0']),shrink=[]
function descend(node){
 if(ts.isClassExpression(node)&&ts.isVariableDeclaration(node.parent)&&targets.delete(node.parent.name.text)){
  const original=node.getText(tree)
  const m=transform('let local='+original)
  assert.ok(m.startsWith('let local=class{')&&m.endsWith(';'))
  shrink.push([original,m.slice(10,-1)])
  return
 }
 ts.forEachChild(node,descend)
}
descend(tree)
assert.equal(targets.size,0)
for(let [a,b]of shrink)patch(a,b)
const part=read('shelves.inc'),detail=read('hover.inc'),base=read('../Parlor/room.inc')
const room=s=>transform(s.replace(/\n +/g,'\n'))
const spot='// Partition the one mesh by anatomy.'
assert.equal(base.split(spot).length,2)
patch(room(base),room(base.replace(spot,()=>part+'\n'+spot)))
const hover=transform('const shelfTip='+detail)
patch('function bindTableVisits(',hover+'function bindTableVisits(')
patch('const k=f("postmarks"),M=f("pinKey");','const k=f("postmarks"),M=f("pinKey"),look=shelfTip(e,l,A,k);')
patch('w(n),!t||l.ui.hover||!P(C)','w(n),look(n&&!C&&!l.ui.hover),!t||l.ui.hover||!P(C)')
patch('[25,-20,-5,5.8,23]]','[25,-20,-5,5.8,23],[35,1.45,-.6,3.36,15],[-35,2.1,-1.2,2.63,14],[2.3,-29.9,0,3.35,16]]')
patch('const roomDetail=(t,o,s,g,v)=>{let n=t.outside;if(t.outside=null,n&&','const roomDetail=(t,o,s,g,v,peek)=>{let n=peek?null:t.outside;if(!peek)t.outside=null;if(n&&')
patch('#wayside #pinKey svg{color:#654326}', 'body:has(#edgeTip:not([hidden])) #chapterNote{visibility:hidden}#wayside #pinKey{overflow:hidden;transform:translateZ(0)}#wayside #pinKey svg{color:#654326;transform:translateZ(0)}')
patch('#wayside #pinKey[aria-pressed=true] svg{transform:rotate(', '#wayside #pinKey[aria-pressed=true] svg{transform:translateZ(0) rotate(')
for(const key of ['Af="RC41 ','DeskboundGods-RC41-'])patch(key,key.replace('RC41','RC42'))
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC42',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:original,parts:{'shelves.inc':h(part),'../Parlor/room.inc':h(base),'hover.inc':h(detail),'build.mjs':h(read('build.mjs'))},esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
 fs.writeFileSync(out+'神明的桌面-空碟-RC42.html',g)
 fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))
import {wrap} from './weave.mjs'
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
const out='../../../Builds/',root=out+'Production/Spool/',archive=out+'神明的桌面-空碟-RC47.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Wayfinder'})
let g=read(archive)
const source=h(g)
assert.equal(source,'77c5c6482d657899332d105de4d39cf4ace7eb307369035e769fab871e33cfe1')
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
const unpack=transform('const spoolRead='+read('unwind.inc'))
const restore=Function(unpack+';return spoolRead')()
const models={}
const sum=s=>{
 let n=0
 for(let i=0;i<s.length;i++)n=(Math.imul(n,31)+s.charCodeAt(i))>>>0
 return [s.length,n]
}
const pattern=/<script [^>]*type="application\/json">([\s\S]*?)<\/script>/g
const sums=s=>Array.from(s.matchAll(pattern),m=>sum(m[1]))
const oldChecks=g.match(/const sums=(\[\[.*?\]\])/)
assert.deepEqual(JSON.parse(oldChecks[1]),sums(g))
g=g.replace(/<script type="application\/json">(.*?)<\/script>/g,(_,data)=>{
 const fields=JSON.parse(data)
 for(let [name,value] of Object.entries(fields)){
   assert.ok(!models[name])
   const {body,record}=wrap(Buffer.from(value,'base64'),restore)
   models[name]=record
   fields[name]=body
 }
 return '<script type="application/json">'+JSON.stringify(fields)+'</script>'
})
assert.equal(Object.keys(models).length,48)
patch(oldChecks[0],'const sums='+JSON.stringify(sums(g)))
patch('async function gM(n,e){',unpack+'async function gM(n,e){')
patch('if(t[a]=await e.parseAsync(u,"")','if(t[a]=await e.parseAsync(spoolRead(u),"")')
// Three.js links the programs during loading but inspects them lazily on
// first use. Collect their uniforms and attributes together while still on
// the loading screen. This also keeps the renderer's diagnostics enabled.
patch('if(await f4(e,n,Nt.camera),x(),_.title()){','await f4(e,n,Nt.camera);x();for(let program of e.info.programs){program.getUniforms();program.getAttributes()}if(_.title()){')
for(const key of ['Af="RC47 ','DeskboundGods-RC47-'])patch(key,key.replace('RC47','RC48'))
for(let entry of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(entry[1])
assert.equal(assets(g)[3],original[3])
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC48',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:assets(g),previous:original,models,parts:Object.fromEntries(['weave.mjs','unwind.inc','build.mjs'].map(k=>[k,h(read(k))])),esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
 fs.writeFileSync(out+'神明的桌面-空碟-RC48.html',g)
 fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))
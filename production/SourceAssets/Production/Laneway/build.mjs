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
const out='../../../Builds/',root=out+'Production/Laneway/',archive=out+'神明的桌面-空碟-RC44.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Grace'})
let g=read(archive)
const source=h(g)
assert.equal(source,'5cd747c7ff420699103f9fa833893cdcce383c358c9d3c0288953807b2166878')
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
const css=es.transformSync(read('stitch.css'),{loader:'css',minify:true,charset:'utf8'}).code
patch('</head>','<style>'+css+'</style></head>')
patch('function bindTableVisits(e,l,et,nt){',transform('const createStitchBook='+read('thread.inc'))+'function bindTableVisits(e,l,et,nt){')
patch('k.append(i),i});function mt()', 'k.append(i),i});const book=createStitchBook(v,ut,x,c,M,f("stitches"),lt,e);function mt()')
patch('function w(t){M.hidden=!t,k.hidden=!t||!N,','function w(t){M.hidden===t&&(M.hidden=!t),k.hidden!==(!t||!N)&&(k.hidden=!t||!N),')
patch('(e.lensDetail=!0,a.travel=null)}function ht','(e.lensDetail=!0,a.travel=null,book.land(a.place))}function ht')
patch('e.visit={hover:B,hit:pt','e.visit={book,hover:B,hit:pt')
patch('return{peek:this.visit?.save()??null','return{stars:this.visit?.book.read()??0,peek:this.visit?.save()??null')
patch('this.visit?.restore(t.peek)','this.visit?.book.restore(t.stars),this.visit?.restore(t.peek)')
patch('Nt.reset(!0),No.newRun()', 'Nt.reset(!0),Nt.visit?.book.restore(0),No.newRun()')
patch('r.addEventListener("click",l),window.addEventListener("blur"', 'r.addEventListener("click",()=>{l();document.getElementById("desk").focus({preventScroll:true})}),window.addEventListener("blur"')
for(const key of ['Af="RC44 ','DeskboundGods-RC44-'])patch(key,key.replace('RC44','RC45'))
for(let entry of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(entry[1])
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC45',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:original,parts:Object.fromEntries(['thread.inc','stitch.css','build.mjs'].map(k=>[k,h(read(k))])),esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
 fs.writeFileSync(out+'神明的桌面-空碟-RC45.html',g)
 fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))
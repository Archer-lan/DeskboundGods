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
const out='../../../Builds/',root=out+'Production/Wayfinder/',archive=out+'神明的桌面-空碟-RC46.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Handrail'})
let g=read(archive)
const source=h(g)
assert.equal(source,'5a28a6f09a56b8e5ca10ff677cc0d5f1f9594059b3854e3fff14b6b8c5bc0843')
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
const a=g.indexOf('<section id="manual"'),z=g.indexOf('<section id="lost"',a)
assert.ok(a>0&&z>a)
const html=read('guide.html').trim().replace(/>\s+</g,'><')
g=g.slice(0,a)+html+g.slice(z)
const css=es.transformSync(read('guide.css'),{loader:'css',minify:true,target:'es2022',charset:'utf8'})
assert.equal(css.warnings.length,0)
g=g.replace('</head>',()=>'<style>'+css.code+'</style></head>')
assert.ok(g.includes('#mapTabs'))
const tools=transform('const bookNav='+read('guide.inc'))
patch('function $5(n,e,t){',tools+'function $5(n,e,t){')
patch('T.title=()=>a==="title",T.escape','T.title=()=>a==="title",T.showStudy=()=>!U()&&!a,T.escape')
patch('jn("guide").onclick=()=>R("manual")','bookNav(jn,()=>{F();if(!g)jn("atlas").click()},()=>R("manual"),()=>!g||qe.night.review>=0||Nt.seated||Nt.returning||Nt.visit?.state.travel||Nt.visit?.state.place>=0||!jn("postmarks").hidden||!_.showStudy())')

patch('let R=B=>{b=B,_.page(B,qe)','let R=B=>{let fromGuide=b==="manual"&&B==="menu";b=B,_.page(B,qe)')
patch('?.focus({preventScroll:!0}),Mc.scrollTop=0','?.focus({preventScroll:!0}),Mc.scrollTop=0,fromGuide&&jn("guide").focus()')
for(const key of ['Af="RC46 ','DeskboundGods-RC46-'])patch(key,key.replace('RC46','RC47'))
for(let entry of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(entry[1])
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC47',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:original,parts:Object.fromEntries(['guide.html','guide.inc','guide.css','build.mjs'].map(k=>[k,h(read(k))])),esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
 fs.writeFileSync(out+'神明的桌面-空碟-RC47.html',g)
 fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))
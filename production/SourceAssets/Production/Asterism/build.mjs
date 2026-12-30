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
const out='../../../Builds/',root=out+'Production/Asterism/',archive=out+'神明的桌面-空碟-RC49.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Yoke'})
let g=read(archive)
const source=h(g)
assert.equal(source,'f4e837572a8728e6f8c2dbdc72bf01fdf98c88fa8490c5cc490b24642474ea7d')
const assets=s=>Array.from(s.matchAll(/<script [^>]*type="application\/json">([\s\S]*?)<\/script>/g),m=>h(m[1]))
const original=assets(g)
assert.equal(original.length,4)
const patch=(a,b)=>{
 assert.equal(g.split(a).length,2,a)
 g=g.replace(a,()=>b)
}
// Replace the late SVG override at its original place in the cascade.
const spliceAt='#wayside #pinKey svg{transform:none}#wayside #pinKey[aria-pressed=true] svg{transform:none}'
const css=read('pin.css').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n/g,'')
patch(spliceAt,css)
// The game changes the last text node when toggling the map. Don't replace
// that node, change hit rectangles, or maintain a second counter.
patch('</svg>寻景</button>', '</svg><span id="pinTrail" aria-hidden="true">'+'<i></i>'.repeat(8)+'</span>寻景</button>')
patch('g[i].toggleAttribute("data-stitched",n)', 'g[i].toggleAttribute("data-stitched",n),d.querySelector("#pinTrail").children[i].toggleAttribute("data-seen",n)')
for(const key of ['Af="RC49 ','DeskboundGods-RC49-'])patch(key,key.replace('RC49','RC50'))
for(let entry of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(entry[1])
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC50',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:assets(g),previous:original,parts:Object.fromEntries(['pin.css','build.mjs'].map(k=>[k,h(read(k))])),esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
fs.writeFileSync(out+'神明的桌面-空碟-RC50.html',g)
fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))

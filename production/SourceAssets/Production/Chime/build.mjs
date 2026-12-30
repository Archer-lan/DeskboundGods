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
const out='../../../Builds/',root=out+'Production/Chime/',archive=out+'神明的桌面-空碟-RC50.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Asterism'})
let g=read(archive)
const source=h(g)
assert.equal(source,'a9b12fbdb44a9f323a6eb2d33ed2e286e4c7152e0b1eafc5cdf496a99917d528')
const assets=s=>Array.from(s.matchAll(/<script [^>]*type="application\/json">([\s\S]*?)<\/script>/g),m=>h(m[1]))
const original=assets(g)
assert.equal(original.length,4)
const patch=(a,b)=>{
 assert.equal(g.split(a).length,2,a)
 g=g.replace(a,()=>b)
}
// Only prepare materials while the last block is in flight. The gate still
// protects controls, title, restore, audio, and the first submitted frame.
patch('</svg><section class="daybreak">','</svg>'+read('sky.html').trim().replace(/>\s+</g,'><')+'<section class="daybreak">')
patch('</head>', '<style>'+read('sky.css').replace(/\n/g,'')+'</style></head>')
patch("仍在接收游戏文件，收到后会自动继续","游戏还在下载，完成后会自动继续")
 const lamps=g.match(/,S=(u4\(\{scene:n,desk:e?[^\n]*?\}\)),_=A4/)[1]
 patch('if(!await entry.assets)return\n','if(entry.stopped)return\n')
 patch(',S='+lamps+',_=A4',',S=sky,_=A4')
 patch('h.prepare=(e,i,n)=>{','h.queue=(e,i,n)=>{const last=e.getRenderTarget();try{e.setRenderTarget(o);e.compile(i,n);e.getContext().flush()}finally{e.setRenderTarget(last)}},h.prepare=(e,i,n)=>{')
patch('entry.stage="render";so.dataset.phase="lamp",jn("worklight").textContent="点亮桌灯";let m=await qM(n,new wd);','entry.stage="render";let m=await qM(n,new wd);')
patch('n.add(m.scene),Sm.glb=!0;let g=',`n.add(m.scene),Sm.glb=!0;
if(entry.stopped)return
const sky=u4({scene:n,desk:Nt,renderer:e,sun:u,ambient:l,low:r})
if(so.dataset.step==="4"){
 jn("worklight").textContent="收拢村里的声音"
 if(!r&&/^https?:/.test(location.protocol)&&!t.isContextLost())Xg.get(e)?.queue(e,n,Nt.camera)
}
if(!await entry.assets||entry.stopped)return
so.dataset.phase="lamp",jn("worklight").textContent="点亮桌灯"
let g=`)

for(const key of ['Af="RC50 ','DeskboundGods-RC50-'])patch(key,key.replace('RC50','RC51'))
for(let entry of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(entry[1])
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC51',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:assets(g),previous:original,parts:Object.fromEntries(['sky.html','sky.css','build.mjs'].map(k=>[k,h(read(k))])),esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
fs.writeFileSync(out+'神明的桌面-空碟-RC51.html',g)
fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))

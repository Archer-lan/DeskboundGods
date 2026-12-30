import {prioritizeTitle} from './prepare.mjs'
import {pack,alphabet} from './book.mjs'
import fs from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const trial=process.argv.includes('--code')
const root='../../../Builds/',out=root+'Production/Parchment/'
const last=root+'神明的桌面-空碟-RC51.html'
if(!fs.existsSync(last))execFileSync(process.execPath,['build.mjs'],{cwd:'../Chime'})
const read=p=>fs.readFileSync(p,'utf8')
const h=v=>createHash('sha256').update(v).digest('hex')
const game=read(last),source=h(game)
assert.equal(source,'15c231a4c58ab0e9c2b288a9590fb54ced426c5bf0a5ea8096ce0d60ef73ea56')
assert.equal(alphabet.length,91)
const prev=JSON.parse(read(root+'Production/Chime/build.json'))
const p=game.indexOf('<script>window.firstBell.part(1);')
const start=game.indexOf('"use strict";(()=>',p)
const end=game.indexOf('/*! Bundled license information:',start)
assert.ok(p>0&&start>p&&end>start)
const program=game.slice(start,end).replace('Af="RC51 ','Af="RC52 ').replace('DeskboundGods-RC51-','DeskboundGods-RC52-')
// A preceding expression keeps the original semantics of the non-directive
// "use strict" string, which originally followed the three readiness promises.
const raw=Buffer.from(';'+program)
const gz=gzipSync(raw,{level:9})
assert.ok(gunzipSync(gz).equals(raw))
const main=pack(gz)
let page=game.slice(0,start)+'</script><script id="engine" type="application/octet-stream">'+main+'</script><script>window.firstBell.book.boot(document.currentScript.previousElementSibling,document.currentScript.nonce,'+gz.length+','+raw.length+',"'+h(raw)+'");\n'+game.slice(end)
const blocks=[],headers=[]
function swap(a,b){assert.equal(page.split(a).length,2,a.slice(0,95));page=page.replace(a,()=>b)}
const pattern=/<script( id="cues")? type="application\/json">([\s\S]*?)<\/script>/g
page=page.replace(pattern,(all,cue,s)=>{
 const n=blocks.length,entries=Object.entries(JSON.parse(s))
 const parts=entries.map(([,x])=>Buffer.from(x,'base64'))
 const bytes=Buffer.concat(parts),encoded=pack(bytes)
 assert.equal(JSON.stringify(Object.fromEntries(entries.map(([k],i)=>[k,parts[i].toString('base64')]))),s)
 const table=entries.map(([k],i)=>[k,parts[i].length])
 blocks.push({source:h(s),text:s.length,bytes:bytes.length,encoded:encoded.length,hash:h(encoded),table})
 headers.push(table)
 if(trial)return all
 return '<script'+(cue||'')+' type="application/octet-stream">'+encoded+'</script>'
})
assert.equal(blocks.length,4)
const embedded=blocks.map(b=>b.source)
assert.deepEqual(embedded,prev.embedded)
if(!trial){
 for(let i=0;i<3;i++){
  const k='const body=el.textContent;window.__artReady['+i+']'
  swap(k,'const body=window.firstBell.book.unpack('+i+',el.textContent);window.__artReady['+i+']')
 }
 swap('})();window.firstBell.seal()',`})();{
 const box=document.getElementById("cues"),bell=window.firstBell
 if(!bell.stopped&&box)box.textContent=bell.book.unpack(3,box.textContent)||""
 bell.seal()
}`)
}
// Restore the original minimal foreground until the first painted plate.
// The richer layers follow by transition without delaying player controls.
swap('</head>',`<style>
#boot[data-blue] .post-sky{display:none}
@media(prefers-reduced-motion:no-preference){
 #boot:not([data-blue]) .post-sky{animation:mailDawn .5s ease-out both}
 @keyframes mailDawn{from{opacity:0}to{opacity:.86}}
}
</style></head>`)
swap('setTimeout(rise,165)','setTimeout(rise,365)')
swap('b.removeAttribute("data-blue");b.dataset.step=n','if(n>1)b.removeAttribute("data-blue");b.dataset.step=n')
const reader=prioritizeTitle(read('reader.js'))
swap('// The parser may be waiting in the middle of the first bundle.',reader+'\napi.book=openBook('+JSON.stringify(alphabet)+','+JSON.stringify(trial?[]:headers)+')\n')
assert.ok(page.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(page)
const report={id:'RC52',sha256:h(page),bytes,headroom:8388608-bytes,source,embedded,previous:prev.embedded,blocks,
 engine:{source:h(raw),bytes:raw.length,compressed:gz.length,encoded:main.length,digest:h(main)},
 parts:Object.fromEntries(['build.mjs','reader.js','book.mjs','prepare.mjs'].map(f=>[f,h(read(f))]))}
assert.ok(bytes<prev.bytes)
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+(trial?'code.html':'game.html'),page)
fs.writeFileSync(out+(trial?'code.json':'build.json'),JSON.stringify(report,null,2))
if(!trial)fs.writeFileSync(root+'神明的桌面-空碟-RC52.html',page)
console.log(report.sha256,bytes,'saved',prev.bytes-bytes,'gzip',gzipSync(page,{level:9}).length)

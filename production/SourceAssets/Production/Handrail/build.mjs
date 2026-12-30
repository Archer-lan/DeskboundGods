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
const out='../../../Builds/',root=out+'Production/Handrail/',archive=out+'神明的桌面-空碟-RC45.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Laneway'})
let g=read(archive)
const source=h(g)
assert.equal(source,'02010bb2dacb9ecfc3ae6cb4dd36cb6a94a3663c27518099cc9e4aa28bc3eec3')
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
const tools=transform('const railFocus='+read('follow.inc')+';const railRaise='+read('lift.inc')+';const railNotes='+read('notes.inc'))
patch('function $5(n,e,t){',tools+'function $5(n,e,t){')
patch('this.focus.x+=(this.target.x-this.focus.x)*o,this.focus.z+=(this.target.z-this.focus.z)*o,this.zoom+=(this.wanted-this.zoom)*e','railFocus(this,o,a),this.zoom+=(this.wanted-this.zoom)*e')
patch('if(i===this.nearHands)return;const h=this.nearHands+(i-this.nearHands)*(1-Math.exp(-a*12));this.nearHands=Math.abs(i-h)<.001?i:h,this.sync()', 'railRaise(this,i,a)')
patch('let s=this.view.project(this.state().people[e.target],.65);this.progress.style.left=s.x+"px",this.progress.style.top=s.y+"px",warmPress(this.progress,i)','e.fill=i')
patch('const c=a.offsetWidth/2,p=a.offsetHeight,v=this.view.project(r,1.25),m=this.view.project(r,0),f=v.y-p-14;a.style.left=So(n.x,c+10,innerWidth-c-10)+"px",a.style.top=So(f<57?m.y+11:f,8,innerHeight-p-9)+"px";return','return')
patch('Nt.frameHands(yn.lifted,I),l.color','Nt.frameHands(yn.lifted,I),railNotes(w,Nt),l.color')
patch('function warmPress(el,f){','function warmPress(el,f,size){')
patch('brush.lineWidth=width\nbrush.arc','brush.lineWidth=width*Math.pow(44/size,.74)\nbrush.arc')
for(const key of ['Af="RC45 ','DeskboundGods-RC45-'])patch(key,key.replace('RC45','RC46'))
for(let entry of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(entry[1])
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC46',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:original,parts:Object.fromEntries(['follow.inc','lift.inc','notes.inc','build.mjs'].map(k=>[k,h(read(k))])),esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
 fs.writeFileSync(out+'神明的桌面-空碟-RC46.html',g)
 fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))
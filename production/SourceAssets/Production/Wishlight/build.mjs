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
const out='../../../Builds/',root=out+'Production/Wishlight/',archive=out+'神明的桌面-空碟-RC42.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Stillwater'})
let g=read(archive)
const source=h(g)
assert.equal(source,'d2709821effb6bd7e3f8cb2f3a6443b80ca0c1a039175a1d4cf7dd5115681da1')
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
// Four u16 header bytes, xyz deltas by channel and successive index deltas.
// The art, vertex order and original finger weighting must stay bit exact.
const data=g.match(/const I=Uint8Array.from\(atob\("([A-Za-z0-9+/=]{80000,})"\),A=>A.charCodeAt\(0\)\),Q=new DataView\(I.buffer\)/)
assert.ok(data)
const hand=Buffer.from(data[1],'base64'),faces=4+hand.readUInt16LE(0)*6
assert.equal(hand.length,faces+8*hand.readUInt16LE(2))
const bytesIn=[...hand.subarray(0,4)]
for(let p=4;p<hand.length;p+=2){
 const before=p<faces?p<10?0:hand.readInt16LE(p-6):p===faces?0:hand.readInt16LE(p-2)
 const d=hand.readInt16LE(p)-before
 let n=d<0?-2*d-1:2*d
 while(n>=128){bytesIn.push(128|(n&127));n>>>=7}
 bytesIn.push(n)
}
const decode=transform('const unpackPalm='+read('palm.inc'))
const packed=Buffer.from(bytesIn).toString('base64')
const restored=Function(decode+'return unpackPalm')()(packed)
assert.ok(Buffer.from(restored).equals(hand))
patch(data[0],decode+'const I=unpackPalm("'+packed+'"),Q=new DataView(I.buffer)')
const page=transform('const bindWishLeaf='+read('leaf.inc'))
const travel=transform('const returnToVillage='+read('return.inc'))
const css=es.transformSync(read('leaf.css'),{loader:'css',minify:true,charset:'utf8',target:['chrome110','firefox121','safari16']})
assert.equal(css.warnings.length,0)
patch('</head>','<style>'+css.code+'</style></head>')
patch('function _4({desk:',page+travel+'function _4({desk:')
patch('O=-1;function se(e,t,r){let i=t.time','O=-1;const leaf=bindWishLeaf(v,A);function se(e,t,r){let i=t.time')
patch(',v.hidden=!!(a||!s||u===Q),!v.hidden&&u!==N&&(',`;const brief=leaf(e,a||j(),s,u===Q,i);if(brief)h("wish","心愿",e.runtime.lastPrayer+"again");v.hidden=!!(a||!s||u===Q&&!brief),!v.hidden&&u!==N&&(`)
patch('function ge(e,c=!1){if(E.active','function ge(e,c=!1,landed=false){if(E.active')
patch('e==="wish"&&i.prayer===1&&i.runtime.ritual.placed&&i.tick>=211',`if(!landed&&c&&e==="wish"&&i.prayer&&v()&&returnToVillage.far(t.frame())){
  n=t.frame();t.interrupt(false);y=0;A=false;B={approach:i.runtime.lastPrayer,id:i.prayer};a="passage";return
}
e==="wish"&&i.prayer===1&&i.runtime.ritual.placed&&i.tick>=211`)
patch('const r=Math.max(1,1.61/t.camera.aspect),s=y+=i;if(o.album)',`if(o.approach!=null){
 if(o.approach!==e.runtime.lastPrayer||o.id!==e.prayer||e.gifts.length||e.runtime.giftInHand||e.night.invited>=0)return l()
 const result=returnToVillage(n,t.overview(),y+=i)
 t.take(result.frame)
 if(result.done){a="";ge("wish",true,true)}
 return
}
const r=Math.max(1,1.61/t.camera.aspect),s=y+=i;if(o.album)`)
for(const key of ['Af="RC42 ','DeskboundGods-RC42-'])patch(key,key.replace('RC42','RC43'))
for(let entry of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(entry[1])
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC43',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:original,hand:{original:h(hand),restored:h(restored),bytes:hand.length,encoded:packed.length},parts:Object.fromEntries(['leaf.inc','leaf.css','palm.inc','return.inc','build.mjs'].map(k=>[k,h(read(k))])),esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
 fs.writeFileSync(out+'神明的桌面-空碟-RC43.html',g)
 fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))
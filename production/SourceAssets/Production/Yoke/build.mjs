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
const out='../../../Builds/',root=out+'Production/Yoke/',archive=out+'神明的桌面-空碟-RC48.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Spool'})
let g=read(archive)
const source=h(g)
assert.equal(source,'ac33d6677209824f5514a99383db813ff429c69012722e613b35b0c3be9bc1a3')
const assets=s=>Array.from(s.matchAll(/<script [^>]*type="application\/json">([\s\S]*?)<\/script>/g),m=>h(m[1]))
const original=assets(g)
assert.equal(original.length,4)
const moduleCode=file=>{
 const m=es.transformSync(read(file),{minify:true,legalComments:'inline',charset:'utf8',target:'es2022'})
 assert.equal(m.warnings.length,0)
 return m.code.trimEnd()
}
const patch=(a,b)=>{
 assert.equal(g.split(a).length,2,a)
 g=g.replace(a,()=>b)
}
const insert=(a,b)=>patch(a,b+a)
insert('function SP(be,V){',moduleCode('palms.inc')+';'+moduleCode('joinery.inc')+';')
patch('calf:n.p.distanceTo(g.p)}}),v=[];', 'calf:n.p.distanceTo(g.p)}}),fitPalms=prepareGrip($,q,W),v=[];')
patch('dispose(){M.removeFromParent()},update(e){M.parent', 'dispose(){fitPalms(false);M.removeFromParent()},update(e){M.parent')
// In the old pose the grip marker fell inside the rail, and the entire
// hand followed the forearm angle. Target the wrist instead of this marker.
// Reach is solved with the actual segment lengths. The skin curves down
// along both sides of the shaft while its contact stays fixed on grades.
patch('K=t==="push",Te=', 'K=t==="push",onRail=K&&!s&&!n&&!g&&e.id===e.s.cart.driver,weightOnCart=onRail?Ns(e.s.cart.food/6,0,1):0,climb=onRail?Ns((I[0].y-.435)*25,-1,1):0,Te=')
patch('+(K?.057:0),-.19,.49),J=-.05*_', '+(K?.057:0)+.135*weightOnCart+.071*climb,-.19,.49),J=-.05*_;fitPalms(onRail)')
patch('let Ne=Ns(-.026-.77*e.look','let Ne=Ns(-.026+.048*weightOnCart-.05*climb-.77*e.look')
patch('K?(a.y+=.015,a.z-=.009)','onRail?(a.y+=se>.063?.055:.053,a.z-=se+.006):K?(a.y+=.015,a.z-=.009)')
patch('let ye=We+se*(1-S);','let ye=We+(onRail?0:se*(1-S));')
patch('R=Ma(L,l*xe).multiply(ge);if(S&&R.', 'R=onRail?fl(Sr(h.p,w.p),wP):Ma(L,l*xe).multiply(ge);if(S&&R.')
patch('b;for(let y of t){let M=y.material;if(y.name==="Handcart")','b;[a,c]=finishCart(a,c);for(let y of t){let M=y.material;if(y.name==="Handcart")')
patch('y.getMatrixAt(S,v),w.setMatrixAt(S,v);', 'y.getMatrixAt(S,v),v.multiply(new tt().makeRotationY([.33,-.44,.16,.75,-.6,.05][S])),w.setMatrixAt(S,v);')
insert('function $5(n,e,t){',moduleCode('framing.inc')+';')
patch('g.visibleAt={x:y.pose.x,z:y.pose.z,h:M}', 'g.visibleAt={x:y.pose.x,z:y.pose.z,h:M,shaft:g.id===u.cart.driver?r.model.rotation.y:void 0}')
patch('foot:{x:o,z:r,h:k}}}arrivalFrame', 'foot:{x:o,z:r,h:k}};cartView(this,t,i,h,s,this.sight,a)}arrivalFrame')
patch('r=o*o*(3-2*o),n=e.zoom*Math.pow(this.wanted/e.zoom,r),s=Math.abs(this.wanted-e.zoom)<.001?r:(n-e.zoom)/(this.wanted-e.zoom)', 'r=o*o*(3-2*o),distance=cartDistance(this),n=e.zoom*Math.pow(distance/e.zoom,r),s=Math.abs(distance-e.zoom)<.001?r:(n-e.zoom)/(distance-e.zoom)')
patch('railFocus(this,o,a),this.zoom+=(this.wanted-this.zoom)*e','railFocus(this,o,a),this.zoom+=(cartDistance(this)-this.zoom)*e')
// The selective cutaway has a separate near plane. Its safety volume
// used to cover only a person. Allow for the full swept cart and driver
// envelope (max radius <1.2 H), including the lip facing the camera.
// Match the secondary depth plane to the main pass blend threshold.
patch('y.set(A/s,I/l,a,U),r.windowSize.value.set(s/m,l/m),T.copy(n,!1),T.near=a-.58','y.set(A/s,I/l,a-.64*(E.stride?.rail||0),U),r.windowSize.value.set(s/m,l/m),T.copy(n,!1),T.near=y.z-.58')
for(const key of ['Af="RC48 ','DeskboundGods-RC48-'])patch(key,key.replace('RC48','RC49'))
for(let entry of g.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(entry[1])
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC49',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:assets(g),previous:original,parts:Object.fromEntries(['palms.inc','joinery.inc','framing.inc','build.mjs'].map(k=>[k,h(read(k))])),esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
fs.writeFileSync(out+'神明的桌面-空碟-RC49.html',g)
fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))

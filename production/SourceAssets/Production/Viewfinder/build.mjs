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
const out='../../../Builds/',root=out+'Production/Viewfinder/',archive=out+'神明的桌面-空碟-RC40.html'
if(!fs.existsSync(archive))execFileSync(process.execPath,['build.mjs'],{cwd:'../Parlor'})
let g=read(archive)
const source=h(g)
assert.equal(source,'267c49283a23c312de905c112d57c16e04dc4ad31b1305feb0b61dbef3323a52')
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
const part=read('frame.inc'),detail=read('detail.inc')
const i=g.indexOf('let W=(e=0,c=60)=>'),j=g.indexOf(',ye=t.surveyFit=W',i)
assert.ok(i>800000&&j>i&&j-i<510)
const lens=transform('let W='+part).replace(/;$/,'')
assert.ok(lens.startsWith('let W='))
g=g.slice(0,i)+lens+g.slice(j)
const focus=transform('const roomDetail='+detail)
patch('function bindTableVisits(',focus+'\nfunction bindTableVisits(')
// In survey mode extend the cursor-anchored dolly just past the desk.
patch('const low=this.seated?1:this.follow?3.8:Math.min(9,this.wanted)',`const aim=this.ground(x,y,this.y),contact=this.ground(x,y,0)
const tabletop=Math.abs(contact.x)<=19&&Math.abs(contact.z)<=13
const spot=map&&roomDetail(this,x,y,tabletop,direction<0)
const low=this.seated?1:this.follow?3.8:spot?spot.limit:Math.min(map&&!tabletop?16:9,this.wanted)`)
patch(`const aim=this.ground(x,y,this.y)
const contact=this.ground(x,y,0)
const valid=Math.abs(contact.x)<=19&&Math.abs(contact.z)<=13`,`const valid=tabletop||map&&Math.abs(aim.x)<39&&Math.abs(aim.z)<34`)
// Share a single soft limit on the way out. Small scroll steps and a burst of
// steps follow the same line. Entering from the full shot leaves the pointer fixed.
patch(`if(full){tx=0;tz=0}
this.target.x=Ee.clamp(tx,-17,17)
this.target.z=Ee.clamp(tz,-11,11)`,`if(map&&direction>0){
 const r=full?0:Math.min(1,(limit-next)/Math.max(.001,limit-this.wanted))
 tx=this.target.x*r;tz=this.target.z*r
}else if(spot){
 const w=(this.wanted-next)/Math.max(.00001,this.wanted-spot.limit)
 tx=Ee.lerp(this.target.x,spot.fx,w)
 tz=Ee.lerp(this.target.z,spot.fz,w)
}
this.outside=spot&&!full?Object.assign(spot,{target:this.target,zoom:next}):null
this.target.x=Ee.clamp(tx,map?-38:-17,map?38:17)
this.target.z=Ee.clamp(tz,map?-33:-11,map?33:11)`)
patch('let o=this.ground(e,t),s=this.ground(i,r),a=this.framed;', 'let o=this.ground(e,t),s=this.ground(i,r),a=this.framed,wide=this.atSurvey(),bx=wide?Math.max(32,Math.abs(this.focus.x)):17,bz=wide?Math.max(27,Math.abs(this.focus.z)):11;')
patch('this.focus.x+o.x-s.x,-17,17','this.focus.x+o.x-s.x,-bx,bx')
patch('this.focus.z+o.z-s.z,-11,11','this.focus.z+o.z-s.z,-bz,bz')
patch('Math.abs(t.focus.x)<=20&&Math.abs(t.focus.z)<=14','Math.abs(t.focus.x)<=38&&Math.abs(t.focus.z)<=33')
// Turn around a fully framed model rather than an invisible point above it.
patch('Math.min(this.pitch,this.seated?3:28),78),this.sync()}pan(e,t,i,r)',`Math.min(this.pitch,this.seated?3:28),78)
const d=this.outside
if(d&&d.target===this.target&&this.wanted===d.limit&&Math.abs(this.zoom-d.limit)<.04&&this.atSurvey()){
 const r=(this.y-d.h)/Math.tan(ym(this.pitch)),s=ym(this.yaw)
 d.pitch=this.pitch;d.yaw=this.yaw
 this.target.x=this.focus.x=d.fx=Ee.clamp(d.u+r*Math.sin(s),-38,38)
 this.target.z=this.focus.z=d.fz=Ee.clamp(d.v-r*Math.cos(s),-33,33)
}else this.outside=null
this.sync()}pan(e,t,i,r)`)
for(const key of ['Af="RC40 ','DeskboundGods-RC40-'])patch(key,key.replace('RC40','RC41'))
assert.deepEqual(assets(g),original)
assert.ok(g.includes('Copyright 2010-2026 Three.js Authors'))
const bytes=Buffer.byteLength(g), report={id:'RC41',source,sha256:h(g),bytes,headroom:8388608-bytes,embedded:original,parts:{'frame.inc':h(part),'detail.inc':h(detail),'build.mjs':h(read('build.mjs'))},esbuild:es.version}
console.log(report.sha256,bytes,'free',report.headroom)
fs.mkdirSync(root,{recursive:true})
assert.ok(bytes<8388608)
fs.writeFileSync(root+'game.html',g)
 fs.writeFileSync(out+'神明的桌面-空碟-RC41.html',g)
 fs.writeFileSync(root+'build.json',JSON.stringify(report,null,2))
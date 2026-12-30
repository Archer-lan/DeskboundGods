import fs from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const es=createRequire(resolve('../../../Game/Prayer/package.json'))('esbuild')
const root='../../../Builds/',out=root+'Production/Cabinet/',file=root+'神明的桌面-空碟-RC52.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Parchment'})
const prev=JSON.parse(read(root+'Production/Parchment/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'3b48984a5d5c46a330c1f11293230fe45fab9521f55995d64bbda9d76397a852')
assert.equal(prev.sha256,source)
const start=old.indexOf('<script id="engine"'),p=old.indexOf('>',start)+1,end=old.indexOf('</script>',p)
const main=old.slice(p,end)
assert.equal(h(main),data.digest)
const raw=Buffer.alloc(data.compressed)
let bits=0,n=0,k=0
for(let j=0;j<main.length;j+=2){
 bits|=(alphabet.indexOf(main[j])+91*alphabet.indexOf(main[j+1]))<<n
 n+=13
 while(n>=8&&k<raw.length){raw[k++]=bits&255;bits>>>=8;n-=8}
}
assert.equal(pack(raw),main)
const input=gunzipSync(raw).toString('utf8')
assert.equal(h(input),data.source)
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,a.slice(0,115));return s.replace(a,()=>b)}
const combine=s=>{
 const q=es.transformSync(s.replace(/\n +/g,'\n'),{minify:true,legalComments:'inline',target:'es2022',charset:'utf8'})
 assert.equal(q.warnings.length,0)
 return q.code.trimEnd()
}
const cut='// Partition the one mesh by anatomy.'
const base=replace(read('../Parlor/room.inc'),cut,read('../Stillwater/shelves.inc')+'\n'+cut)
const last=combine(base)
assert.ok(input.includes(last))
let s=base
function patch(a,b){s=replace(s,a,b)}
// Keep the world space, the cat's original joints, the textile, wall and floor renderers.
patch('const from=clay.parts.length','const from=clay.parts.length,flat=prints.length')
patch('   draw()','   draw()\n   for(let i=flat;i<prints.length;i++){if(a)prints[i].rotateY(a);prints[i].translate(x,y,z)}')
patch('function post(x,z,h,r){',read('prints.inc')+'\n function post(x,z,h,r){')
patch('const floorTex=new Ur(ink)','hangPictures();\n const floorTex=new Ur(ink)')
patch(cut,read('craft.inc')+'\n'+cut)
patch('joint(7)', 'joint(7)\n installPendulum()')
patch('const pose={value:new Float32Array(4)}','const pose={value:new Float32Array(4)},swing={value:0},hour={value:0}')
patch('vertexColors:true,uniforms:{day,pose,shimmer}','vertexColors:true,uniforms:{day,pose,shimmer,swing,hour}')
patch('uniform vec4 pose;', 'uniform vec4 pose;uniform float swing,hour;')
patch('if(bone==1.){',read('swing.inc')+' else if(bone==1.){')
patch('clock=time','clock=time; swing.value=still?0:.274*sin(time*3.64); hour.value=still?0:time')
for(const line of ['plant(-21,-2,-25,1.62)','plant(3.64,-2,-25,1.37,3)','plant(34.9,-2.65,-8.7,1.52,5)','plant(-34.8,-2.64,9,1.82)'])patch(line,'')
patch('[[-3,-25,.21],[20,-25,-.2],[-34,-7,.12],[9,30,.13],[35,6,-.1]]','[[20,-25,-.2]]')
patch('function shelf(x,z,a,width,height){', 'function shelf(x,z,a,width,height){\n'+read('joinery.inc'))
patch('box(walnut,0,height*.5,-1.76,width,height,.68)','box(back,0,height*.5,-1.76,width,height,.68)')
patch('box(oak,0,y,0,width+.54,.68,5.58,.21)','box(stain,0,y,0,width+.54,.68,5.58,.21)')
patch('box(oak,s*(width/2-.25),height/2,0,.63,height,5)','box(stain,s*(width/2-.25),height/2,0,.63,height,5)')
patch('box(oak,i*w,height*.5,-2.23','box(stain,i*w,height*.5,-2.23')
patch('box(cherry,i*w,height*.25,2.21','if(custom(i,w))continue;box(cherry,i*w,height*.25,2.21')
patch('box(palette[rnd()*8|0],u+w/2,v+h/2,.5,w,h,3.47,.096)','const tone=palette[rnd()*8|0];if(skip(u,w)){u+=w+.054;continue}box(tone,u+w/2,v+h/2,.5,w,h,3.47,.096)')
patch('return exp(-dot(a,a)*.039)', 'return .78*pool(p-vec2(-20.76,-25.28))+.46*pool(p-vec2(35.,6.))+.56*pool(p-vec2(9.4,30.))+.42*pool(p-vec2(-35.,9.))+exp(-dot(a,a)*.039)')
const next=combine(s)
let engine=replace(input,last,next)
const places=JSON.parse(read('subjects.json'))
const anchors=places.map(([name,...v])=>v)
assert.equal(new Set(anchors.map(a=>a[0])).size,places.length)
engine=replace(engine,'[2.3,-29.9,0,3.35,16]]','[2.3,-29.9,0,3.35,16],'+anchors.map(v=>JSON.stringify(v)).join(',')+']')
engine=replace(engine,'[2.3,"待寄的包裹"]]','[2.3,"待寄的包裹"],'+places.map(([name,u])=>JSON.stringify([u,name])).join(',')+']')
const ui=combine('const cabinetLens='+read('portrait.inc'))
engine=replace(engine,'const shelfTip=',ui+'const shelfTip=')
engine=replace(engine,'look=shelfTip(e,l,A,k)','look=cabinetLens(e,l,A,k,shelfTip(e,l,A,k),'+JSON.stringify(places)+')')
engine=replace(engine,'this.arrivalFrame(t,a)))return;if(this.returning)','this.arrivalFrame(t,a)))return;if(this.cabinetMove?.(a))return;if(this.returning)')
for(const flag of ['Af="RC52 ','DeskboundGods-RC52-'])engine=replace(engine,flag,flag.replace('52','53'))
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
let page=old.slice(0,p)+payload+old.slice(end)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
page=replace(page,counts(data),counts(spec))
page=replace(page,'</head>','<style>'+read('caption.css')+'</style></head>')
const bytes=Buffer.byteLength(page)
const files=['build.mjs','prints.inc','craft.inc','swing.inc','joinery.inc','caption.css','portrait.inc','subjects.json','../Parlor/room.inc','../Stillwater/shelves.inc','../Parchment/book.mjs']
const report={id:'RC53',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{old:h(last),new:h(next),places},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC53.html',page)
console.log(report.sha256,bytes,bytes-prev.bytes,'gzip',gzipSync(page,{level:9}).length)

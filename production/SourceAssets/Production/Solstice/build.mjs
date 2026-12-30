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
const root='../../../Builds/',out=root+'Production/Solstice/',file=root+'神明的桌面-空碟-RC57.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Portico'})
const prev=JSON.parse(read(root+'Production/Portico/build.json'))
const old=read(file),source=h(old),data=prev.engine
assert.equal(source,'a167e40727ed60fde4886209d79a6727ffad464da3bda17aeec26743d2d2ad61')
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
import {furnishing} from './workshop.mjs'
const oldRoom=furnishing(read,replace),previous=combine(oldRoom)
assert.ok(input.includes(previous))
const places=JSON.parse(read('../Portico/subjects.json')),tour=JSON.parse(read('../Portico/tour.json'))
assert.deepEqual(places,prev.room.places);assert.deepEqual(tour,prev.room.tour)
let draft=oldRoom
const patch=(a,b)=>draft=replace(draft,a,b)
patch('paper.height=2304','paper.height=3072')
patch('for(let i=0;i<3;i++){\n   c.setTransform(19.2','for(let i=0;i<4;i++){\n   c.setTransform(19.2')
patch("['#477171','#8f614f','#3d6170']","['#477171','#95513c','#3d6170','#68425a']")
patch('if(i!==1){\n    const g=c.createLinearGradient','if(i%2===0){\n    const g=c.createLinearGradient')
const from=draft.indexOf("   }else{\n    oval('#38232d'"),until=draft.indexOf(' const walls=new Ur(paper)')
assert.ok(from>0&&until>from)
patch(draft.slice(from,until),'   }\n'+read('walls.inc')+'\n }\n')
patch('float panel=side+2.*(1.-side)*step(0.,d.z);','float panel=side*(1.+2.*step(d.x,0.))+2.*(1.-side)*step(0.,d.z);')
patch('1.-(panel+(35.-y)/48.)/3.','1.-(panel+(35.-y)/48.)/4.')
patch('vec2(.005,(2.01-panel)/3.),vec2(.995,(2.99-panel)/3.)','vec2(.005,(3.01-panel)/4.),vec2(.995,(3.99-panel)/4.)')
patch('wall=(wall+vec3(.022,.015,.018))', `vec2 local=vec2(abs(where)-mix(31.,16.45,side),hit.y-4.85);
   float ember=1./(1.+dot(local,local)*.18);
   float pane=step(abs(local.x),1.39)*step(abs(local.y),1.9);
   wall+=(1.-.85*day)*shimmer*(vec3(.26,.103,.018)*ember*(.62+1.4*tint)+pane*vec3(.61,.387,.12)*smoothstep(.60,.83,tint.r));
   wall=(wall+vec3(.022,.015,.018))`)
patch('// Partition the one mesh by anatomy.',read('carving.inc')+'\n// Partition the one mesh by anatomy.')
patch('joint(7)\n installPendulum()', 'joint(7)\n installPendulum();clockTrain()')
patch('}else if(bone>=32.){',` }else if(bone==36.||bone==37.){
    // Undo the clock case tilt, rotate about each axle, then tilt it back.
    vec3 centre=vec3(-20.76,3.14,-25.63);
    vec3 p=world-centre;
    float c=cos(.51),s=sin(.51);
    mat2 tilt=mat2(c,s,-s,c);
    p.yz=tilt*p.yz;
    vec2 pin=vec2(bone==36.?-.76:.92,.18);
    float a=hour*(bone==36.?.28:-.392);
    p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*(p.xy-pin)+pin;
    p.yz=mat2(c,-s,s,c)*p.yz;
    world=p+centre;
   }else if(bone>=32.){`)
const ui=combine(draft)
let engine=replace(input,previous,ui)
for(const flag of ['Af="RC57 ','DeskboundGods-RC57-'])engine=replace(engine,flag,flag.replace('57','58'))
const program=Buffer.from(engine),gz=gzipSync(program,{level:9}),payload=pack(gz)
let page=old.slice(0,p)+payload+old.slice(end)
const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
const spec={source:h(program),bytes:program.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
page=replace(page,counts(data),counts(spec))
const bytes=Buffer.byteLength(page)
const files=['workshop.mjs','build.mjs','walls.inc','carving.inc','../Portico/tour.json','../Portico/subjects.json','../Parlor/room.inc','../Stillwater/shelves.inc','../Cabinet/prints.inc','../Cabinet/craft.inc','../Cabinet/joinery.inc','../Cabinet/swing.inc','../Parchment/book.mjs']
const report={id:'RC58',source,sha256:h(page),bytes,headroom:8388608-bytes,embedded:prev.embedded,previous:prev.embedded,blocks:prev.blocks,engine:spec,room:{old:h(previous),new:h(ui),places,tour},parts:Object.fromEntries(files.map(f=>[f,h(read(f))]))}
assert.ok(bytes<8388608&&page.includes('Copyright 2010-2026 Three.js Authors'))
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'game.html',page)
fs.writeFileSync(out+'build.json',JSON.stringify(report,null,2))
if(!process.argv.includes('--stage'))fs.writeFileSync(root+'神明的桌面-空碟-RC58.html',page)
console.log(report.sha256,bytes,bytes-prev.bytes,'gzip',gzipSync(page,{level:9}).length)

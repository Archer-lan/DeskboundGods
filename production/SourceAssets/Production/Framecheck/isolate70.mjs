import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {pack,alphabet} from '../Parchment/book.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root='../../../Builds/',out=root+'Production/Supperbell/',file=root+'神明的桌面-空碟-RC70.html'
const h=v=>createHash('sha256').update(v).digest('hex'),read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync(file))execFileSync(process.execPath,['build.mjs'],{cwd:'../Supperbell'})
const prev=JSON.parse(read(root+'Production/Supperbell/build.json'))
const old=read(file),source=h(old),data=prev.engine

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

const modify=(s,a,b)=>replace(s,a,b)
const dest=root+'Production/Framecheck/'+source.slice(0,10)+'/narrow/'
fs.mkdirSync(dest,{recursive:true})
const warmup=read('preheat.inc')
const results={}
function write(id,engine,style=''){
 const bin=Buffer.from(engine),gz=gzipSync(bin,{level:9}),payload=pack(gz)
 const counts=e=>[e.compressed,e.bytes,'"'+e.source+'"'].join(',')
 const spec={source:h(bin),bytes:bin.length,compressed:gz.length,encoded:payload.length,digest:h(payload)}
 let page=replace(old.slice(0,p)+payload+old.slice(end),counts(data),counts(spec))
 if(style)page=replace(page,'</head>','<style>'+style+'</style></head>')
 if(id==='full') assert.equal(page,old)
 fs.writeFileSync(dest+id+'.html',page)
 results[id]=h(page)
}
write('full',input)
write('hidden',input,'#moonTable{display:none!important}')
write('text',input,'#moonTable .thread,#moonTable .place,#moonTable #dinnerBell{display:none!important}')
write('noInk',input,'#moonTable *{filter:none!important;box-shadow:none!important;animation:none!important;text-shadow:none!important}')
write('noBell',input,'#moonTable #dinnerBell{display:none!important}')
write('noStar',input,'#moonTable .place i,#moonTable .thread{display:none!important}')
write('noLabel',input,'#moonTable .saying{display:none!important}')
const blank=modify(modify(input,'x.visible=!!f.plates[g]||f.setup>=112+g*35','x.visible=false'),'l.visible=u.night.setup>=140','l.visible=false')
write('blank',blank)
const fast=modify(input,'await f4(e,n,Nt.camera);x();for','await f4(e,n,Nt.camera);x();'+warmup+';for')
write('early',fast)
write('separate',input,'#moonTable{isolation:auto;contain:strict;transform:translateZ(0)}#moonTable .saying,#moonTable #dinnerBell,#moonTable .place{will-change:transform}')
write('stay',input,'#moonTable[hidden]{display:block!important;visibility:hidden}#moonTable{contain:strict;will-change:transform}')
write('flat',input,'#moonTable{isolation:auto}#moonTable *{filter:none!important;box-shadow:none!important;animation:none!important;text-shadow:none!important}#moonTable .saying,#moonTable #dinnerBell{background:#154143!important;border-radius:0!important}')
write('font',input,'#moonTable .saying,#moonTable #dinnerBell{font-family:sans-serif!important;font-weight:400!important;letter-spacing:normal!important}')
write('skip',input,'#moonTable .saying span,#moonTable #dinnerBell span{display:none!important}')
write('onlyPlate',input,'#moonTable .saying,#moonTable #dinnerBell{display:none!important}')
write('veil',input,'#moonTable{contain:paint;will-change:transform;isolation:auto}#moonTable *{filter:none!important;box-shadow:none!important;animation:none!important}#moonTable .saying,#moonTable #dinnerBell{transform:translateZ(0);will-change:contents}')
write('edge',input,'#moonTable .saying{position:fixed;bottom:auto;top:38px}#moonTable #dinnerBell{bottom:auto;top:64px}')
write('lacquer',input,"#moonTable{isolation:auto}#moonTable .saying,#moonTable #dinnerBell,#moonTable #dinnerBell[aria-pressed=true],#moonTable #dinnerBell:disabled{background:#164849!important;color:#fff4cf}")
write('vellum',input,"#moonTable{isolation:auto}#moonTable *{filter:none!important;box-shadow:none!important;text-shadow:none!important}#moonTable .place:after{box-shadow:none!important}")
write('leaf',input,"#moonTable{isolation:auto}#moonTable .saying{background:#164849}#moonTable #dinnerBell{background:#fff0ce}#moonTable #dinnerBell[aria-pressed=true]{background:#164849}")
write('glaze',input,"#moonTable{isolation:auto}#moonTable .saying{background:#164849;box-shadow:none}#moonTable #dinnerBell{background:#fff0ce;box-shadow:none}#moonTable #dinnerBell[aria-pressed=true]{background:#164849}#moonTable .place i,#moonTable .thread{filter:none}")
write('ribbon',input,"#moonTable{isolation:auto;contain:paint;will-change:transform}#moonTable .saying{transform:translate3d(-50%,0,0);will-change:contents}#moonTable #dinnerBell{transform:translateZ(0);will-change:contents}#moonTable *{filter:none!important;box-shadow:none!important;animation:none!important}")
write('curve',input,"#moonTable{isolation:auto}#moonTable .saying{background:#164849;box-shadow:none}#moonTable #dinnerBell{background:#fff0ce;box-shadow:none}#moonTable #dinnerBell[aria-pressed=true]{background:#164849}#moonTable .place i,#moonTable .thread{filter:none}#moonTable .place:after{box-shadow:none!important}#moonTable .saying i{box-shadow:none}")
fs.writeFileSync(dest+'variants.json',JSON.stringify({sha256:source,variants:results,script:h(read('isolate70.mjs')),warm:h(warmup)},null,2))
console.log(Object.keys(results))

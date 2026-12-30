import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const rd=s=>readFileSync(s,'utf8')
export const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
export const base=resolve('../../../Builds/Production/Compass')
export const out=resolve('../../../Builds/Production/Voyage')
export const game=resolve(base,'game.html'), h=sha(game)
assert.equal(h,'6128744201e15743b563280e86d21b515e037bddee3bf80f8f699ca35eb89b93')
assert.equal(h,sha(resolve(base,'../../神明的桌面-空碟-RC19.html')))
const input=rd(game)
const injections=[
  ['<title>','<script>'+rd('observer.js')+'</script><title>'],
  ['for(let r=0;r<Math.min(i,4);r++)t()','for(let r=0;r<Math.min(i,4);r++){__voyage.begin();t();__voyage.step()}'],
  ['!Cr&&!M.title()&&Ji.advance(U-y,C),P(U,Math.max(D,0)),_=U','__voyage.head(),!Cr&&!M.title()&&Ji.advance(U-y,C),P(U,Math.max(D,0)),__voyage.tail(qe,Ji,No,yn,Nt,M.title(),g),_=U']
]
function apply(s,from,to){assert.equal(s.split(from).length,2,from.slice(0,65));return s.replace(from,()=>to)}
let html=input
for(const [from,to] of injections)html=apply(html,from,to)
let back=html
for(const [from,to] of injections.toReversed())back=apply(back,to,from)
assert.equal(back===input,true,'probe insertion is reversible')
mkdirSync('test-output',{recursive:true});mkdirSync(out,{recursive:true})
export const file=resolve('test-output/diagnostic.html')
writeFileSync(file,html)
export const identity={sha256:h,probe:sha(file),observer:sha('observer.js'),wrapper:sha('probe.mjs'),reversible:true}


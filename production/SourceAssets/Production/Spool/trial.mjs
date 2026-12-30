import fs from 'node:fs'
import {wrap} from './weave.mjs'
const read=f=>fs.readFileSync(f,'utf8')
const raw=read('../../../Builds/Production/Wayfinder/game.html')
const restore=Function('return ('+read('unwind.inc')+')')()
let models={},summary=[0,0,0,0,0,0,0]
for(let m of raw.matchAll(/<script type="application\/json">(.*?)<\/script>/g)){
 for(let [k,s] of Object.entries(JSON.parse(m[1]))){
   let v=wrap(Buffer.from(s,'base64'),restore)
   models[k]=v.record
   let e=v.record
   ;[e.before,e.level9,e.after,...e.planes,e.ranges].forEach((n,i)=>summary[i]+=n)
 }
}
console.log('models',Object.keys(models).length,'before, level9, after, planes, ranges',summary)
console.log('saved',summary[0]-summary[2],(summary[0]-summary[2])*4/3)
console.log(Object.entries(models).sort(([,a],[,b])=>b.before-b.after-a.before+a.after).slice(0,6).map(([k,t])=>[k,t.bytes,t.before,t.after]))

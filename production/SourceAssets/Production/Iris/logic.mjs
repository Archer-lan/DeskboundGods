import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const h=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const source=readFileSync('resolution.inc','utf8'),checks=[]
let focused=true
function run(ha={}){
 const document={hasFocus:()=>focused}
 const state=vm.runInNewContext(source+';deskResolution',{document,ha})
 let t=0,changes=0,ui=0
 state.bind(()=>ui++)
 return {
   state,ha,changes:()=>changes,
   send(count,dt=25,lock=false){
     for(let j=0;j<count;j++){
       t+=dt
       state.sample(t,lock,()=>changes++)
       assert.equal(changes,ui)
     }
   }
 }
}
const ok=(result,msg)=>{assert.ok(result,msg);checks.push(msg)}
for(const dt of [4.17,16.67,20,20.01]){
 const a=run()
 a.send(300,dt)
 ok(!a.changes()&&!a.state.usesLite(),'Stable '+dt+' ms')
}
for(const dt of [21,26,33.33,55]){
 const a=run()
 const blocks=Math.max(2,Math.ceil(1200/(20*Math.min(dt,50))))
 a.send(8+blocks*20,dt)
 ok(!a.changes(),'No premature change at '+dt+' ms')
 a.send(1,dt)
 ok(a.changes()===1&&a.state.usesLite(),'Sustained '+dt+' ms')
 a.send(720,9)
 ok(a.changes()===1&&a.state.usesLite(),'No oscillation after '+dt+' ms')
}
for(const lite of [true,false]){
 const a=run({lite})
 a.send(350,33)
 ok(a.state.manual()&&a.state.usesLite()===lite&&!a.changes(),'Remember explicit '+String(lite))
 a.state.automatic()
 a.send(120,33)
 ok(!a.state.manual()&&a.changes()===1&&a.state.usesLite(),'Auto after '+String(lite))
 a.state.choose();a.send(112,36)
 ok(a.state.manual()&&a.ha.lite===false&&!a.state.usesLite(),'Manual high overrides measured low '+String(lite))
}
const held=run()
held.send(140,29,true)
ok(held.changes()===0,'Never resize during gesture or protected camera')
held.send(9,29)
ok(held.changes()===0,'Recheck after release')
held.send(1,29)
ok(held.changes()===1,'Only after release')
const uneven=run()
uneven.send(125,27,true)
for(let i=0;i<10;i++)uneven.send(1,i%4===0?16:26)
ok(uneven.changes()===1,'Rough cadence after release')
const recovered=run()
recovered.send(128,27,true);recovered.send(80,16)
ok(!recovered.changes(),'Recovered before release')
const brief=run()
brief.send(48);brief.send(46,10);brief.send(25);brief.send(145,14)
ok(!brief.changes(),'Short bursts')
const back=run()
back.send(41);focused=false;back.send(400);focused=true;back.send(10);back.send(1,260);back.send(35)
ok(!back.changes(),'Blur and long gap')
back.state.restart();back.send(18)
ok(!back.changes(),'Pause clears timing')
const out='../../../Builds/Production/Iris/'
const b=JSON.parse(readFileSync(out+'build.json'))
assert.equal(b.parts['resolution.inc'],h('resolution.inc'))
writeFileSync(out+'logic.json',JSON.stringify({script:h('logic.mjs'),part:b.parts['resolution.inc'],player:b.sha256,checks},null,2))
console.log(checks.length,'verified')

import {go,save,output,snap} from './browser.mjs'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
await go(async open=>{
 const p=await open(1280,720,'manual=1&shadows')
 const report=[]
 for(const [t,lenses] of [[0,['desk','stage']],[25,['basket','stage']],[58,['stage']],[65,['side','eyes']],[93,['desk','stage','side']],[126,['stage','eyes','wide']],[150,['desk','stage','eyes','wide']],[200,['desk','stage']],[300,['desk']]]){
  for(const k of lenses){
   const {image,...meta}=await p.evaluate(([t,k])=>{
     const g=window.__desk
     g.advance(t-g.snapshot().s.tick)
     const info=g.study(k)
     return {...info,image:document.getElementById('desk').toDataURL().split(',')[1]}
   },[t,k])
   writeFileSync(resolve(output,k+'-'+t+'.png'),Buffer.from(image,'base64'))
   report.push({tick:t,lens:k,...meta})
  }
 }
 assert.deepEqual(p.bootInfo.errors,[])
 save('study.json',report)
 console.log('Recorded',report.length,(await snap(p)).s.runtime.ritual)
})

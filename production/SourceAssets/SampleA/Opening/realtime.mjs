import {go} from '../../../Game/tests/browser.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const url=new URL('../../../Builds/空篮祈愿-A2.html',import.meta.url)
const report={sha256:createHash('sha256').update(readFileSync(url)).digest('hex'),viewport:[1280,800],errors:[]}
await go(async(_,browser)=>{
 const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'no-preference'})
 p.on('pageerror',e=>report.errors.push(e.message))
 p.on('requestfailed',r=>report.errors.push(r.failure()?.errorText))
 await p.addInitScript(()=>{
   window.record=()=>{
     const at=id=>document.getElementById(id), sample={events:[],maxFrameGap:0,draws:0}
     window.trace=sample
     let start=null,previous=null
     function check(t){
       if(at('loading')?.hidden){
         if(start===null)start=t
         if(previous!==null)sample.maxFrameGap=Math.max(sample.maxFrameGap,t-previous)
         previous=t;sample.draws++
         const frame=+at('scrub').value
         const label=at('caption').textContent,tag=at('tag').textContent,food=at('flow').textContent
         if(sample.events.at(-1)?.label!==label)sample.events.push({frame,label,tag,food,ms:t-start})
         if(frame===200&&at('play').textContent.includes('重播')){
           sample.ms=t-start
           return
         }
       }
       requestAnimationFrame(check)
     }
     requestAnimationFrame(check)
   }
   window.record()
 })
 await p.goto(url.href)
 for(const branch of ['idle','fed']){
   if(branch==='fed')await p.evaluate(()=>{document.querySelector('[data-branch="1"]').click();window.record()})
   await p.waitForFunction(()=>!!window.trace.ms,null,{timeout:45000})
   const tr=report[branch]=await p.evaluate(()=>window.trace)
   const modes=tr.events.map(e=>e.tag.split('　')[0])
   assert.equal(modes[0],'试装')
   assert.ok(tr.ms>9550)
   if(branch==='idle'){
     assert.deepEqual(tr.events.map(e=>e.label),['两手托着空篮','翻过篮口','篮底朝上，轻轻晃动','篮口重新朝上','还没有食物，再举一次'])
     assert.ok(tr.events.every(e=>e.food.includes('已分食 0 份')))
   }else{
     assert.ok(tr.events.at(-1).food.includes('已分食 6 份'))
     assert.ok(tr.events.some(e=>e.label.includes('带回')))
     assert.equal(modes.at(-1),'灰盒')
   }
   console.log(branch,tr.ms,tr.maxFrameGap,tr.events.map(e=>e.frame))
 }
 assert.deepEqual(report.errors,[])
 writeFileSync(new URL('../../../Builds/SampleA_Evidence/Opening/realtime.json',import.meta.url),JSON.stringify(report,null,2)+'\n')
})


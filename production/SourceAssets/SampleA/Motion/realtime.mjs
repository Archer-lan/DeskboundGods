import {go} from '../../../Game/tests/browser.mjs'
import {writeFileSync, readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const src=new URL('../../../Builds/双辫子取水-A2.html',import.meta.url)
const expected=createHash('sha256').update(readFileSync(src)).digest('hex')
const errors=[]
await go(async(_,browser)=>{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',r=>errors.push(r.url().split('/').at(-1)))
 await p.addInitScript(()=>{
  const marks=[],deltas=[]
  let started=null,prev=0
  window.marks=marks
  const test=t=>{
   const slider=document.getElementById('scrub'),btn=document.getElementById('play')
   if(slider&&document.getElementById('loading').hidden){
    if(started===null)started=t
    else deltas.push(t-prev)
    const v=Number(slider.value)
    const units=document.getElementById('flow').textContent, tag=document.getElementById('caption').textContent
    if(!marks.length||marks.at(-1).units!==units||marks.at(-1).tag!==tag)
      marks.push({frame:v,tag,units,ms:t-started})
    prev=t
    if(v===389&&btn.textContent.includes('重播')){
      deltas.sort((a,b)=>a-b)
      window.result={observations:marks,frameCount:deltas.length+1,
       startupMs:started,elapsedMs:t-started,p95Ms:deltas[Math.floor(.95*deltas.length)],maxMs:deltas.at(-1)}
      return
    }
   }
   requestAnimationFrame(test)
  }
  requestAnimationFrame(test)
 })
 await p.goto(src.href)
 await p.waitForFunction(()=>!!window.result,null,{timeout:60000})
 const record=await p.evaluate(()=>window.result)
 const unique=[...new Set(record.observations.map(o=>o.units))]
 assert.equal(record.observations[0].frame,132,JSON.stringify(record.observations))
 assert.deepEqual(record.observations.map(o=>o.tag),['空碗走向瓶盖','蹲下，碗沿探入水面','一碗水端回田边','倾碗浇向苗根','第一畦收到一碗水'])
 assert.equal(unique.length,3)
 assert.deepEqual(unique,['瓶盖 2.5 碗　手中 0 碗　第一畦 0 碗','瓶盖 1.5 碗　手中 1 碗　第一畦 0 碗','瓶盖 1.5 碗　手中 0 碗　第一畦 1 碗'])
 assert.equal(new Set(record.observations.map(o=>o.tag)).size,5)
 assert.ok(record.elapsedMs>12400)
 assert.deepEqual(errors,[])
 const report={sha256:expected,viewport:[1280,800],playbackRate:1,manualInput:false,errors,...record}
 console.log(report)
 writeFileSync(new URL('../../../Builds/SampleA_Evidence/Motion/realtime.json',import.meta.url),JSON.stringify(report,null,2)+'\n')
})


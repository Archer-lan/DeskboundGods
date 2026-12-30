// Save using normal inputs at a repeatable point. Reload through the real
// game's session loader; only query string changes from stepped to real-time.
import {file,identity,out,sha} from './probe.mjs'
import {createRequire} from 'node:module'
import {writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const {bridge,aim,tickTo,field,road}=await import('../../../Game/Prayer/tests/play.mjs')
const {tap,clickGift}=await import('../../../Game/Prayer/tests/meal.mjs')
const {snap,advance}=await import('../../../Game/Prayer/tests/browser.mjs')
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking']})
async function exercise(kind,preset,index){
 const folder=resolve(out,kind+'-'+preset+'-'+index)
 mkdirSync(folder,{recursive:true})
 const record={identity:{...identity,driver:sha('focus.mjs')},kind,preset,index,errors:[],complete:false,browser:b.version()}
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>record.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))record.errors.push(r.url())})
 p.setDefaultTimeout(17000)
 await p.addInitScript(()=>{
   const evidence=window.titleFrames={changes:[],slow:[],first:[]}
   if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame'))new PerformanceObserver(list=>{
     for(const e of list.getEntries())
       evidence.slow.push([e.startTime,e.duration,e.blockingDuration,e.renderStart,e.styleAndLayoutStart])
   }).observe({type:'long-animation-frame'})
   document.addEventListener('DOMContentLoaded',()=>{
     const el=document.querySelector('#epilogue')
     const probe=new MutationObserver(()=>{
       const t=performance.now()
       if(el.hidden===evidence.changes.at(-1)?.[1])return
       evidence.changes.push([t,el.hidden])
       if(!el.hidden)requestAnimationFrame(()=>{evidence.first.push(performance.now()-t)})
     })
     probe.observe(el,{attributes:true,attributeFilter:['hidden']})
   })
 })
 try{
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows&score')
   await p.click('#whole')
   await bridge(p)
   await tickTo(p,2400);await aim(p,road)
   if(kind==='loaded'){
     const s=await tickTo(p,2860)
     assert.equal(s.bridge.cart,true)
   }else{
     await tickTo(p,4200);await aim(p,field)
     const at=await tickTo(p,7640)
     assert.ok(at.night.invited>=0&&at.stock===12)
     await tap(p,'switch')
     const served=await tickTo(p,8620)
     assert.ok(served.night.served>=0&&served.night.taken<0&&served.night.gift)
   }
   await p.click('#pause')
   if(preset==='lite'){
     await p.click('#settingsButton');await p.click('#detail')
     await p.keyboard.press('Escape')
   }
   const before=await snap(p)
   assert.ok(before.paused)
   record.at=before.s.tick
   await p.evaluate(()=>history.replaceState(null,'','?lab=1&intro&score'))
   await p.reload();await p.waitForSelector('#resume')
   const restored=await snap(p)
   assert.ok(restored.s.tick===before.s.tick&&restored.paused&&restored.s.log.length===before.s.log.length)
   record.display=await p.evaluate(()=>{
     const canvas=document.querySelector('#desk')
     return {size:[canvas.width,canvas.height],focus:document.hasFocus(),manual:__desk.info().manual,quality:document.getElementById('detail').getAttribute('aria-pressed'),renderer:__desk.info().renderer}
   })
   assert.ok(!record.display.manual&&record.display.focus&&record.display.quality===(preset==='fine'?'true':'false'))
   await p.click('#resume')
   const start=Date.now()
   if(kind==='loaded'){
     await p.waitForFunction(()=>!document.getElementById('attention').hidden&&document.getElementById('attention').innerText.includes('迎接粮车'))
     await p.click('#attention');await p.mouse.move(100,280)
     await p.waitForTimeout(6100)
     await p.keyboard.press('Home')
   }else{
     await p.waitForTimeout(850)
     await clickGift(p)
     await p.mouse.move(90,341)
   }
   await p.waitForTimeout(Math.max(50,31400-(Date.now()-start)))
   const end=await snap(p)
   record.end={tick:end.s.tick,loaded:end.s.cart.food,signal:end.s.runtime.signal,seated:end.camera.seated,review:end.s.night.review,
     stock:end.s.stock,events:end.s.log.filter(e=>e.step>record.at).map(x=>[x.kind,x.step])}
   record.title=await p.evaluate(()=>window.titleFrames)
   assert.ok(end.s.tick-record.at>=600)
   if(kind==='loaded')assert.ok(end.s.log.some(e=>e.kind==='deliver')&&!end.s.cart.food)
   else assert.ok(record.title.first.length===1&&end.camera.seated&&end.s.stock===5&&end.s.log.some(e=>e.kind==='reviewEnd'))
   assert.deepEqual(record.errors,[])
   record.complete=true
 }finally{
   const raw=await p.evaluate(()=>window.__voyage?.read()).catch(()=>null)
   if(raw){
     const frames=raw.f.filter(v=>!v[4])
     record.max=frames.reduce((x,v)=>Math.max(x,v[1]),0)
     writeFileSync(resolve(folder,'timeline.json.gz'),gzipSync(JSON.stringify(raw),{level:4}))
   }
   writeFileSync(resolve(folder,'complete.json'),JSON.stringify(record,null,2))
   console.log(kind,preset,index,record.complete,record.max,record.title?.first)
   await p.close()
 }
}
try{for(const scene of process.argv.slice(2)){
 const [kind,preset,start='1',end='3']=scene.split('-')
 for(let i=+start;i<=+end;i++)await exercise(kind,preset,i)
}}finally{await b.close()}

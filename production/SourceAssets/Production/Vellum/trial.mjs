import {shade} from './shade.mjs'
// Isolate the first visible epilogue frame on a new page with a real save.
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

const variants={
  stock:'',
  shade:shade(),
  matte:shade()+'#epilogue:not([hidden]){will-change:auto}',
  hidden:'#epilogue{display:none!important}',
  plain:'#epilogue{background:none!important}',
  cast:'#epilogue{will-change:opacity}',
  flat:'#epilogue,#epilogue *{text-shadow:none!important;filter:none!important}',
  type:'#epilogue,#epilogue *{font-family:SimSun!important}',
  title:'#epilogue .closing{display:none!important}',
  notice:'#attention{display:none!important}'
}
async function trial(key){
 const variant=key.split('-')[0]
 assert.ok(variant in variants)
 const folder=resolve(out,'endcap',key)
 mkdirSync(folder,{recursive:true})
 const record={identity:{...identity,driver:sha('trial.mjs')},variant,key,css:variants[variant],errors:[],complete:false,browser:b.version()}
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
     await tickTo(p,4200);await aim(p,field)
     const at=await tickTo(p,7640)
     assert.ok(at.night.invited>=0&&at.stock===12)
     await tap(p,'switch')
     const served=await tickTo(p,8620)
     assert.ok(served.night.served>=0&&served.night.taken<0&&served.night.gift)

   await clickGift(p)
   await advance(p,344)
   await p.click('#pause')
   const before=await snap(p)
   assert.ok(before.paused)
   record.at=before.s.tick
   record.cue=before.s.night.taken+before.s.night.reviewLength+87
   await p.evaluate(()=>history.replaceState(null,'','?lab=1&intro&score'))
   await p.reload();await p.waitForSelector('#resume')
   const restored=await snap(p)
   assert.ok(restored.s.tick===before.s.tick&&restored.paused)
   if(variants[variant])await p.addStyleTag({content:variants[variant]})
   await p.click('#resume')
   await p.mouse.move(100,330)
   await p.waitForTimeout(4120)
   const end=await snap(p)
   record.title=await p.evaluate(()=>window.titleFrames)
   const raw=await p.evaluate(()=>window.__voyage.read())
   const visible=raw.f.filter(x=>!x[4]&&x[3]>=record.cue-5&&x[3]<=record.cue+32)
   record.worst=visible.reduce((a,v)=>a[1]>v[1]?a:v)
   record.slow=raw.f.filter(r=>!r[4]&&r[1]>35)
   record.full=Math.max(...raw.f.filter(r=>!r[4]).map(r=>r[1]))
   record.end=end.s.tick
   record.seated=end.camera.seated
   console.log(key,record.cue,record.end,record.worst.slice(0,4),record.full,record.title.changes.length)
   assert.ok(end.s.tick>record.cue+30&&record.title.first.length===1&&record.seated&&end.s.stock===5)
   assert.deepEqual(record.errors,[])
   writeFileSync(resolve(folder,'timeline.json.gz'),gzipSync(JSON.stringify(raw)))
   await p.screenshot({path:resolve(folder,'view.jpg'),quality:94})
   record.complete=true
 }finally{
   writeFileSync(resolve(folder,'complete.json'),JSON.stringify(record,null,2))
   await p.close()
 }
}
try{for(const key of process.argv.slice(2))await trial(key)}finally{await b.close()}

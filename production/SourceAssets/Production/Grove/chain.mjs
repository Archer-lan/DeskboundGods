// Actual unmodified offline Web release. Real time, no fixture or game API.
// The only observations are read-only audio scheduling, onscreen UI, session checkpoints.
import {createRequire} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('.',import.meta.url))
const {chromium}=createRequire(resolve(here,'../../../Game/Prayer/package.json'))('playwright-core')
import {execFileSync} from 'node:child_process'
const adapter=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(x=>x.vendor===4098&&x.name==='AMD Radeon(TM) Graphics')
assert.ok(adapter&&/^[-]?\d+,\d+$/.test(adapter.luid))
const input=resolve('../../../Builds/神明的桌面-空碟-RC28.html'),folder=resolve('../../../Builds/Production/Grove/beat/eabe3ddf8a')
const hash=createHash('sha256').update(readFileSync(input)).digest('hex')
assert.equal(hash,'eabe3ddf8a3fa22bde3dd5d639ed0a985c51d39a3e90eabe2f84699364c15c2a')
mkdirSync(folder,{recursive:true})
const log={sha256:hash,script:createHash('sha256').update(readFileSync(new URL(import.meta.url))).digest('hex'),build:'RC28',entry:'local file',description:'Timed scripted gestures, ordinary real-time clock, no game test mode. Sound records source starts, not output levels.',started:new Date().toISOString(),steps:[],errors:[],complete:false}
const dump=()=>writeFileSync(resolve(folder,'chain.json'),JSON.stringify(log,null,2))
const executablePath=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p))
assert.ok(executablePath,'Set CHROME to a local Chromium browser.')
const browser=await chromium.launch({executablePath,headless:true,args:['--use-adapter-luid='+adapter.luid,'--disable-sync','--disable-background-networking','--no-first-run','--enable-unsafe-swiftshader']})
log.browser=browser.version()
const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
p.on('pageerror',e=>log.errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
p.setDefaultTimeout(12000)
const delay=n=>p.waitForTimeout(n)
const start=performance.now()
const elapsed=()=>Math.round((performance.now()-start)/100)/10
log.shots={}
const shot=async name=>{log.shots[name]={sec:elapsed()}}
const rec=(event,data={})=>{log.steps.push({sec:elapsed(),event,...data});dump();console.log(elapsed(),event,JSON.stringify(data).slice(0,165))}
const proj=(x,z,h=0)=>{
 const a=38*Math.PI/180,s=Math.sin(a),c=Math.cos(a),d=360/Math.tan(Math.PI/12)/(32+(z-.45)*c-(h-.35)*s)
 return [640+(x-.45)*d,360-((z-.45)*s+(h-.35)*c)*d]
}
const state=()=>p.evaluate(()=>{
 const k=Object.keys(sessionStorage).find(k=>k.endsWith('/game'))
 if(!k)return null
 const s=JSON.parse(sessionStorage[k]).snapshot,n=s.night
 return {tick:s.tick,generation:JSON.parse(sessionStorage[k]).generation,firstMeal:s.runtime.meal,mealEvents:s.log.filter(e=>['feed','pickup','collect','eat','feast','take','reviewEnd'].includes(e.kind)).map(e=>[e.kind,e.step]),cart:s.cart.phase,cargo:s.cart.food,trip:s.cart.trip,borrowed:s.cart.borrowed,learned:s.runtime.cartLearned,independent:s.runtime.cartIndependent,sun:s.sun,relay:s.runtime.relay,lamps:s.lamps.length,signal:s.runtime.signal,site:s.runtime.town.builder,food:s.eaten,stock:s.stock,bridge:s.bridge.cart,light:s.light,day:s.on,invited:n.invited,served:n.served,taken:n.taken,review:n.review,seated:s.runtime.town.seated,plates:n.plates.filter(Boolean).length,gift:n.gift?.source,wary:n.wary}
})
async function pauseSample(name){
 await p.click('#pause')
 const data=await state()
 rec(name,data)
 await p.click('#resume')
 return data
}
async function hover(pos,match){
 for(const [x,y] of [[0,0],[0,-6],[-5,4],[6,4],[0,8],[10,-8],[-13,-9]]){
  await p.mouse.move(pos[0]+x,pos[1]+y)
  await delay(120)
  const caption=await p.locator('#hint').innerText()
  if(match.test(caption)&&await p.isVisible('#hint'))return [pos[0]+x,pos[1]+y]
 }
 throw Error('Target not indicated '+match)
}
async function light(x,z,title){
 await hover(proj(7.7,6.4,4.8),/灯罩|灯头/)
 await p.mouse.down()
 await p.mouse.move(...proj(x,z),{steps:16})
 await delay(240);await p.mouse.up();await delay(170)
 const saved=await pauseSample(title)
 assert.ok(Math.hypot(saved.light.x-x,saved.light.z-z)<.08)
}
// Deliberately react to visible observations. No debug clock or state writes.
async function watch(text,name,ms,timeout=85000){
 const seen=await p.waitForFunction(word=>{
   const b=document.getElementById('attention')
   return !b.hidden&&b.innerText.includes(word)&&b.innerText
 },text,{timeout})
 assert.ok((await seen.jsonValue()).includes(text))
 await delay(600)
 await shot(name+'-notice')
 await p.click('#attention')
 await p.mouse.move(65,213)
 await delay(ms)
 await shot(name)
 const stateNow=await pauseSample(text)
 assert.ok(await p.isVisible('#home'))
 await p.keyboard.press('Home')
 await p.waitForSelector('#home',{state:'hidden'})
 await delay(1100)
 return stateNow
}
try{
 await p.addInitScript(()=>{
   window.runs=[]
   window.homeKeys=[]
   window.reads=[]
   const spans=window.turns={events:[],tasks:[]}
   if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(list=>{
     for(const a of list.getEntries())spans.tasks.push([a.startTime,a.duration])
   }).observe({type:'longtask'})
   document.addEventListener('click',evt=>{
     const id=evt.target.closest('button')?.id
     if(!['turnPages','historyLive','pause','resume'].includes(id))return
     const at=performance.now(),m={id,at,source:evt.timeStamp}
     spans.events.push(m)
     queueMicrotask(()=>m.dispatch=performance.now())
     requestAnimationFrame(t=>{m.one=performance.now();m.vsync=t;requestAnimationFrame(()=>m.two=performance.now())})
   },true)
   window.addEventListener('click',evt=>{
     const last=spans.events.at(-1)
     if(last&&evt.target.closest('button')?.id===last.id)last.handled=performance.now()
   })
   const onFrame=()=>{window.runs.push(performance.now());requestAnimationFrame(onFrame)}
   requestAnimationFrame(onFrame)
   window.addEventListener('keydown',e=>{if(e.key==='Home')homeKeys.push(performance.now())},true)
   document.addEventListener('click',e=>{const id=e.target.closest('button')?.id
     if(['readCard','readInk','putAway','resume','snap'].includes(id))reads.push([id,performance.now()])
   },true)
   window.cuesPlayed=[]
   const old=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     const a=performance.getEntriesByName('desk-start')[0]
     const r=old.apply(this,args)
     window.cuesPlayed.push({ms:Math.round(performance.now()-(a?.startTime||0)),duration:this.buffer?.duration,rate:this.playbackRate.value,loop:this.loop})
     return r
   }
 })
 await p.goto(pathToFileURL(input).href)
 await p.waitForSelector('#begin',{timeout:40000})
 assert.ok(await p.evaluate(()=>!window.__desk&&!location.search))
 await p.click('#begin')
 await p.click('#pause');await p.click('#settingsButton');await p.click('#detail')
 assert.equal(await p.getAttribute('#detail','aria-pressed'),'false')
 await p.keyboard.press('Escape');await p.click('#resume')
 await p.mouse.move(98,209)
 await delay(3450);await shot('01-prayer')
 assert.equal(await p.isVisible('#hint'),false)
 await delay(7600)
 await p.waitForSelector('#home',{state:'hidden'})
 const sound=await p.evaluate(()=>window.cuesPlayed)
 rec('opening',{starts:sound.slice(0,5)})
 assert.ok(sound.some(x=>Math.abs(x.rate-1.08)<.001)&&sound.some(x=>Math.abs(x.rate-.97)<.001))
 await p.mouse.move(1129,166);await delay(515)
 assert.match(await p.innerText('#hint'),/饼干/)
 await p.mouse.click(1129,166);await delay(320);rec("picked by click",{hint:await p.innerText("#hint")});await p.mouse.move(564,456,{steps:19});await delay(170)
 assert.match(await p.innerText('#hint'),/放到碟里[\s\S]*轻点放下/)
 await p.mouse.click(564,456)
 await p.waitForFunction(()=>!document.getElementById('attention').hidden&&document.getElementById('attention').innerText.includes('走近看看'))
 await p.click('#attention');await p.mouse.move(117,185)
 // The collector approaches from her current job. In the ordinary release
 // the first saved checkpoint can still show an uncollected biscuit.
 await delay(4700);await shot('01b-pickup')
 await delay(2040)
 let meal=await pauseSample('delivery check')
 const deadline=performance.now()+14000
 while(meal.food<6&&performance.now()<deadline){
   await delay(1200)
   meal=await pauseSample('delivery check')
 }
 rec('shared first biscuit',meal)
 await shot('01c-first-meal')
 assert.equal(meal.food,6)
 assert.deepEqual(meal.mealEvents.map(e=>e[0]),['feed','pickup','collect','eat'])
 assert.ok(meal.mealEvents[0][1]<meal.mealEvents[1][1]&&meal.mealEvents[1][1]<meal.firstMeal)
 await p.waitForSelector('#atlas',{state:'visible',timeout:9500});await delay(340);rec('meal auto return')
 await hover(proj(3.4,-7.1,.30),/铅笔/)
 await p.mouse.down()
 await p.mouse.move(...proj(5.06,.46,.30),{steps:23})
 await p.keyboard.press('e');await delay(370)
 await shot('02-crossings')
 assert.match(await p.locator('#hint').innerText(),/两端稳/)
 await p.mouse.up();await p.mouse.move(68,229)
 const laid=await pauseSample('laid pencil')
 assert.ok(laid.bridge)
 await watch('看不清的路','02b-dark',5360)
 await p.keyboard.press('v');await delay(2700)
 await p.mouse.move(1120,350);await p.mouse.down({button:'right'})
 await p.mouse.move(174,350,{steps:90});await p.mouse.up({button:'right'});await delay(900)
 await p.mouse.move(790,534);await p.mouse.wheel(0,-600);await delay(1130)
 await p.mouse.wheel(0,600);await delay(1100)
 const now=()=>p.evaluate(()=>performance.now())
 const markers=[]
 for(let i=0;i<4;i++){
   markers.push(await now())
   await p.click(i?'#edgeNext':'#edgeWalk')
   await delay(3220)
   assert.equal(await p.innerText('#edgeName'),['书顶的蓝鸟','画家的脚印','最后一班邮车','果酱小偷'][i])
 }
 markers.push(await now())
 await p.click('#edgeBack');await delay(2600)
 markers.push(await now())
 assert.ok(await p.isVisible('#edgeWalk'))
 await p.keyboard.press('Home');await delay(2330)
 await p.click('#pause')
 const before=await state()
 await p.click('#snap');await delay(400);await p.click('#readCard')
 await p.waitForSelector('#folio')
 await p.click('#readInk');await delay(350)
 assert.ok(await p.isVisible('#typed'))
 await p.click('#putAway')
 await p.keyboard.press('Escape')
 const after=await state()
 assert.deepEqual(after,before)
 await p.click('#resume');await delay(1200)
 const cupsAt=await now()
 await p.mouse.click(151,240)
 await p.waitForFunction(()=>document.querySelector('#hint').innerText.includes('端稳了'))
 await p.mouse.move(455,370,{steps:24})
 await p.waitForFunction(()=>document.querySelector('#hint').innerText.includes('田畦'))
 await p.keyboard.down('Space')
 const wetAt=await now()
 await p.waitForFunction(()=>/水够了|浇透/.test(document.querySelector('#hint').innerText),null,{timeout:8000})
 await p.keyboard.up('Space')
 const wetEnd=await now()
 await delay(400);await p.keyboard.press('Escape');await delay(280)
 const cupsEnd=await now()
 assert.ok(await p.isVisible('#atlas'))
 rec('cup returned',{cupsAt,wetAt,wetEnd,cupsEnd})
 await p.click('#pause')
 await p.click('#turnPages')
 await p.keyboard.press('End')
 assert.equal(await p.innerText('#historyTitle'),'一本小小的书')
 await delay(430)
 const paperStart=await now()
 await p.click('#historyLive')
 await p.mouse.move(76,304)
 await delay(2690)
 assert.ok(await p.isVisible('#home')&&!await p.isVisible('#note'))
 await p.waitForSelector('#atlas',{timeout:11000})
 const paperEnd=await now()
 assert.ok(paperEnd-paperStart>=8700&&paperEnd-paperStart<11800)
 rec('paper village round trip',{paperStart,paperEnd})
 const {runs,homeKeys,reads,device,visibility}=await p.evaluate(()=>{
  const gl=document.querySelector('#desk').getContext('webgl2')
  return {runs,homeKeys,reads,device:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),visibility:document.visibilityState}
 })
 log.device=device;log.keys=homeKeys;log.reads=reads;log.preset='lite'
 assert.ok(device.includes(adapter.name),device)
 assert.equal(visibility,'visible')
 assert.equal(homeKeys.length,2)
 const slice=(at,span=1000)=>{
   const q=runs.slice(1).map((n,i)=>[runs[i],n-runs[i]]).filter(([t,v])=>t+v>at&&t<=at+span)
   const times=q.map(t=>t[1]).sort((a,b)=>a-b)
   assert.ok(times.length>1)
   return {from:at,span,n:q.length,p95:times[Math.ceil(times.length*.95)-1],longest:times.at(-1),over50:q.filter(t=>t[1]>50)}
 }
 log.intervals={paper:slice(paperStart,paperEnd-paperStart),pour:slice(wetAt,wetEnd-wetAt),cup:slice(cupsAt,cupsEnd-cupsAt),dark:slice(homeKeys[0]),rear:slice(homeKeys[1]),read:slice(reads.find(x=>x[0]==='snap')[1],reads.at(-1)[1]-reads.find(x=>x[0]==='snap')[1]),resume:slice(reads.at(-1)[1])}
 for(const [i,n] of ['robin','paint','post','jam','back'].entries())log.intervals[n]=slice(markers[i],markers[i+1]-markers[i])
 log.turns=await p.evaluate(()=>turns);log.frames=runs;log.note='Intervals between browser animation frame callbacks. Not a count of displayed frames.'
 assert.deepEqual(log.errors,[])
 log.complete=true
 console.log(device,log.intervals)
}catch(e){
 log.failure=String(e.stack||e).slice(0,1300)
 log.lastSave=await state().catch(()=>null)
 log.lastPage=await p.evaluate(()=>Object.fromEntries(['hint','attention','chapterNote','watching','home','epilogue','boot'].map(k=>{
   const b=document.getElementById(k)
   return [k,b?.getClientRects().length?b.innerText.trim().slice(0,180):'']
 }))).catch(()=>null)
 throw e
}finally{

 log.finished=new Date().toISOString()
 dump();await browser.close()
}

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
const out=resolve(here,'../../../Builds/Production/Linen')
const preflight=process.argv[2]==='--rc18'
assert.ok(process.argv.length<=3,'node playthrough.mjs [extracted/index.html | --rc18]')
const input=preflight?resolve(out,'../../神明的桌面-空碟-RC18.html'):resolve(process.argv[2]||resolve(out,'../../神明的桌面-空碟-RC19b.html'))
const hash=createHash('sha256').update(readFileSync(input)).digest('hex')
// The optional frozen comparison file also ships with the source ZIP.
// Only the current RC19b build and archive need local JSON manifests.
if(preflight)assert.equal(hash,'edbd95a4ef62f1f856c124c9348b4ab8bc7a6cbb721fba1e8a209d02bc394aaa')
else{
 const release=JSON.parse(readFileSync(resolve(out,'build.json'),'utf8'))
 assert.equal(hash,release.sha256)
 assert.equal(release.id,'RC19b')
}
const folder=resolve(out,preflight?'Rehearsal':'Runs',hash.slice(0,12))
const shots=resolve(folder,'Complete')
mkdirSync(shots,{recursive:true})
const log={sha256:hash,script:createHash('sha256').update(readFileSync(new URL(import.meta.url))).digest('hex'),build:preflight?'RC18':'RC19b',entry:preflight?'RC18 local rehearsal':process.argv[2]?'extracted/index.html':'local file',description:'Timed scripted gestures, ordinary real-time clock, no game test mode. Sound records source starts, not output levels.',started:new Date().toISOString(),steps:[],errors:[],complete:false}
const dump=()=>writeFileSync(resolve(folder,'complete.json'),JSON.stringify(log,null,2))
const executablePath=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p))
assert.ok(executablePath,'Set CHROME to a local Chromium browser.')
const browser=await chromium.launch({executablePath,headless:true,args:['--disable-sync','--disable-background-networking','--no-first-run','--enable-unsafe-swiftshader']})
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
const shot=async name=>{
 const title=name+'.jpg'
 const bytes=await p.screenshot({path:resolve(shots,title),quality:89})
 log.shots[title]={sec:elapsed(),sha256:createHash('sha256').update(bytes).digest('hex')}
}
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
   window.cuesPlayed=[]
   // A passive tap after the game's compressor. Its output is never
   // connected. Store numeric summaries only, no sample buffers.
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(...a){
     const ok=connect.apply(this,a)
     if(a[0]===this.context.destination&&!window.mixLevels){
       const analyser=this.context.createAnalyser()
       analyser.fftSize=8192
       connect.call(this,analyser)
       const sample=new Float32Array(analyser.fftSize)
       const d=window.mixLevels={sampleRate:this.context.sampleRate,window:sample.length,
         peak:0,reads:0,signal:0,atOrAboveFullScale:0,gaps:0,maxGap:0,perSecond:[]}
       let prev=this.context.currentTime
       setInterval(()=>{
         analyser.getFloatTimeDomainData(sample)
         const t=this.context.currentTime
         let peak=0
         for(let i=0;i<sample.length;i++)peak=Math.max(peak,Math.abs(sample[i]))
         if(t-prev>sample.length/d.sampleRate)d.gaps++
         d.maxGap=Math.max(t-prev,d.maxGap)
         prev=t
         d.reads++
         if(peak>.0001)d.signal++
         if(peak>=1)d.atOrAboveFullScale++
         d.peak=Math.max(d.peak,peak)
         const at=Math.floor(t)
         d.perSecond[at]=Math.max(d.perSecond[at]||0,peak)
       },70)
     }
     return ok
   }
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
 await p.mouse.down();await p.mouse.move(564,456,{steps:19});await delay(170)
 assert.match(await p.innerText('#hint'),/放到碟里/)
 await p.mouse.up()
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
 await p.click('#home');await delay(1120)
 await hover(proj(3.4,-7.1,.30),/铅笔/)
 await p.mouse.down()
 await p.mouse.move(...proj(5.06,.46,.30),{steps:23})
 await p.keyboard.press('e');await delay(370)
 await shot('02-crossings')
 assert.match(await p.locator('#hint').innerText(),/两端稳/)
 await p.mouse.up();await p.mouse.move(68,229)
 const laid=await pauseSample('laid pencil')
 assert.ok(laid.bridge)
 await watch('看不清的路','02b-dark',2250)
 await light(6.75,1.95,'light to bridge')
 await shot('03-bridge')
 const outTrip=await watch('看小车过桥','03a-empty',5200)
 assert.ok(outTrip.cart==='out'&&outTrip.cargo===0)
 const homeTrip=await watch('迎接粮车','03b-loaded',6100)
 assert.ok(homeTrip.cart==='back'&&homeTrip.cargo===6)
 const pull=async pos=>{
   await hover(pos,/灯绳|关灯|开灯/)
   await p.mouse.down();await p.mouse.up();await p.mouse.move(68,201)
 }
 await p.waitForFunction(()=>!document.querySelector('#attention').hidden&&document.querySelector('#attention').innerText.includes('看大胡子举灯'),null,{timeout:30000})
 await delay(460);await shot('03c-torch-notice')
 await p.click('#attention');await p.mouse.move(65,215);await delay(1340)
 await shot('03c-torch')
 const shown=await pauseSample('看大胡子举灯')
 assert.ok(shown.signal>=0&&shown.lamps===0&&shown.trip===1)
 await pull([624,275]);const switched=performance.now()
 await delay(1400);await shot('03d-pull')
 const dark=await pauseSample('把路交给小灯')
 assert.ok(!dark.day&&dark.relay>0&&dark.trip===1)
 await delay(2900);await p.keyboard.press('Home')
 await p.waitForSelector('#home',{state:'hidden'})
 await shot('04-village')
 const relay=await watch('看看村灯','04a-relay',3900)
 assert.ok(relay.lamps>0)
 await delay(Math.max(0,33400-(performance.now()-switched)))
 await shot('04a-three')
 const third=await pauseSample('三盏灯')
 assert.ok(third.lamps===3&&!third.day)
 await pull(proj(5.92,6.4,2.06));await delay(780)
 await light(-8,-1,'light to farm')
 const dock=await watch('去对岸接车','04a-dock',4720)
 assert.ok(dock.trip===2&&!dock.borrowed)
 const spark=await watch('看看太阳纹','04a-sun',2950)
 assert.ok(spark.sun&&spark.learned&&!spark.independent)
 const back=await watch('接他们回家','04a-return',3950)
 assert.ok(back.trip===2&&back.cargo===6)
 const trial=await watch('去看新门','04b-gate',3450,140000)
 assert.equal(trial.site,'station')
 assert.ok(trial.independent&&trial.trip===2)
 await watch('跟着木料走','04b-timber',2850)
 const roof=await watch('去看驿站','04c-station',4450)
 assert.equal(roof.site,'station')
 await p.waitForFunction(()=>!document.getElementById('attention').hidden&&document.getElementById('attention').innerText.includes('月亮信'),null,{timeout:260000})
 await shot('05-letter')
 const ready=await state()
 rec('invitation',ready)
 assert.equal(ready.food,6)
 await hover(proj(5.92,6.4,2.06),/灯绳|关灯/)
 await p.mouse.down();await p.mouse.up();await p.mouse.move(68,229)
 await delay(1200)
 assert.equal((await state()).day,false)
 await shot('06-lanterns')
 await p.waitForFunction(()=>!document.getElementById('attention').hidden&&document.getElementById('attention').innerText.includes('座位'),null,{timeout:110000})
 await delay(1450)
 await p.click('#attention');await delay(1400);await shot('07-feast')
 const supper=await state()
 rec('supper',supper)
 assert.equal(supper.plates,6)
 assert.equal(supper.gift,'trip')
 await hover([669,400],/接礼|蓝边小碟/)
 await p.mouse.down();await p.mouse.up();await p.mouse.move(68,229)
 await delay(1600);await shot('08-gift')
 const taken=await state()
 rec('gift',taken);assert.ok(taken.taken>=0)
 await p.waitForSelector('#epilogue',{timeout:35000})
 await delay(1600);await shot('09-ending')
 assert.equal(await p.innerText('#epilogue strong'),'灯火过桥')
 const end=await pauseSample('seated')
 assert.ok(end.seated&&end.review<0)
 assert.ok(end.plates===6&&end.served>=end.invited&&end.taken>=end.served&&end.stock===ready.stock-7)
 assert.deepEqual(end.mealEvents.map(e=>e[0]),['feed','pickup','collect','eat','feast','take','reviewEnd'])
 assert.equal(await p.getAttribute('#attention','data-mark'),'letter')
 await p.click('#attention');await p.waitForSelector('#turnCard');await delay(440)
 const frozen=await state()
 assert.equal(frozen.seated,true)
 await shot('10-front')
 await p.locator('#turnCard').focus()
 await p.keyboard.press('Enter')
 await p.waitForSelector('#reply');await delay(310)
 assert.equal(await p.getAttribute('#reply','data-route'),'road')
 const inscription=await p.getAttribute('#reply','aria-label')
 assert.match(inscription,/桥那头/)
 await shot('11-reply')
 const saving=p.waitForEvent('download')
 await p.click('#saveCard')
 const file=await saving
 assert.match(file.suggestedFilename(),/灯火过桥-村里的回信/)
 const target=resolve(folder,'live-letter.png')
 await file.saveAs(target)
 const bytes=readFileSync(target)
 assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
 assert.ok(bytes.readUInt32BE(16)===2220&&bytes.readUInt32BE(20)===1275)
 await p.click('#turnCard')
 assert.ok(await p.isVisible('#print')&&!await p.isVisible('#reply'))
 assert.deepEqual(await state(),frozen)
 rec('reply',{tick:frozen.tick,inscription,filename:file.suggestedFilename(),width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),png:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length})
 await p.keyboard.press('Escape')
 await p.click('#resume')
 await p.click('#pause');await p.click('#restart');await p.click('#reset')
 const reset=await state()
 rec('restart',reset)
 assert.ok(reset.tick<20&&reset.food===0&&reset.invited<0)
 assert.ok(reset.generation===end.generation+1&&reset.mealEvents.length===0&&!reset.bridge&&reset.served<0&&reset.taken<0&&reset.stock===0)
 assert.equal(hash,createHash('sha256').update(readFileSync(input)).digest('hex'))
 log.cues=await p.evaluate(()=>window.cuesPlayed)
 log.mix=await p.evaluate(()=>window.mixLevels)
 log.description='Ordinary real-time clock and scripted gestures. Audio source starts plus Web Audio analyser windows after the compressor. No operating-system audio or speaker measurements.'
 assert.ok(log.mix?.signal>50&&Number.isFinite(log.mix.peak))
 assert.ok(log.cues.some(s=>!s.loop&&s.duration>15))
 assert.deepEqual(log.errors,[])
 log.complete=true
}catch(e){
 log.failure=String(e.stack||e).slice(0,1300)
 log.lastSave=await state().catch(()=>null)
 log.lastPage=await p.evaluate(()=>Object.fromEntries(['hint','attention','chapterNote','watching','home','epilogue','boot'].map(k=>{
   const b=document.getElementById(k)
   return [k,b?.getClientRects().length?b.innerText.trim().slice(0,180):'']
 }))).catch(()=>null)
 throw e
}finally{
 if(!log.complete)await shot('error').catch(()=>{})
 log.finished=new Date().toISOString()
 dump();await browser.close()
}

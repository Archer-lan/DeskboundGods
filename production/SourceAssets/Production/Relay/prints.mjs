// Actual unmodified offline Web release. Human time, no fixture or game API.
// The only observations are read-only audio scheduling, onscreen UI, session checkpoints.
import {createRequire} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('.',import.meta.url))
const {chromium}=createRequire(resolve(here,'../../../Game/Prayer/package.json'))('playwright-core')
const out=resolve(here,'../../../Builds/Production/Relay'),key=JSON.parse(readFileSync(resolve(out,'build.json'))).sha256.slice(0,10),route='prints',farm=true,shots=resolve(out,'passes',key,route)
mkdirSync(shots,{recursive:true})
const input=process.argv[2]||resolve(out,'../../神明的桌面-空碟-RC75.html')
const hash=createHash('sha256').update(readFileSync(input)).digest('hex')
assert.equal(hash,JSON.parse(readFileSync(resolve(out,'build.json'))).sha256)
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const log={script:digest('prints.mjs'),runner:digest('prints.py'),shots:{},sha256:hash,entry:process.argv[2]?'extracted/index.html':'local file',description:'Timed scripted gestures, ordinary real-time clock, no game test mode. Sound records source starts, not output levels.',started:new Date().toISOString(),steps:[],errors:[],complete:false}
const dump=()=>writeFileSync(resolve(shots,'result.json'),JSON.stringify(log,null,2))
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-sync','--disable-background-networking','--no-first-run','--enable-unsafe-swiftshader']})
const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
p.on('pageerror',e=>log.errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
p.setDefaultTimeout(12000)
const delay=n=>p.waitForTimeout(n)
const start=performance.now()
const elapsed=()=>Math.round((performance.now()-start)/100)/10
const shot=async name=>{const f=resolve(shots,name+'.jpg');await p.screenshot({path:f,quality:94});log.shots[name+'.jpg']=digest(f)}
const rec=(event,data={})=>{log.steps.push({sec:elapsed(),event,...data});dump();console.log(elapsed(),event,JSON.stringify(data).slice(0,165))}
const proj=(x,z,h=0)=>{
 const a=38*Math.PI/180,s=Math.sin(a),c=Math.cos(a),d=360/Math.tan(Math.PI/12)/(32+(z-.45)*c-(h-.35)*s)
 return [640+(x-.45)*d,360-((z-.45)*s+(h-.35)*c)*d]
}
const state=()=>p.evaluate(()=>{
 const k=Object.keys(sessionStorage).find(k=>k.endsWith('/game'))
 if(!k)return null
 const s=JSON.parse(sessionStorage[k]).snapshot,n=s.night
 return {tick:s.tick,food:s.eaten,stock:s.stock,bridge:s.bridge.cart,light:s.light,day:s.on,invited:n.invited,served:n.served,taken:n.taken,review:n.review,seated:s.runtime.town.seated,plates:n.plates.filter(Boolean).length,gift:n.gift?.source,wary:n.wary}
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
  await delay(485)
  const caption=await p.locator('#hint').innerText()
  if(match.test(caption)&&await p.isVisible('#hint'))return [pos[0]+x,pos[1]+y]
 }
 throw Error('Target not indicated '+match)
}
async function light(x,z,title){
 const handle=await hover(proj(7.7,6.4,4.8),/灯罩|灯头/)
 await p.mouse.click(...handle)
 await p.mouse.move(...proj(x,z),{steps:65});await delay(680)
 assert.match(await p.locator('#hint').innerText(),/轻点照这里/)
 await shot(x>0?'aim-bridge':'aim-field')
 await p.mouse.click(...proj(x,z));await delay(340)
 const saved=await pauseSample(title)
 assert.ok(Math.hypot(saved.light.x-x,saved.light.z-z)<.08)
}
async function waitTick(t){
 const stop=Date.now()+290000
 while(Date.now()<stop){
   const s=await state()
   if(s.tick>=t)return
   assert.equal(await p.isVisible('#note'),false)
   await delay(Math.min(6000,Math.max(1000,(t-s.tick)*50)))
 }
 throw Error('Deadline waiting for '+t)
}
try{
 await p.addInitScript(()=>{
   window.cuesPlayed=[]
   // A passive tap after the game's compressor. Its output is never
   // connected. Store numeric summaries only, no sample buffers.
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(...a){
     const ok=connect.apply(this,a)
     if(a[0]===this.context.destination){
       const analyser=this.context.createAnalyser()
       analyser.fftSize=8192
       connect.call(this,analyser)
       const sample=new Float32Array(analyser.fftSize)
       const d=window.mixLevels={sampleRate:this.context.sampleRate,window:sample.length,
         peak:0,reads:0,signal:0,atOrAboveFullScale:0,gaps:0,maxGap:0,perSecond:[]};
       (window.meterLog??=[]).push(d)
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
 await delay(3450);await shot('01-prayer')
 await delay(7600)
 await p.waitForSelector('#home',{state:'hidden'})
 const sound=await p.evaluate(()=>window.cuesPlayed)
 rec('opening',{starts:sound.slice(0,5)})
 assert.ok(sound.some(x=>Math.abs(x.rate-1.08)<.001)&&sound.some(x=>Math.abs(x.rate-.97)<.001))
 const waitLabel=async (id,word,timeout=40000)=>p.waitForFunction(([id,word])=>{const item=document.querySelector(id);return item?.getClientRects().length&&item.innerText.includes(word)},[id,word],{timeout})
 const ask=async (event,word)=>{
   await waitLabel('#mealTrail .news',word,65000)
   await p.click('#mealTrail .news');await p.click('#mealLetter .how');await delay(300)
   rec(event,{guide:await p.innerText('#mealLetter')});await shot(event)
   await p.keyboard.press('Escape')
 }
 await hover([1129,166],/饼干/)
 await p.mouse.down();await p.mouse.move(...proj(-1.2,-3.05,.427),{steps:25});await delay(390)
 assert.match(await p.locator('#hint').innerText(),/放到碟里/);await shot('01a-meal')
 await p.mouse.up();await p.mouse.move(68,229)
 await waitLabel('#attention','一颗种子')
 await p.click('#attention');await delay(5100);await shot('01b-seed')
 await delay(5000)
 await p.click('#mealTrail .news');await p.click('[data-choice="field"]')
 await p.click('#mealLetter .point')
 await delay(1550);await shot('guide')
 assert.ok(await p.isVisible('#wishPath'))
 rec('show-cup')
 const btn=p.locator('#sundial')
 const pressed=async()=>await btn.getAttribute("aria-pressed")==="true"
 const pass=async (name,finish)=>{
   await btn.waitFor({state:"visible",timeout:8000})
   assert.ok(!await pressed())
   await btn.click()
   assert.ok(await pressed())
   const then=elapsed();rec(name+'-start',{...await state()})
   let was="",index=0,seen=[]
   while(elapsed()-then<115){
     const st=await p.evaluate(()=>{
       const b=document.querySelector('#sundial')
       return {label:b.querySelector('span').textContent,progress:b.style.getPropertyValue("--travel"),visible:!!b.offsetWidth,fast:b.getAttribute("aria-pressed"),message:document.querySelector('#mealTrail .news').innerText,attention:document.querySelector('#attention').innerText}
     })
     if(!st.visible||st.fast!=='true'){
       rec(name+'-stop',{...st,seen,dt:elapsed()-then})
       assert.ok(!await pressed())
       await waitLabel('#mealTrail .news',finish,3000)
       return
     }
     if(st.label!==was){
       was=st.label;seen.push([elapsed(),was])
       await shot(name+'-'+String(++index).padStart(2,'0'))
       console.log('  ',elapsed(),was,st.progress)
     }
     await delay(265)
   }
   throw Error('Time control failed to stop automatically')
 }
 assert.ok(!(await btn.isVisible()))
 if(farm){
   await hover([178,227],/杯/)
   await p.mouse.click(178,227)
   await p.mouse.move(...proj(-12.5,.5),{steps:18})
   await delay(450);await shot('target')
   assert.equal(await p.getAttribute('#wishPath','data-phase'),'place')
   await p.keyboard.down("Space")
   try{await waitLabel('#hint','瓶盖已满',6500)}finally{await p.keyboard.up("Space")}
   await p.mouse.click(...proj(-12.5,.5),{button:"right"});await delay(320)
   await shot("04-water")
   assert.ok(!await p.isVisible('#wishPath'))
   await btn.click();assert.ok(await pressed())
   await p.click('#sunGo')
   await p.waitForSelector('#sunWalk')
   await delay(1440)
   assert.equal(await p.getAttribute('#sunSpeed','aria-pressed'),'true')
   rec('opened',{job:await p.innerText('#sunWord')})
   const shutter=async(index,match)=>{
     if(match)await p.waitForFunction(re=>!document.getElementById('sunWalk').hidden&&new RegExp(re).test(document.getElementById('sunWord').textContent),match,{timeout:105000})
     await delay(1330)
     const job=await p.innerText('#sunWord')
     if(index===1)await p.click('#sunShutter');else await p.keyboard.press('Space')
     await p.waitForFunction(a=>document.querySelectorAll('#sunSlots img:not([hidden])').length===a,index,{timeout:5000})
     await shot('keepsake-'+index)
     rec('shutter-'+index,{job})
   }
   await shutter(1,null)
   await shutter(2,'麦穗渐熟|收割麦子')
   await shutter(3,'钉紧木板|检查新门')
   await p.waitForSelector('#sunWalk',{state:'hidden',timeout:25000})
   await delay(1800)
   assert.equal(await p.isVisible('#sunGo'),false)
   rec('returned',{notice:await p.innerText('#attention')})
 }else{
 await hover([792,601],/铅笔/)
 await p.mouse.down();await p.mouse.move(775,602,{steps:10});await p.mouse.up();await p.mouse.move(68,229)
 await waitLabel('#attention','车轮')
 await p.click('#attention');await delay(5200);await shot('01d-wheel')
 await delay(5200);await ask('01e-cart','车辙')
 await hover([775,602],/铅笔/)
 await p.mouse.down()
 await p.mouse.move(...proj(5.06,.46,.30),{steps:23})
 for(let i=0;i<8;i++)await p.mouse.wheel(0,120);await delay(570)
 await shot('02-crossings')
 assert.match(await p.locator('#hint').innerText(),/两端稳/)
 await p.mouse.up();await p.mouse.move(68,229)
 const laid=await pauseSample('laid pencil')
 assert.ok(laid.bridge)
 await ask('02a-light','暗处');await light(6.75,1.95,'light to bridge')
 await shot('03-bridge')
 await pass("cart","该我们点灯了")
 await ask('03a-relay','该我们点灯了');await delay(6400);await light(-8,-1,'light to farm')
 await shot('04-village')
 await pass('relay','月亮信')
 }
 await waitLabel('#attention','月亮信',350000)
 await shot('05-letter')
 const ready=await state()
 rec('invitation',ready)
 assert.equal(ready.food,6)
 await p.click('#mealTrail .news');await p.click('#mealLetter .point');await delay(1670);await shot('cord')
 await hover(proj(5.92,6.4,2.06),/灯绳|关灯/)
 await p.mouse.down();await p.mouse.up();await p.mouse.move(68,229)
 await delay(1200)
 assert.equal((await state()).day,false)
 await shot('06-lanterns');assert.ok(!await p.isVisible('#wishPath'))
 await p.waitForFunction(()=>!document.getElementById('attention').hidden&&document.getElementById('attention').innerText.includes('座位'),null,{timeout:110000})
 await delay(1450)
 await p.click('#attention');await delay(1400);await shot('07-feast')
 const supper=await state()
 rec('supper',supper)
 assert.equal(supper.plates,6)
 assert.equal(supper.gift,farm?'plot':'trip')
 await hover([669,400],/接礼|蓝边小碟/).catch(async()=>{for(const y of [411,380,438,354,478,517,545])for(const x of [653,617,692,569,737,526,774]){await p.mouse.move(x,y);await delay(435);if(await p.isVisible('#hint')&&/接礼|蓝边小碟/.test(await p.innerText('#hint')))return}throw Error('dish not visible')})
 await p.mouse.down();await p.mouse.up();await p.mouse.move(68,229)
 await delay(1600);await shot('08-gift')
 const taken=await state()
 rec('gift',taken);assert.ok(taken.taken>=0)
 await p.waitForSelector('#epilogue',{timeout:35000})
 await delay(1600);await shot('09-ending')
 const endTitle=await p.innerText('#epilogue strong');assert.ok(endTitle&&(farm?endTitle!=='灯火过桥':endTitle==='灯火过桥'));log.title=endTitle
 const end=await pauseSample('seated')
 assert.ok(end.seated&&end.review<0)
 await p.click('#pause');await p.click('#sunPrints')
 await p.waitForFunction(()=>!document.getElementById('sunSave').disabled)
 await p.click('#sunSelect button:nth-child(2)')
 await shot('album');rec('album',{labels:await p.locator('#sunSelect button').allInnerTexts()})
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#sunSave')])
 const print=resolve(shots,'sheet.png')
 await dl.saveAs(print);log.shots['sheet.png']=digest(print)
 await p.click('#sunBook [data-return]');await p.click('#restart');await p.click('#reset')
 assert.ok(!await p.isVisible('#sunPrints'))
 const reset=await state()
 rec('restart',reset)
 assert.ok(reset.tick<20&&reset.food===0&&reset.invited<0)
 log.cues=await p.evaluate(()=>window.cuesPlayed)
 log.meters=await p.evaluate(()=>window.meterLog);log.mix=log.meters.at(-1)
 log.description='Ordinary real-time clock and scripted gestures. Audio source starts plus Web Audio analyser windows after the compressor. No operating-system audio or speaker measurements.'
 assert.ok(log.mix?.signal>50&&Number.isFinite(log.mix.peak))
 assert.ok(log.cues.some(s=>!s.loop&&s.duration>15))
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 if(!log.complete)await shot('error').catch(()=>{})
 log.finished=new Date().toISOString()
 dump();await browser.close()
}

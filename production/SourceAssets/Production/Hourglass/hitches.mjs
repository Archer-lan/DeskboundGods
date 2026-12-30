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
import {execFileSync} from 'node:child_process'
const out=resolve(here,'../../../Builds/Production/Hourglass')
const input=resolve(out,'release/index.html')
const route=process.argv[2]||'farm',farm=route==='farm',profile=process.argv[3]||'apu'
const gpu=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===(profile==='apu'?4098:4318))
assert.ok(gpu&&/^-?\d+,\d+$/.test(gpu.luid))
const shots=resolve(out,route+'-'+profile+'-'+(process.argv[4]||'01'))
mkdirSync(shots,{recursive:true})
const hash=createHash('sha256').update(readFileSync(input)).digest('hex')
assert.equal(hash,'b7e9dacc49e9f8ed4c5a2b3487aa0dbbe925dca9a1294627ce59a74eb8ff2da6')
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const log={script:digest('hitches.mjs'),profile,route,shots:{},sha256:hash,entry:'release/index.html',description:'Timed scripted gestures, ordinary real-time clock, no game test mode. Sound records source starts, not output levels.',started:new Date().toISOString(),steps:[],errors:[],complete:false}
const dump=()=>writeFileSync(resolve(shots,'result.json'),JSON.stringify(log,null,2))
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-sync','--disable-background-networking','--no-first-run','--use-adapter-luid='+gpu.luid]})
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
 if(x<0){rec(title,{x,z});return}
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
  // Timestamp actual WebGL rendering callbacks only. Store large arrays outside the route log.
  const q=window.trace76={frames:[],input:[],tasks:[],sizes:[],events:[],pace:[],store:[]}
  const frameRequest=window.requestAnimationFrame.bind(window),proto=WebGL2RenderingContext.prototype,clear=proto.clear
  let pending=null,sz='',shown=''
  proto.clear=function(...args){
    if(pending&&this.canvas.id==='desk'){
     pending[3]++
     const size=this.canvas.width+'x'+this.canvas.height
     if(sz!==size){q.sizes.push([performance.now(),size]);sz=size}
    }
    return clear.apply(this,args)
  }
  window.requestAnimationFrame=cb=>frameRequest(t=>{
   const row=pending=[t,performance.now(),0,0]
   try{return cb(t)}
   finally{
     row[2]=performance.now();pending=null
     if(row[3]){
       q.frames.push(row)
       const btn=document.getElementById('sundial')
       if(btn){
         const next=(btn.hidden?'-':btn.getAttribute('aria-pressed'))+' '+btn.querySelector('span')?.textContent
         if(next!==shown){shown=next;q.pace.push([row[2],next])}
       }
     }
   }
  })
  for(const key of ['focus','blur','visibilitychange','pagehide','pageshow'])window.addEventListener(key,e=>{if(e.target===document||e.target===window)q.events.push([performance.now(),e.type,document.hasFocus(),document.visibilityState])},true)
  const observer=new PerformanceObserver(records=>{for(const e of records.getEntries())q.tasks.push([e.startTime,e.duration])});observer.observe({type:'longtask',buffered:true})
  for(const key of ['pointerdown','pointerup','keyup','keydown','wheel'])window.addEventListener(key,e=>q.input.push([performance.now(),e.type,e.code||e.button,e.target.id]),{capture:true,passive:true})
  const write=Storage.prototype.setItem
  Storage.prototype.setItem=function(k,v){
    const t=performance.now()
    try{return write.call(this,k,v)}
    finally{if(k.endsWith('/game'))q.store.push([t,performance.now()-t,v.length])}
  }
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
 log.hardware=await p.evaluate(()=>{const c=document.getElementById('desk').getContext('webgl2');return c.getParameter(c.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
 assert.ok(log.hardware.includes(gpu.name),log.hardware)
 log.version=browser.version()
 log.origin=await p.evaluate(()=>performance.timeOrigin)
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
 await delay(5000);await ask('01c-harvest','麦田')
 const btn=p.locator('#sundial')
 const pressed=async()=>await btn.getAttribute("aria-pressed")==="true"
 async function disrupt(){
 const probe=async duration=>{
  const info=await p.evaluate(async ms=>{
    const d=document.getElementById('sundial'),v=document.getElementById('paceChoice')
    const read=()=>({ts:performance.now(),active:d.getAttribute('aria-pressed'),caption:d.innerText,card:v.getBoundingClientRect().width>0,paused:document.getElementById('note').open,focus:document.hasFocus(),visible:!document.hidden})
    const waitFrame=()=>new Promise(res=>requestAnimationFrame(res))
    await waitFrame()
    const old=read()
    const start=performance.now()
    // Occupy just this page's main thread. Time, state, browser focus and input are untouched.
    while(performance.now()-start<ms){}
    const end=performance.now()
    await waitFrame();await waitFrame();await waitFrame()
    return {old,duration:end-start,now:read()}
  },duration)
  rec('hitch-'+duration,info)
  assert.ok(info.old.active==='true'&&info.old.card&&!info.old.paused&&info.old.focus&&info.old.visible)
  assert.ok(info.now.focus&&info.now.visible&&!info.now.paused)
  return info.now
 }
 let s=await probe(230)
 assert.equal(s.active,'true')
 await delay(1050)
 s=await probe(730)
 assert.equal(s.active,'false')
 assert.equal(s.card,false)
 await delay(1200)
 await shot('after-stall')
 const still=await p.locator('#sundial').innerText()
 assert.ok(still.includes('快进'))
 assert.ok(!await pressed())
 const label=await p.innerText('#paceResume')
 assert.match(label,/已回原速/)
 assert.match(label,/再快进/)
 assert.ok(await p.isVisible('#paceResume'))
 if(farm)await p.click('#paceResume')
 else{await p.focus('#paceResume');await p.keyboard.press('Enter')}
 await delay(540)
 rec('clicked',{label,how:farm?'pointer':'Enter',caption:await p.innerText('#paceChoice')})
 assert.ok(!await p.isVisible('#paceResume')&&await p.isVisible('#paceChoice'))
 const ok=await pressed()
 rec('recover',{ok,still})
 assert.ok(ok)
 await shot('resumed')
}
 const idle=async kind=>{
   let tested=false
   const then=elapsed()
   rec(kind+'-start',{...await state()})
   let was='',shown=false,began=false,last=0
   const samples=log.passage=[]
   while(elapsed()-then<185){
     const s=await p.evaluate(()=>{
       const card=document.getElementById('waypost'),b=document.getElementById('paceChoice'),d=document.getElementById('sundial')
       return {job:d.querySelector('span').textContent,card:!!card.offsetWidth,tag:card.querySelector('.here span')?.textContent,
        stage:card.dataset.stage,moving:d.getAttribute('aria-pressed')==='true',available:!!b.offsetWidth,choice:b.innerText,
        next:document.getElementById('attention').innerText,letter:document.querySelector('#mealTrail .news').innerText}
     })
     const sig=[s.job,s.tag,s.card,s.stage,s.moving,s.available,s.choice].join('|')
     if(sig!==was||elapsed()-last>4){
       last=elapsed();was=sig
       samples.push({time:last,...s})
       console.log(kind,last,s.job,s.tag,s.moving,s.available,s.choice.replaceAll('\n',' '))
       dump()
     }
     if(!shown&&s.available){shown=true;await shot('choice')}
     if(!began&&s.moving){
       began=true;await shot('faster')
     }
     if(!tested&&s.moving&&s.stage==='2'){
       tested=true;await disrupt()
     }
     if(s.letter.includes('月亮信')){
       rec(kind+'-stop',{seconds:elapsed()-then,...s})
       assert.ok(!s.moving&&!s.available&&!s.card)
       break
     }
     await delay(190)
   }
   const start=samples.find(s=>s.available),quick=samples.find(s=>s.moving)
   assert.ok(start&&quick&&quick.time-start.time>=7&&quick.time-start.time<12,'Eight seconds to decline')
   assert.ok(samples.some(s=>s.stage==='2'&&s.moving&&s.job==='检查新门'),'Re-engaged fast-forward to last inspection')
   assert.ok(tested&&samples.every(s=>!s.moving||s.card))
   assert.ok(samples.at(-1).letter.includes('月亮信'))
 }
 assert.ok(!(await btn.isVisible()))
 if(farm){
   await hover([178,227],/杯/)
   await p.mouse.click(178,227)
   await p.mouse.move(...proj(-12.5,.5),{steps:18})
   await delay(450);await p.keyboard.down("Space")
   try{await waitLabel('#hint','水够了',6500)}finally{await p.keyboard.up("Space")}
   await delay(410)
   const meter=await p.innerText('#bowls'),hint=await p.innerText('#hint')
   rec('stop-water',{meter,hint})
   assert.match(meter,/两碗齐了/)
   assert.match(hint,/右键收杯/)
   await shot('both')
   await p.mouse.click(...proj(-12.5,.5),{button:"right"});await delay(320)
   await shot("04-water")
   await idle("field")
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
 await waitLabel('#mealTrail .news','该我们点灯了',85000)
 assert.ok(!await pressed()&&!await p.isVisible('#waypost'))
 await ask('03a-relay','该我们点灯了');await delay(6400);await light(-8,-1,'light to farm')
 await shot('04-village')
 await idle('relay')
 }
 await waitLabel('#attention','月亮信',350000)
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
 await p.click('#pause');await p.click('#restart');await p.click('#reset')
 const reset=await state()
 rec('restart',reset)
 assert.ok(reset.tick<20&&reset.food===0&&reset.invited<0)
 log.cues=await p.evaluate(()=>window.cuesPlayed)
 log.mix=await p.evaluate(()=>window.mixLevels)
 log.description='Real time, normal Web ZIP, visible page. Scripted inputs. Only two deliberate main-thread hitches during automatic fast-forward. Tested manual recovery.'
 assert.ok(log.mix?.signal>50&&Number.isFinite(log.mix.peak))
 assert.ok(log.cues.some(s=>!s.loop&&s.duration>15))
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 if(!log.complete)await shot('error').catch(()=>{})
 const trace=await p.evaluate(()=>window.trace76)
 if(trace){const path=resolve(shots,'frames.json');writeFileSync(path,JSON.stringify(trace));log.trace=digest(path)}
 log.finished=new Date().toISOString()
 dump();await browser.close()
}

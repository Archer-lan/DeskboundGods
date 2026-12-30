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
const out=resolve(here,'../../../Builds/Production/Hourglass'),key=JSON.parse(readFileSync(resolve(out,'build.json'))).sha256.slice(0,10),route=process.argv[3]||'road',farm=route==='sow',shots=resolve(out,'return',key,route)
mkdirSync(shots,{recursive:true})
const input=process.argv[2]||resolve(out,'../../神明的桌面-空碟-RC76.html')
const hash=createHash('sha256').update(readFileSync(input)).digest('hex')
assert.equal(hash,JSON.parse(readFileSync(resolve(out,'build.json'))).sha256)
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const log={script:digest('pressure.mjs'),runner:digest('pressure.inc'),shots:{},sha256:hash,entry:process.argv[2]?'extracted/index.html':'local file',description:'Timed scripted gestures, ordinary real-time clock, no game test mode. Sound records source starts, not output levels.',started:new Date().toISOString(),steps:[],errors:[],complete:false}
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

 const path=p.locator('#wishPath .pin ellipse').first()
 const point=async()=>{
    const a=await path.boundingBox();assert.ok(a)
    await p.mouse.move(a.x+a.width/2,a.y+a.height/2,{steps:16})
 }
 async function reply(kind){
   const card=p.locator('#vow button[data-kind="'+kind+'"]')
   await card.waitFor({state:'visible',timeout:12000})
   rec('choose-'+kind,{text:await p.innerText('#vow')})
   await shot('respond-'+kind)
   await card.click()
   await path.waitFor({state:'visible',timeout:7000});await delay(1250)
   rec('find-'+kind,{prompt:await p.innerText('#wishPath span')})
   await shot('find-'+kind)
   await point();await p.mouse.down()
   if(kind==='pencil')await p.keyboard.press('e')
   await delay(340);await point();await delay(415)
   const cue=await p.innerText('#wishPath span')
   assert.match(cue,{cup:/按住空格/,pencil:/搭稳/,lamp:/点亮对岸/,return:/田间/}[kind])
   rec('drop-'+kind,{cue});await shot('drop-'+kind)
   if(kind==='cup'){
     assert.ok(await p.isVisible('#bowls'))
     await p.keyboard.down('Space')
     try{await waitLabel('#bowls','松开',4500)}finally{await p.keyboard.up('Space')}
     await p.waitForFunction(()=>document.querySelectorAll('#bowls svg.full').length===2)
     rec('enough',{note:await p.innerText('#bowls')})
     await shot('two-bowls');await p.keyboard.press('Escape')
   }
   await p.mouse.up();await p.mouse.move(68,229);await delay(550)
 }
 assert.equal(await p.locator('#vow .promises button').count(),2)
 if(farm){
    await reply('cup')
const faster=p.locator('#paceChoice')
    await faster.waitFor({state:'visible',timeout:72000})
    const pointButton=async id=>{
      const target=await p.locator(id).boundingBox();assert.ok(target)
      await p.mouse.move(target.x+target.width-26,target.y+target.height*.5)
    }
    const stall=async()=>p.evaluate(async()=>{
       const frame=()=>new Promise(r=>requestAnimationFrame(r))
       await frame()
       const t=performance.now()
       while(performance.now()-t<655){}
       await frame();await frame();await frame()
    })
    await pointButton('#paceChoice')
    await p.mouse.down();await stall();await p.mouse.up()
    await delay(350)
    assert.ok(!await pressed())
    const recover=p.locator('#paceResume')
    assert.match(await recover.innerText(),/保持原速/)
    rec('held-down',{fast:await pressed(),prompt:await recover.innerText()})
    await shot('still')
    await delay(8250)
    assert.ok(!await pressed()&&await recover.isVisible())
    const samples=[]
    for(const [width,height] of [[1920,1080],[1041,540],[1040,540],[901,516],[900,516],[778,420],[777,420],[640,360],[606,420],[605,480],[580,350],[495,360],[480,360],[479,320],[390,740],[361,600],[360,610],[320,640],[1280,720]]){
       await p.setViewportSize({width,height})
       await delay(170)
       const frame=await p.evaluate(()=>{
         const $=id=>document.getElementById(id)
         const r=$('waypost').getBoundingClientRect()
         const button=$('paceResume'),target=button.getBoundingClientRect()
         const clash=Array.from(document.querySelectorAll('button,#chapterNote')).filter(el=>{
            if(!el.getClientRects().length||$('waypost').contains(el)||getComputedStyle(el).visibility==='hidden'||Number(getComputedStyle(el).opacity)<.05)return false
            const b=el.getBoundingClientRect()
            return Math.min(b.right,r.right)>Math.max(b.left,r.left)+1&&Math.min(b.bottom,r.bottom)>Math.max(b.top,r.top)+1
         }).map(el=>el.id||el.className)
         return {width:innerWidth,height:innerHeight,stage:$('waypost').dataset.stage,box:[r.x,r.y,r.right,r.bottom],clash,
           hit:button.contains(document.elementFromPoint(target.x+target.width*.7,target.y+target.height/2)),
           visible:!!target.width&&tagName(button),ok:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}
         function tagName(el){return el.innerText}
       })
       samples.push(frame);log.geometry=samples;dump()
       if(frame.clash.length||!frame.ok||[320,480,580,606,640,900,1280].includes(width))await shot('resume-'+width)
    }
    assert.ok(samples.every(s=>!s.clash.length&&s.hit&&s.ok&&s.visible))
    await recover.focus()
    await p.keyboard.press('Space')
    await delay(310)
    assert.ok(await pressed()&&await faster.isVisible())
    rec('keyboard',{fast:true})
    await pointButton('#paceChoice');await p.mouse.down();await stall();await p.mouse.up();await delay(410)
    assert.ok(!await pressed()&&await recover.isVisible())
    assert.match(await recover.innerText(),/已回原速/)
    await shot('again')
    await p.click('#sundial');await delay(320)
    assert.ok(await pressed()&&!await recover.isVisible())
    rec('hourglass',{fast:true})
    await p.click('#pause');await delay(380);await p.click('#resume');await delay(810)
    assert.ok(!await pressed()&&!await recover.isVisible()&&!await faster.isVisible())
    assert.deepEqual(log.errors,[])
    rec('pause',{restored:true})
    log.complete=true

 }
}finally{
 if(!log.complete)await shot('error').catch(()=>{})
 log.finished=new Date().toISOString()
 dump();await browser.close()
}

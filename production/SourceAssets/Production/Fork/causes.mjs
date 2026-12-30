import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Fork'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'causes',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('causes.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'causes.json'),JSON.stringify(log,null,2))
process.env.GRAYBOX_RESULTS=folder
const {farming,pour,moveHome,state}=await import('../../../Game/Prayer/tests/meal.mjs')
const {drag,letGo,tickTo,aim}=await import('../../../Game/Prayer/tests/play.mjs')
async function walk(w,h,kind,start){
 const id=w+'x'+h+'-'+kind,r=log.cases[id]={checks:[],spots:[]}
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:kind==='calm'?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
 p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url().slice(0,100))})
 const check=(v,k)=>{assert.ok(v,id+' '+k);r.checks.push(k)}
 const shot=async label=>{
   const file=id+'-'+label+'.jpg',dest=join(folder,file)
   await p.screenshot({path:dest,quality:94});log.shots[file]=sha(dest)
 }
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const key=async (k,n=1)=>{await p.keyboard.press(k);if(n)await step(n)}
 const click=async (q,n=1)=>{await p.click(q);if(n)await step(n)}
 const project=([x,z,y])=>p.evaluate(([x,z,y])=>__desk.screen({x,z},y),[x,z,y])
 const point=at=>p.evaluate(at=>__desk.screen(at,.28),at)
 const inside=q=>q.x>=0&&q.x<w&&q.y>=0&&q.y<h
 const snap=()=>p.evaluate(()=>{
   const {camera:s,s:d}=__desk.snapshot()
   const a=document.querySelector('#attention'),b=document.querySelector('#chapterNote')
   return {tick:d.tick,prayer:d.prayer,camera:s,title:a.hidden?'':a.innerText,note:b.hidden?'':b.innerText}
 })
 try{
    p.setDefaultTimeout(13000)
    await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows'+(kind==='rain'?'&case=jointEarly':''))
    await p.waitForFunction(()=>!!window.__desk,null,{timeout:42000})
    if(await p.isVisible('#whole'))await click('#whole',2)
    else await step(2)
    let target=8
    if(kind==='soil'){
      await tickTo(p,1451)
      await pour(p,{x:-4,z:.5},44);target=3
    }
    if(kind==='bowl'){
      target=4
      await drag(p,'cookie',{x:0,z:-4});await letGo(p)
      await pour(p,{x:-4,z:.5},44)
      await pour(p,{x:-12.5,z:.5},54)
      await tickTo(p,1149)
      const t=Math.atan2(11.9,13.5)
      const across={x:12*Math.cos(t)+2.75*Math.sin(t),z:-4+12*Math.sin(t)-2.75*Math.cos(t)}
      await drag(p,'cap',across,.42);await letGo(p);await aim(p,{x:2,z:0})
      r.cap=(await state(p)).water.cap
      await tickTo(p,1245)
      await aim(p,{x:-8,z:-1})
    }
    if(kind==='door'){
      target=7
      await farming(p)
      await tickTo(p,5821)
      const site=(await state(p)).night.granary.pose
      const v=await moveHome(p,'eraser',site)
      if(!v.valid){
        for(let j=0;j<46;j++){
           await step(4)
           if(await p.evaluate(()=>__desk.snapshot().ui.preview?.valid))break
        }
      }
      check(await p.evaluate(()=>__desk.snapshot().ui.preview?.valid),'doorway accessible');await letGo(p)
      r.gate=site
    }
    for(let i=0;i<250;i++){
      const s=await snap()
      if(s.prayer===target&&s.title){r.asked=s;break}
      await p.evaluate(()=>__desk.advance(24))
    }
    const q=await state(p)
    check(r.asked,'request visible '+JSON.stringify([q.tick,q.prayer,q.runtime.farm.wait,q.hazard.joint,q.runtime.lastPrayer,q.night.granary.progress]))
    await click('#attention',1)
    await p.mouse.move(w*.16,h*.33);await step(31);r.near=await snap();await shot('charm')
    check(r.near.prayer===target&&inside(await point({x:-1.2,z:-3.05})),'altar')
    await step(67);r.scene=await snap();await shot('place')
    const at=r.gate||{x:-5.2,z:.5}
    check(r.scene.note&&r.scene.prayer===target&&inside(await point(at)),kind+' scene '+r.scene.note)
    if(r.cap){
      await step(87);await shot('source');r.projected=await point(r.cap);r.source=await snap()
      check(inside(r.projected)&&r.source.prayer===4&&r.source.camera.focus.x>5,'water source visible across river')
    }
    if(kind==='rain'){
      await step(87);await shot('other');r.other=await snap()
      check(inside(await point({x:5,z:.15}))&&r.other.camera.focus.x>2,'other side of rain')
    }
    await step(105);r.end=await snap()
    check(r.end.camera.zoom===r.asked.camera.zoom,'returns')
    r.pass=true
 }catch(e){r.failure=e.stack.slice(0,370);console.log('FAIL',id,r.failure);r.last=await snap().catch(()=>null);await shot('failed')}
 finally{write();await p.close()}
}
try{
 for(const mode of ['rain','door','soil','bowl']){
   if(process.argv[2]&&mode!==process.argv[2])continue
   await walk(960,540,mode)
 }
 log.complete=Object.keys(log.cases).length===4&&!log.errors.length&&Object.values(log.cases).every(r=>r.pass)
 console.log(Object.values(log.cases).map(r=>[r.pass,r.checks.length,r.cap,r.projected]),log.errors.slice(0,4))
 if(!Object.values(log.cases).every(r=>r.pass)||log.errors.length)process.exitCode=1
}finally{write();await b.close()}

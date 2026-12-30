// Sweep real key presses. Save sampled view matrices and selected frames, no game hooks besides the built-in replay clock.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const prev=process.argv.includes('--old')
const root=resolve('../../../Builds/Production/Spindle'),file=resolve(root,prev?'../../神明的桌面-空碟-RC31.html':'../../神明的桌面-空碟-RC32.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'arc',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('arc.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'arc.json'),JSON.stringify(log,null,2))
const same=(a,b)=>['x','z','y','zoom','yaw','pitch','fov'].every(k=>Math.abs(a[k]-b[k])<.002)
const names=['书顶的蓝鸟','画家的脚印','缝星星的小兔','最后一班邮车','盛星星的勺子','果酱小偷','乘风去寄信']
const n=prev?[0,1,3,5]:[0,1,2,3,4,5,6]
const round=v=>Math.round(v*1000)/1000
async function sweep(width,height){
 const id=width+'x'+height
 const p=await b.newPage({viewport:{width,height},offline:true})
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 const data=log.cases[id]={travel:[],checks:[],measure:[]}
 const check=(ok,title)=>{assert.ok(ok,title);data.checks.push(title)}
 const shot=async tag=>{const name=id+'-'+tag+'.jpg',path=resolve(folder,name);await p.screenshot({path,quality:91});log.shots[name]=sha(path)}
 const advance=(k=0)=>p.evaluate(k=>{
   for(let j=0;j<k;j+=2)__desk.advance(Math.min(k-j,2))
   const {focus:{x,z},y,zoom,yaw,pitch,fov}=__desk.snapshot().camera
   return {x,z,y,zoom,yaw,pitch,fov}
 },k)
 const press=async(k,frames)=>{await p.keyboard.press(k);return advance(frames)}
 const direct=async(x,z,y)=>{const q=await p.evaluate(([x,z,y])=>__desk.screen({x,z},y),[x,z,y]);await p.mouse.move(q.x,q.y);await p.waitForTimeout(180);await advance(1)
    const hint=await p.locator('#edgeTip').evaluate(t=>t.hidden?'':t.textContent)
    await p.mouse.click(q.x,q.y);await p.mouse.move(42,height*.61);await advance(63)
    return [hint,await p.locator('#edgeName').innerText({timeout:950})]}
 const pts=(station)=>p.evaluate(station=>{
   const b=document.querySelector('#edgeRibbon').getBoundingClientRect(),q=(x,y,z)=>__desk.screen({x,z:-z},y)
   const a=station===2?[q(-13.2,2.82,8),q(-12.68,2.84,7.875),q(-11.8,2.941,7.61)]
          :station===4?[q(18.1,4.56,9.68),q(15.225,4.21,8.8)]
          :[q(4.929,5.714,-9.843),q(4.44,5.657,-9.72),q(5.31,5.717,-9.854)]
   return a.map(v=>({x:Math.round(v.x),y:Math.round(v.y),textBottom:Math.round(b.bottom),clear:v.y>0&&v.x>0&&v.x<innerWidth&&(v.y>b.bottom||v.x<b.left||v.x>b.right)}))
 },station)
 try{
    await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
   await p.waitForSelector('#whole',{timeout:22000})
   await p.click('#whole')
   await advance(208)
   const count=()=>p.evaluate(()=>__desk.snapshot().inputs.length)
   const start=await count(),home=await advance(),map=await press('v',63)
   await p.click('#edgeWalk');await p.mouse.move(25,height*.54);await advance(64)
   check(await p.innerText('#edgeName')===names[0],'first stop')
   // The built-in 20 Hz step also draws. Suspend browser RAF on these key
   // traversals only. Taking a screenshot must not add wall time to the move.
   await p.evaluate(()=>new Promise(resolve=>{
     const next=window.requestAnimationFrame,held=[]
     window.requestAnimationFrame=cb=>held.push(cb)
     next.call(window,()=>{
       window.queuedDraws=()=>held.length
       window.releaseDraws=()=>{
         window.requestAnimationFrame=next
         for(const cb of held)next.call(window,cb)
       }
       resolve()
     })
   }))
   const places=[await advance()]
   const clock=()=>p.evaluate(()=>[window.queuedDraws(),__desk.snapshot().s.tick])
   const begin=await clock()
   let stepped=0
   for(let index=1;index<=n.length;index++){
     const k=n[index%n.length],i=n[index-1],label=i+'-'+k
     const route={label,frames:[],backtracks:0},trace=route.frames
     data.travel.push(route)
     let a=await advance();trace.push(a)
     await p.keyboard.press('ArrowRight')
     for(let f=1;f<=62;f++){
       const cam=await advance(1);stepped++
       trace.push(cam)
       if(width===1280&&[6,14,20,26,33,39].includes(f))await shot(label+'-'+f)
       if(f>=39&&same(cam,trace.at(-2))&&same(cam,trace.at(-3)))break
     }
     const end=trace.at(-1)
     const dx=end.x-a.x,dz=end.z-a.z,den=dx*dx+dz*dz
     const yaw=d=>Math.abs((d+540)%360-180)
     let dist=0,prevT=0,angle=0,peak=0
     for(let j=1;j<trace.length;j++){
       const c=trace[j],v=trace[j-1],t=((c.x-a.x)*dx+(c.z-a.z)*dz)/den
       if(t+1e-5<prevT)route.backtracks++
       prevT=t
       angle+=yaw(c.yaw-v.yaw);dist+=Math.hypot(c.x-v.x,c.z-v.z)
       peak=Math.max(peak,Math.abs(Math.log(c.zoom/v.zoom)))
     }
     Object.assign(route,{maxZoom:round(Math.max(...trace.map(c=>c.zoom))),minZoom:round(Math.min(...trace.map(c=>c.zoom))),turn:round(angle),path:round(dist),distance:round(Math.sqrt(den)),peakLogZoomStep:round(peak)})
     console.log(id,label,route.maxZoom,route.path,route.distance,route.backtracks,route.peakLogZoomStep)
     if(i===0&&k===1){
       const duration=prev?2.18:1.48+.031*Math.sqrt(den)+.002*51
       const ease=u=>u*u*(3-2*u)
       const residual=trace.map((c,f)=>{
         const u=Math.min(1,f/(20*duration))
         const t=prev?(u<=.5?ease(2*u)*.5:.5+.5*ease(2*u-1)):ease(u)
         return Math.abs(c.yaw-(11+51*t))
       })
       route.maxError=Math.max(...residual)
       check(route.maxError<.00001,'20 Hz yaw matches authored trajectory')
     }
     check(await p.innerText('#edgeName')===names[k],label+' title')
     check(same(end,await advance(4)),label+' settled');stepped+=4
     if(!prev){
       check(route.backtracks===0&&Math.abs(dist-Math.sqrt(den))<.003,label+' direct')
       check(Math.abs(angle-yaw(end.yaw-a.yaw))<.002,label+' short yaw')
       check(await p.locator('#stitches i.here').count()===1&&await p.locator('#stitches i').nth(k).evaluate(e=>e.className==='here'),label+' indicator')
       if([2,4,6].includes(k)){
         const fit=await p.evaluate(()=>{
           let boxes=['pause','edgeRibbon','home','attention','atlas'].map(i=>document.getElementById(i)).filter(e=>e&&e.getClientRects().length).map(e=>e.getBoundingClientRect())
           return boxes.every((q,i)=>q.left>=0&&q.top>=0&&q.right<=innerWidth&&q.bottom<=innerHeight&&boxes.every((r,j)=>i===j||r.left>=q.right||r.top>=q.bottom||r.right<=q.left||r.bottom<=q.top))
         })
         check(fit,label+' controls')
         const safe=await pts(k)
         data.measure.push({k,safe})
         await advance(21);stepped+=21;await shot('arrive-'+k)
         if(!safe.every(d=>d.clear))console.log('covered',id,k,safe)
       }
     }
     places[k]=end
   }
   const finish=await clock()
   data.timing={begin,finish,stepped,hz:20}
   check(begin[0]>0&&begin[0]===finish[0]&&finish[1]-begin[1]===stepped,'exact camera steps')
   await p.evaluate(()=>window.releaseDraws())
   check(await count()===start,'no game commands')
   check(same(await press('Escape',65),map),'back to map')
   if(!prev){
     for(let [k,x,z,y] of [[2,-12.312,-7.79,2.185],[4,18.087,-9.637,4.322],[6,4.842,9.69,3.692]]){
       const [tip,name]=await direct(x,z,y)
       check(tip===names[k]+' · 走近看'&&name===names[k]&&same(await advance(),places[k]),'direct '+k+' '+tip+' '+name)
       check(same(await press('Escape',66),map),'map '+k)
     }
     await p.click('#edgeWalk');await advance(16)
     for(const k of ['ArrowLeft','ArrowRight','ArrowRight','ArrowRight']){
       await p.keyboard.press(k);await advance(4)
     }
     await advance(63)
     check(same(await advance(),places[2])&&await p.innerText('#edgeName')===names[2],'four key changes')
     await p.click('#pause')
     const frozen=await advance()
     await p.reload();await p.waitForSelector('#resume',{timeout:22000})
     check(same(frozen,await advance()),'saved new stop')
     await p.click('#resume');await advance(36)
     check(await p.innerText('#edgeName')===names[2]&&same(frozen,await advance()),'restore rabbit')
     check(same(await press('Home',69),home),'home from rabbit')
     check(data.measure.every(m=>m.safe.every(v=>v.clear)), 'clear of title')
   }
   data.pass=true
 }catch(e){data.failure=e.stack.slice(0,450);console.log('FAIL',data.failure);await shot('fail')}
 finally{write();await p.close()}
}
try{
 for(const [w,h] of (prev?[[1280,720]]:[[1280,720],[640,360],[390,740],[480,320],[320,320]])){
   if(process.argv[2]&&Number(process.argv[2])&&Number(process.argv[2])!==w)continue
   await sweep(w,h)
 }
 log.complete=Object.keys(log.cases).length===(prev?1:5)&&!log.errors.length&&Object.values(log.cases).every(c=>c.pass)
 if(!log.complete)process.exitCode=1
}finally{write();await b.close()}


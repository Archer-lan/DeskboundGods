// node sustained.mjs. Full RC75, regular direct file opening. No route flags, clock edits,
// artificial render loop, external assets, in-game automation API, or gameplay source edits.
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {setTimeout as sleep} from 'node:timers/promises'
import os from 'node:os'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('.',import.meta.url)),root=resolve(here,'../../..')
const req=createRequire(resolve(root,'Game/Prayer/package.json'))
const {chromium}=req('playwright-core')
import {execFileSync} from 'node:child_process'
const quick=process.argv.includes('--quick')
const profile=process.argv[2]||'apu', instrument=process.argv.includes('--diagnose')
const gpu=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===(profile==='apu'?4098:4318))
assert.ok(gpu&&/^-?\d+,\d+$/.test(gpu.luid))
const dir=resolve(root,'Builds/Production/Playback')
const file=instrument?'meter.html':'release/index.html',html=resolve(dir,file)
const sha256=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const hash=instrument?JSON.parse(readFileSync(resolve(dir,'meter.json'))).sha256:'9e16fd1ce9dc759bdbf36d7738fff9c434c8c37901fba1c28fadb39af3489fd9'
assert.equal(sha256(html),hash)
const output=resolve(dir,['drags',profile,instrument?'instrumented':'release',quick?'trial':'full'].join('-')+'.json')
const exe=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(s=>s&&existsSync(s))
const args=['--use-adapter-luid='+gpu.luid,'--disable-background-networking','--disable-sync','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND']
const viewport={width:1920,height:1080},origin=[1694,249]
const round=v=>Number.isFinite(v)?+v.toFixed(3):null
function stats(values){
 const a=[...values].sort((x,y)=>x-y),n=a.length
 if(!n)return {n}
 return {n,min:round(a[0]),median:round((a[(n-1)>>1]+a[n>>1])/2),p95:round(a[Math.ceil(.95*n)-1]),max:round(a[n-1]),over50:a.filter(t=>t>50).length,over100:a.filter(t=>t>100).length}
}
const plan={runs:quick?1:3,minRunMs:quick?6000:30000,grabs:quick?2:9,cycleMs:3275,firstApproachMs:450,origin,downAtMs:160,edgeAtMs:210,edgeDx:-12,
 motionStartMs:360,motionEndMs:1470,steps:32,end:[1060,594],escapeMs:1790,upMs:1870,parkMs:2050,park:[1320,462]}
const report={file,sha256:hash,instrument,profile,probeSha256:sha256(fileURLToPath(import.meta.url)),started:new Date().toISOString(),plan,
 device:{os:os.version(),release:os.release(),arch:os.arch(),cpu:os.cpus()[0].model.trim(),threads:os.cpus().length,ramGiB:round(os.totalmem()/2**30),
   node:process.version,playwright:req('playwright-core/package.json').version,viewport,executable:exe?.split('/').at(-1),headless:true,args},
 method:[
   'Fresh temporary Chrome profile per run. Single-file offline file:// navigation without query string. Game defaults, full view, sound enabled by cover shortcut. No lab or observer mode. No network, CPU or GPU emulation.',
   'Intervals are adjacent RAF timestamps, limited to callbacks submitting a real WebGLRenderer.render on #desk after the click on #whole. Retain the first sample through the first sample >= 30,000 ms later. Comparisons use nearest-rank P95, median of central pair. Intervals and event times in ms.',
   'Observe Three renderer via its devtools event. A cookie response requires an actual drawn PR04a · preview with increased draw count and an actual parent projection aligned in x to within 0.2px and raised 26 to 102 CSS px above the pointer (0.2px rounding tolerance), verified on initial and final unsnapped positions. Its time is taken at return from renderer.render, cross-checked against cookie-presented on the first drag.',
   'The first trusted pointermove after each real left down is 12 CSS pixels. Latency starts at its DOM timeStamp, including dispatch delay. Mouse trajectory and cancellation scheduled by monotonic time. Escape precedes mouseup. A subsequent frame without that draw must confirm cancellation.',
   'Renderer return measures CPU submission, not GPU execution, composition, scanout or physical input lag. In-page measurement wrappers have some overhead. Headless refresh timing is not a monitor refresh specification. Only this scene on this device is measured.',
   'clock.skipped is private on the normal game. Bound from actual RAF gaps and 50 ms fixed steps, retaining a fractional remainder and a four-step cap. Any delta <= 200 ms cannot shed a full step. Replay the public clock formula from the click on #whole, approximating the unknown first phase, and compare to the session snapshot tick saved by pausing after the measured window. This is not a direct counter read.'
 ],runs:[]}

function observe(){
 const samples=window.__sustain={buffers:[],frames:[],events:[],interruptions:[],loaf:[],long:[],gpu:null}
 let ready=null,active=null,press=null
 const hooks=window.__THREE_DEVTOOLS__=new EventTarget()
 hooks.addEventListener('observe',e=>{
   const renderer=e.detail
   if(!renderer.isWebGLRenderer||renderer.domElement.id!=='desk')return
   const direct=renderer.renderBufferDirect,draw=renderer.render
   const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
   samples.gpu=gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
   renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
      if(!active||object?.name!=='PR04a · preview')return direct.call(this,camera,scene,geometry,material,object,group)
      const before=this.info.render.calls
      const value=direct.call(this,camera,scene,geometry,material,object,group)
      if(this.info.render.calls>before&&material.visible&&material.opacity>.1){
        active.preview=object.parent
        active.camera=camera
      }
      return value
   }
   renderer.render=function(scene,camera){
     const result=draw.call(this,scene,camera)
     if(active){
        active.submit=performance.now()
        const prior=samples.buffers.at(-1)
        if(!prior||prior[1]!==gl.drawingBufferWidth||prior[2]!==gl.drawingBufferHeight)samples.buffers.push([active.submit,gl.drawingBufferWidth,gl.drawingBufferHeight])
        if(active.preview){
           const point=active.preview.position.clone()
           // Use actual centre height of the floating preview. The cursor aims below the piece.
           point.project(active.camera)
           active.pixel=[(1+point.x)*innerWidth/2,(1-point.y)*innerHeight/2]
        }
     }
     return result
   }
 })
 window.addEventListener('click', e=>{if(e.target.closest('#whole'))window.__s3action=performance.getEntriesByName('desk-start')[0]?.startTime})
 const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=fn=>raf(function(t){
    if(ready===null)ready=window.__s3action??null
    if(ready===null)return fn.call(this,t)
    const frame=active={t,start:performance.now(),submit:null,preview:null,camera:null}
    try{return fn.call(this,t)}finally{
      active=null
      if(frame.submit!==null)samples.frames.push({t,start:frame.start,submit:frame.submit,pixel:frame.pixel})
    }
 })
 const add=(kind,e,more={})=>samples.events.push({kind,stamp:e.timeStamp,seen:performance.now(),trusted:e.isTrusted,...more})
 addEventListener('pointerdown',e=>{
   if(e.target.id!=='desk')return
   press=[e.clientX,e.clientY]
   add('down',e,{pos:press})
 },true)
 addEventListener('pointermove',e=>{
   if(!press||e.buttons!==1)return
   const pos=[e.clientX,e.clientY],distance=Math.hypot(pos[0]-press[0],pos[1]-press[1])
   if(distance>=6){add('edge',e,{pos,distance});press=null}
 },true)
 addEventListener('keydown',e=>{if(e.key==='Escape')add('cancel',e)},true)
 addEventListener('pointerup',e=>{if(e.target.id==='desk')add('release',e)},true)
 addEventListener('blur',()=>samples.interruptions.push(['blur',performance.now()]))
 document.addEventListener('visibilitychange',()=>samples.interruptions.push([document.visibilityState,performance.now()]))
 for(const type of ['long-animation-frame','longtask']){
   if(PerformanceObserver.supportedEntryTypes.includes(type))new PerformanceObserver(list=>{
     for(const row of list.getEntries()){
        if(ready===null||row.startTime<ready)continue
        if(type==='longtask')samples.long.push({at:row.startTime,ms:row.duration})
        else samples.loaf.push({at:row.startTime,ms:row.duration,blocking:row.blockingDuration,script:row.scripts.map(t=>[t.invoker.slice(0,64),t.duration])})
     }
   }).observe({type})
 }
}

async function measure(index){
 const ctx=await chromium.launchPersistentContext('',{executablePath:exe,headless:true,viewport,args,offline:true,deviceScaleFactor:1})
 try{
   if(!report.device.browser){
     report.device.browser=ctx.browser().version()
     const cdp=await ctx.browser().newBrowserCDPSession()
     const {gpu}=await cdp.send('SystemInfo.getInfo')
     report.device.acceleration={webgl:gpu.featureStatus.webgl,compositing:gpu.featureStatus.gpu_compositing,drivers:gpu.devices.map(d=>[d.deviceString,d.driverVersion])}
     await cdp.detach()
   }
   const p=await ctx.newPage(),errors=[]
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
   p.on('pageerror',e=>errors.push(e.message.slice(0,160)))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,120))})
   await p.addInitScript(observe)
   await p.goto(pathToFileURL(html).href)
   await p.click('#whole')
   await p.waitForFunction(()=>window.__sustain.frames.length>=2,null,{timeout:14000})
   const env=await p.evaluate(()=>{
     const canvas=document.getElementById('desk')
     return {gpu:window.__sustain.gpu,scale:visualViewport.scale,dpr:devicePixelRatio,
       css:[canvas.clientWidth,canvas.clientHeight],buffer:[canvas.width,canvas.height],focus:document.hasFocus(),visibility:document.visibilityState,
       gated:!!document.getElementById('enter'),lab:!!window.__desk}
   })
   assert.deepEqual(env.css,[1920,1080]);assert.ok(env.buffer[0]>=1280&&env.buffer[1]>=720);assert.ok(env.gpu.includes(gpu.name))
   assert.ok(env.focus&&env.visibility==='visible'&&!env.lab&&!env.gated)
   assert.doesNotMatch(env.gpu,/swiftshader|llvmpipe|software/i)
   const sentAt=performance.now(),offset=await p.evaluate(()=>performance.now()-window.__sustain.frames[0].t)
   const first=(sentAt+performance.now())/2-offset
   const until=async t=>{const left=first+t-performance.now();if(left>0)await sleep(left)}
   for(let j=0;j<plan.grabs;j++){
     const base=plan.firstApproachMs+j*plan.cycleMs
     await until(base);await p.mouse.move(...plan.origin)
     await until(base+plan.downAtMs);await p.mouse.down()
     await until(base+plan.edgeAtMs);await p.mouse.move(plan.origin[0]+plan.edgeDx,plan.origin[1])
     for(let i=1;i<=plan.steps;i++){
        const u=i/plan.steps,k=u*u*(3-2*u)
        const initialX=plan.origin[0]+plan.edgeDx
        await until(base+plan.motionStartMs+u*(plan.motionEndMs-plan.motionStartMs))
        await p.mouse.move(Math.round(initialX+k*(plan.end[0]-initialX)),Math.round(plan.origin[1]+k*(plan.end[1]-plan.origin[1])+48*Math.sin(Math.PI*u)))
     }
     await until(base+plan.escapeMs);await p.keyboard.press('Escape')
     await until(base+plan.upMs);await p.mouse.up()
     await until(base+plan.parkMs);await p.mouse.move(...plan.park)
     if(j===0){
       const ok=await p.evaluate(()=>window.__sustain.frames.some(f=>f.pixel)&&!document.querySelector('dialog[open]'))
       assert.ok(ok,'Missing draw or accidental pause')
     }
   }
   await until(plan.minRunMs+95)
   await p.locator('#pause').click({timeout:3500})
   const sample=await p.evaluate(()=>{
     const {frames,events,gpu,...data}=window.__sustain
     const save=Object.values(sessionStorage).map(v=>{try{return JSON.parse(v)}catch{return null}}).find(v=>v?.snapshot?.tick!=null)
     return {...data,frames,events,diagnostic:window.__costs75||null,clockTick:save?.snapshot?.tick,actions:save?.action,
       paused:!!document.querySelector('dialog[open]'),ready:window.__s3action,
       cookie:performance.getEntriesByName('cookie-presented')[0]?.startTime}
   })
   assert.ok(sample.paused);assert.deepEqual(errors,[]);assert.deepEqual(sample.interruptions,[])
   return reduce(index,sample,env)
 }finally{await ctx.close()}
}
function reduce(index,raw,env){
 const {frames,events}=raw,zero=frames[0].t,rel=n=>round(n-zero)
 const stop=frames.findIndex(f=>f.t-zero>=plan.minRunMs)
 assert.ok(stop>0)
 const measured=frames.slice(0,stop+1)
 const eventsBy=type=>events.filter(e=>e.kind===type)
 const gestures=eventsBy('edge').map((edge,i)=>{
    const down=eventsBy('down')[i],cancel=eventsBy('cancel')[i],up=eventsBy('release')[i]
    assert.ok(down.trusted&&edge.trusted&&up.trusted&&cancel.trusted&&edge.distance===12)
    assert.deepEqual(down.pos,origin)
    const hit=measured.find(f=>f.submit>=edge.stamp&&f.pixel)
    const finish=measured.find(f=>f.submit>=cancel.stamp&&!f.pixel)
    assert.ok(hit&&finish&&hit.submit<cancel.stamp&&up.stamp>cancel.stamp)
    const pixelError=Math.abs(edge.pos[0]-hit.pixel[0]),rise=edge.pos[1]-hit.pixel[1]
    assert.ok(pixelError<.2&&rise>=25.8&&rise<=102.2,'Unexpected raised cookie position '+[pixelError,rise])
    const span=measured.filter(f=>f.submit>=hit.submit&&f.submit<cancel.stamp&&f.pixel)
    const end=span.at(-1).pixel,endRise=plan.end[1]-end[1],reached=Math.abs(end[0]-plan.end[0])<.2&&endRise>=25.8&&endRise<=102.2
    assert.ok(reached)
    return {i:i+1,down:rel(down.stamp),edge:rel(edge.stamp),distance:edge.distance,dispatchMs:round(edge.seen-edge.stamp),
      submitted:rel(hit.submit),edgeToCookieMs:round(hit.submit-edge.stamp),pixelError:round(pixelError),rise:round(rise),endRise:round(endRise),endErrorX:round(end[0]-plan.end[0]),visibleSubmissions:span.length,endReached:reached,
      escape:rel(cancel.stamp),hidden:rel(finish.submit),escapeToGoneMs:round(finish.submit-cancel.stamp),up:rel(up.stamp)}
 })
 assert.equal(gestures.length,plan.grabs)
 const firstMarkGap=round(rel(raw.cookie)-gestures[0].submitted)
 assert.ok(Math.abs(firstMarkGap)<3)
 const gaps=[],ends=[],longFrames=[]
 for(let i=1;i<measured.length;i++){
    const prior=measured[i-1],next=measured[i]
    const r=round(next.t-prior.t),s=round(next.submit-prior.submit)
    gaps.push(r);ends.push(s)
    if(r>50||s>50){
      const gesture=gestures.find(g=>rel(prior.t)<=g.up&&rel(next.submit)>=g.down)
      longFrames.push({frame:i,prior:rel(prior.t),next:rel(next.t),rafGapMs:r,submitGapMs:s,gesture:gesture?.i??null,
        prevCpuToSubmitMs:round(prior.submit-prior.start),nextCpuToSubmitMs:round(next.submit-next.start)})
    }
 }
 let last=raw.ready,rest=0,skipped=0,predicted=0,maxDelta=0
 for(const f of frames){
    const dt=Math.max(0,f.t-last)
    rest+=dt;last=f.t;maxDelta=Math.max(dt,maxDelta)
    const count=Math.floor((rest+1e-7)/50)
    rest=Math.max(0,rest-count*50)
    skipped+=50*Math.max(0,count-4)
    predicted+=Math.min(4,count)
 }
 const elapsed=f=>round(f.t-zero)
 const long=t=>t.filter(e=>e.at<measured.at(-1).submit).map(e=>({...e,at:rel(e.at)}))
 const result={index,env,buffers:raw.buffers,diagnostic:raw.diagnostic,readyMs:raw.ready,durationMs:elapsed(measured.at(-1)),frames:measured.length,
   intervals:stats(gaps),submissionIntervals:stats(ends),edgeToCookie:stats(gestures.map(g=>g.edgeToCookieMs)),
   escapeToGone:stats(gestures.map(g=>g.escapeToGoneMs)),firstMarkMinusObservedMs:firstMarkGap,
   gestures,longFrames,longTasks:long(raw.long),longAnimationFrames:long(raw.loaf),interruptions:raw.interruptions,
   simulation:{scope:'Opening through post-sample pause',directCounterAvailable:false,maxClockInputMs:round(maxDelta),
    belowDiscardThreshold:maxDelta<200,reconstructedSkippedMs:skipped,reconstructedTicks:predicted,savedTick:raw.clockTick,
    savedMinusReconstructed:raw.clockTick-predicted,pauseAtLastFrameMs:elapsed(frames.at(-1)),actions:raw.actions},
   rafGapsMs:gaps,submissionGapsMs:ends}
 assert.ok(Number.isFinite(raw.clockTick)&&Math.abs(result.simulation.savedMinusReconstructed)<=1)
 console.log(index,result.durationMs,'ms',result.frames,'frames',result.intervals.p95,'ms P95',result.edgeToCookie.p95,'ms drag P95','max',result.intervals.max,'skippedEstimate',skipped,'tickDiff',result.simulation.savedMinusReconstructed)
 return result
}
const save=()=>writeFileSync(output,JSON.stringify(report,(_,value)=>typeof value==='number'?round(value):value)+'\n')
try{
 for(let i=1;i<=plan.runs;i++){report.runs.push(await measure(i));save()}
 assert.ok(report.runs.every(r=>instrument?!!r.diagnostic:!r.diagnostic))
 const gestures=report.runs.flatMap(r=>r.gestures)
 report.aggregate={frames:report.runs.reduce((n,r)=>n+r.frames,0),durationMs:report.runs.reduce((n,r)=>n+r.durationMs,0),
  intervals:stats(report.runs.flatMap(r=>r.rafGapsMs)),submissionIntervals:stats(report.runs.flatMap(r=>r.submissionGapsMs)),
  edgeToCookie:stats(gestures.map(g=>g.edgeToCookieMs)),escapeToGone:stats(gestures.map(g=>g.escapeToGoneMs)),
  maxPixelError:Math.max(...gestures.map(g=>g.pixelError)),dispatchDelayMs:stats(gestures.map(g=>g.dispatchMs))}
 assert.equal(sha256(html),hash)
 report.finished=new Date().toISOString()
}catch(e){
 report.failure=String(e.stack).slice(0,520)
 console.error(report.failure);process.exitCode=1
}finally{save()}

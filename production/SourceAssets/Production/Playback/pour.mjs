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
const output=resolve(dir,['pour',profile,instrument?'instrumented':'release',quick?'trial':'full'].join('-')+'.json')
const exe=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(s=>s&&existsSync(s))
const args=['--use-adapter-luid='+gpu.luid,'--disable-background-networking','--disable-sync','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND']
const viewport=profile==='apu'?{width:1280,height:720}:{width:1920,height:1080},ratio=viewport.width/1920
const round=v=>Number.isFinite(v)?+v.toFixed(3):null
function stats(values){
 const a=[...values].sort((x,y)=>x-y),n=a.length
 if(!n)return {n}
 return {n,min:round(a[0]),median:round((a[(n-1)>>1]+a[n>>1])/2),p95:round(a[Math.ceil(.95*n)-1]),max:round(a[n-1]),over50:a.filter(t=>t>50).length,over100:a.filter(t=>t>100).length}
}
// Measurement only. Timestamp visible water at the moment the real renderer returns.
function observe(){
 const q=window.flow75={frames:[],events:[],long:[],interruptions:[],gpu:null,buffers:[],first:null}
 const hooks=window.__THREE_DEVTOOLS__=new EventTarget()
 let active=null,stream=null,mouth=null
 hooks.addEventListener('observe',ev=>{
   const r=ev.detail
   if(!r.isWebGLRenderer||r.domElement.id!=='desk')return
   const draw=r.render,direct=r.renderBufferDirect
   const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
   q.gpu=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
   r.renderBufferDirect=function(camera,scene,geometry,material,object,group){
     if(!active||!['falling water','airborne water','cup · lip'].includes(object?.name))return direct.call(this,camera,scene,geometry,material,object,group)
     const before=this.info.render.calls
     const result=direct.call(this,camera,scene,geometry,material,object,group)
     if(this.info.render.calls>before&&material.visible&&material.opacity>.1){
        if(object.name==='falling water')active.spans=geometry.drawRange.count
        if(object.name==='airborne water')active.drops++
        if(object.name==='cup · lip')active.pour=object.position.y
     }
     return result
   }
   r.render=function(scene,camera){
     const result=draw.call(this,scene,camera)
     if(active&&scene.isScene){
        active.submit=performance.now()
        if(!stream||!mouth){
           stream??=scene.getObjectByName('falling water')
           mouth??=scene.getObjectByName('cup · lip')
        }
        if(stream&&mouth){
          active.flow=stream.visible&&stream.geometry.drawRange.count>0
          active.lip=mouth.position.y
        }
        const prior=q.buffers.at(-1)
        if(prior?.[1]!==gl.drawingBufferWidth||prior?.[2]!==gl.drawingBufferHeight)q.buffers.push([active.submit,gl.drawingBufferWidth,gl.drawingBufferHeight])
     }
     return result
   }
 })
 window.addEventListener('click', e=>{if(e.target.closest('#whole'))q.first=performance.getEntriesByName('desk-start')[0]?.startTime})
 const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=fn=>raf(function(t){
    if(!q.first)return fn.call(this,t)
    const frame=active={t,submit:0,spans:0,drops:0,pour:null,flow:false,lip:null}
    try{return fn.call(this,t)}finally{
      active=null
      if(frame.submit)q.frames.push(frame)
    }
 })
 for(const type of ['keydown','keyup']) addEventListener(type,e=>{
   if(e.code==='Space')q.events.push({key:type,t:e.timeStamp,seen:performance.now(),trusted:e.isTrusted})
 },{capture:true,passive:true})
 for(const type of ['blur','visibilitychange','pagehide'])addEventListener(type,e=>{
    if(e.target===document||e.target===window)q.interruptions.push([type,document.visibilityState,performance.now()])
 },true)
 const listener=new PerformanceObserver(list=>{
   for(const row of list.getEntries())if(q.first&&row.startTime>=q.first)q.long.push([row.startTime,row.duration])
 })
 listener.observe({type:'longtask'})
}
const plan={runs:quick?1:3,minRunMs:quick?7700:30000,tries:quick?2:9,first:2090,spacing:3010,press:505}
const report={file,profile,instrument,sha256:hash,probe:sha256(fileURLToPath(import.meta.url)),plan,runs:[],started:new Date().toISOString(),complete:false}
const save=()=>writeFileSync(output,JSON.stringify(report))
async function measure(index){
 const b=await chromium.launch({executablePath:exe,headless:true,args})
 try{
    report.version=b.version()
    const p=await b.newPage({viewport,offline:true,deviceScaleFactor:1})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.stack?.slice(0,135)))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,131))})
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,120))})
    await p.addInitScript(observe)
    await p.goto(pathToFileURL(html).href)
    await p.click('#whole')
    await p.waitForFunction(()=>window.flow75.frames.length>3)
    const offset=await p.evaluate(()=>performance.now()-flow75.frames[0].t)
    const base=performance.now()-offset
    const until=async n=>{const d=n-(performance.now()-base);if(d>0)await sleep(d)}
    await until(550)
    // Pick up the actual cup from the left and hold it over open water.
    await p.mouse.move(267*ratio,341*ratio);await sleep(470)
    assert.match(await p.innerText('#hint'),/杯/)
    await p.mouse.click(267*ratio,341*ratio)
    await p.mouse.move(1287*ratio,526*ratio,{steps:16})
    for(let i=0;i<plan.tries;i++){
       const begin=plan.first+i*plan.spacing
       await until(begin)
       await p.keyboard.down('Space')
       await until(begin+plan.press)
       await p.keyboard.up('Space')
       await until(begin+plan.press+610)
       if(i+1<plan.tries)await p.mouse.move((i%2?1287:1242)*ratio,(i%2?526:534)*ratio,{steps:12})
    }
    await until(plan.minRunMs+120)
    await p.keyboard.press('Escape')
    await sleep(240)
    await p.click('#pause')
    const sample=await p.evaluate(()=>{
      const k=Object.keys(sessionStorage).find(k=>k.endsWith('/game'))
      const ss=JSON.parse(sessionStorage[k])
      return {...window.flow75,save:{tick:ss.snapshot.tick,cup:ss.snapshot.water.cupLeft,tilts:ss.snapshot.log.filter(e=>e.kind==='tilt').length},diagnostic:window.__costs75||null,clean:!location.search&&!window.__desk}
    })
    const file=output.replace('.json','-'+index+'.json')
    writeFileSync(file,JSON.stringify(sample))
    assert.ok(sample.gpu.includes(gpu.name))
    assert.ok(sample.clean&&!sample.interruptions.length&&!!sample.diagnostic===instrument)
    assert.ok(sample.save.cup>0&&sample.save.cup<8*32000)
    assert.deepEqual(errors,[])
    const frames=sample.frames,end=frames.findIndex(row=>row.t-frames[0].t>=plan.minRunMs)
    assert.ok(end>0)
    assert.equal(sample.events.length,plan.tries*2)
    const steps=[]
    for(let i=0;i<sample.events.length;i+=2){
      const down=sample.events[i],up=sample.events[i+1]
      assert.ok(down.key==='keydown'&&up.key==='keyup'&&down.trusted&&up.trusted)
      const issued=frames.filter(f=>f.submit>=down.t&&f.submit<up.t&&f.spans>0&&f.flow&&f.lip>3.8)
      assert.ok(issued.length>=3,'no sustained visible water on pour '+i/2)
      const last=issued.at(-1)
      assert.ok(up.t-last.submit<90)
      const shut=frames.find(f=>f.submit>=up.t&&!f.flow&&!f.spans&&f.lip===3.648)
      assert.ok(shut&&shut.t<frames[end].t&&shut.submit-up.t<500)
      steps.push({start:down.t,up:up.t,first:issued[0].submit,active:issued.length,stop:shut.submit,delay:round(shut.submit-up.t),residual:shut.drops})
    }
    const gaps=frames.slice(1,end+1).map((row,i)=>round(row.t-frames[i].t))
    const submits=frames.slice(1,end+1).map((row,i)=>round(row.submit-frames[i].submit))
    console.log(index,stats(gaps),stats(steps.map(s=>s.delay)),sample.buffers,sample.save)
    report.runs.push({index,gpu:sample.gpu,sha256:sha256(file),buffers:sample.buffers,frames:end+1,ms:round(frames[end].t-frames[0].t),steps,gaps:stats(gaps),submits:stats(submits),long:sample.long,save:sample.save,
      slow:gaps.flatMap((v,i)=>v>50||submits[i]>50?[{i,t:round(frames[i].t),raf:v,submit:submits[i]}]:[])})
    return gaps
 }finally{await b.close()}
}
try{
 const gaps=[]
 for(let i=1;i<=plan.runs;i++){gaps.push(...await measure(i));save()}
 report.aggregate={intervals:stats(gaps),release:stats(report.runs.flatMap(r=>r.steps.map(e=>e.delay)))}
 report.complete=true
} catch(e) {report.error=String(e.stack).slice(0,760);console.log(report.error);process.exitCode=1}
finally{save()}

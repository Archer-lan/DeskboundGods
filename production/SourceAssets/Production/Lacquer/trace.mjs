// Fresh ordinary pages. Record completed game draw callbacks. No query options,
// forced draws, time controls, scene access, injected input or hardware override.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Lacquer')
const file=resolve(root,process.argv[2]||'../../神明的桌面-空碟-RC54.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
import {execFileSync} from 'node:child_process'
const amd=process.argv.includes('--amd')
const adapter=amd&&JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===4098&&a.name==='AMD Radeon(TM) Graphics')
if(amd)assert.ok(adapter&&/^-?\d+,\d+$/.test(adapter.luid))
const desk=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:[...(amd?['--use-adapter-luid='+adapter.luid]:[]),'--disable-background-networking','--disable-sync']})
const report={sha256:sha(file),script:sha('trace.mjs'),browser:desk.version(),viewport:[1280,720],errors:[],sets:[],complete:false,
 method:'Ordinary local HTML, Chrome headless, direct night, two 20-stop circuits. Timing of adjacent requestAnimationFrame callbacks clearing the WebGL game canvas, plus DOM input event to first subsequent completed game callback. Does not measure scan-out or hardware latency.'}
const save=()=>writeFileSync(join(root,'trace-'+sha(file).slice(0,10)+(amd?'-amd.json':'.json')),JSON.stringify(report,null,2))
const round=x=>Math.round(100*x)/100
const stats=values=>{
 const xs=[...values].sort((a,b)=>a-b)
 return {count:xs.length,min:xs[0],median:round((xs[Math.floor((xs.length-1)/2)]+xs[Math.floor(xs.length/2)])/2),p95:xs[Math.ceil(xs.length*.95)-1],max:xs.at(-1)}
}
function sample(){
 const raw=window.sampleDesk={frames:[],events:[],visibility:[],enabled:false}
 raw.slow=[]
 if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
   new PerformanceObserver(list=>{
     if(raw.enabled)for(const row of list.getEntries())raw.slow.push([row.startTime,row.duration,row.blockingDuration,row.renderStart,row.scripts.map(s=>[s.sourceFunctionName,s.duration])])
   }).observe({type:'long-animation-frame'})
 }
 const draw=WebGL2RenderingContext.prototype.clear,raf=window.requestAnimationFrame.bind(window)
 let hits=0
 WebGL2RenderingContext.prototype.clear=function(...args){
  if(this.canvas.id==='desk')hits++
  return draw.apply(this,args)
 }
 window.requestAnimationFrame=cb=>raf(t=>{
  const before=hits,begin=performance.now()
  try{return cb(t)}finally{
   if(raw.enabled&&hits>before)raw.frames.push([t,performance.now(),begin])
  }
 })
 document.addEventListener('visibilitychange',()=>raw.visibility.push([performance.now(),document.visibilityState]))
 for(const kind of ['pointermove','pointerdown','pointerup','keydown'])addEventListener(kind,e=>{
  if(!raw.enabled||!e.isTrusted)return
  if(kind==='pointermove'&&!document.getElementById('desk').hasAttribute('data-drag'))return
  raw.events.push({kind,at:e.timeStamp,handler:performance.now(),x:e.clientX,y:e.clientY,button:e.button})
 },true)
}
try{
 const order=['lamp']
  const p=await desk.newPage({viewport:{width:1280,height:720},offline:true})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
  p.setDefaultTimeout(7000)
  await p.addInitScript(sample)
  await p.goto(pathToFileURL(file).href)
  await p.waitForSelector('#whole',{timeout:21000})
  await p.click('#whole');await p.waitForTimeout(550)
  report.device=await p.evaluate(()=>{
    const gl=document.getElementById('desk').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  if(amd){
    assert.ok(report.device.includes(adapter.name))
    await p.click('#pause');await p.click('#settingsButton')
    if(await p.getAttribute('#detail','aria-pressed')==='true')await p.click('#detail')
    assert.equal(await p.getAttribute('#detail','aria-pressed'),'false')
    await p.keyboard.press('Escape');await p.click('#resume')
  }
  report.quality=await p.getAttribute('#detail','aria-pressed')
  console.log(report.device,report.quality)
  await p.waitForTimeout(3600)
  const wait=n=>p.waitForTimeout(n)
  await p.mouse.click(846,171)
  await p.mouse.move(63,364)
  await wait(2350)
  report.route=JSON.parse(readFileSync("tour.json","utf8")).map(s=>s[0])
  await p.evaluate(()=>{
    const d=window.sampleDesk
    d.enabled=true;d.transitions=[];d.tasks=[]
    const mark=()=>d.transitions.push([performance.now(),document.body.dataset.shelf||"out",document.getElementById("cabinetBack").textContent])
    new MutationObserver(mark).observe(document.body,{attributes:true,attributeFilter:["data-shelf"]})
    if(PerformanceObserver.supportedEntryTypes.includes('longtask')){
      new PerformanceObserver(list=>list.getEntries().forEach(e=>d.tasks.push([e.startTime,e.duration]))).observe({type:'longtask'})
    }
  })
  const dev=await p.context().newCDPSession(p)
  const collected=[],slowEvents=[],threads={},processes={},markers=[]
  const done=new Promise(ok=>dev.on('Tracing.tracingComplete',ok))
  dev.on('Tracing.dataCollected',({value})=>{
     for(const r of value){
       if(r.name==='thread_name')threads[r.tid]=r.args.name
       if(r.name==='process_name')processes[r.pid]=r.args.name
       if(r.name==='TimeStamp'||r.name.startsWith('here'))markers.push(r)
       if(r.dur>2500)slowEvents.push(r)
     }
  })
  await dev.send('Tracing.start',{categories:'devtools.timeline,gpu,blink,blink.user_timing,base,v8,cc,disabled-by-default-gpu.service,disabled-by-default-devtools.timeline,toplevel,renderer.scheduler',options:'record-continuously'})
  await p.evaluate(()=>{performance.mark("here0");window.refPoint=performance.getEntriesByName("here0")[0].startTime})
  for(let pass=1;pass<=1;pass++){
    await p.keyboard.press('v')
    await p.waitForSelector('#shelfWalk')
    await wait(960)
    for(const [i,label] of report.route.entries()){
      await p.click(i?'#shelfNext':'#shelfWalk')
      await p.waitForFunction(t=>document.body.dataset.shelf==='view'&&document.getElementById('cabinetBack').textContent===t,label)
      await wait(320)
    }
    await p.click('#shelfReturn')
    await p.waitForSelector('#shelfWalk')
    await p.keyboard.press('Home')
    await wait(2200)
    const trial=await p.evaluate(()=>{
      const d=sampleDesk
      const value={frames:d.frames,events:d.events,slow:d.slow,tasks:d.tasks,transitions:d.transitions,visibility:d.visibility}
      d.frames=[];d.events=[];d.slow=[];d.transitions=[];d.tasks=[]
      return value
    })
    assert.deepEqual(trial.visibility,[])
    const seen=trial.transitions.filter(t=>t[1]==='view').map(t=>t[2])
    assert.deepEqual(seen,report.route)
    const clicks=trial.events.filter(e=>e.kind==='pointerdown').map(e=>e.at)
    assert.equal(clicks.length,21)
    const total=trial.frames.slice(1).map((e,i)=>round(e[0]-trial.frames[i][0]))
    const rows=clicks.map((t,i)=>{
      const begin=trial.frames.findIndex(f=>f[0]>=t)
      const end=i<20?trial.frames.findIndex(f=>f[0]>=clicks[i+1]):trial.frames.length-1
      const intervals=total.slice(begin,end)
      const view=trial.transitions.find(v=>v[0]>=t&&v[1]===(i===20?'out':'view'))
      const gaps=intervals.flatMap((ms,k)=>{
        if(ms<=40)return []
        const [prev,done,start]=trial.frames[begin+k], [next,finish,again]=trial.frames[begin+k+1]
        return [{ms,at:round(prev-t),offsetFromView:round(prev-view[0]),drawBefore:round(done-start),between:round(again-done),drawAfter:round(finish-again),timestamp:prev}]
      })
      return {label:report.route[i]||'返回',at:round(t),view:round(view[0]-t),summary:stats(intervals),gaps}
    })
    const summary=stats(total)
    report.sets.push({pass,summary,rows,transitions:trial.transitions,slow:trial.slow,tasks:trial.tasks})
    console.log('Pass',pass,summary,rows.filter(row=>row.gaps.length).map(row=>[row.label,row.gaps.map(g=>g.ms)]))
    save()
  }
  const orig=await p.evaluate(()=>window.refPoint)
  await dev.send('Tracing.end')
  await done
  const base=markers.find(t=>t.name==='here0')?.ts-1000*orig
  report.trace={base,orig,threads,processes,markers,events:slowEvents.map(s=>[+(s.ts/1000-base/1000).toFixed(2),+(s.dur/1000).toFixed(2),s.name,s.tid,s.pid,String(JSON.stringify(s.args)).slice(0,320)])}
  assert.equal(report.errors.length,0)
  report.complete=true
}finally{save();await desk.close()}

// Fresh ordinary pages. Record completed game draw callbacks. No query options,
// forced draws, time controls, scene access, injected input or hardware override.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Cartography')
const file=resolve(root,process.argv[2]==='live'?'game.html':'../../神明的桌面-空碟-RC37.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
import {execFileSync} from 'node:child_process'
const mode=process.argv[2]||'native'
const amd=process.argv.includes('--amd')
const adapter=amd&&JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===4098&&a.name==='AMD Radeon(TM) Graphics')
if(amd)assert.ok(adapter&&/^-?\d+,\d+$/.test(adapter.luid))
const desk=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:[...(amd?['--use-adapter-luid='+adapter.luid]:[]),'--disable-background-networking','--disable-sync']})
const report={sha256:sha(file),script:sha('isolate.mjs'),browser:desk.version(),viewport:[1280,720],errors:[],sets:[],complete:false,
 method:'Ordinary local HTML, Chrome headless, repeat first night map opening twice within one game. Timing of adjacent requestAnimationFrame callbacks clearing the WebGL game canvas, plus DOM input event to first subsequent completed game callback. Does not measure scan-out or hardware latency.'}
const save=()=>writeFileSync(join(root,'check-'+mode+(process.env.SAMPLE||'')+(amd?'-amd':'')+'.json'),JSON.stringify(report,null,2))
const round=x=>Math.round(100*x)/100
const stats=values=>{
 const xs=[...values].sort((a,b)=>a-b)
 return {count:xs.length,min:xs[0],median:round((xs[Math.floor((xs.length-1)/2)]+xs[Math.floor(xs.length/2)])/2),p95:xs[Math.ceil(xs.length*.95)-1],max:xs.at(-1)}
}
function sample(){
 const raw=window.sampleDesk={frames:[],events:[],visibility:[],enabled:false}
 const draw=WebGL2RenderingContext.prototype.clear,raf=window.requestAnimationFrame.bind(window)
 let hits=0
 WebGL2RenderingContext.prototype.clear=function(...args){
  if(this.canvas.id==='desk')hits++
  return draw.apply(this,args)
 }
 window.requestAnimationFrame=cb=>raf(t=>{
  const before=hits,entry=performance.now()
  try{return cb(t)}finally{
   if(raw.enabled&&hits>before)raw.frames.push([t,performance.now(),entry])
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
  const cut='#wayside #postmarks button,#wayside #postmarks b,#wayside #postmarks button:after,#wayside #postmarks button:before'
  const strip='{box-shadow:none!important;text-shadow:none!important;outline:none!important;border:none!important;border-radius:0!important;background:#234a43!important;animation:none!important;transform:none!important;translate:none!important;filter:none!important;transition:none!important}'
  const css={
    native:'',
    keys:'',
    glyph:'#wayside #pinKey svg{transform:none!important}',
    off:'#wayside #pinKey{opacity:0!important}#postmarks{opacity:0!important}',
    unlit:'#wayside #pinKey{transition:none!important;outline:none!important;filter:none!important}',
    clock:'#wayside #pinKey svg,#wayside #postmarks button:after{transform:none!important}',
    rim:'#wayside #pinKey svg{transform:none!important}#wayside #postmarks button:after{display:none!important}#wayside #postmarks button:before{box-shadow:none!important;animation:none!important}',
    foil:'#wayside #pinKey svg{transform:none!important}#wayside #postmarks button,#wayside #postmarks button:before{animation:none!important;box-shadow:none!important}#wayside #postmarks button:after{display:none!important}',
    shapes:'#wayside #pinKey svg{transform:none!important}#wayside #postmarks button,#wayside #postmarks button:before,#wayside #postmarks button:after{box-shadow:none!important;filter:none!important;transition:none!important}',
    matte:'#wayside #pinKey svg{transform:none!important}#wayside #postmarks button:after{display:none!important}#wayside #postmarks button:before{box-shadow:none!important}',
    icon:'#wayside #pinKey svg{transform:none!important}#wayside #postmarks button:before{box-shadow:none!important}',
    ink:'#wayside #pinKey svg{transform:none!important}#wayside #postmarks button:before{box-shadow:none!important;animation:none!important}#wayside #postmarks button{box-shadow:none!important}',
    clear:'#postmarks{opacity:0!important}',
    plain:cut+strip,
    key:'#wayside #pinKey,#wayside #pinKey *'+strip,
    lights:cut+',#wayside #pinKey,#wayside #pinKey *'+strip,
    corner:cut+'{box-shadow:none!important;border-radius:0!important}',
    shadow:cut+'{box-shadow:none!important}',
    black:cut+'{background:#234a43!important;box-shadow:none!important;border:0!important}',
    badge:'#wayside #postmarks button:after,#wayside #postmarks button:before{display:none!important}',
    live:''
  }
  assert.ok(mode in css)
  if(css[mode])await p.addStyleTag({content:css[mode]})
  report.style=css[mode];report.mode=mode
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
  await p.waitForTimeout(1300)
  await p.evaluate(()=>{
   window.slowWork=[]
   for(const type of ['longtask','long-animation-frame'])if(PerformanceObserver.supportedEntryTypes.includes(type)){
     new PerformanceObserver(l=>slowWork.push(...l.getEntries().map(e=>e.toJSON()))).observe({type})
   }
  })
  await p.mouse.move(846,171)
  await p.waitForFunction(()=>document.getElementById('hint').innerText.includes('关灯'))
  await p.mouse.click(846,171)
  await p.mouse.move(54,400)
  await p.waitForTimeout(860)
  await p.keyboard.press('v')
  await p.waitForSelector('#pinKey')
  await p.waitForTimeout(720)
  const trace=await p.context().newCDPSession(p),entries=[]
  const done=new Promise(ok=>trace.once('Tracing.tracingComplete',ok))
  trace.on('Tracing.dataCollected', packet=>entries.push(...packet.value))
  await trace.send('Tracing.start',{categories:'devtools.timeline,toplevel,gpu,blink.user_timing,blink.console,v8,v8.execute,cc,renderer.scheduler',options:'record-as-much-as-possible'})
  await p.evaluate(()=>{performance.mark('QA-map-start');slowWork.length=0;sampleDesk.enabled=true})
  const stamp=()=>p.evaluate(()=>performance.now())
  for(let i=0;i<2;i++){
    const v={index:i+1,start:await stamp()}
    if(mode==='keys')await p.keyboard.press('m');else await p.click('#pinKey')
    await p.waitForSelector('#postmarks')
    v.open=await stamp()
    await p.mouse.move(41,425)
    await p.waitForTimeout(620)
    v.hover=await stamp()
    await p.locator('#postmarks button').nth(5).hover()
    await p.waitForTimeout(410)
    await p.keyboard.press('Escape')
    await p.waitForSelector('#postmarks',{state:'hidden'})
    await p.waitForTimeout(320)
    v.end=await stamp()
    report.sets.push(v)
  }
  const {frames,events,visibility,work}=await p.evaluate(()=>{sampleDesk.enabled=false;return {...sampleDesk,work:slowWork}})
  await trace.send('Tracing.end')
  await done
  const start=entries.find(e=>e.name==='QA-map-start')?.ts??0
  const ids=new Map(entries.filter(e=>e.name==='thread_name').map(e=>[e.tid,e.args.name]))
  report.durations=entries.filter(e=>e.ph==='X'&&e.ts>=start-1000&&e.dur>13000).sort((a,b)=>b.dur-a.dur).slice(0,140).map(e=>[round((e.ts-start)/1000),round(e.dur/1000),ids.get(e.tid),e.name,e.args?.src_file??'',e.args?.src_func??''])
  assert.deepEqual(visibility,[])
  report.events=events;report.work=work
  for(const v of report.sets){
    const detail=frames.slice(1).flatMap(([t,out,entry],i)=>out>=v.start&&out<v.end?[{at:round(out-v.start),interval:round(t-frames[i][0]),cost:round(out-entry),delay:round(entry-t)}]:[])
    v.summary=stats(detail.map(f=>f.interval))
    v.maxCPU=Math.max(...detail.map(f=>f.cost));v.spikes=detail.filter(f=>f.interval>32||f.cost>32)
    v.samples=detail
    assert.ok(v.summary.count>32)
  }
  console.log(report.device,report.sets.map(s=>[s.summary.max,s.maxCPU]))
  assert.equal(report.errors.length,0)
  report.complete=true
}finally{save();await desk.close()}

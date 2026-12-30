import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Handrail')
const ref=process.argv.includes('--old'),long=process.argv.includes('--long')
const file=resolve(root,ref?'../Laneway/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const test=process.argv[2],mode=process.argv.includes('--day')?'day':'night'
const id=sha(file).slice(0,10),folder=join(root,'stalls',id)
mkdirSync(folder,{recursive:true})
const adapter=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===4098&&a.name==='AMD Radeon(TM) Graphics')
assert.ok(adapter&&/^-?\d+,\d+$/.test(adapter.luid))
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-adapter-luid='+adapter.luid,'--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('integrated.mjs'),errors:[],cases:{},complete:false,browser:b.version()}
const write=()=>writeFileSync(join(folder,'entry-'+test+'-'+mode+'.json'),JSON.stringify(log,null,2))
function sample(){
 const raw=window.rec={frames:[],events:[],long:[],visible:[],enabled:false}
 const gl=WebGL2RenderingContext.prototype,draw=gl.clear,raf=window.requestAnimationFrame.bind(window)
 let hits=0
 gl.clear=function(...a){if(this.canvas.id==='desk')hits++;return draw.apply(this,a)}
 window.requestAnimationFrame=cb=>raf(t=>{
   const h=hits,from=performance.now()
   try{return cb(t)}finally{
    if(hits>h&&raw.enabled)raw.frames.push([t,from,performance.now()])
   }
 })
 for(let type of ['longtask','long-animation-frame'])if(PerformanceObserver.supportedEntryTypes.includes(type)){
   new PerformanceObserver(list=>{if(raw.enabled)for(let e of list.getEntries())raw.long.push(e.toJSON())}).observe({type})
 }
 for(const kind of ['keydown','pointerdown'])addEventListener(kind,e=>{
   if(e.isTrusted&&raw.enabled)raw.events.push({kind:e.key||e.target.id||kind,at:e.timeStamp,handler:performance.now(),focus:document.activeElement?.id})
 },true)
 document.addEventListener('visibilitychange',()=>raw.visible.push(document.visibilityState))
}
async function run(mode){
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url().slice(0,100))})
 p.setDefaultTimeout(8500)
 await p.addInitScript(sample)
 const cdp=await b.newBrowserCDPSession()
 const trace=[]
 cdp.on("Tracing.dataCollected",e=>trace.push(...e.value))
 const profile=async flag=>{
    if(flag)await cdp.send('Tracing.start',{categories:'toplevel,blink.user_timing,blink,cc,gpu,viz,devtools.timeline,disabled-by-default-gpu.service,disabled-by-default-gpu.device,disabled-by-default-gpu.debug',options:'record-as-much-as-possible'})
    else{
     const ended=new Promise(y=>cdp.once('Tracing.tracingComplete',y))
     await cdp.send('Tracing.end')
     await ended
     const names={},processes={}
     for(const t of trace){
      if(t.name==='thread_name')names[t.tid]=t.args.name
      if(t.name==='process_name')processes[t.pid]=t.args.name
     }
     const mark=trace.find(t=>t.name==='open-survey')
     if(!mark)throw Error('no trace reference')
     const rel=t=>Math.round((t.ts-mark.ts)*.001)
     log.trace={events:trace.length,long:trace.filter(t=>t.dur>8000&&rel(t)<1600&&rel(t)>-50).map(t=>[rel(t),+(t.dur*.001).toFixed(1),processes[t.pid],names[t.tid],t.name,t.tdur/1000||0]).sort((a,b)=>b[1]-a[1]).slice(0,120)}
    }
 }
 const wait=t=>p.waitForTimeout(t), key=k=>p.keyboard.press(k)
 const frames=await p.goto(pathToFileURL(file).href)
 await p.waitForSelector('#whole',{timeout:20000})
 await p.click('#whole');await wait(1300)
 const gpu=await p.evaluate(()=>{
   const gl=document.getElementById('desk').getContext('webgl2')
   return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 })
assert.ok(gpu.includes(adapter.name))
    await p.click('#pause');await p.click('#settingsButton')
    if(await p.getAttribute('#detail','aria-pressed')==='true')await p.click('#detail')
    assert.equal(await p.getAttribute('#detail','aria-pressed'),'false')
    await p.keyboard.press('Escape');await p.click('#resume')
 await wait(1150)
 if(mode==='night'){
   await p.mouse.click(846,171);await wait(1700)
 }
 if(test.includes('profile'))await profile(true)
 await p.mouse.move(30,385)
 await p.evaluate(()=>{
   rec.enabled=true
   rec.notes=[]
   new MutationObserver(rows=>{for(let {target:t,attributeName:a} of rows)if(['attention','wayside','pinKey','postmarks','home','atlas','edgeWalk'].includes(t.id)){rec.notes.push([performance.now(),t.id,a,t.getAttribute(a)])}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','aria-pressed','class','data-folio']})
   performance.mark("open-survey")
 })
 for(let i=0;i<(long?3:1);i++){
   await key('v');await p.waitForSelector('#pinKey')
   await wait(725)
   if(i===0&&test.includes('profile'))await profile(false)
   await p.click('#pinKey');await wait(500)
   await p.locator('#postmarks button').nth(5).click()
   await wait(1580);await key('Escape')
   await p.waitForSelector('#postmarks')
   await wait(300);await key('Escape');await wait(400)
   await key('Home');await wait(1020)
 }
 log.notes=await p.evaluate(()=>rec.notes)
 const {frames:f,events,long:busy,visible}=await p.evaluate(()=>{rec.enabled=false;return rec})
 const series=f.flatMap(([t,a,z],i)=>i?[[t,t-f[i-1][0],a-f[i-1][2],z-a,a-t]]:[])
 const hits=series.filter(s=>s[1]>22||s[3]>20)
 const r=log.cases[mode]={gpu,events,busy,visible,count:f.length,spikes:hits,span:f.at(-1)[0]-f[0][0],max:Math.max(...series.map(s=>s[1]))}
 console.log(mode,gpu.split(',')[1],r.count,r.max)
 log.frames=f;for(let [t,dt,wait,cost,age] of hits.slice(0,12)){
   const evt=events.findLast(e=>e.at<=t)
   console.log(mode,evt?.kind,Math.round(t-evt?.at),Math.round(dt),'gap',Math.round(wait),'cpu',Math.round(cost),'late',Math.round(age))
 }
 assert.deepEqual(visible,[])
 write();await p.close()
}
try{
 await run(mode)
 assert.deepEqual(log.errors,[]);log.complete=true
}finally{write();await b.close()}
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Stillwater')
const ref=process.argv.includes('--old'),long=process.argv.includes('--long')
const file=resolve(root,ref?'../Viewfinder/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const test=process.argv[2],mode=process.argv.includes('--day')?'day':'night'
const id=sha(file).slice(0,10),folder=join(root,'stalls',id)
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('probe.mjs'),errors:[],cases:{},complete:false,browser:b.version()}
const write=()=>writeFileSync(join(folder,'probe-'+test+'-'+mode+'.json'),JSON.stringify(log,null,2))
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
     const mark=trace.find(t=>t.name==='close-map-now')
     if(!mark)throw Error('no trace reference')
     const rel=t=>Math.round((t.ts-mark.ts)*.001)
     log.trace={events:trace.length,long:trace.filter(t=>t.dur>5000&&rel(t)<230&&rel(t)>-50).map(t=>[rel(t),+(t.dur*.001).toFixed(1),processes[t.pid],names[t.tid],t.name,t.tdur/1000||0]).sort((a,b)=>b[1]-a[1]).slice(0,60)}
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
 if(mode==='night'){
   await p.mouse.click(846,171);await wait(1700)
 }
 const trials={
  sandwich:'#wayside #pinKey,#wayside #postmarks button{background:#214847!important;box-shadow:none!important;border:none!important;color:#fff!important}#wayside #postmarks b{background:#ffdf93}#wayside #pinKey svg{transform:none!important}',
  paper:'#wayside #pinKey,#wayside #postmarks button{background:#214847;color:#fff}#wayside #postmarks b{background:#ffdf93}#wayside #pinKey[aria-pressed=true]{background:#ffe3a8;color:#4f2b14}#wayside #pinKey svg{transform:none!important}',
  plain:'#wayside #pinKey{background:#214847!important;color:#fff!important}#wayside #pinKey svg{transform:none!important}',
  clip:'#wayside #pinKey,#wayside #edgeWalk,#postmarks button{transform:translateZ(0);overflow:hidden}#postmarks{contain:layout paint}',
  lift:'#wayside #pinKey,#wayside #edgeWalk,#postmarks,#home,#attention,#pause{translate:0 0 1px}',
  button:'#wayside #pinKey{contain:paint;transform:translateZ(0)}#wayside #edgeWalk,#pinKey svg{will-change:transform}',
  both:'#wayside #pinKey,#wayside #edgeWalk,#postmarks{transform:translateZ(0)}#wayside #pinKey svg{transform:translateZ(0)}#wayside #pinKey[aria-pressed=true] svg{transform:translateZ(0) rotate(-7deg)}',
  separate:'#postmarks,#pinKey,#edgeWalk{will-change:transform}',
  isolate:'#postmarks{will-change:transform;contain:strict}',
  stamps:'#wayside #postmarks button{animation:none!important;transition:none!important}',
  simple:'#wayside #pinKey{background:#2e605f!important;color:#fff!important;border:0!important;box-shadow:none!important;text-decoration:none!important} #pinKey svg{visibility:hidden!important}',
  badge:'#pinKey svg{display:none!important}',
  flat:'#wayside #pinKey{background:#23504f!important}#wayside #pinKey[aria-pressed=true]{background:#ffda8b!important}',
  level:'#wayside #pinKey svg{transform:none!important}',
  still:'#wayside #pinKey svg{transform:none!important}#wayside #pinKey{background:#23504f!important}#wayside #pinKey[aria-pressed=true]{background:#ffda8b!important}',
  vector:'#wayside #pinKey svg{will-change:transform}',
  dash:'#wayside #pinKey svg path{stroke-dasharray:none!important}',
  tile:'#wayside #pinKey{overflow:hidden}#wayside #pinKey svg{transform:translateZ(0)}#wayside #pinKey[aria-pressed=true] svg{transform:translateZ(0) rotate(-7deg)}',
  raster:'#wayside #pinKey svg{display:none!important}#pinKey[aria-pressed=true] canvas{transform:rotate(-7deg)}',
  sheet:'#wayside #pinKey svg{display:none!important}#pinKey[aria-pressed=true] canvas{transform:rotate(-7deg)}#wayside #postmarks button{background:#1b4246}#wayside #postmarks button b{background:#ffdc94}',
  keylayer:'#pinKey{will-change:transform}',
  stampLayer:'#postmarks button{will-change:transform}',
  pinned:'#wayside #pinKey{background:#2e605f!important;color:#fff!important;text-decoration:none!important} #pinKey svg{transform:none!important}',
  promote:'#wayside{will-change:transform;contain:paint}',
  clean:'#wayside button,#wayside button b,#wayside button::after{background:#164747!important;color:white!important;text-decoration:none!important;filter:none!important;transition:none!important;border:none!important;box-shadow:none!important}#wayside svg{display:none!important}',
  label:'#wayside #pinKey:focus-visible{text-decoration:none!important}',
  whole:'#wayside{contain:layout paint;isolation:isolate}#wayside :is(button,#postmarks){will-change:transform}',
  seal:'#postmarks{animation:sealIn .2s ease-out both}#postmarks button{animation:none!important}'
 }
 const css=trials[test.split('-')[1]]
 if(css)await p.addStyleTag({content:css})
 if(css?.includes('canvas'))await p.evaluate(()=>{
    const b=document.querySelector('#pinKey'),e=document.createElement('canvas'),q=e.getContext('2d')
    e.width=e.height=72;e.style.cssText='width:21px;height:21px'
    q.scale(3,3);q.strokeStyle='#654326';q.lineWidth=1.6;q.lineJoin='round'
    for(const m of b.querySelectorAll('path')){
      const p=new Path2D(m.getAttribute('d')),fill=m.getAttribute('fill')
      q.setLineDash(m.hasAttribute('stroke-dasharray')?[2,2]:[])
      if(fill){q.fillStyle=fill;q.fill(p)}
      if(m.hasAttribute('stroke-width'))q.lineWidth=2
      q.stroke(p)
    }
    b.prepend(e)
 })
 await key('v');await p.waitForSelector('#pinKey');await wait(800)
 const map=p.locator('#postmarks'),vis=()=>map.isVisible()
 await p.mouse.move(45,432)
 await p.evaluate(()=>rec.enabled=true)
 await wait(300)
 for(let i=0;i<1;i++){
  if(i===0||i%2)await p.click('#pinKey')
  else await key('m')
  await wait(350)
  assert.ok(await vis())
  if(!test.includes('bare')){
    for(let n of (long?[5,7]:[7])){
      const btn=map.locator('button').nth(n)
      await btn.hover();await wait(370);await btn.click();await p.mouse.move(45,432)
      await wait(long?4600:1900)
      await key('Escape')
      await map.waitFor({state:'visible'})
      await wait(500)
    }
  }
  if(test.includes("profile")){await profile(true);await wait(120)}
  await p.evaluate(()=>performance.mark("close-map-now"))
  if(test.includes("key"))await key('m')
  else if(test.includes('click'))await p.click('#pinKey')
  else await key('Escape')
  await wait(670)
  if(test.includes('profile'))await profile(false)
  assert.ok(!await vis())
  await p.mouse.move(45,432)
 }
 const {frames:f,events,long:busy,visible}=await p.evaluate(()=>{rec.enabled=false;return rec})
 const series=f.flatMap(([t,a,z],i)=>i?[[t,t-f[i-1][0],a-f[i-1][2],z-a,a-t]]:[])
 const hits=series.filter(s=>s[1]>22||s[3]>20)
 const r=log.cases[mode]={gpu,events,busy,visible,count:f.length,spikes:hits,span:f.at(-1)[0]-f[0][0],max:Math.max(...series.map(s=>s[1]))}
 console.log(mode,gpu.split(',')[1],r.count,r.max)
 for(let [t,dt,wait,cost,age] of hits.slice(0,12)){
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
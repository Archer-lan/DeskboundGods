import {gunzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import {mkdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import {basename,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import os from 'node:os'
import assert from 'node:assert/strict'

const here=fileURLToPath(new URL('.',import.meta.url)), root=resolve(here,'../../..')
const req=createRequire(resolve(root,'Game/Prayer/package.json'))
const {chromium}=req('playwright-core')
const args=process.argv.slice(2), b1=args.includes('b1'), quick=b1||args.includes('--quick')
const baseline=args.includes("--previous"), folder=baseline?"FirstSnow":"Waypost"
const file=args.find(a=>a.startsWith('--file='))?.slice(7)??(b1?'同桌试玩-B1.html':'神明的桌面-空碟-'+(baseline?'RC73':'RC74')+'.html')
assert.ok(basename(file)===file&&/\.html$/i.test(file))
const filePath=args.includes('--stage')?resolve(root,'Builds/Production',folder,'game.html'):resolve(root,'Builds',file)
const data=readFileSync(filePath)
const sha=b=>createHash('sha256').update(b).digest('hex')
const compressed=args.includes('--gzip')
const profileName=args.includes('--apu')?'apu':'rtx'
assert.equal(sha(data),JSON.parse(readFileSync(resolve(root,'Builds/Production/'+folder+'/build.json'))).sha256)
const out=resolve(root,'Builds/Production/Waypost',sha(data).slice(0,10),'opening')
mkdirSync(out,{recursive:true})
const gpu=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===(profileName==='apu'?4098:4318))
assert.ok(gpu&&/^-?\d+,\d+$/.test(gpu.luid))

const body=compressed?readFileSync(resolve(root,'Builds/Production/'+folder+'/index.html.gz')):data
assert.ok(!compressed||gunzipSync(body).equals(data))
const gap=args.includes('--gap')
if(gap)assert.ok(!compressed&&!quick)
const isolated=gap||args.includes('--isolated20')
if(isolated)assert.ok(!compressed&&!quick)
const output=resolve(out,[profileName,compressed?'gzip':'plain',quick?'probe':'five'].join('-')+'.json')
assert.ok(!gap&&!b1&&!isolated)
if(!quick)assert.ok(!existsSync(output),'Retain the first series')
const profiles=[{mbit:20,rttMs:80,goalMs:6000},{mbit:8,rttMs:150,goalMs:12000}].slice(0,quick||isolated?1:2)
const exe=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(s=>s&&existsSync(s))
assert.ok(exe,'Set CHROME to the local browser executable')
const chromiumArgs=[...(profileName==='apu'?['--use-adapter-luid='+gpu.luid]:[]),'--disable-background-networking','--disable-sync','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']
const viewport={width:1280,height:720}, cookie={x:1129,y:166}
const round=n=>n==null||!Number.isFinite(n)?null:+n.toFixed(2)
const ms=(a,b)=>a==null||b==null?null:round(a-b)
function stats(raw){
  const a=raw.filter(Number.isFinite).sort((x,y)=>x-y),n=a.length
  return n?{n,min:round(a[0]),median:round((a[(n-1)>>1]+a[n>>1])/2),p95:round(a[Math.ceil(.95*n)-1]),max:round(a.at(-1))}:{n}
}
const route='/local/empty-dish/start/index.html'
let documentFetches=0
const server=createServer((req,res)=>{
  if(req.url==='/favicon.ico'){res.writeHead(204,{'Cache-Control':'max-age=3600'});res.end();return}
  if(req.url!==route){res.writeHead(404);res.end();return}
  documentFetches++
  res.writeHead(200,{'Cache-Control':'public, max-age=3600',...(compressed?{'Content-Encoding':'gzip'}:{}),'Content-Length':body.length,'Content-Type':'text/html; charset=utf-8'})
  if(!gap){res.end(body);return}
  // Simulate an interrupted connection after the first paintable section.
  res.write(body.subarray(0,114688))
  setTimeout(()=>{if(!res.destroyed)res.end(body.subarray(114688))},1100)
})
await new Promise((ok,bad)=>server.once('error',bad).listen(0,'127.0.0.1',ok))
const entry='http://127.0.0.1:'+server.address().port+route
const report={
  file,profileName,gpu,bodySHA256:sha(body),sha256:sha(data),scriptSha256:sha(readFileSync(fileURLToPath(import.meta.url))),bytes:data.length,
  started:new Date().toISOString(),control:b1,quick,
  setup:{profiles,serverGap:gap?{afterBytes:114688,delay:1100}:null,repetitions:quick?1:5,route,encoding:compressed?'gzip':'identity',viewport,deviceScaleFactor:1,cookie,
    fresh:'New browser with temporary profile + new context for each cold run. No cache-busting URLs.',
    warm:'New tab in the same context after closing the cold tab, same URL. Check server count, transferSize and CDP cache.',
    transport:'HTTP/1.1 on loopback subdirectory. CDP emulates decimal downstream Mbit/s and latency, upload unrestricted. No CPU throttle.',
    move:'Playwright trusted left button on projected biscuit centre, move 4px then 12px left. Hold through two submissions, move further, release.',
    timing:'All times in ms relative to navigationStart. FCP from browser paint timing, cover readiness from desk-ready or #boot hidden, followed by a trusted direct-to-table click and a real drag. cookie-presented after renderer.render confirms cookie preview. Input edge = trusted pointermove.timeStamp, includes dispatch delay.',
    frames:'Adjacent RAF timestamps for callbacks that actually clear the game WebGL canvas. End of callback recorded independently. Includes first grab, excludes pause, restart and hidden tabs.',
    restart:'Once per warm draw. Pause, Restart, Confirm. Click timestamp to end of synchronous reset handler including WebGL render. No re-navigation.',
    quality:'Game default. APU trials select AMD adapter by LUID in the disposable browser only. GL renderer checked in every trial.',
    limitations:['Local headless browser, no external host/iframe overhead. Browser throttling is a network model.','Game mark and callback completion are CPU submission times. Monitor scan-out, physical click latency and GPU execution not measured.','Short foreground samples only. This is not the three 30 s continuous gameplay runs or a device matrix.','Headless viewport scale 1. Physical monitor refresh and AC connection are not established. Browser charge state, when available, is not proof of mains power.']},
  device:{os:os.version(),release:os.release(),arch:os.arch(),cpu:os.cpus()[0].model,logicalCpus:os.cpus().length,memoryGiB:round(os.totalmem()/2**30),browserExe:basename(exe),headless:true,args:chromiumArgs,node:process.version,playwright:req('playwright-core/package.json').version},
  runs:[]
}

// Observe real game submissions, without forcing draws, changing the game clock,
// synthesizing in-page inputs, or injecting queries into the game.
function observer(){
 const out=window.__measureBench={frames:[],events:[],tasks:[],visibility:[],ready:null,dragAttr:null,restart:null,firstClear:null}
 let work=null,clears=0,down=null,dragged=false,confirmAt=null
 const clear=WebGL2RenderingContext.prototype.clear
 WebGL2RenderingContext.prototype.clear=function(mask){
   if(this.canvas?.id==='desk'){
     if(out.firstClear===null)out.firstClear=performance.now()
     ++clears
     if(work)work.drew=true
   }
   return clear.call(this,mask)
 }
 const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=fn=>raf(function(t){
    const frame={t,drew:false},wall=performance.now()
    work=frame
    try{return fn.call(this,t)}finally{
       work=null
       if(frame.drew&&!document.hidden){
         const end=performance.now()
         const canvas=document.getElementById('desk')
         out.frames.push({t,wall,end,w:canvas.width,h:canvas.height,drag:document.querySelector('#desk')?.hasAttribute('data-drag')===true})
       }
    }
 })
 const watch=new MutationObserver(()=>{
    if(out.ready===null&&document.getElementById('boot')?.hidden)out.ready=performance.now()
    if(out.dragAttr===null&&document.getElementById('desk')?.hasAttribute('data-drag'))out.dragAttr=performance.now()
 })
 watch.observe(document,{attributes:true,subtree:true,attributeFilter:['hidden','data-drag']})
 document.addEventListener('visibilitychange',()=>out.visibility.push([document.visibilityState,performance.now()]))
 const rec=e=>({kind:e.type,x:e.clientX,y:e.clientY,trusted:e.isTrusted,stamp:e.timeStamp,seen:performance.now()})
 addEventListener('pointerdown',e=>{
   if(e.target.id!=='desk'||down)return
   down=rec(e);out.events.push(down)
 },true)
 addEventListener('pointermove',e=>{
   if(!down||!e.buttons||dragged)return
   const move=rec(e),distance=Math.hypot(move.x-down.x,move.y-down.y)
   if(distance>=6)dragged=true
   out.events.push({...move,distance,edge:dragged})
 },true)
 addEventListener('pointerup',e=>{if(down&&e.target.id==='desk')out.events.push(rec(e))},true)
 addEventListener('click',e=>{
   if(e.target.id==='reset')confirmAt={stamp:e.timeStamp,seen:performance.now(),before:clears,trusted:e.isTrusted}
 },true)
 addEventListener('click',e=>{
   if(confirmAt&&e.target.id==='reset')out.restart={...confirmAt,end:performance.now(),clears:clears-confirmAt.before,closed:!document.querySelector('dialog[open]')}
 })
 if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(list=>{
   for(const t of list.getEntries())out.tasks.push([t.startTime,t.duration])
 }).observe({entryTypes:['longtask']})
}
async function run(ctx,profile,iteration,warm){
 const p=await ctx.newPage()
 const cdp=await ctx.newCDPSession(p)
 await cdp.send('Network.enable')
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:profile.rttMs,downloadThroughput:profile.mbit*1e6/8,uploadThroughput:-1})
 const issues=[],cdpEntries=[],cached=new Set()
 p.on('pageerror',e=>issues.push(String(e.message).slice(0,160)))
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,200))})
 p.on('requestfailed',r=>issues.push('request failed '+r.url().slice(0,120)))
 p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))issues.push('external '+r.url().slice(0,120))})
 cdp.on('Network.requestServedFromCache',event=>cached.add(event.requestId))
 cdp.on('Network.responseReceived',({requestId,response:r})=>{
    if(r.url.startsWith('http:'))cdpEntries.push({requestId,file:new URL(r.url).pathname,status:r.status,disk:r.fromDiskCache,worker:r.fromServiceWorker})
 })
 await p.addInitScript(observer)
 const before=documentFetches
 await p.goto(entry,{waitUntil:'commit',timeout:25000})
 await p.waitForFunction(()=>document.getElementById('boot')?.hidden,null,{timeout:28000,polling:10})
 let skip=false
 {
    const btn=p.locator('#whole')
    if(await btn.count()){await btn.click({timeout:4000});skip=true}
 }
 await p.mouse.move(cookie.x,cookie.y)
 await p.mouse.down()
 await p.mouse.move(cookie.x-4,cookie.y)
 await p.mouse.move(cookie.x-12,cookie.y)
 await p.waitForFunction(()=>window.__measureBench.frames.filter(a=>a.drag).length>=2,null,{timeout:4000}).catch(()=>issues.push('missing drag frames'))
 await p.mouse.move(cookie.x-96,cookie.y+48,{steps:3})
 await p.mouse.up()
 await p.waitForFunction(()=>performance.now()-window.__measureBench.ready>=1500,null,{timeout:4000})
 const raw=await p.evaluate(async()=>{
   const {frames,...other}=window.__measureBench
   const canvas=document.getElementById('desk'),gl=canvas.getContext('webgl2')
   const ext=gl.getExtension('WEBGL_debug_renderer_info')
   const battery=await navigator.getBattery?.().catch(()=>null)
   const nav=performance.getEntriesByType('navigation')[0]
   const keys=['responseStart','responseEnd','domInteractive','domContentLoadedEventEnd','loadEventEnd','encodedBodySize','decodedBodySize','transferSize']
   return {frames,...other,
     doc:Object.fromEntries(keys.map(k=>[k,nav[k]])),
     resources:performance.getEntriesByType('resource').filter(v=>v.name.startsWith('http')).map(v=>({file:new URL(v.name).pathname,encoded:v.encodedBodySize,transfer:v.transferSize})),
     marks:Object.fromEntries(performance.getEntriesByType('mark').filter(e=>e.name.length<60).slice(0,20).map(e=>[e.name,e.startTime])),
     paint:Object.fromEntries(performance.getEntriesByType('paint').map(e=>[e.name,e.startTime])),
     env:{gpu:gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL??gl.RENDERER),webgl:gl.getParameter(gl.VERSION),
       css:[canvas.clientWidth,canvas.clientHeight],buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],devicePixelRatio,viewportScale:visualViewport?.scale,
       battery:battery&&{charging:battery.charging,level:battery.level},focused:document.hasFocus(),visibility:document.visibilityState},
     automatic:document.getElementById('autoDetail').getAttribute('aria-pressed'),noLab:!window.__desk,detail:document.getElementById('detail').getAttribute('aria-pressed'),buttons:[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.id||b.textContent.trim()).slice(0,12),
     noGate:!document.getElementById('welcome')&&!document.getElementById('enter')
   }
 })
 if(warm){
   for(const id of ['pause','restart','reset'])await p.locator('#'+id).click({timeout:4000})
   raw.restart=await p.evaluate(()=>window.__measureBench.restart)
 }
 const fetches=documentFetches-before
 await p.close()
 const nav=raw.doc,marks=raw.marks
 const ready=marks['desk-ready']??raw.ready
 const frames=raw.frames.filter(f=>f.end>=ready)
 const drag=frames.find(f=>f.drag), edge=raw.events.find(e=>e.edge),down=raw.events[0],up=raw.events.find(e=>e.kind==='pointerup')
 const submit=marks['cookie-presented']??(b1?drag?.end:null)
 const gap=frames.slice(1).map((f,i)=>ms(f.t,frames[i].t))
 const completion=frames.slice(1).map((f,i)=>ms(f.end,frames[i].end))
 const ok=!!(down?.trusted&&up?.trusted&&edge?.trusted&&edge.distance>6&&submit>=edge.stamp&&drag&&raw.dragAttr&&edge.stamp>=ready)
 for(const o of cdpEntries){o.memory=cached.has(o.requestId);delete o.requestId}
 const restart=raw.restart?{eventToResetMs:ms(raw.restart.end,raw.restart.stamp),clears:raw.restart.clears,trusted:raw.restart.trusted,closed:raw.restart.closed}:null
 const cacheHit=fetches===0&&nav.transferSize===0
 if(!ok)issues.push('unverified cookie drag')
 if(!b1&&(!raw.noGate||!raw.noLab||!skip||!marks['desk-start']||!marks['desk-ready']||!marks['desk-presented']||!marks['cookie-presented']))issues.push('direct entry or marks missing')
 if(cacheHit!==warm||(!warm&&(fetches!==1||nav.encodedBodySize!==body.length||nav.decodedBodySize!==data.length)))issues.push('unexpected transfer/cache')
 if(!raw.env.focused||raw.visibility.length||raw.env.visibility!=='visible')issues.push('foreground lost')
 if(cdpEntries.some(r=>r.status>=400))issues.push('HTTP failure')
 if(restart&&(!restart.trusted||!restart.closed||!restart.clears))issues.push('restart not verified')
 if(!raw.env.gpu.includes(gpu.name))issues.push('Adapter mismatch '+raw.env.gpu)
 if(!report.device.page)report.device.page=raw.env
 const presentation=marks['desk-presented']??frames[0]?.end
 const entryResult={
   profile:profile.mbit,env:raw.env,detail:raw.detail,automatic:raw.automatic,iteration,warm,skip,noGate:raw.noGate,noLab:raw.noLab,cacheHit,fetches,cdp:cdpEntries,
   doc:nav,resources:raw.resources,paint:raw.paint,marks:raw.marks,
   choicesMs:raw.ready,firstFeedbackMs:raw.paint['first-contentful-paint'],firstWebGLClearMs:raw.firstClear,firstSceneSubmitMs:presentation,
   entryMs:marks['desk-start'],readyMs:ready,firstVisibleOpportunityMs:frames[0]?.end,postDownloadMs:ms(ready,nav.responseEnd),
   clickMs:down?.stamp,edgeMs:edge?.stamp,edgeDispatchMs:ms(edge?.seen,edge?.stamp),dragAttrMs:raw.dragAttr,
   cookieSubmitMs:submit,edgeToCookieMs:ms(submit,edge?.stamp),edgeToRAFDoneMs:ms(drag?.end,edge?.stamp),readyToDownMs:ms(down?.stamp,ready),
   events:raw.events,verified:ok,readyWithinTarget:ok&&ready<=(warm?3000:profile.goalMs),
   firstActionWithinTarget:ok&&submit<=(warm?3000:profile.goalMs),
   restart,visibility:raw.visibility,buttons:raw.buttons,tasks:raw.tasks,issues,
   interval:stats(gap),callbackEndInterval:stats(completion),
   over50:gap.flatMap((g,i)=>g>50?[{i,ms:g,endsAt:round(frames[i+1].t)}]:[]),
   rafGapsMs:gap,callbackEndGapsMs:completion,frames
 }
 console.log(profile.mbit,iteration,warm?'warm':'cold','fcp/ready/input',round(entryResult.firstFeedbackMs),round(ready),round(entryResult.edgeToCookieMs),'ms','frames',gap.length,'issues',issues.length)
 return JSON.parse(JSON.stringify(entryResult,(_,v)=>typeof v==='number'?round(v):v))
}

function summary(runs){
 const slow=runs.slice().sort((a,b)=>b.readyMs-a.readyMs)[0]
 return {n:runs.length,verified:runs.filter(a=>a.verified).length,passReady:runs.filter(r=>r.readyWithinTarget).length,
   passAction:runs.filter(r=>r.firstActionWithinTarget).length,passFCP:runs.filter(r=>r.firstFeedbackMs<=1000).length,
   fcp:stats(runs.map(r=>r.firstFeedbackMs)),ready:stats(runs.map(r=>r.readyMs)),edgeToCookie:stats(runs.map(r=>r.edgeToCookieMs)),
   firstAction:stats(runs.map(r=>r.cookieSubmitMs)),frameInterval:stats(runs.flatMap(r=>r.rafGapsMs)),
   callbackEndInterval:stats(runs.flatMap(r=>r.callbackEndGapsMs)),
   gapsAbove50:runs.flatMap(r=>r.rafGapsMs).filter(g=>g>50).length,gapsAbove100:runs.flatMap(r=>r.rafGapsMs).filter(g=>g>100).length,
   slowest:{iteration:slow.iteration,totalMs:slow.readyMs,ttfbMs:slow.doc.responseStart,downloadMs:ms(slow.doc.responseEnd,slow.doc.responseStart),postDownloadMs:slow.postDownloadMs,edgeToCookieMs:slow.edgeToCookieMs}}
}
function save(){
 writeFileSync(output,JSON.stringify(report,null,2)+'\n')
}
try{
 for(const profile of profiles)for(let iteration=1;iteration<=report.setup.repetitions;iteration++){
   const ctx=await chromium.launchPersistentContext('',{executablePath:exe,headless:true,args:chromiumArgs,viewport,deviceScaleFactor:1})
   const browser=ctx.browser()
   try{
     if(!report.device.browser){
       report.device.browser=browser.version()
       const dev=await browser.newBrowserCDPSession()
       const state=(await dev.send('SystemInfo.getInfo')).gpu
       report.device.graphics={webgl:state.featureStatus.webgl,compositing:state.featureStatus.gpu_compositing,devices:state.devices.map(d=>[d.vendorString,d.deviceString,d.driverVersion])}
       await dev.detach()
     }
     // Persistent temporary profile uses Chrome's regular disk cache for a large single HTML.
     for(const warm of [false,true]){
       const result=await run(ctx,profile,iteration,warm)
       report.runs.push(result);save()
       if(result.issues.length)throw Error(result.issues.join(', ').slice(0,500))
     }
   }finally{await ctx.close()}
 }
 report.summary=profiles.map(p=>({mbit:p.mbit,cold:summary(report.runs.filter(r=>r.profile===p.mbit&&!r.warm)),warm:summary(report.runs.filter(r=>r.profile===p.mbit&&r.warm))}))
 report.interaction=stats(report.runs.map(r=>r.edgeToCookieMs))
 report.restart=report.runs.filter(r=>r.restart).map(r=>r.restart)
 report.sameFile=sha(readFileSync(filePath))===report.sha256
 report.finished=new Date().toISOString()
 assert.ok(report.sameFile,'Build changed during measurement')
} catch(e){
 report.failure=String(e).slice(0,550);process.exitCode=1
 console.error(report.failure)
} finally {
 save()
 server.close()
}

// Fresh ordinary pages. Record completed game draw callbacks. No query options,
// forced draws, time controls, scene access, injected input or hardware override.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Asterism')
const file=resolve(root,process.argv.includes('--old')?'../Yoke/game.html':process.argv.includes('--pilot')?'trials/c30b184c78/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
import {execFileSync} from 'node:child_process'
const amd=process.argv.includes('--amd')
const adapter=amd&&JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===4098&&a.name==='AMD Radeon(TM) Graphics')
if(amd)assert.ok(adapter&&/^-?\d+,\d+$/.test(adapter.luid))
const desk=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:[...(amd?['--use-adapter-luid='+adapter.luid]:[]),'--disable-background-networking','--disable-sync']})
const report={sha256:sha(file),script:sha('along.mjs'),browser:desk.version(),viewport:[1280,720],errors:[],sets:[],complete:false,
 method:'Ordinary local HTML, Chrome headless, lamp preview, deliberate drag and night tour. Timing of adjacent requestAnimationFrame callbacks clearing the WebGL game canvas, plus DOM input event to first subsequent completed game callback. Does not measure scan-out or hardware latency.'}
const test=process.argv[2],folder=join(root,"stalls",sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const save=()=>writeFileSync(join(folder,'along-'+test+'.json'),JSON.stringify(report,null,2))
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
  const before=hits
  try{return cb(t)}finally{
   if(raw.enabled&&hits>before)raw.frames.push([t,performance.now()])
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
  const wait=n=>p.waitForTimeout(n),start=Date.now(),reportSteps=report.timeline=[]
  const log=(name,e)=>{const ms=Date.now()-start;reportSteps.push({name,ms,...e});console.log(ms,e.label)}
  await p.evaluate(()=>{if(document.hidden||location.search||window.__desk)throw Error('not an ordinary foreground game');sampleDesk.enabled=true})
  const scene=label=>log('step',{label})
  const hint=async label=>p.waitForFunction(k=>!document.getElementById('hint').hidden&&document.getElementById('hint').innerText.includes(k),label)
  const glide=(x,y,n)=>p.mouse.move(x,y,{steps:n})
  const shade=async()=>{await p.mouse.move(927,76);await wait(500);await hint('灯罩');await wait(630)}
  const leave=async()=>{await p.mouse.move(45,432);await wait(1130)}
  const home=async()=>{await p.keyboard.press('Home');await leave();await wait(500)}
  const pin=async(i,title)=>{
    const el=p.locator('#postmarks button').nth(i)
    await el.hover();await wait(450);await el.click()
    assert.equal(await p.innerText('#edgeName'),title)
    await leave();await wait(3510);await p.keyboard.press('Escape')
    await p.waitForFunction(()=>!document.getElementById('postmarks').hidden)
  }
 const cdp=await desk.newBrowserCDPSession()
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
     report.trace={events:trace.length,long:trace.filter(t=>t.dur>8000&&rel(t)<1600&&rel(t)>-50).map(t=>[rel(t),+(t.dur*.001).toFixed(1),processes[t.pid],names[t.tid],t.name,t.tdur/1000||0]).sort((a,b)=>b[1]-a[1]).slice(0,120)}
    }
 }
  scene('灯下的田')
  await shade()
  await p.mouse.click(927,76);await hint('移向桌面');await wait(760)
  await glide(275,408,84);await hint('轻点照这里');await wait(1240)
  scene('屋后的影子')
  await glide(500,239,84)
  await hint('这里背光');await wait(1540)
  await p.keyboard.press('Escape');await leave()
  scene('借光给车辙')
  await shade();await p.mouse.click(927,76);await wait(750)
  await glide(580,382,85);await wait(590)
  await glide(894,332,81);await hint('轻点照这里');await wait(1060)
  await p.mouse.click(894,332);await leave()
  scene('河畔')
  await p.mouse.move(898,334);await p.mouse.wheel(0,-590);await wait(1490)
  await leave()
  await home()
  scene('把灯转回来')
  await shade();await p.mouse.down();await glide(631,368,65)
  await hint('移动光圈');await wait(610)
  await glide(275,408,84);await wait(710);await p.mouse.up()
  await leave()
  scene('拉一下红绳')
  await p.mouse.move(846,171);await hint('关灯');await wait(830)
  await p.mouse.click(846,171);await leave();await wait(1340)
  if(test.includes('profile'))await profile(true)
  await p.evaluate(()=>{
    const arr=sampleDesk.notes=[]
    new MutationObserver(rows=>{for(let {target:t,attributeName:a} of rows)if(['attention','wayside','pinKey','postmarks','home','atlas','edgeWalk'].includes(t.id))arr.push([performance.now(),t.id,a,t.getAttribute(a)])}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','aria-pressed','class','data-folio']})
    performance.mark("open-survey")
  })
  scene('小村入夜')
  await p.keyboard.press('v');await p.waitForSelector('#pinKey',{timeout:4000})
  await wait(1200)
  if(test.includes('profile'))await profile(false)
  await p.click('#pinKey');await leave()
  scene('盛星星的勺子')
  await pin(5,'盛星星的勺子')
  scene('乘风去寄信')
  await pin(7,'乘风去寄信')
  await wait(500);await p.keyboard.press('Escape');await wait(880)
  await home();await wait(540)

  const {frames,events,visibility,notes}=await p.evaluate(()=>{sampleDesk.enabled=false;return sampleDesk})
  assert.deepEqual(visibility,[])
  assert.ok(events.length>=400)
  const intervals=frames.slice(1).map((f,i)=>round(f[0]-frames[i][0]))
  const span=round(frames.at(-1)[0]-frames[0][0])
  assert.ok(span>=30000&&frames.length>300)
  const slow=intervals.flatMap((x,i)=>x>50?[{i,at:round(frames[i][0]),ms:x}]:[])
  const rows=events.map(e=>{
   const frame=frames.find(v=>v[1]>=e.handler)
   assert.ok(frame)
   return {kind:e.kind,x:e.x,y:e.y,button:e.button,at:round(e.at),dispatch:round(e.handler-e.at),draw:round(frame[1]-e.at)}
  })
  report.notes=notes
  report.frames=frames
  const summary=stats(intervals)
  const first=events.find(e=>e.kind==='keydown'&&e.at>events.findLast(e=>e.kind==='pointerup'&&e.x===846).at)
  const display=notes.find(e=>e[1]==='pinKey'&&e[2]==='hidden')
  const worst=frames.filter((t,i)=>i&&intervals[i-1]>22).map(t=>[round(t[0]-first.at),intervals[frames.indexOf(t)-1]])
  console.log('control appears',round(display[0]-first.at),'gaps',worst)
  console.log('window',order.join(''),span,summary,slow.length)
  report.sets.push({order,span,summary,slow,events:rows,intervals})
  save()
  await p.close()
 report.inputs={}
 for(let kind of ['pointermove','pointerdown','pointerup','keydown']){
  const events=report.sets.flatMap(s=>s.events.filter(e=>e.kind===kind))
  const draw=stats(events.map(e=>e.draw))
  assert.ok(kind==='pointermove'?draw.count>=400:draw.count>0)
  report.inputs[kind]={draw,dispatch:stats(events.map(e=>e.dispatch))}
 }
 assert.ok(report.sha256===sha(file)&&report.errors.length===0)
 report.complete=true
 console.log(report.inputs)
}finally{save();await desk.close()}

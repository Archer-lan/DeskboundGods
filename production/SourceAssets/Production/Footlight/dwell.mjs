import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Footlight')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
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
  if(kind==='pointermove'&&raw.events.some(r=>r.kind==='pointermove'))return
  raw.events.push({kind,at:e.timeStamp,handler:performance.now(),x:e.clientX,y:e.clientY,button:e.button})
 },true)
}

const before=resolve(root,'../Solstice/game.html'),now=resolve(root,'game.html')
const out={sha256:sha(now),previous:sha(before),script:sha('dwell.mjs'),cases:[],errors:[],complete:false}
const save=()=>writeFileSync(join(root,'dwell.json'),JSON.stringify(out,null,2))
// Cross over after each pair to avoid assigning the same file to every first run.
for(const i of [0,1,1,0,1,0,0,1]){
  const file=[before,now][i]
  const desk=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})

  const viewport=out.cases.length%4<2?{width:1920,height:1080}:{width:1280,height:720}
  const report={viewport,game:sha(file),browser:desk.version(),errors:[]}
  try{
  const p=await desk.newPage({viewport,offline:true})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
  p.setDefaultTimeout(7000)
  await p.addInitScript(sample)
  await p.goto(pathToFileURL(file).href)
  await p.waitForSelector('#begin',{timeout:21000})
  await p.waitForTimeout(550)
  report.device=await p.evaluate(()=>{
    const gl=document.getElementById('desk').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  
  report.quality=await p.getAttribute('#detail','aria-pressed')
  console.log(report.device,report.quality)
  assert.equal(report.quality,'true')
  const box=await p.locator('#begin').boundingBox()
  await p.evaluate(()=>{window.sampleDesk.enabled=true})
  await p.waitForTimeout(190)
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await p.waitForTimeout(430)
  await p.mouse.down()
  await p.waitForTimeout(170)
  await p.mouse.up()
  await p.waitForTimeout(1450)
  const d=await p.evaluate(()=>({...sampleDesk,started:performance.getEntriesByName('desk-start').map(m=>m.startTime)}))
  assert.deepEqual(d.visibility,[])
  assert.deepEqual(d.events.map(e=>e.kind),['pointermove','pointerdown','pointerup'])
  const [hover,down,up]=d.events
  assert.equal(d.started.length,1)
  assert.ok(d.started[0]>=up.at&&up.at-down.at>=150&&down.at-hover.at>=400)
  Object.assign(report,{events:d.events,started:d.started[0],slow:d.slow,frames:d.frames.map(f=>f.map(round))})
  for(const [k,t,duration] of [['hover',hover.at,down.at-hover.at],['press',down.at,up.at-down.at],['release',up.at,1350]]){
    const f=report.frames
    const rows=[]
    for(let n=1;n<f.length;n++){
      let [previous,done,begin]=f[n-1],[next,finish,start]=f[n]
      if(start<t||start-t>duration)continue
      rows.push([round(next-previous),round(finish-done),round(start-t),round(done-begin),round(start-done),round(finish-start)])
    }
    assert.ok(rows.length>=(k==='press'?2:k==='hover'?4:24))
    report[k]={frame:stats(rows.map(r=>r[0])),submit:stats(rows.map(r=>r[1])),long:rows.filter(r=>Math.max(r[0],r[1])>50)}
  }
  assert.deepEqual(report.errors,[])
  out.cases.push(report)
  console.log('entry',i,report.viewport.width,report.hover.frame.max,report.press.frame.max,report.release.frame.max,report.release.submit.max)
  }finally{save();await desk.close()}
}
out.complete=true
save()

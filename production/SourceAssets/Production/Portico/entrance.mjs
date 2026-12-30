import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Portico')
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
  if(kind==='pointermove'&&!document.getElementById('desk').hasAttribute('data-drag'))return
  raw.events.push({kind,at:e.timeStamp,handler:performance.now(),x:e.clientX,y:e.clientY,button:e.button})
 },true)
}

const before=resolve(root,'../Threshold/game.html'),now=resolve(root,'game.html')
const out={sha256:sha(now),previous:sha(before),script:sha('entrance.mjs'),cases:[],errors:[],complete:false}
const save=()=>writeFileSync(join(root,'entrance.json'),JSON.stringify(out,null,2))
// Cross over after each pair to avoid assigning the same file to every first run.
for(const i of [0,1,1,0,1,0,0,1]){
  const file=[before,now][i]
  const desk=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})

  const report={game:sha(file),browser:desk.version(),errors:[]}
  try{
  const p=await desk.newPage({viewport:{width:1280,height:720},offline:true})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
  p.setDefaultTimeout(7000)
  await p.addInitScript(sample)
  await p.goto(pathToFileURL(file).href)
  await p.waitForSelector('#whole',{timeout:21000})
  await p.evaluate(()=>{window.sampleDesk.enabled=true});await p.click('#whole');await p.waitForTimeout(550)
  report.device=await p.evaluate(()=>{
    const gl=document.getElementById('desk').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  
  report.quality=await p.getAttribute('#detail','aria-pressed')
  console.log(report.device,report.quality)
  await p.waitForTimeout(3600)
  const wait=n=>p.waitForTimeout(n)
  await p.mouse.click(846,171)
  await p.mouse.move(63,364)
  await wait(2350)
  
  assert.equal(report.quality,'true')
  await p.keyboard.press('v')
  await p.waitForSelector('#shelfWalk')
  await p.waitForTimeout(1090)
  const d=await p.evaluate(()=>sampleDesk)
  const up=d.events.find(e=>e.kind==='keydown')
  const down=d.events.find(e=>e.kind==='pointerdown')
  assert.ok(up&&down&&up.at-down.at>6000)
  assert.deepEqual(d.visibility,[])
  Object.assign(report,{key:up.at,start:down.at,slow:d.slow,frames:d.frames.map(f=>f.map(round))})
  for(const [k,t,duration] of [['arrival',down.at,1350],['overview',up.at,Infinity]]){
    const f=report.frames
    const rows=[]
    for(let n=1;n<f.length;n++){
      let [previous,done,begin]=f[n-1],[next,finish,start]=f[n]
      if(start<t||start-t>duration)continue
      rows.push([round(next-previous),round(finish-done),round(start-t),round(done-begin),round(start-done),round(finish-start)])
    }
    assert.ok(rows.length>=45)
    report[k]={frame:stats(rows.map(r=>r[0])),submit:stats(rows.map(r=>r[1])),long:rows.filter(r=>Math.max(r[0],r[1])>50)}
  }
  assert.deepEqual(report.errors,[])
  out.cases.push(report)
  console.log('entry',i,report.arrival.frame.max,report.overview.frame.max,report.overview.submit.max)
  }finally{save();await desk.close()}
}
out.complete=true
save()

// Fresh ordinary pages. Record completed game draw callbacks. No query options,
// forced draws, time controls, scene access, injected input or hardware override.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Prelude')
const file=resolve(root,'../../神明的桌面-空碟-RC36.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const desk=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const report={sha256:sha(file),script:sha('rhythm.mjs'),browser:desk.version(),viewport:[1280,720],errors:[],sets:[],complete:false,
 method:'Ordinary local HTML, Chrome headless, three independent 8-visit sweeps. Timing of adjacent requestAnimationFrame callbacks clearing the WebGL game canvas, plus DOM input event to first subsequent completed game callback. Does not measure scan-out or hardware latency.'}
const save=()=>writeFileSync(join(root,'rhythm.json'),JSON.stringify(report,null,2))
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
 for(const type of ['click','keydown'])addEventListener(type,e=>{
  if(!raw.enabled||!e.isTrusted)return
  const kind=type==='click'?(e.target.closest('#postmarks button')?'pin':null):
    e.code==='KeyM'?'map':e.key==='Escape'?'back':null
  if(kind)raw.events.push({kind,at:e.timeStamp,handler:performance.now()})
 },true)
}
const titles=['书顶的蓝鸟','画家的脚印','缝星星的小兔','最后一班邮车','小站长','盛星星的勺子','果酱小偷','乘风去寄信']
const orders=[[1,2,3,4,5,6,7,8],[8,7,6,5,4,3,2,1],[5,1,6,2,7,3,8,4]]
try{
 for(const order of orders){
  const p=await desk.newPage({viewport:{width:1280,height:720},offline:true})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
  p.setDefaultTimeout(7000)
  await p.addInitScript(sample)
  await p.goto(pathToFileURL(file).href)
  await p.waitForSelector('#whole',{timeout:21000})
  await p.click('#whole');await p.waitForTimeout(550)
  await p.keyboard.press('v');await p.waitForSelector('#pinKey');await p.waitForTimeout(330)
  await p.evaluate(()=>{if(document.hidden||location.search||window.__desk)throw Error('not an ordinary foreground game');sampleDesk.enabled=true})
  for(const k of order){
   await p.keyboard.press('m');await p.waitForSelector('#postmarks')
   await p.waitForTimeout(390)
   const pin=p.locator('#postmarks button').nth(k-1)
   await pin.hover()
   await p.waitForTimeout(210)
   await pin.click()
   await p.mouse.move(47,330)
   await p.waitForTimeout(1960)
   assert.equal(await p.innerText('#edgeName'),titles[k-1])
   await p.keyboard.press('Escape')
   await p.waitForSelector('#postmarks')
   await p.waitForTimeout(410)
   await p.keyboard.press('m');await p.waitForSelector('#postmarks',{state:'hidden'})
   await p.waitForTimeout(235)
  }
  const {frames,events,visibility}=await p.evaluate(()=>{sampleDesk.enabled=false;return sampleDesk})
  assert.deepEqual(visibility,[])
  assert.equal(events.length,32)
  const intervals=frames.slice(1).map((f,i)=>round(f[0]-frames[i][0]))
  const span=round(frames.at(-1)[0]-frames[0][0])
  assert.ok(span>=30000&&frames.length>300)
  const slow=intervals.flatMap((x,i)=>x>50?[{i,at:round(frames[i][0]),ms:x}]:[])
  const rows=events.map(e=>{
   const frame=frames.find(v=>v[1]>=e.handler)
   assert.ok(frame)
   return {kind:e.kind,at:round(e.at),dispatch:round(e.handler-e.at),draw:round(frame[1]-e.at)}
  })
  const summary=stats(intervals)
  console.log('window',order.join(''),span,summary,slow.length)
  report.sets.push({order,span,summary,slow,events:rows,intervals})
  save()
  await p.close()
 }
 report.inputs={}
 for(let kind of ['pin','map','back']){
  const events=report.sets.flatMap(s=>s.events.filter(e=>e.kind===kind))
  const draw=stats(events.map(e=>e.draw))
  assert.ok(draw.count>=24)
  report.inputs[kind]={draw,dispatch:stats(events.map(e=>e.dispatch))}
 }
 assert.ok(report.sha256===sha(file)&&report.errors.length===0)
 report.complete=true
 console.log(report.inputs)
}finally{save();await desk.close()}

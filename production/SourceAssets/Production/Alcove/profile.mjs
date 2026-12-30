// Fresh ordinary pages. Record completed game draw callbacks. No query options,
// forced draws, time controls, scene access, injected input or hardware override.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Alcove')
const file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
import {execFileSync} from 'node:child_process'
const amd=process.argv.includes('--amd')
const adapter=amd&&JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===4098&&a.name==='AMD Radeon(TM) Graphics')
if(amd)assert.ok(adapter&&/^-?\d+,\d+$/.test(adapter.luid))
const desk=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:[...(amd?['--use-adapter-luid='+adapter.luid]:[]),'--disable-background-networking','--disable-sync']})
const report={sha256:sha(file),script:sha('profile.mjs'),browser:desk.version(),viewport:[1280,720],errors:[],sets:[],complete:false,
 method:'Ordinary local HTML, Chrome headless, lamp preview, deliberate drag night and twenty room views. Timing of adjacent requestAnimationFrame callbacks clearing the WebGL game canvas, plus DOM input event to first subsequent completed game callback. Does not measure scan-out or hardware latency.'}
const save=()=>writeFileSync(join(root,'profile-'+sha(file).slice(0,10)+'.json'),JSON.stringify(report,null,2))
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
 const p=await desk.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>report.errors.push(e.message))
 await p.addInitScript(sample)
 await p.addInitScript(()=>{
   const a=window.sampleRaw={long:[],times:[],above:[]}
   new PerformanceObserver(l=>{for(const r of l.getEntries())a.long.push([r.startTime,r.duration,r.renderStart,r.blockingDuration,r.scripts.map(({sourceFunctionName,duration})=>[sourceFunctionName,duration])])}).observe({type:'long-animation-frame'})
   const raf=window.requestAnimationFrame.bind(window)
   window.requestAnimationFrame=cb=>raf(t=>{const start=performance.now();cb(t);if(performance.now()-start>16)a.times.push([t,start,performance.now()])})
   const g=WebGL2RenderingContext.prototype
   for(const method of ['drawElements','drawArrays','bufferData','bindFramebuffer','compileShader','getProgramParameter','linkProgram','texImage2D','clear','useProgram','readPixels','getUniformLocation']){
     const f=g[method];g[method]=function(...q){const st=performance.now(),v=f.apply(this,q);if(performance.now()-st>8)a.above.push([method,st,performance.now()-st]);return v}
   }
 })
 await p.goto(pathToFileURL(file).href)
 await p.click('#whole');await p.waitForTimeout(780)
 report.visibility=await p.evaluate(()=>{const c=document.getElementById('chapterNote');return [c.hidden,getComputedStyle(c).visibility,c.textContent]})
 await p.keyboard.press('v');await p.waitForSelector('#shelfWalk')
 await p.waitForTimeout(1000)
 report.start=await p.evaluate(()=>{sampleDesk.enabled=true;return performance.now()})
 for(let i=0;i<3;i++){
   await p.mouse.click(378,70)
   await p.waitForSelector('#shelfNext',{timeout:1800})
   for(let j=0;j<3;j++){
     await p.click('#shelfNext')
     await p.waitForFunction(()=>document.body.dataset.shelf==='view')
   }
   await p.click('#shelfReturn')
   await p.waitForSelector('#shelfWalk')
   await p.waitForTimeout(500)
 }
 report.data=await p.evaluate(()=>({timing:sampleRaw,frames:sampleDesk}))
 let a=report.data.frames.frames
 report.gaps=a.slice(1).map(([t,e],i)=>[t,t-a[i][0],e-t]).filter(t=>t[1]>40)
 report.complete=true;console.log('gaps',JSON.stringify(report.gaps))
}finally{save();await desk.close()}
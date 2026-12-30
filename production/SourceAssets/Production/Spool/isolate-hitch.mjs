// Fresh ordinary pages. Record completed game draw callbacks. No query options,
// forced draws, time controls, scene access, injected input or hardware override.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Spool')
const file=resolve(root,process.argv.includes('--old')?'../Wayfinder/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
import {execFileSync} from 'node:child_process'
const amd=process.argv.includes('--amd')
const adapter=amd&&JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===4098&&a.name==='AMD Radeon(TM) Graphics')
if(amd)assert.ok(adapter&&/^-?\d+,\d+$/.test(adapter.luid))
const desk=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:[...(amd?['--use-adapter-luid='+adapter.luid]:[]),'--disable-background-networking','--disable-sync']})
const mode=process.argv[2]||'lamp'
const folder=join(root,'hotspots',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const log={sha256:sha(file),script:sha('isolate-hitch.mjs'),mode,errors:[],complete:false,browser:desk.version()}
const p=await desk.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
await p.addInitScript(()=>{
  const raw=window.spikes={frames:[],activity:[],keys:[],start:null,visible:[],long:[]}
  const record=(type,...args)=>raw.activity.push([performance.now(),type,...args])
  const gl=WebGL2RenderingContext.prototype,raf=requestAnimationFrame.bind(window)
  for(const op of ['linkProgram','compileShader','generateMipmap','texImage2D','texSubImage2D','readPixels','finish','fenceSync','clientWaitSync','bufferData','finish','getProgramParameter','getExtension','copyTexSubImage2D','bindFramebuffer','getShaderParameter','texStorage2D','getUniformLocation','useProgram','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','blitFramebuffer','flush']){
    const fn=gl[op]
    gl[op]=function(...args){
      const a=performance.now(),x=fn.apply(this,args)
      if(raw.start&&performance.now()-a>1)record(op,performance.now()-a)
      return x
    }
  }
  for(const type of ['longtask','long-animation-frame'])if(PerformanceObserver.supportedEntryTypes.includes(type))
     new PerformanceObserver(l=>l.getEntries().forEach(e=>raw.long.push(e.toJSON()))).observe({type})
  let hits=0
  const clear=gl.clear
  gl.clear=function(...args){if(this.canvas.id==='desk')hits++;return clear.apply(this,args)}
  window.requestAnimationFrame=fn=>raf(t=>{
    const previous=hits,at=performance.now()
    try{return fn(t)}finally{
      if(raw.start&&hits>previous)raw.frames.push([t,at,performance.now(),hits-previous])
    }
  })
  document.addEventListener('visibilitychange',()=>raw.visible.push(document.visibilityState))
  for(const key of ['click','pointerdown','pointermove','keydown'])addEventListener(key,e=>{
    raw.keys.push([e.timeStamp,performance.now(),key,e.target.id,e.key,e.clientX,e.clientY])
    if(key==='click'&&e.target.id==='whole'){
      raw.start=performance.now()
      new MutationObserver(list=>{
        for(const {target:n,attributeName:k} of list)
          if(n.id&&['hidden','open','class','data-drag','data-grab','data-touch'].includes(k))record('UI',n.id,k,n.getAttribute(k))
      }).observe(document.body,{attributes:true,subtree:true})
    }
  },true)
})
try{
 await p.goto(pathToFileURL(file).href)
 await p.waitForSelector('#whole',{timeout:23000})
 await p.click('#whole')
 const wait=n=>p.waitForTimeout(n)
 await wait(550)
 log.device=await p.evaluate(()=>{
   const gl=document.querySelector('#desk').getContext('webgl2')
   return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 })
 if(amd){
   assert.ok(log.device.includes(adapter.name))
   await p.click('#pause');await p.click('#settingsButton')
   if(await p.getAttribute('#detail','aria-pressed')==='true')await p.click('#detail')
   await p.keyboard.press('Escape');await p.click('#resume')
 }
 log.quality=await p.getAttribute('#detail','aria-pressed')
 await wait(3130)
 const prof=await p.context().newCDPSession(p)
 await prof.send('Profiler.enable')
 await prof.send('Profiler.setSamplingInterval',{interval:450})
 await prof.send('Profiler.start')
 const first=await p.evaluate(()=>performance.now())
 await wait(440)
 log.probe=await p.evaluate(()=>performance.now())
 if(mode==='idle')await wait(2300)
 else{
   if(mode==='later')await wait(1650)
   await p.mouse.move(927,76);await wait(1130)
   await p.mouse.click(927,76);await wait(1190)
 }
 const {profile}=await prof.send('Profiler.stop')
 const lookup=new Map(profile.nodes.map(v=>[v.id,v]))
 for(let n of profile.nodes)for(let c of n.children||[])lookup.get(c).parent=n.id
 const raw=await p.evaluate(()=>spikes)
 let t=first
 const samples=profile.samples.map((s,i)=>[t+=profile.timeDeltas[i]/1000,s])
 const stacks=log.stacks=[]
 for(let [start,begin,end] of raw.frames.filter(v=>v[0]>first&&v[2]-v[1]>22)){
    const counts=new Map()
    for(let [at,s] of samples){
      if(at<begin||at>end)continue
      let words=[]
      for(let n=lookup.get(s);n&&words.length<11;n=lookup.get(n.parent)){
        const f=n.callFrame
        words.push(f.functionName+':'+f.lineNumber+':'+f.columnNumber)
      }
      const id=words.join(' ')
      counts.set(id,(counts.get(id)||0)+1)
    }
    stacks.push({at:begin-log.probe,cost:end-begin,top:[...counts].sort((a,b)=>b[1]-a[1]).slice(0,8)})
 }
 Object.assign(log,raw)
 const gaps=log.gaps=[]
 for(let i=1;i<raw.frames.length;i++){
   const [last,begin,end]=raw.frames[i-1],[t,now]=raw.frames[i],ms=t-last
   if(ms<24||t<log.probe-1000)continue
   const near=raw.activity.filter(q=>q[0]>=last-120&&q[0]<=t+10)
   const n=val=>Math.round(val*10)/10
   const sample={at:n(last-log.probe),gap:n(ms),cpu:n(end-begin),late:n(begin-last),wait:n(now-end),around:near.slice(0,10)}
   console.log(mode,sample.at,sample.gap,sample.cpu,sample.late,sample.wait,sample.around.map(q=>q.slice(1,3)))
   gaps.push(sample)
 }
 assert.ok(!log.errors.length&&!raw.visible.length&&raw.frames.length>150)
 log.complete=true
}finally{
 writeFileSync(join(folder,(amd?'integrated':'high')+'-'+mode+'.json'),JSON.stringify(log,null,2))
 await desk.close()
}
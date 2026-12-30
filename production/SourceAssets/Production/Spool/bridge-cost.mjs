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
const folder=join(root,'diagnostic',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const log={sha256:sha(file),script:sha('bridge-cost.mjs'),mode,errors:[],complete:false,browser:desk.version()}
const p=await desk.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
await p.addInitScript(()=>{
  const raw=window.spikes={frames:[],activity:[],keys:[],start:null,visible:[],long:[]}
  const record=(type,...args)=>raw.activity.push([performance.now(),type,...args])
  const gl=WebGL2RenderingContext.prototype,raf=requestAnimationFrame.bind(window)
  const classes=[gl,CanvasRenderingContext2D.prototype,Node.prototype,Element.prototype,HTMLCanvasElement.prototype,EventTarget.prototype]
  for(let proto of classes)for(const op of Object.getOwnPropertyNames(proto)){
    const fn=Object.getOwnPropertyDescriptor(proto,op).value
    if(op==='constructor'||typeof fn!=='function')continue
    proto[op]=function(...args){
      if(!window.detailWatch)return fn.apply(this,args)
      const a=performance.now(),x=fn.apply(this,args),cost=performance.now()-a
      if(cost>2)record(op,cost,new Error().stack.slice(0,835))
      return x
    }
  }
  for(let proto of [HTMLElement.prototype,Element.prototype])for(let k of ['offsetWidth','offsetHeight','clientWidth','clientHeight','scrollTop']){
    const d=Object.getOwnPropertyDescriptor(proto,k)
    if(!d||!d.get)continue
    Object.defineProperty(proto,k,{...d,get(){
       const at=performance.now(),v=d.get.call(this),cost=performance.now()-at
       if(cost>2)record(k,cost,new Error().stack.slice(0,640))
       return v
    }})
  }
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
 await wait(3600)
 log.probe=await p.evaluate(()=>{window.detailWatch=true;return performance.now()})
 if(mode==='idle')await wait(2300)
 else{
   if(mode==='later')await wait(1650)
   await p.mouse.move(927,76);await wait(1130)
   await p.mouse.click(927,76);await wait(1190)
 }
 const raw=await p.evaluate(()=>spikes)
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
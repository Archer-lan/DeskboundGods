// Focused diagnosis. All snapshots come from the ordinary RC70 origin run.
// Only rebind the slot label to this isolated local file. Never touch a player profile.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const base=resolve('../../../Builds/Production/Framecheck/3345b434a1')
const dir=join(base,'narrow')
const [device='rtx',...names]=process.argv.slice(2)
const load=f=>JSON.parse(readFileSync(f,'utf8'))
const sha=v=>createHash('sha256').update(v).digest('hex'),h=f=>sha(readFileSync(f))
const list=load(join(dir,'variants.json'))
const initial=join(base,'origin','service.json')
const anchor=load(join(base,'origin','result.json'))
assert.ok(anchor.complete&&anchor.sha256===list.sha256&&anchor.steps.some(e=>e.event==='bookmark-service'&&e.hash===h(initial)))
const amd=device==='apu'
const gpu=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(v=>v.vendor===(amd?4098:4318))
const viewport=amd?{width:1280,height:720}:{width:1920,height:1080}
const observe=()=>{
 const d=window.waitProbe={start:0,frames:[],long:[],shaders:[],seen:[],activity:[],saves:[]}
 const gl=WebGL2RenderingContext.prototype,animation=requestAnimationFrame.bind(window)
 const clear=gl.clear
 let passes=0
 gl.clear=function(...args){if(this.canvas.id==='desk')passes++;return clear.apply(this,args)}
 for(const k of ['compileShader','linkProgram','texImage2D','texSubImage2D','bufferData','createProgram','shaderSource']){
   const impl=gl[k]
   gl[k]=function(...args){
     if(!d.start)return impl.apply(this,args)
     const at=performance.now()
     try{return impl.apply(this,args)}finally{
       if(k==='compileShader'||k==='linkProgram'||k==='createProgram'||performance.now()-at>1||k==='bufferData')d.shaders.push([at,k,performance.now()-at,args[1]?.byteLength||0])
     }
   }
 }
 const put=Storage.prototype.setItem
 Storage.prototype.setItem=function(k,v){if(d.start)d.saves.push(performance.now());return put.call(this,k,v)}
 let prev=''
 window.requestAnimationFrame=f=>animation(t=>{
   const c=passes,x=performance.now()
   try{return f(t)}finally{
    if(d.start&&passes>c){
      const end=performance.now()
      d.frames.push([t,x,end])
      const table=document.querySelector('#moonTable'),line=table?.querySelector('.saying span')
      const status=[Number(!table?.hidden),table?.querySelectorAll('.place:not([hidden])').length,line?.textContent].join('/')
      if(prev!==status){d.seen.push([end,status]);prev=status}
    }
   }
 })
 if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
   new PerformanceObserver(records=>{for(const m of records.getEntries())if(d.start)d.long.push({
     time:m.startTime,duration:m.duration,block:m.blockingDuration,render:m.renderStart,layout:m.styleAndLayoutStart,paint:m.paintTime,scripts:m.scripts.map(x=>[x.sourceFunctionName,x.duration])
   })}).observe({type:'long-animation-frame'})
 }
 for(const k of ['blur','visibilitychange'])addEventListener(k,()=>{if(d.start)d.activity.push(performance.now())})
}
async function run(name){
 const slug=name.replace(/-\d+$/,'')
 const mode=slug==='far'?'full':slug
 const folder=join(dir,'trace',device)
 mkdirSync(folder,{recursive:true})
 const blob=join(dir,mode+'.html')
 assert.equal(h(blob),list.variants[mode])
 const f=join(folder,name+'.json')
 if(existsSync(f)){
    const a=load(f)
    if(a.complete&&a.script===h('probe70.mjs')&&a.sha256===h(blob)){console.log('Kept',name);return}
    throw Error('Review '+f)
 }
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--mute-audio','--disable-sync',...(amd?['--use-adapter-luid='+gpu.luid]:[])]})
 const log={id:name,gpu:gpu.name,sha256:h(blob),script:h('draw70.mjs'),save:h(initial),errors:[],started:new Date().toISOString(),complete:false}
 try{
   const p=await b.newPage({viewport,offline:true})
   const data=load(initial),url=pathToFileURL(blob)
   const snap=JSON.stringify(data.snapshot)
   data.key='DeskboundGods:RC70 · 空碟:'+url.pathname+':normal//game'
   p.on('pageerror',e=>log.errors.push(e.message))
   p.on('request',e=>{if(/^https?:/.test(e.url()))log.errors.push(e.url())})
   p.setDefaultTimeout(14000)
   await p.addInitScript(observe)
   await p.goto(url.href);await p.waitForSelector('#whole',{timeout:25000})
   await p.evaluate(s=>sessionStorage.setItem(JSON.parse(s).key,s),JSON.stringify(data))
   await p.reload();await p.waitForSelector('#note[open]',{timeout:28000})
   assert.equal(await p.evaluate(k=>JSON.stringify(JSON.parse(sessionStorage.getItem(k)).snapshot),data.key),snap)
   await p.click('#settingsButton')
   if((await p.getAttribute('#detail','aria-pressed')==='true')===amd)await p.click('#detail')
   await p.keyboard.press('Escape')
   await p.click('#resume');await p.waitForTimeout(450)
   const cd=await p.context().newCDPSession(p)
   const rows=[],ready=new Promise(r=>cd.once('Tracing.tracingComplete',r))
   cd.on('Tracing.dataCollected',({value})=>{for(const r of value)if(r.ph==='X'&&r.dur>1200||r.ph==='M'&&r.name==='thread_name')rows.push(r)})
   await cd.send('Tracing.start',{categories:'devtools.timeline,blink,cc,gpu,viz,toplevel,renderer.scheduler,disabled-by-default-devtools.timeline,disabled-by-default-gpu.service',transferMode:'ReportEvents'})
   log.device=await p.evaluate(()=>{
     const g=document.getElementById('desk').getContext('webgl2')
     if(window.__desk||location.search||document.hidden||!document.hasFocus())throw Error('unexpected test state')
     window.waitProbe.start=performance.now()
     return [g.drawingBufferWidth,g.drawingBufferHeight,g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]
   })
   assert.ok(log.device[2].includes(gpu.name))
   if(slug!=='far')await p.click('#attention')
   await p.waitForFunction(()=>performance.now()-window.waitProbe.start>4170)
   await cd.send('Tracing.end');await ready
   const threads=new Map(rows.filter(x=>x.ph==='M').map(x=>[x.tid,x.args.name]))
   const long=rows.filter(x=>x.ph==='X').sort((a,b)=>b.dur-a.dur)
   const t0=long[0].ts
   log.tasks=long.filter(x=>x.dur>3500).map(x=>[+(x.dur/1000).toFixed(1),+(1e-3*(x.ts-t0)).toFixed(1),threads.get(x.tid),x.name])
   log.near=long.filter(x=>x.ts>t0-5e4&&x.ts<t0+long[0].dur+3e4).map(x=>[+(x.dur/1000).toFixed(2),+(1e-3*(x.ts-t0)).toFixed(1),threads.get(x.tid),x.name])
   log.info=await p.evaluate(()=>window.waitProbe)
   const {frames:tr,start}=log.info
   const dt=tr.slice(1).map((a,i)=>({ms:+(tr[i][0]-start).toFixed(1),gap:+(a[0]-tr[i][0]).toFixed(1),done:+(a[2]-tr[i][2]).toFixed(1)}))
   log.slow=dt.filter(e=>e.gap>45||e.done>45)
   log.max=Math.max(...dt.map(x=>x.gap))
   assert.ok(tr.at(-1)[0]-tr[0][0]>=3900&&log.info.activity.length===0)
   assert.deepEqual(log.errors,[])
   log.complete=true
   console.log(name,log.max,log.slow.map(x=>x.ms+'/'+x.gap).slice(0,6).join(','),log.info.shaders.filter(x=>x[1]==='compileShader').length)
 }catch(e){log.failure=e.stack;throw e}
 finally{log.ended=new Date().toISOString();writeFileSync(f,JSON.stringify(log));await b.close()}
}
for(const name of names.length?names:['full','hidden','blank','far','early'])await run(name)

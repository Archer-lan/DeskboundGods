import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Handrail')
const ref=process.argv.includes('--old'),long=process.argv.includes('--long')
const file=resolve(root,ref?'../Laneway/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const test=process.argv[2],mode=process.argv.includes('--day')?'day':'night'
const id=sha(file).slice(0,10),folder=join(root,'stalls',id)
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('isolate.mjs'),errors:[],cases:{},complete:false,browser:b.version()}
const write=()=>writeFileSync(join(folder,'trial-'+test+'-'+mode+'.json'),JSON.stringify(log,null,2))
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
 const items={
  plain:'',
  hidden:'#wayside{visibility:hidden}',
  pin:'#edgeWalk{visibility:hidden}',
  walk:'#pinKey{visibility:hidden}',
  shadow:'#wayside button{box-shadow:none!important}',
  icons:'#wayside svg{visibility:hidden}',
  flat:'#wayside button{background:tan!important}',
  clip:'#wayside #pinKey{overflow:visible;transform:none}#wayside #pinKey svg{transform:none}',
  clean:'#wayside button{box-shadow:none!important;background:#23504f!important;border:none!important} #wayside svg{visibility:hidden}',
  border:'#wayside button{border-color:transparent!important}',
  shine:'#wayside #pinKey{overflow:visible}#wayside #pinKey svg{transform:none}#wayside #edgeWalk{box-shadow:0 2px 0 #975835}',
  noclip:'#wayside #pinKey{overflow:visible}',
  still:'#wayside #pinKey svg{transform:none}',
  tint:'#wayside #pinKey{background:#205352}#wayside #edgeWalk{background:#ffedbb;box-shadow:0 2px 0 #975835}',
  all:'#wayside #pinKey{overflow:visible;transform:none;background:#205352}#wayside #pinKey svg{transform:none}#wayside #edgeWalk{box-shadow:0 2px 0 #975835;background:#ffedbb}'
 }
 if(items[test])await p.addStyleTag({content:items[test]})
 await p.evaluate(()=>rec.enabled=true)
 await wait(115)
 await key('v');await p.waitForFunction(()=>!document.getElementById('pinKey').hidden)
 await wait(360)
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
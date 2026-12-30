// Isolate the pause boundary at the actual click, then take only full
// intervals within the camera shot. Real-time file; no game internals.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Annals'),file=resolve(root,'../../神明的桌面-空碟-RC27.html')
const adapter=JSON.parse(execFileSync('python',['adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===4098&&a.name==='AMD Radeon(TM) Graphics')
assert.ok(adapter&&/^[-]?\d+,\d+$/.test(adapter.luid))
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--use-adapter-luid='+adapter.luid,'--disable-sync','--disable-background-networking','--no-first-run']})
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
const r={sha256:sha(file),script:sha('book-time.mjs'),browser:b.version(),runs:[],errors:[],complete:false}
p.on('pageerror',e=>r.errors.push(e.message))
p.on('request',e=>{if(/^https?:/.test(e.url()))r.errors.push(e.url())})
try{
 await p.addInitScript(()=>{
   let turn
   window.visits=[]
   document.addEventListener('click',e=>{
     if(e.target.closest('#historyLive')){
       const start=performance.now()
       turn={start,frames:[]}
       window.visits.push(turn)
     }
   },true)
   function frame(){
     if(turn){
       turn.frames.push(performance.now())
       if(turn.frames.length>2&&document.getElementById('atlas').getClientRects().length&&!document.getElementById('note').open){
         turn.done=true
         turn=null
       }
     }
     requestAnimationFrame(frame)
   }
   requestAnimationFrame(frame)
 })
 await p.goto(pathToFileURL(file).href)
 await p.click('#whole',{timeout:35000})
 r.device=await p.evaluate(()=>{
   if(window.__desk||location.search||document.hidden)throw Error('ordinary visible entry required')
   const gl=document.getElementById('desk').getContext('webgl2')
   return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 })
 assert.ok(r.device.includes(adapter.name))
 await p.click('#pause');await p.click('#settingsButton');await p.click('#detail')
 assert.equal(await p.getAttribute('#detail','aria-pressed'),'false')
 await p.keyboard.press('Escape');await p.click('#resume')
 for(let i=0;i<3;i++){
   await p.waitForTimeout(750)
   if(i===1){await p.keyboard.press('v');await p.waitForTimeout(2400)}
   if(i===2){await p.mouse.click(846,171);await p.waitForTimeout(1550)}
   await p.click('#pause');await p.click('#turnPages');await p.keyboard.press('End')
   assert.equal(await p.innerText('#historyTitle'),'一本小小的书')
   await p.waitForTimeout(830)
   await p.click('#historyLive')
   await p.mouse.move(118,321)
   await p.waitForFunction(i=>window.visits[i]?.done,i,{timeout:15000})
   const t=await p.evaluate(i=>window.visits[i],i)
   const delta=t.frames.slice(1).map((x,j)=>x-t.frames[j]).sort((a,b)=>a-b)
   const span=t.frames.at(-1)-t.start
   assert.ok(span>8700&&span<12200)
   const stats={startView:['village','overview','dusk'][i],span,first:t.frames[0]-t.start,n:delta.length,p95:delta[Math.ceil(delta.length*.95)-1],peak:delta.at(-1),over50:delta.filter(x=>x>50)}
   r.runs.push({...t,...stats})
   console.log(stats)
 }
 assert.deepEqual(r.errors,[])
 r.complete=true
}finally{
 const d=resolve(root,'Radeon');mkdirSync(d,{recursive:true})
 writeFileSync(resolve(d,'paper.json'),JSON.stringify(r,null,1))
 await b.close()
}

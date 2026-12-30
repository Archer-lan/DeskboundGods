import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Grove'),file=resolve(root,process.argv.includes('--new')?'game.html':'../Canopy/game.html')
const adapter=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===4098&&a.name==='AMD Radeon(TM) Graphics')
assert.ok(adapter&&/^[-]?\d+,\d+$/.test(adapter.luid))
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--use-adapter-luid='+adapter.luid,'--disable-sync','--disable-background-networking','--no-first-run']})
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
const r={sha256:sha(file),script:sha('beat.mjs'),browser:b.version(),runs:[],errors:[],complete:false}
p.on('pageerror',e=>r.errors.push(e.message))
p.on('request',e=>{if(/^https?:/.test(e.url()))r.errors.push(e.url())})
try{

 await p.addInitScript(()=>{
   const timing=window.timing={frames:[],marks:[],tasks:[]}
   const mark=(name,stamp)=>timing.marks.push([name,performance.now(),stamp])
   if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(list=>{
     for(const a of list.getEntries())timing.tasks.push([a.startTime,a.duration])
   }).observe({type:'longtask'})
   function frame(t){timing.frames.push([performance.now(),t]);requestAnimationFrame(frame)}
   requestAnimationFrame(frame)
   for(const name of ['pointerdown','click'])document.addEventListener(name,e=>{
     if(!e.target.closest('#historyLive'))return
     mark(name,e.timeStamp)
     if(name==='click')requestAnimationFrame(()=>{mark('raf1');requestAnimationFrame(()=>mark('raf2'))})
   },true)
   window.addEventListener('click',e=>{
      if(e.target.closest('#historyLive'))mark('closed')
   })
 })
 await p.goto(pathToFileURL(file).href)
 await p.click('#whole',{timeout:34000})
 r.device=await p.evaluate(()=>{
   if(location.search||window.__desk||document.hidden)throw Error('ordinary visible entry required')
   const gl=document.getElementById('desk').getContext('webgl2')
   return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 })
 assert.ok(r.device.includes(adapter.name))
 await p.click('#pause');await p.click('#settingsButton');await p.click('#detail')
 assert.equal(await p.getAttribute('#detail','aria-pressed'),'false')
 await p.keyboard.press('Escape');await p.click('#resume')
 for(const kind of ['click','mouse','click','mouse','click','mouse']){
   await p.waitForTimeout(740)
   await p.click('#pause')
   await p.click('#turnPages')
   await p.keyboard.press('End')
   assert.equal(await p.innerText('#historyTitle'),'一本小小的书')
   const a=await p.locator('#historyLive').boundingBox()
   await p.waitForTimeout(465)
   const start=await p.evaluate(()=>performance.now())
   if(kind==='mouse')await p.mouse.click(a.x+a.width/2,a.y+a.height/2)
   else await p.click('#historyLive')
   await p.waitForTimeout(2180)
   assert.ok(await p.isVisible('#home')&&!await p.isVisible('#note'))
   const {marks,frames,tasks}=await p.evaluate(t=>({
     frames:timing.frames.filter(v=>v[0]>t-600),marks:timing.marks.filter(v=>v[1]>=t),
     tasks:timing.tasks.filter(v=>v[0]>t-600)
   }),start)
   const M=Object.fromEntries(marks.map(([k,v])=>[k,v]))
   const from=frames.findIndex(x=>x[0]>M.click),deltas=frames.slice(from+1).map((v,j)=>v[0]-frames[j+from][0])
   const stats={kind,wait:M.pointerdown-start,click:M.click-start,work:M.closed-M.click,first:M.raf1-M.click,second:M.raf2-M.click,crossing:frames[from][0]-frames[from-1][0],peak:Math.max(...deltas)}
   for(const [k,v] of Object.entries(stats))if(k!=='kind')assert.ok(Number.isFinite(v))
   r.runs.push({...stats,start,frames,tasks,marks})
   console.log(kind,...Object.values(stats).slice(1).map(x=>x.toFixed(1)),tasks.length)
   await p.keyboard.press('Home')
   await p.waitForSelector('#atlas',{timeout:5000})
 }
 assert.deepEqual(r.errors,[])
 r.complete=true
}finally{
 const folder=resolve(root,'beat',r.sha256.slice(0,10))
 mkdirSync(folder,{recursive:true})
 writeFileSync(resolve(folder,'beat.json'),JSON.stringify(r))
 await b.close()
}
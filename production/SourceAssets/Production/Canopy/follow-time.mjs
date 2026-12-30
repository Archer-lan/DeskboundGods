import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Canopy'),file=resolve(root,'../../神明的桌面-空碟-RC28.html')
const adapter=JSON.parse(execFileSync('python',['adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===4098&&a.name==='AMD Radeon(TM) Graphics')
assert.ok(adapter&&/^[-]?\d+,\d+$/.test(adapter.luid))
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--use-adapter-luid='+adapter.luid,'--disable-sync','--disable-background-networking','--no-first-run']})
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
const r={sha256:sha(file),script:sha('follow-time.mjs'),browser:b.version(),runs:[],errors:[],complete:false}
p.on('pageerror',e=>r.errors.push(e.message))
p.on('request',e=>{if(/^https?:/.test(e.url()))r.errors.push(e.url())})
try{

 await p.addInitScript(()=>{
    window.framesAt=[]
    requestAnimationFrame(function frame(t){window.framesAt.push(t);requestAnimationFrame(frame)})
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

 for(const id of ['baseline','artisan','bun','farmer']){
   if(id!=='baseline'){
    await p.click('#pause');await p.click('[data-villager='+id+']')
    await p.waitForTimeout(1320)
    console.log(id,await p.evaluate(()=>[document.querySelector('#watching').hidden,document.querySelector('#watching').innerText,document.querySelector('#note').open,Array.from(document.querySelectorAll('button')).filter(x=>x.getClientRects().length).map(q=>q.id).slice(0,8)]))
    if(id==='artisan'){
     await p.mouse.move(1107,321);await p.mouse.down({button:'right'})
     await p.mouse.move(158,321,{steps:22});await p.mouse.up({button:'right'})
    }
    // A drag hides the toolbar until the next rendered frame after release.
    await p.locator('#watching').waitFor({state:'visible',timeout:1000})
   }
   await p.mouse.move(65,424)
   await p.waitForTimeout(600)
   await p.evaluate(()=>window.framesAt.length=0)
   await p.waitForTimeout(4900)
   const frames=await p.evaluate(()=>window.framesAt)
   const delta=frames.slice(1).map((x,j)=>x-frames[j]).sort((a,b)=>a-b)
   const stats={id,n:delta.length,mean:(frames.at(-1)-frames[0])/delta.length,p95:delta[Math.ceil(delta.length*.95)-1],peak:delta.at(-1),over50:delta.filter(x=>x>50).length}
   r.runs.push({...stats,frames})
   console.log(stats)
 }
 assert.deepEqual(r.errors,[])
 r.complete=true
}finally{
 const d=resolve(root,'Radeon');mkdirSync(d,{recursive:true})
 writeFileSync(resolve(d,'following.json'),JSON.stringify(r,null,1))
 await b.close()
}

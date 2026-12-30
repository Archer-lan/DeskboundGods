import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Asterism')
const file=resolve(root,'../../神明的桌面-空碟-RC50.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
import {execFileSync} from 'node:child_process'
const amd=process.argv.includes('--amd')
const adapter=amd&&JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===4098&&a.name==='AMD Radeon(TM) Graphics')
if(amd)assert.ok(adapter&&/^-?\d+,\d+$/.test(adapter.luid))
const desk=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:[...(amd?['--use-adapter-luid='+adapter.luid]:[]),'--disable-background-networking','--disable-sync']})
const report={sha256:sha(file),script:sha('marathon.mjs'),browser:desk.version(),viewport:[1280,720],errors:[],complete:false}
const rootId=report.sha256.slice(0,10),folder=join(root,'marathon',rootId),index=Number(process.argv[2])
assert.ok(index>0 && index<=3)
mkdirSync(folder,{recursive:true})
const target=join(folder,(amd?'low':'high')+index+'.json')
function sample(){
 const snap=window.observeDesk={frames:[],input:[],visibility:[],mutations:[],on:false}
 let count=0
 const proto=WebGL2RenderingContext.prototype,clear=proto.clear,raf=requestAnimationFrame.bind(window)
 proto.clear=function(...args){if(this.canvas.id==='desk')++count;return clear.apply(this,args)}
 window.requestAnimationFrame=f=>raf(t=>{
    const before=count
    try{return f(t)}finally{
      if(snap.on&&count>before)snap.frames.push([t,performance.now(),Number(!document.querySelector('#postmarks').hidden)])
    }
 })
 document.addEventListener('visibilitychange',()=>snap.visibility.push(document.visibilityState))
 for(const type of ['keydown','pointerdown','click'])addEventListener(type,e=>{
   if(!snap.on||!e.isTrusted)return
   snap.input.push([type,e.key||e.target.closest('button')?.id||'',e.timeStamp,performance.now()])
 },true)
}
const summarise=x=>{
  const sorted=x.slice().sort((a,b)=>a-b)
  const n=x.length
  return {n,p50:+sorted[Math.ceil(.5*n)-1].toFixed(2),p95:+sorted[Math.ceil(.95*n)-1].toFixed(2),max:+sorted[n-1].toFixed(2)}
}
try {
 const p=await desk.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>report.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
 const wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k)
 p.setDefaultTimeout(8200)
 await p.addInitScript(sample)
 await p.goto(pathToFileURL(file).href)
 await p.waitForSelector('#whole',{timeout:25000})
 await p.click('#whole');await wait(1300)
 report.gpu=await p.evaluate(()=>{
    const gl=document.getElementById('desk').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 })
 if(amd){
   assert.ok(report.gpu.includes(adapter.name))
   await p.click('#pause');await p.click('#settingsButton')
   if(await p.getAttribute('#detail','aria-pressed')==='true')await p.click('#detail')
   await key('Escape');await p.click('#resume');await wait(850)
 }
 report.high=await p.getAttribute('#detail','aria-pressed')
 assert.equal(report.high,amd?'false':'true')
 await p.mouse.click(846,171);await wait(1700)
 await p.evaluate(()=>{
    if(window.__desk||document.hidden||location.search)throw Error('unexpected game context')
    const q=document.getElementById('postmarks')
    new MutationObserver(()=>observeDesk.mutations.push([performance.now(),Number(!q.hidden)])).observe(q,{attributes:true,attributeFilter:['hidden']})
    observeDesk.on=true
 })
 await key('v');await p.waitForSelector('#pinKey');await wait(820)
 await p.click('#pinKey');await wait(350)
 const marker=p.locator('#postmarks button').nth(7)
 await marker.hover();await wait(370);await marker.click();await p.mouse.move(45,432)
 await wait(1900)
 await key('Escape');await p.waitForSelector('#postmarks');await wait(500)
 assert.equal(await p.locator('#postmarks .stitched').count(),1)
 await key('Escape');await wait(680)
 const first=await p.evaluate(()=>performance.now())
 const btn=await p.locator('#pinKey').boundingBox()
 const stats=[]
 // Alternate the first input device across processes. Keep both edges
 // of the event window: pointer-down and subsequent trusted click.
 for(let i=0;i<40;i++){
   const mouse=(i+index)%2===1
   if(!mouse)await p.mouse.move(45,432)
   for(const open of [true,false]){
     if(mouse)await p.mouse.click(btn.x+btn.width*.5,btn.y+btn.height*.5)
     else await key('m')
     await wait(385)
     const actual=await p.evaluate(()=>{
        const map=document.getElementById('postmarks'),btn=document.getElementById('pinKey')
        return [+!map.hidden,btn.getAttribute('aria-pressed'),btn.innerText.trim(),document.querySelectorAll('#pinTrail [data-seen]').length]
     })
     assert.deepEqual(actual,[+open,String(open),open?'收起':'寻景',1])
     stats.push([(mouse?'mouse':'key')+(open?'Open':'Close'),actual])
   }
 }
 const data=await p.evaluate(()=>{observeDesk.on=false;return observeDesk})
 assert.deepEqual(data.visibility,[])
 assert.deepEqual(report.errors,[])
 const edges=data.input.filter(t=>t[2]>=first&&t[0]!=='pointerdown')
 const changes=data.mutations.filter(t=>t[0]>=first)
 assert.equal(edges.length,80);assert.equal(changes.length,80)
 const frames=data.frames.filter(x=>x[0]>=first)
 const all=data.frames.slice(1).map((t,i)=>t[0]-data.frames[i][0])
 const durations=frames.slice(1).map((t,i)=>t[0]-frames[i][0])
 const duration=frames.at(-1)[0]-frames[0][0]
 assert.ok(duration>=30000)
 const feedback=stats.map(([op,[state]],i)=>{
     const e=edges[i],change=changes[i]
     assert.equal(e[0],op.startsWith('mouse')?'click':'keydown')
     assert.equal(e[1],e[0]==='click'?'pinKey':'m')
     assert.ok(change[0]>=e[2]&&change[1]===state)
     const hit=frames.find(x=>x[1]>=change[0]&&x[2]===state)
     assert.ok(hit&&hit[1]<(edges[i+1]?.[2]||Infinity))
     return [op,hit[1]-e[2],change[0]-e[2],e[2]]
 })
 report.result={duration,full:summarise(all),steady:summarise(durations),over50:all.filter(x=>x>50).length,actions:{}}
 for(const op of ['mouseOpen','mouseClose','keyOpen','keyClose']){
   const timings=feedback.filter(s=>s[0]===op).map(s=>s[1])
   assert.equal(timings.length,20)
   report.result.actions[op]=summarise(timings)
 }
 Object.assign(report,{complete:true,data,feedback,first})
 console.log(index,amd?'low':'high',report.result.full,report.result.steady,report.result.actions)
}finally{
 writeFileSync(target,JSON.stringify(report))
 await desk.close()
}

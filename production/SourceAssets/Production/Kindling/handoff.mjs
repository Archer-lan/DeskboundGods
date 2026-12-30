// Check the actual camera on the unchanged page after the player takes over.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const out=resolve('../../../Builds/Production/Kindling')
const file=resolve(out,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const d=join(out,'opening',sha(file).slice(0,10))
mkdirSync(d,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking']})
const report={sha256:sha(file),script:sha('handoff.mjs'),browser:browser.version(),cases:{},shots:{},errors:[],complete:false}
async function run(mode){
 const r=report.cases[mode]={}
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720},reducedMotion:'no-preference'})
 p.on('pageerror',e=>report.errors.push(e.message))
 p.setDefaultTimeout(12000)
 const state=()=>p.evaluate(()=>{const {s,camera,paused}=__desk.snapshot();return {tick:s.tick,paused,camera,covered:!document.querySelector('#cover').hidden}})
 const ready=()=>p.waitForFunction(()=>window.__desk&&document.getElementById('boot').hidden)
 const step=n=>p.evaluate(n=>__desk.advance(n),n)
 const shot=async name=>{
    const path=join(d,name+'.jpg')
    await p.waitForTimeout(380)
    await p.screenshot({path,quality:92})
    report.shots[name+'.jpg']=sha(path)
 }
 try{
   await p.goto(pathToFileURL(file).href+'?lab=1&intro&manual=1&shadows')
   await ready()
   await p.focus('#begin')
   await p.keyboard.press(mode==='home'?'Enter':'Space')
   await p.locator('#cover').waitFor({state:'hidden'})
   await step(14)
   r.start=await state()
   assert.ok(!r.start.covered&&!r.start.paused&&r.start.tick===14&&r.start.camera.yaw>70)
   if(mode==='restore'){
     await p.click('#pause')
     await shot('pause')
     r.save=await state()
     assert.ok(r.save.paused)
     await p.reload()
     await ready()
     r.load=await state()
     assert.ok(r.load.paused&&r.load.tick===14&&!r.load.covered)
     await p.click('#resume')
     await step(1)
     r.resume=await state()
     assert.ok(r.resume.tick===15&&!r.resume.paused&&Math.abs(r.resume.camera.yaw-r.start.camera.yaw)<3)
     await step(50)
     r.tap=await state()
     assert.equal(r.tap.camera.yaw,8)
     await step(150)
   }else{
     if(mode==='orbit'){
       await p.mouse.move(460,480)
       await p.mouse.down({button:'right'})
       await p.mouse.move(335,476,{steps:11})
       await p.mouse.up({button:'right'})
       await step(25)
       r.turn=await state()
       assert.ok(r.turn.camera.yaw>r.start.camera.yaw+8)
     }
     await p.keyboard.press(mode==='escape'?'Escape':'Home')
     // The return camera integrates draw deltas. Present each simulation step.
     await p.evaluate(()=>{for(let i=0;i<42;i++)__desk.advance(1)})
   }
   r.final=await state()
   assert.ok(!r.final.paused&&!r.final.covered&&Math.abs(r.final.camera.yaw)<.01&&r.final.camera.zoom>=30)
   console.log(mode,'OK',r.final.tick)
 }finally{await p.close()}
}
try{
 for(const mode of ['restore','escape','orbit','home'])await run(mode)
 assert.deepEqual(report.errors,[])
 report.complete=true
}finally{
 writeFileSync(join(d,'handoff.json'),JSON.stringify(report,null,2))
 await browser.close()
}

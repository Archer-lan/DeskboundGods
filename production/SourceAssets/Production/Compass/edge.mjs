// An actual Edge executable, offline. No game clock or state injection.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const out=new URL('../../../Builds/Production/Compass/',import.meta.url),file=new URL('game.html',out)
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const r={sha256:sha(file),errors:[],complete:false}
const b=await chromium.launch({headless:true,executablePath:process.env.EDGE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-sync','--disable-background-networking']})
try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 p.setDefaultTimeout(16500)
 p.on('pageerror',e=>r.errors.push(e.message))
 p.on('request',q=>{if(/^https?:/.test(q.url()))r.errors.push(q.url())})
 await p.goto(file.href)
 await p.click('#whole')
 r.browser=b.version()
 r.system=await p.evaluate(()=>{
    const gl=document.querySelector('#desk').getContext('webgl2')
    return [navigator.userAgent,gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)]
 })
 assert.match(r.system[0],/Edg\//)
 await p.click('#atlas')
 await p.waitForTimeout(1150)
 await p.mouse.move(1066,363);await p.mouse.down({button:'right'})
 await p.mouse.move(119,363,{steps:22});await p.mouse.up({button:'right'})
 await p.keyboard.press('Home');await p.waitForTimeout(720)
 await p.click('#pause')
 const save=()=>p.evaluate(()=>{
   const key=Object.keys(sessionStorage).find(k=>k.startsWith('DeskboundGods:')&&k.endsWith('/game'))
   const {camera,snapshot:s}=JSON.parse(sessionStorage.getItem(key))
   return {camera,tick:s.tick,served:s.eaten}
 })
 r.before=await save()
 console.log(r.system,r.before.camera.frame)
 assert.equal(r.before.camera.flight.mode,'back')
 assert.ok(r.before.camera.frame.yaw>30&&r.before.camera.frame.yaw<178)
 await p.reload();await p.waitForSelector('#resume')
 r.after=await save();assert.deepEqual(r.after,r.before)
 await p.click('#resume')
 await p.waitForSelector('#atlas')
 await p.mouse.move(1129,166);await p.mouse.down();await p.mouse.move(563,455,{steps:18})
 await p.waitForFunction(()=>document.querySelector('#hint').innerText.includes('放到碟里'))
 await p.mouse.up();await p.mouse.move(83,440)
 await p.waitForFunction(()=>document.querySelector('#chapterNote').innerText.includes('正好够六个人分'))
 await p.click('#pause');r.finish=await save()
 assert.equal(r.finish.served,6)
 assert.equal(r.finish.camera.frame.yaw,0)
 assert.equal(r.finish.camera.frame.zoom,32)
 assert.equal(r.finish.camera.flight,null)
 assert.deepEqual(r.errors,[])
 r.complete=true
}finally{writeFileSync(new URL('edge.json',out),JSON.stringify(r,null,2));await b.close()}

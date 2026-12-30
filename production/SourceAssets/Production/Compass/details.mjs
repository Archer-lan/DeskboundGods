import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const dir=new URL('../../../Builds/Production/Compass/',import.meta.url)
const game=new URL('game.html',dir)
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync']})
const report={sha256:sha(game),errors:[],views:[],complete:false}
try{
 const p=await b.newPage({offline:true,viewport:{width:1184,height:740}})
 p.on('pageerror',e=>report.errors.push(e.message))
 await p.addInitScript(()=>{
   const api=window.__THREE_DEVTOOLS__=new EventTarget()
   api.addEventListener('observe',e=>{
     const r=e.detail
     if(!r.isWebGLRenderer)return
     const draw=r.render.bind(r)
     r.render=(s,c)=>{if(s.getObjectByName('Village crafts'))window.scene=s;return draw(s,c)}
   })
 })
 await p.goto(game.href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole')
 const wait=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__desk.advance(2)},n)
 const pose=()=>p.evaluate(()=>__desk.snapshot().camera)
 const sample=()=>p.evaluate(()=>{
   const item=k=>window.scene.getObjectByName('Desk · '+k)
   return {engine:item('Juniper express').position.x,angle:item('Postal pennant').rotation.z,post:item('Last post').visible,tick:__desk.snapshot().s.tick}
 })
 const grab=async(name,object)=>{
   await p.mouse.move(35,274)
   const center=await p.evaluate(k=>{
      const q=scene.getObjectByName('Desk · '+k)
      return {...__desk.screen({x:q.position.x,z:-q.position.z},k==='Robin eggs'?2.8:.6),visible:q.visible,gl:document.querySelector('#desk').getContext('webgl2').getError()}
   },object)
   console.log(name,center,await sample(),await pose())
   assert.equal(center.gl,0)
   assert.ok(center.visible&&center.x>0&&center.x<1184&&center.y>0&&center.y<740)
   const filename=new URL(name+'.jpg',dir)
   writeFileSync(filename,await p.screenshot({type:'jpeg',quality:96}))
   report.views.push({name,center,object,camera:await pose(),state:await sample(),hash:sha(filename)})
 }
 for(const [name,obj,x,z,tilt,turn] of [
    ['post','Last post',-6.35,10.8,-93,-181],
    ['mouse','Paint paws',-14.55,-1.2,-157,-211],
    ['jam','Crumb catcher',16.72,1.75,-180,249],
    ['robin','Robin eggs',-6.52,-9.54,-22,-592]
 ]){
   await p.keyboard.press('v');await wait(14)
   const at=await p.evaluate(([x,z])=>__desk.screen({x,z:-z},0),[x,z])
   await p.mouse.move(at.x,at.y);await p.mouse.wheel(0,-1560)
   await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
   await wait(12)
   assert.ok((await pose()).zoom<9.1)
   const pan=async()=>{
     const q=await p.evaluate(([x,z])=>__desk.screen({x,z:-z},0),[x,z])
     await p.mouse.move(q.x,q.y);await p.mouse.down({button:'middle'});await p.mouse.move(592,name==='robin'?404:465,{steps:7});await p.mouse.up({button:'middle'})
   }
   await pan()
   const start=turn< -500?842:575;await p.mouse.move(start,440);await p.mouse.down({button:'right'});await p.mouse.move(start+turn,440+tilt,{steps:10});await p.mouse.up({button:'right'})
   if(name==='post'){
      report.away=await sample()
      for(let i=0;i<80;i++){
        if((await sample()).engine< -6.52)break
        await p.evaluate(()=>__desk.advance(12))
      }
      report.here=await sample()
      assert.ok(report.here.angle>-.18&&report.away.angle<-.8)
   }
   
   await grab(name,obj)
   await p.keyboard.press('Home');await wait(16)
 }
 assert.deepEqual(report.errors,[]);report.complete=true
 writeFileSync(new URL('details.json',dir),JSON.stringify(report,null,2))
}finally{await b.close()}

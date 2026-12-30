import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const dir=new URL('../../../Builds/Production/Compass/',import.meta.url)
const file=k=>new URL('../../神明的桌面-空碟-'+k+'.html',dir)
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const audit={sha256:sha(file('RC19')),reference:sha(file('RC18')),runs:[],errors:[],complete:false}
try{
 for(const [version,calm] of [['RC18',false],['RC19',false],['RC19',true]]){
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:calm?'reduce':'no-preference'})
 p.on('pageerror',e=>audit.errors.push(e.message))
 await p.goto(file(version).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:12000})
 const step=n=>p.evaluate(n=>{for(let j=0;j<n;j++)__desk.advance(2)},n)
 const orbit=async(dx)=>{
   const x=dx<0?1111:130
   await p.mouse.move(x,321)
   await p.mouse.down({button:'right'});await p.mouse.move(x+dx,321,{steps:10});await p.mouse.up({button:'right'})
   await step(2)
 }
 const home=async (key,frames=51)=>{
   // Synchronous steps prevent RAF wall time from slipping between sampled frames.
   const path=await p.evaluate(([key,n])=>{
      const pose=()=>{const c=__desk.snapshot().camera;return [c.yaw,c.zoom,c.pitch,c.focus.x,c.focus.z].map(x=>+x.toFixed(4))}
      const points=[pose()]
      window.dispatchEvent(new KeyboardEvent('keydown',{key,code:key,bubbles:true,cancelable:true}))
      for(let i=0;i<n;i++){__desk.advance(1);points.push(pose())}
      return points
   },[key,frames])
   const max=fn=>+Math.max(...path.slice(1).map((v,i)=>fn(v,path[i]))).toFixed(3)
   const yaw=max((v,w)=>Math.abs((v[0]-w[0]+540)%360-180)),ratio=max((v,w)=>Math.abs(1-v[1]/w[1]))
   const end=path.at(-1),settled=path.findIndex(v=>v.every((n,j)=>n===end[j]))
   console.log(version,key,calm,...path[0],'=>',...end,'peak',yaw,ratio,'steps',settled)
   audit.runs.push({version,key,calm,path,yaw,ratio,settled})
   assert.deepEqual(end,[0,32,38,.45,.45])
   if(version==='RC19'&&!calm){assert.ok(yaw<7&&ratio<.165&&settled>8&&settled<frames)}
   if(calm)assert.equal(settled,1)
 }
 await p.keyboard.press('v');await step(12);await orbit(-947)
 assert.ok(Math.abs((await p.evaluate(()=>__desk.snapshot().camera.yaw)))>177)
 await home('Home',calm?3:50)
 if(version==='RC19'&&!calm){
   await orbit(947);await home('Home')
   await orbit(-548);await home('Home')
   await orbit(-790)
   await p.mouse.wheel(0,-1210);await step(10)
   await home('Home')
   await p.keyboard.press('v');await step(11);await orbit(-946)
   await p.keyboard.press('Home');await step(5)
   await orbit(-60)
   const held=await p.evaluate(()=>__desk.snapshot().camera)
   await step(25);const now=await p.evaluate(()=>__desk.snapshot().camera)
   assert.ok(Math.abs(held.yaw)>5&&Math.abs(held.yaw-now.yaw)<.01&&Math.abs(held.zoom-now.zoom)<.01)
   audit.takeover={held,now}
 }
 await p.close()
 }
 assert.deepEqual(audit.errors,[])
 audit.complete=true
 writeFileSync(new URL('paths.json',dir),JSON.stringify(audit,null,2))
}finally{await b.close()}

import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {snap,advance,project,moveto,anchors,pick} from '../../../Game/Prayer/tests/browser.mjs'
import {drag,grab,letGo} from '../../../Game/Prayer/tests/play.mjs'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const dir=new URL('../../../Builds/Production/Compass/',import.meta.url)
const file=new URL('../../神明的桌面-空碟-RC19.html',dir)
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const [w,h]=process.argv.slice(2,4).map(Number)
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const audit={sha256:sha(file),frames:{},errors:[],width:w,height:h,complete:false}
try{
 const p=await b.newPage({viewport:{width:w||1280,height:h||720},offline:true})
 p.on('pageerror',e=>audit.errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')console.log('console',e.text().slice(0,260))})
 p.setDefaultTimeout(8000)
 await p.goto(file.href+'?lab=1&manual=1&shadows&intro')
 await p.waitForSelector('#whole')
 async function stage(name,n){
   if(typeof n==='number')await advance(p,n)
   await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
   const {s,ui}=await snap(p)
   console.log(name,s.tick,s.prayer,s.life?.remark,Object.values(s.people).map(q=>[q.id,q.x.toFixed(1),q.z.toFixed(1),q.motion,q.doing?'*':''].join(' ')).join(' / '))
   writeFileSync(new URL((w||1280)+'-'+name+'.jpg',dir),await p.screenshot({type:'jpeg',quality:93}))
 }
 await stage('title')
 await p.click('#whole');await p.mouse.move(25,406)
 await stage('morning',247)
 console.log('budget',await p.evaluate(()=>__desk.budget()))
 const step=async n=>{for(let j=0;j<n;j+=4)await advance(p,Math.min(4,n-j))}
 const shot=async name=>{
   await step(7);await p.mouse.move(12,377);await stage(name)
   const row=audit.frames[name]=await p.evaluate(()=>{
      const a=__desk,s=a.snapshot().s,button=document.querySelector('#atlas')
      const corners=[[-19,-13],[19,-13],[19,13],[-19,13]].map(([x,z])=>a.screen({x,z},0))
      const inside=corners.every(v=>v.x>=0&&v.y>=0&&v.x<=innerWidth&&v.y<=innerHeight)
      return {corners,inside,on:s.on,t:s.tick,tab:button.getBoundingClientRect().width>0,budget:a.budget()}
   })
   row.sha256=sha(new URL(w+'-'+name+'.jpg',dir))
   console.log(name,row.inside,row.tab,row.on)
   if(!['reset','daily'].includes(name))assert.ok(row.inside,JSON.stringify(row.corners))
   else assert.ok(row.tab&&row.on)
   if(name==='evening')assert.ok(!row.on)
 }
 await shot('daily')
 await p.click('#atlas',{timeout:4000})
 await step(37);await shot('atlas')
 const turn=async(dx,dy=0)=>{
   let x=dx<0?innerW-60:60
   await p.mouse.move(x,303);await p.mouse.down({button:'right'})
   await p.mouse.move(x+dx,303+dy,{steps:8});await p.mouse.up({button:'right'});await step(7)
 }
 const innerW=w||1280
 await turn(-237,0);await shot('diagonal');await turn(-237,0);await shot('east')
 await turn(-473,0);await shot('reverse')
 await turn(-474,0);await shot('west')
 await p.keyboard.press('Home')
 // The return now follows the short arc back from the west, even on fast GPUs.
 for(let i=0;i<21;i++){
   await step(4)
   const c=(await snap(p)).camera
   if(c.yaw===0&&c.pitch===38&&await p.isVisible('#atlas'))break
 }
 assert.equal((await snap(p)).camera.yaw,0)
 await shot('reset')
 await p.keyboard.press('v');await step(37);await shot('v')
 await p.keyboard.press('Home');await step(39)
 const q=await p.evaluate(()=>__desk.anchors().switch);await p.mouse.click(q.x,q.y);await step(27)
 await p.keyboard.press('v');await step(40);await shot('evening')
 await p.keyboard.press('v');await step(40)
 assert.ok(await p.isVisible('#atlas'))
 assert.deepEqual(audit.errors,[])
 audit.complete=true
 writeFileSync(new URL(w+'-orbit.json',dir),JSON.stringify(audit,null,2))
}finally{await b.close()}

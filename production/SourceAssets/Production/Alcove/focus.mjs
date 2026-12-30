import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Alcove'),file=resolve(root,process.argv.includes('--pilot')?'pilot/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'focus',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={entry:file.split('Alcove').at(-1),sha256:sha(file),script:sha('focus.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'focus.json'),JSON.stringify(log,null,2))
const run=async(w,h,mode)=>{
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:mode==='calm'?'reduce':'no-preference'})
 p.on('pageerror',e=>{console.log(e.message);log.errors.push(e.message)})
 p.on('console',m=>{if(['error','warning'].includes(m.type())){console.log(m.text().slice(0,460));if(m.type()==='error')log.errors.push(m.text())}})
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const snap=async label=>{
   await p.waitForTimeout(120)
   let k=w+'-'+mode+'-'+label+'.jpg'
   await p.screenshot({path:join(folder,k),quality:95})
   log.shots[k]=sha(join(folder,k))
 }
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(mode==='low'?'&low':''))
  await p.waitForSelector('#whole',{timeout:16000})
  await p.click('#whole')
  await step(255);if(mode==='night'){const {x,y}=await p.evaluate(()=>__desk.anchors().switch);await p.mouse.click(x,y);await step(57)}
  await p.keyboard.press('v')
  await step(65)
  const camera=()=>p.evaluate(()=>__desk.snapshot().camera)
  const project=([x,z,y])=>p.evaluate(([x,z,y])=>__desk.screen({x,z},y),[x,z,y])
  const start=await camera()
  const count=()=>p.evaluate(()=>__desk.snapshot().inputs.length)
  const n=await count()
  const mouseWheel=async(u,v,d)=>{
    await p.mouse.move(u,v)
    await p.mouse.wheel(0,d)
    await p.waitForTimeout(22)
    await step(10)
  }
  const xyzs=JSON.parse(readFileSync('subjects.json','utf8'))
 const tip=p.locator('#edgeTip')
 async function rotate(deg,dy=0){
   const x=w*.66,y=h*.5
   await p.mouse.move(x,y);await p.mouse.down({button:'right'})
   await p.mouse.move(x-deg/.19,y+dy,{steps:5});await p.mouse.up({button:'right'});await step(8)
 }
 for(const [index,[name,...xyz]] of xyzs.entries()){
   const label=mode+'-'+index
   const r=log.cases[label]={name}
   const want=[0,0,0,-90,-90,90,90,180][index]
   let m,delta
   // Bring the selected side into view with actual right-drag input.
   for(let face of [want,want-30,want+30,want-60,want+60,want-90,want+90]){
     let d=(face-(await camera()).yaw+540)%360-180
     while(Math.abs(d)>.02){
       let move=Math.sign(d)*Math.min(Math.abs(d),w*.063)
       await rotate(move);d-=move
     }
     m=await project(xyz)
     if(m.x<6||m.x>=w-6||m.y<7||m.y>=h-6||!await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='desk',m))continue
     await p.mouse.move(m.x,m.y);await step(4)
     await p.waitForTimeout(390);await step(4)
     if(await tip.isVisible()&&(await tip.innerText()).includes(name)){
       r.tip=await tip.innerText();r.box=await tip.boundingBox();r.m=m;r.face=face;break
     }
     await p.mouse.move(w*.5,h*.45);await step(4)
   }
   if(!r.tip){console.log(label,'not found',m,await camera());await snap('fail'+index);write();continue}
   const a=r.box
   assert.ok(a.x>=0&&a.y>=0&&a.x+a.width<=w+1&&a.y+a.height<=h+1)
   r.before=await camera();if(mode==='day')await snap('tip'+index)
   assert.ok(r.tip.includes('C 看正面'))
   await p.keyboard.press('Control+c');await step(2)
   assert.ok(Math.abs((await camera()).zoom-r.before.zoom)<1e-8)
   await p.keyboard.press('c')
   const trail=r.trail=[]
   // Advance the manual clock in a single task. Between driver round trips
   // the browser also gets repaint opportunities, which do not count as steps.
   trail.push(...await p.evaluate(()=>{
      const result=[]
      for(let i=0;i<31;i++){
       __desk.advance(1)
       const v=__desk.snapshot().camera
       result.push([v.yaw,v.pitch,v.zoom,v.focus.x,v.focus.z])
      }
      return result
   }))
   const labelBack=p.locator('#cabinetBack')
   r.framed=await camera()
   r.caption=await labelBack.innerText()
   assert.ok(await labelBack.isVisible()&&r.caption.includes(name),JSON.stringify([r.framed,r.caption,r.tip]))
   const target=await project(xyz)
   r.error=Math.hypot(target.x-w/2,target.y-h/2)
   assert.ok(r.error<.1&&Math.abs(r.framed.yaw-want)<.01,JSON.stringify(r))
   if(mode==='calm')assert.ok(trail.every(v=>v[2]===trail[0][2]))
   else {
      for(let i=1;i<trail.length;i++)assert.ok(trail[i][2]<=trail[i-1][2]+.001)
      assert.ok(new Set(trail.map(v=>v[2])).size>=15)
   }
      r.layout=await p.evaluate(()=>{
     const cue=document.querySelector('#cabinetBack'),message=document.querySelector('#chapterNote'),home=document.querySelector('#home')
     const area=e=>{const {x,y,width,height,right,bottom}=e.getBoundingClientRect();return {x,y,width,height,right,bottom}}
     const c=area(cue),h=area(home)
     const onScreen=c.x>=0&&c.right<=innerWidth&&c.bottom<=innerHeight&&c.y>=0
     const separate=h.x>=c.right||h.right<=c.x||h.y>=c.bottom||h.bottom<=c.y
     return {cue:c,home:h,onScreen,separate,quiet:message.hidden||getComputedStyle(message).visibility==='hidden'}
   })
   assert.ok(r.layout.onScreen&&r.layout.separate&&r.layout.quiet,JSON.stringify(r.layout))
   await photo('-front')
   if(index===0||index===3||index===7)await snap('portrait'+index)
   if(index===0||index===2){await step(10);await photo('-later')}
   await p.keyboard.press('c');await step(33)
   const home=await camera()
   assert.ok(!await labelBack.isVisible()&&Math.abs(home.zoom-r.before.zoom)<.001&&Math.abs(home.yaw-r.before.yaw)<.001&&Math.hypot(home.focus.x-r.before.focus.x,home.focus.z-r.before.focus.z)<.001)
   // The wish button can appear over a small cabinet while time is passing.
   // Re-frame via right drag so the wheel actually lands on the mount.
   for(let j=0;j<10;j++){
     if(m.x>=5&&m.y>=6&&m.x<w-5&&m.y<h-6&&await p.evaluate(pt=>document.elementFromPoint(pt.x,pt.y)?.id==='desk',m))break
     await rotate(j%2?-(j+1)*15:(j+1)*15)
     m=await project(xyz)
   }
   r.wheelPoint=m
   r.hitAtReturn=await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,r.m)
   if(mode==='low'&&index===0){
      r.wish=await p.locator('#attention').boundingBox()
      assert.ok(r.hitAtReturn==='desk',JSON.stringify(r.wish))
      await snap('samePoint')
   }
   assert.ok(await p.evaluate(pt=>document.elementFromPoint(pt.x,pt.y)?.id==='desk',m))
   for(let i=0;i<11;i++)await mouseWheel(m.x,m.y,-150)
   await step(32)
   r.close=await camera()
   const pt=await project(xyz)
   r.drift=Math.hypot(pt.x-w/2,pt.y-h/2)
   const angle=(want-r.close.yaw+540)%360-180
   for(let x=angle;Math.abs(x)>.02;){
     let turn=Math.sign(x)*Math.min(Math.abs(x),w*.058);await rotate(turn);x-=turn
   }
   await p.mouse.move(10,h*.8);await step(12)
   async function photo(suffix){
      const fname=label+suffix+'.jpg',dest=join(folder,fname)
      const data=await p.evaluate(()=>{__desk.subframe(.5);const c=document.getElementById('desk');return c.toDataURL('image/jpeg',.97).split(',')[1]})
      writeFileSync(dest,Buffer.from(data,'base64'));log.shots[fname]=sha(dest)
   }
   await photo('')
   if(index!==1){
     await rotate(0,-106);r.tilt=await camera()
     await photo('-tilt')
     if(index===0){await step(11);await photo('-bob')}
     await rotate(0,106)
   }
   await mouseWheel(w*.5,h*.5,1600)
   await step(51)
   r.back=await camera()
   assert.ok(Math.abs(start.pitch-r.back.pitch)<.002&&r.back.zoom>r.close.zoom*2&&Math.hypot(r.back.focus.x,r.back.focus.z)<.001,JSON.stringify(r.back))
   assert.equal(await count(),n)
   r.pass=Math.abs(xyz[4]/Math.min(1,w/h)-r.close.zoom)<.01&&r.drift<1.5
   console.log(label,r.pass,'yaw',r.face,'pitch',r.close.pitch,r.tilt?.pitch,'drift',r.drift.toFixed(2))
   write()
 }
 }finally{write();await p.close()}
}
try{
 for(let args of [[640,360,'low'],[320,640,'slim'],[390,740,'calm'],[1280,720,'day'],[1280,720,'night'],[1720,660,'wide']]){
  if(!process.argv.slice(2).filter(k=>!k.startsWith("--")).length||process.argv.slice(2).includes(args[2]))await run(...args)
 }
 assert.deepEqual(log.errors,[]);assert.ok(Object.values(log.cases).every(r=>r.pass))
 log.complete=true
}finally{write();await b.close()}

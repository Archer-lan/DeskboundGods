// Usage: node turning.mjs [path/to/player.html] [--all|--atlas] [--night] [--tag=name]
// Exercise actual inputs. Read projection and step via the existing manual lab interface.
import {createRequire} from 'node:module'
import {resolve,join,basename} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('.',import.meta.url))
const {chromium}=createRequire(resolve(here,'../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve(here,'../../../Builds/Production/Alcove'),args=process.argv.slice(2)
const tagMarker=args.find(s=>s.startsWith('--tag='))
const tag=tagMarker?.slice(6)||''
assert.ok(!tagMarker||/^[a-zA-Z0-9_-]{1,56}$/.test(tag),'Use --tag=build_number')
const file=resolve(args.find(s=>!s.startsWith('--'))||resolve(root,'../../神明的桌面-空碟-RC53.html'))
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const atlas=args.includes('--atlas')
const night=args.includes('--night'),all=args.includes('--all')
const folder=resolve(root,'turning',sha(file).slice(0,10),(night?'night':'day')+(atlas?'-atlas':all?'-all':'')+(tag?'-'+tag:''))
if(tag&&existsSync(join(folder,'turning.json')))throw Error('Use another --tag, report exists '+folder)
mkdirSync(folder,{recursive:true})
console.log('Report',folder)
const width=1280,height=720
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']})
const p=await b.newPage({viewport:{width,height},offline:true})
const log={entry:basename(file),sha256:sha(file),script:sha(fileURLToPath(import.meta.url)),errors:[],complete:false,cases:{},shots:{},browser:b.version(),width,height,night,all,atlas,tag}
const write=()=>writeFileSync(join(folder,'turning.json'),JSON.stringify(log,null,2))
p.on('pageerror',e=>log.errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,400))})
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const camera=()=>p.evaluate(()=>__desk.snapshot().camera)
const project=([x,z,y])=>p.evaluate(([x,z,y])=>__desk.screen({x,z},y),[x,z,y])
const inputCount=()=>p.evaluate(()=>__desk.snapshot().inputs.length)
const norm=n=>(n%360+540)%360-180
const rotate=async(deg,dy=0)=>{
  for(let n=Math.max(1,Math.ceil(Math.abs(deg)/90),Math.ceil(Math.abs(dy)/260)),i=0;i<n;i++){
   await p.mouse.move(width/2,height/2);await p.mouse.down({button:'right'})
   await p.mouse.move(width/2-deg/n/.19,height/2+dy/n,{steps:7});await p.mouse.up({button:'right'})
   await step(4)
  }
}
const subjects=JSON.parse(readFileSync(resolve(here,'../Cabinet/subjects.json'),'utf8'))
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole');await step(255)
 if(night){const {x,y}=await p.evaluate(()=>__desk.anchors().switch);await p.mouse.click(x,y);await step(57)}
 const before=await inputCount()
 for(const i of atlas?[1]:all?[0,3,7,1,2,4,5,6]:[0,3,7]){
  const [name,...xyz]=subjects[i],face=[0,0,0,-90,-90,90,90,180][i]
  const r=log.cases[i]={name,face,frames:[]}
  await p.keyboard.press('Home');await step(40)
  await p.keyboard.press('v');await step(65)
  await rotate(norm(face-(await camera()).yaw))
  let tip=p.locator('#edgeTip')
  for(const delta of [0,30,-30,60,-60]){
   if(delta!==0)await rotate(norm(face+delta-(await camera()).yaw))
   const pt=await project(xyz)
   if(!await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='desk',pt))continue
   await p.mouse.move(pt.x,pt.y);await step(4);await p.waitForTimeout(400);await step(4)
   if(await tip.isVisible()&&(await tip.innerText()).includes(name)){r.tip=await tip.innerText();r.entry=pt;break}
  }
  assert.ok(r.tip,'No hover for '+name)
  await p.keyboard.press('c');await step(42)
  const snap=async label=>{
   const dst=join(folder,i+'-'+label+'.jpg')
   const img=await p.evaluate(()=>{__desk.subframe(.5);return document.getElementById('desk').toDataURL('image/jpeg',.95).split(',')[1]})
   writeFileSync(dst,Buffer.from(img,'base64'));log.shots[basename(dst)]=sha(dst)
   const {yaw,pitch,zoom,focus}=await camera(),pt=await project(xyz)
   const drift=Math.hypot(pt.x-width/2,pt.y-height/2),visible=pt.x>=0&&pt.x<width&&pt.y>=0&&pt.y<height
   r.frames.push({label,yaw,pitch,zoom,focus,x:pt.x,y:pt.y,drift,visible})
   console.log(i,label,Math.round(yaw),Math.round(pitch),Math.round(drift),visible)
   write()
  }
  await snap('front')
  assert.ok(r.frames[0].drift<1,'Incorrect starting camera for '+name)
  const initialPitch=r.frames[0].pitch
  if(atlas){
   for(const yaw of [90,-90]){
    await rotate(norm(yaw-(await camera()).yaw))
    for(const pitch of [28,36,41,45,49,53,57,61]){
     await rotate(0,(pitch-(await camera()).pitch)/.16)
     await snap('test'+yaw+'-pitch'+pitch)
    }
    for(const d of [-35,-25,-15,-5,0,5,15,25,35]){
     const next=yaw+d
     await rotate(norm(next-(await camera()).yaw),-270)
     await snap('low'+next)
    }
   }
  }else for(const [angle,turn] of [[45,45],[90,45],[135,45],[180,45],[-135,45],[-90,45],[-45,45],[0,45]]){
   await rotate(turn);await snap('yaw'+angle)
   if([90,-90,180,0].includes(angle)){
    await rotate(0,-400);await snap('shallow'+angle)
    await rotate(0,400);await snap('steep'+angle)
    await rotate(0,(initialPitch-(await camera()).pitch)/.16)
   }
  }
  r.inputDelta=(await inputCount())-before;assert.equal(r.inputDelta,0)
  r.maxDrift=Math.max(...r.frames.map(t=>t.drift))
  r.offScreen=r.frames.filter(t=>!t.visible).map(t=>t.label)
  await p.keyboard.press('Home');await step(48);r.home=await camera();write()
 }
 assert.deepEqual(log.errors,[])
 log.maximumDrift=Math.max(...Object.values(log.cases).map(r=>r.maxDrift))
 log.offScreen=Object.values(log.cases).reduce((n,r)=>n+r.offScreen.length,0)
 log.complete=true
 console.log('Captured',Object.keys(log.shots).length,'frames. Maximum CSS drift',log.maximumDrift,'outside viewport',log.offScreen)
}finally{write();await b.close()}


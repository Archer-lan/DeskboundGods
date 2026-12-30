// Check direct clicks with the actual gesture thresholds and ticket priority.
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
const file=resolve(args.find(s=>!s.startsWith('--'))||resolve(root,'game.html'))
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const atlas=args.includes('--atlas')
const night=args.includes('--night'),all=args.includes('--all')
const folder=resolve(root,'click',sha(file).slice(0,10),(night?'night':'day')+(atlas?'-atlas':all?'-all':'')+(tag?'-'+tag:''))
if(tag&&existsSync(join(folder,'click.json')))throw Error('Use another --tag, report exists '+folder)
mkdirSync(folder,{recursive:true})
console.log('Report',folder)
const width=1280,height=720
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']})
const p=await b.newPage({viewport:{width,height},offline:true})
const log={entry:basename(file),sha256:sha(file),script:sha(fileURLToPath(import.meta.url)),errors:[],complete:false,cases:{},shots:{},browser:b.version(),width,height,night,all,atlas,tag}
const write=()=>writeFileSync(join(folder,'click.json'),JSON.stringify(log,null,2))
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
const tour=JSON.parse(readFileSync('tour.json','utf8'))
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole');await step(255)
 if(night){const {x,y}=await p.evaluate(()=>__desk.anchors().switch);await p.mouse.click(x,y);await step(57)}
 const before=await inputCount()
 const key=async k=>{await p.keyboard.press(k);await step(46)}
 await key('v');await step(30)
 const q=p.locator('#cabinetBack'),tip=p.locator('#edgeTip')
 const shot=async s=>{let k=s+'.jpg',dest=join(folder,k);await p.screenshot({path:dest,quality:95});log.shots[k]=sha(dest)}
 for(const [index,[name,x,z,y,d,yaw,pitch]] of tour.entries()){
    const r=log.cases[index]={name,attempts:[]}
    const cat=name==='橘猫'
    for(const delta of [0,30,-30,60,-60,85,-85,135,180]){
       const face=norm(yaw+delta)
       await rotate(norm(face-(await camera()).yaw))
       const pt=await project([x,z,y])
       const el=await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,pt)
       if(el!=='desk')continue
       await p.mouse.move(pt.x,pt.y);await step(5);await p.waitForTimeout(373);await step(5)
       const label=await tip.isVisible()?await tip.innerText():null
       r.attempts.push({face,label,pt})
       if(!label?.startsWith(name)||!label.includes('C 看正面'))continue
       r.entry={pt,face,label}
       const origin=await camera()
       const error=async()=>{let c=await camera();return Math.abs(c.zoom-origin.zoom)+Math.abs(norm(c.yaw-origin.yaw))+Math.abs(c.pitch-origin.pitch)+Math.hypot(c.focus.x-origin.focus.x,c.focus.z-origin.focus.z)}
       const click=async()=>{await p.mouse.click(pt.x,pt.y);await step(43)}
       if(cat){
          await click()
          if(await q.isVisible()){await key('Escape');continue}
          assert.ok(await error()<.001)
          r.pet=true
          await p.mouse.move(pt.x,pt.y);await step(4);await p.waitForTimeout(390);await step(4)
          await key('c')
       }else{
          if(index===0){
             await p.mouse.down();await p.mouse.move(pt.x+21,pt.y,{steps:5});await p.mouse.up();await step(34)
             assert.ok(!await q.isVisible()&&await error()<.001)
             r.dragIgnored=true
             await p.mouse.dblclick(pt.x,pt.y)
             await step(46)
             r.doubleKept=await q.isVisible()
             assert.ok(r.doubleKept)
             await p.mouse.click(650,362);await step(6)
             assert.ok(await q.isVisible())
             await key('Escape')
             assert.ok(await error()<.001)
          }
          await p.mouse.move(650,600);await step(4)
          await click()
       }
       r.arrived=await q.isVisible()?await q.textContent():null
       if(!r.arrived){await shot('failed'+index);break}
       if(cat){
         await p.mouse.click(width/2,height/2);await step(8);await shot('pet')
         assert.ok(await q.isVisible())
       }
       await key(index%2?'c':'Escape')
       r.delta=await error()
       r.pass=r.arrived===name&&r.delta<.001&&!await q.isVisible()&&await inputCount()===before
       break
    }
    console.log(index,name,r.pass,r.arrived,r.entry?.face,r.entry?.label)
    write()
 }
 assert.deepEqual(log.errors,[])
 assert.ok(Object.values(log.cases).every(r=>r.pass))
 log.complete=true
}finally{write();await b.close()}

import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Margins'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'tour',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('tour.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'tour.json'),JSON.stringify(log,null,2))
const targets=[[-4.42,9.697,3.26,'书顶的蓝鸟'],[-14.604,1.633,.50,'画家的脚印'],[-7.167,-9.751,1.04,'最后一班邮车'],[17.234,-2.081,.51,'果酱小偷']]
const same=(a,b)=>['y','zoom','yaw','pitch','fov'].every(k=>Math.abs(a[k]-b[k])<.002)&&Math.hypot(a.focus.x-b.focus.x,a.focus.z-b.focus.z)<.002
async function walk(w,h,kind){
 const id=w+'x'+h+'-'+kind,r=log.cases[id]={checks:[],spots:[]}
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:kind==='calm'?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
 p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url().slice(0,100))})
 const check=(v,k)=>{assert.ok(v,id+' '+k);r.checks.push(k)}
 const shot=async label=>{
   const file=id+'-'+label+'.jpg',dest=join(folder,file)
   await p.screenshot({path:dest,quality:94});log.shots[file]=sha(dest)
 }
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const key=async (k,n=1)=>{await p.keyboard.press(k);if(n)await step(n)}
 const click=async (q,n=1)=>{await p.click(q);if(n)await step(n)}
 const project=([x,z,y])=>p.evaluate(([x,z,y])=>__desk.screen({x,z},y),[x,z,y])
 const camera=()=>p.evaluate(()=>__desk.snapshot().camera)
 const pick=({x,y})=>p.evaluate(([x,y])=>__desk.pick(x,y),[x,y])
 const hover=async spot=>{
   const q=await project(spot)
   await p.mouse.move(q.x,q.y);await p.waitForTimeout(210);await step(2)
   return {point:q,other:await pick(q),tip:await p.isVisible('#edgeTip')&&await p.innerText('#edgeTip')}
 }
 const buttons=()=>p.evaluate(()=>{
    const boxes=['edgeNext','edgePrev','edgeBack','edgeWalk','pause','atlas','home','edgeCaption','attention'].map(id=>document.getElementById(id)).filter(e=>e.getClientRects().length>0).map(e=>[e.id,e.getBoundingClientRect()])
    const hits=[]
    for(const [a,x] of boxes){
      if(x.left<-.01||x.right>innerWidth+.01||x.top<0||x.bottom>innerHeight+.01)hits.push(a+' outside')
      for(const [b,y] of boxes)if(a<b&&Math.min(x.right,y.right)>Math.max(x.left,y.left)+.3&&Math.min(x.bottom,y.bottom)>Math.max(x.top,y.top)+.3)hits.push([a,b])
    }
    return hits
 })
 p.setDefaultTimeout(5800)
 try{
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(kind==='low'?'&low':''))
   await p.waitForSelector('#whole',{timeout:32000})
   check(!await p.isVisible('#edgeWalk'),'title clear')
   await click('#whole',252)
   if(kind==='night'){
     const {x,y}=await p.evaluate(()=>__desk.anchors().switch)
     await p.mouse.click(x,y);await step(57)
     check(await p.evaluate(()=>!__desk.snapshot().s.on),'dusk')
   }
   const home=r.home=await camera()
   check(!await p.isVisible('#edgeWalk'),'home clear')
   await key('v',62)
   check(await p.isVisible('#edgeWalk'),'survey entry')
   check(!(await buttons()).length,'survey controls fit')
   const start=r.start=await camera()
   const inputs=()=>p.evaluate(()=>__desk.snapshot().inputs.length)
   const count=await inputs()
   await shot('map')
   for(let i=0;i<4;i++){
     const q=await hover(targets[i]);r.spots.push(q)
     console.log(id,i,q.tip,q.point,q.other?.target)
     check(q.tip===targets[i][3]+' · 走近看','hotspot '+i)
     if(i===0)await shot('hover')
     if(i===1){
        await p.mouse.down();await p.mouse.move(q.point.x+18,q.point.y+2);await p.mouse.up();await step(5)
        check(!await p.isVisible('#edgeRibbon')&&same(start,await camera()),'blank drag stays a drag')
     }
     await p.mouse.click(q.point.x,q.point.y);await step(1)
     check(await p.isVisible('#edgeRibbon')&&await p.textContent('#edgeName')===targets[i][3],'direct click '+i)
     const early=await camera()
     await step(55)
     q.focus=await camera();q.hits=await buttons()
     check(!q.hits.length,'visible controls '+i+' '+q.hits)
     check(kind==='calm'?same(early,q.focus):!same(early,q.focus),'motion option '+i)
     q.face=await project(targets[i])
     check(q.face.x>w*.12&&q.face.x<w*.88&&q.face.y>h*.18&&q.face.y<h*.84,'subject framed '+i)
     await shot('spot'+i)
     if(i===0){
       const aim=await hover(targets[i]);check(aim.tip==='再看一次','replay')
       await p.mouse.click(aim.point.x,aim.point.y);await step(12)
       check(same(q.focus,await camera()),'replay held position')
     }
     if(i%2===0)await key('Escape',63)
     else await click('#edgeBack',63)
     check(!await p.isVisible('#edgeRibbon')&&same(start,await camera()),'exact return '+i)
   }
   check(await inputs()===count,'no simulation commands')
   await click('#edgeWalk',52)
   await key('ArrowRight',65)
   check(await p.textContent('#edgeName')===targets[1][3],'next key')
   await click('#edgePrev',68)
   check(same(r.spots[0].focus,await camera()),'previous button')
   await key('ArrowLeft',68)
   check(same(r.spots[3].focus,await camera()),'wrap left')
   await click('#edgeNext',11)
   await p.click('#pause')
   const mid=r.before=await camera()
   await p.reload()
   await p.waitForSelector('#resume',{timeout:30000})
   const reload=r.reloaded=await camera()
   check(same(mid,reload),'reload keeps frame')
   await p.click('#resume')
   await step(68)
   check(await p.isVisible('#edgeRibbon')&&same(await camera(),r.spots[0].focus),'reload keeps destination')
   await key('Escape',62)
   check(same(await camera(),start),'reload keeps return view')
   await click('#edgeWalk',7)
   await key('Home',77)
   check(!await p.isVisible('#edgeRibbon')&&same(await camera(),home),'Home takes over')
   await key('v',58);await click('#edgeWalk',9)
   await p.mouse.move(w/2,h/2);await p.mouse.wheel(0,120)
   await p.waitForTimeout(180);await step(24)
   check(!await p.isVisible('#edgeRibbon'),'wheel takes over')
   await key('Home',62)
   await key('v',63)
   await p.mouse.move(w*.79,h*.44);await p.mouse.down({button:'right'})
   await p.mouse.move(w*.25,h*.44,{steps:6});await p.mouse.up({button:'right'});await step(5)
   const turned=r.turned=await camera()
   await click('#edgeWalk',59);await key('Escape',60)
   check(same(turned,await camera()),'return to turned survey')
   check(!(await buttons()).length,'no overlap')
   r.pass=true
 }catch(e){r.failure=e.stack.slice(0,590);console.log('FAIL',r.failure);await shot('failed')}
 finally{write();await p.close()}
}
try{
 for(const [w,h,mode] of [[1280,720,'day'],[1280,720,'night'],[640,360,'low'],[390,740,'calm']]){
   if(process.argv[2]&&mode!==process.argv[2])continue
   await walk(w,h,mode)
 }
 log.complete=Object.keys(log.cases).length===4&&!log.errors.length&&Object.values(log.cases).every(r=>r.pass)
 if(!Object.values(log.cases).every(r=>r.pass)||log.errors.length)process.exitCode=1
}finally{write();await b.close()}

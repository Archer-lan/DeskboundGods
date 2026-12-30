import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const out=resolve('../../../Builds/Production/Loupe')
const file=resolve(out,'game.html'),sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(out,'manual',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('steer.mjs'),errors:[],complete:false,checks:[],cases:{},shots:{},browser:b.version()}
const check=(ok,name)=>{assert.ok(ok,name);log.checks.push(name)}
const close=(a,b,d=.012)=>Math.abs(a-b)<d
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const moved=(a,b)=>Math.max(Math.abs(a.zoom-b.zoom),Math.hypot(a.focus.x-b.focus.x,a.focus.z-b.focus.z),Math.abs(a.pitch-b.pitch),Math.abs(a.yaw-b.yaw))
const covers=({corners,width,height})=>corners.every(({x,y})=>x>=0&&x<=width&&y>=0&&y<=height)
async function test(w,h,kind){
 const id=w+'x'+h+'-'+kind,q=log.cases[id]={},p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:kind==='calm'?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,140))})
 p.setDefaultTimeout(8500)
 const press=k=>p.keyboard.press(k)
 const shot=async key=>{let name=id+'-'+key+'.jpg',path=join(folder,name);await p.screenshot({path,quality:93});log.shots[name]=sha(path)}
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=4)__desk.advance(Math.min(n-i,4))},n)
 const state=()=>p.evaluate(()=>{
    let d=__desk,s=d.snapshot(),c=s.camera,a=d.anchors()
    return {width:innerWidth,height:innerHeight,paused:s.paused,tick:s.s.tick,c:c.frame||c,preview:s.ui.preview?.id,angle:s.ui.preview?.pose?.angle,
      corners:[[-19,-13],[19,-13],[19,13],[-19,13]].map(([x,z])=>d.screen({x,z},0)),
      cookie:a.cookie,pencil:a.pencil,atlas:!document.querySelector('#atlas').hidden}
 })
 const wheel=async dy=>{
   const n=await p.evaluate(()=>window.wheels)
   await p.mouse.wheel(0,dy)
   await p.waitForFunction(n=>window.wheels>n,n)
 }
 const move=({x,y})=>p.mouse.move(Math.round(x),Math.round(y))
 const spin=async dx=>{
   while(Math.abs(dx)>0){
     const delta=Math.sign(dx)*Math.min(Math.abs(dx),w-100),x=delta<0?w-50:50
     await p.mouse.move(x,h*.43);await p.mouse.down({button:'right'})
     await p.mouse.move(x+delta,h*.43,{steps:7});await p.mouse.up({button:'right'})
     await step(8);dx-=delta
   }
 }
 try{
   await p.addInitScript(()=>{window.wheels=0;addEventListener('wheel',()=>window.wheels++,{passive:true,capture:true})})
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(kind==='low'?'&low':''))
   await p.click('#whole');await step(247)
   const home=q.home=await state()
   await move(home.cookie)
   await wheel(-25);await step(44)
   q.fraction=await state()
   check(close(q.fraction.c.zoom,home.c.zoom*Math.pow(.85,.25)),id+' quarter step')
   await wheel(-375);await step(44)
   q.regular=await state()
   check(close(q.regular.c.zoom,home.c.zoom*Math.pow(.85,4)),id+' cumulative four steps')
   check(dist(home.cookie,q.regular.cookie)<2,id+' daily focus')
   await press('Home');await step(55)
   await press('v');await step(51)
   for(const [name,dx] of [['front',0],['east',-474],['rear',-473],['west',-474]]){
     if(dx)await spin(dx)
     const r=q[name]={},wide=r.start=await state()
     await move(wide.cookie)
     check(covers(wide),id+' '+name+' initial corners')
     await wheel(-1200)
     r.path=await p.evaluate(()=>{
       const path=[]
       for(let i=0;i<29;i++){
          __desk.advance(1)
          const s=__desk.snapshot()
          path.push([s.camera.zoom,__desk.anchors().cookie.x,__desk.anchors().cookie.y])
       }
       return path
     })
     await step(27);let near=r.near=await state()
     r.displacement=dist(wide.cookie,near.cookie)
     r.rayError=Math.max(...r.path.map(([z,x,y])=>{
        const u=Math.round(wide.cookie.x),v=Math.round(wide.cookie.y)
        return Math.hypot((x-u)-(wide.cookie.x-u)*wide.c.zoom/z,(y-v)-(wide.cookie.y-v)*wide.c.zoom/z)
     }))
     r.maxRatio=Math.max(...r.path.map(([z],i)=>(i?r.path[i-1][0]:wide.c.zoom)/z))
     check(r.displacement<4,id+' '+name+' preserves cursor')
     check(r.path.every(([z],i)=>z<=(i?r.path[i-1][0]:wide.c.zoom)+.00001),id+' '+name+' no reverse zoom')
     check(close(near.c.zoom,Math.max(9,wide.c.zoom*Math.pow(.85,10))),id+' '+name+' reaches distance')
     if(kind==='full'&&name==='rear'){
        await shot('rear')
        await p.click('#pause');await p.reload();await p.waitForSelector('#resume')
        const resumed=r.resumed=await state()
        check(resumed.paused&&near.tick===resumed.tick&&moved(near.c,resumed.c)<.001,id+' reload close view')
        await p.click('#resume');await move(resumed.cookie)
     }
     await wheel(1200);await step(55)
     const far=r.away=await state()
     console.log(id,name,wide.c.zoom,near.c.zoom,far.c.zoom,r.displacement,r.maxRatio)
     check(covers(far)&&moved(wide.c,far.c)<.025,id+' '+name+' restores complete desk')
   }
   await press('Home');await step(66)
   check(moved(home.c,(await state()).c)<.005,id+' Home after orbit')
   if(kind!=='full')return
   await press('v');await step(47)
   let s=q.atlas=await state()
   await move(s.pencil);await wheel(-600);await step(4)
   s=q.approach=await state()
   await p.evaluate(()=>window.addEventListener('pointerdown',()=>{window.atPress=__desk.snapshot().camera},{capture:true,once:true}))
   await move(s.pencil);await p.mouse.down()
   s=q.hold=await state()
   const atPress=q.atPress=await p.evaluate(()=>window.atPress)
   check(moved(atPress,s.c)<.0001,'first down locks current frame')
   await p.mouse.move(s.pencil.x+26,s.pencil.y-18,{steps:5});await step(9)
   const on=q.pickup=await state()
   check(on.preview==='pencil','grip pencil mid-zoom')
   await wheel(120);await step(8)
   const five=q.five=await state()
   check(close(five.angle-on.angle,Math.PI/36,1e-7),'5 degrees')
   await p.keyboard.down('Shift');await wheel(120);await p.keyboard.up('Shift');await step(6)
   const six=q.six=await state()
   check(close(six.angle-five.angle,Math.PI/180,1e-7),'1 degree precision')
   check(moved(s.c,six.c)<.0001,'camera freeze from first press')
   await press('Escape');await p.mouse.up();await step(12)
   s=q.cancel=await state()
   check(!s.preview&&!s.paused&&moved(s.c,six.c)<.0001,'cancel stays at grab location')
   await move(s.pencil);await wheel(2400);await step(55)
   check(covers(await state()),'restore survey after pencil')
   await p.mouse.move(10,h*.4);await wheel(-240);await step(42)
   let blank=q.blank=await state()
   check(Math.hypot(blank.c.focus.x,blank.c.focus.z)<.005,'empty outside zoom is centred')
   await p.mouse.move(w*.51,h*.4);await p.mouse.down({button:'middle'})
   await p.mouse.move(w*.6,h*.46,{steps:7});await p.mouse.up({button:'middle'});await step(7)
   const pan=q.panned=await state()
   check(moved(blank.c,pan.c)>.5,'pan after wheel')
   await wheel(2400);await step(50);check(covers(await state()),'far stop recentres after pan')
   await move((await state()).cookie);await wheel(-1200);await step(3)
   await wheel(1200);await step(54);check(covers(await state()),'reverse wheel during easing')
   await press('Home');await step(60)
   await p.click('#pause');await p.click('[data-villager=farmer]');await step(32)
   const follow=q.follow=await state()
   await wheel(-120);await step(27)
   const followed=q.followed=await state()
   check(follow.c.follow==='farmer'&&followed.c.follow==='farmer'&&followed.c.zoom<follow.c.zoom,'keep tracking while zoomed')
   await press('Home');await step(60)
   check(moved(home.c,(await state()).c)<.005,'home from follow')
 }finally{await p.close()}
}
try{
 for(const cfg of [[1280,720,'full'],[1024,768,'low'],[1920,816,'wide'],[800,450,'small'],[1280,720,'calm'],[760,920,'portrait']])await test(...cfg)
 assert.deepEqual(log.errors,[])
 log.complete=true
}catch(e){log.failure=e.message;throw e}
finally{
 writeFileSync(join(folder,'steer.json'),JSON.stringify(log,null,2))
 await b.close()
}

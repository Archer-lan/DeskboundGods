import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const base=process.argv.includes('--old'),stage=base?'RC29':'RC30',test=process.argv.includes('--test')
const root=resolve('../../../Builds/Production/Carving'),file=resolve(root,'../../神明的桌面-空碟-'+stage+'.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,project,pick}=await import('../../../Game/Prayer/tests/browser.mjs')
const {tickTo,road,aim,bridge,field}=await import('../../../Game/Prayer/tests/play.mjs')
const {farming,pour,clickGift,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('lens.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const full=process.argv.includes('--full')
const cap=(num)=>Math.round(num*100)/100
const mural={x:-1.42,z:-2.44-.659}
async function run(name,mode,w,h,yaw=0,calm=false){
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:calm?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,215))})
 p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url())})
 p.setDefaultTimeout(4800)
 const r=log.cases[name]={checks:[],views:{},mode,w,h,yaw,calm}
 const check=(v,k)=>{assert.ok(v,name+' '+k);r.checks.push(k)}
 const key=k=>p.keyboard.press(k)
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const shot=async label=>{
   const id=name+'-'+label+'.jpg',path=join(folder,id)
   await p.screenshot({type:'jpeg',quality:95,path});log.shots[id]=sha(path)
 }
 const view=async label=>{
   const {camera}=await snap(p)
   const corners=await p.evaluate(([q])=>[-1,1].flatMap(dx=>[-1,1].map(dy=>__desk.screen({x:q.x+dx*.75,z:q.z},.827+dy*.435))),[mural])
   const rect=[Math.min(...corners.map(i=>i.x)),Math.min(...corners.map(i=>i.y)),Math.max(...corners.map(i=>i.x)),Math.max(...corners.map(i=>i.y))].map(cap)
   r.views[label]={camera,rect}
   await shot(label)
   return rect
 }
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:27000})
 if(mode==='road'){
   await bridge(p);await tickTo(p,2400);await aim(p,road)
   await tickTo(p,4200);await aim(p,field);await tickTo(p,7580)
 } else if(mode==='farm'){
   await farming(p);await tickTo(p,7920)
 }else{
   await tickTo(p,1451);await pour(p,{x:-4,z:.5},44)
   await tickTo(p,3300);await bridge(p);await tickTo(p,3600);await aim(p,road)
   await tickTo(p,4100);await pour(p,{x:-6.5,z:.5},44)
   await tickTo(p,4800);await aim(p,field);await tickTo(p,9230)
 }
 const s0=(await snap(p)).s
 check(s0.night.invited>=0&&s0.eaten===6,'all six invited')
 await tap(p,'switch')
 let state=await tickTo(p,s0.tick+1050)
 check(state.night.served>=0&&state.night.taken<0,'meal ready')
 r.story=state.night.story
 if(w!==1280||h!==720){await p.setViewportSize({width:w,height:h});await step(12)}
 if(yaw){
  const [x,y]=[55,h*.56]
  await p.mouse.move(x,y);await p.mouse.down({button:'right'})
  for(let n=1;n<=24;n++)await p.mouse.move(x-yaw/.19*n/24,y)
  await p.mouse.up({button:'right'});await step(5)
 }
 const before=await snap(p)
 r.start=before.camera
 console.log(name,r.story,cap(before.camera.yaw))
 await clickGift(p);await p.mouse.move(2,156)
 state=(await snap(p)).s
 check(state.night.review===0&&state.night.reviewLength>0,'gift accepted')
 r.length=state.night.reviewLength
 if(name==='skip'){
    await step(94);const prior=(await snap(p)).camera
    await p.mouse.move(190,260);await p.mouse.down({button:'right'});await p.mouse.move(295,255,{steps:8});await p.mouse.up({button:'right'});await step(6)
    const after=await snap(p)
    check(after.s.night.review===-1&&after.s.night.taken===state.night.taken,'early return keeps take')
    check(Math.abs(after.camera.yaw-prior.yaw)>14,'one drag exits')
    await p.click('#pause');await p.click('#turnPages')
    check(await p.isVisible('[data-leaf=carving]'),'can revisit missed scene')
    await p.click('[data-leaf=carving]');await p.click('#historyLive');await step(58)
    const frame=await view('revisit')
    check(frame[0]>=5&&frame[2]<w&&frame[3]<h,'revisit after skip')
    await step(175)
    const rest=(await snap(p)).s
    check(rest.log.filter(x=>x.kind==='take').length===1&&rest.log.filter(x=>x.kind==='reviewEnd').length===0&&rest.night.review===-1,'no replay after skip')
    await p.close();return
 }
 const pts=[0,12,21,33,52,72,86,97,109,115,125,138,170,201,240,266,288,300,325]
 let tick=0;r.arc=[]
 for(const goal of pts){
  await step(goal-tick);tick=goal
  const s=await snap(p)
  r.arc.push([goal,cap(s.camera.yaw),cap(s.camera.pitch),cap(s.camera.zoom)])
  if(!calm&&[33,86,97,109,115,170,300].includes(goal))await view(goal)
 }
 r.end=(await snap(p)).s
 r.end={tick:r.end.tick,digest:createHash('sha256').update(JSON.stringify(r.end)).digest('hex'),events:r.end.log.map(x=>x.kind),night:r.end.night}
 console.log(name,r.length,r.views[97]?.rect,r.arc.slice(0,4).map(v=>v[1]))
 if(!base){
  const a=await snap(p)
  check(a.camera.seated&&a.s.night.review===-1,'seated')
  check(a.s.log.filter(q=>q.kind==='take').length===1,'single take')
  check(a.s.log.filter(q=>q.kind==='reviewEnd').length===1,'single close')
  if(!calm){
    for(const id of [86,97,109,115]){
     const [l,t,x,b]=r.views[id].rect
     check(l>=w*.027&&x<=w*.973&&t>=h*.09&&b<=h*.91,'frame '+id)
    }
  }
  const child=async(label)=>{
    const d=await p.evaluate(()=>{
      const {s,camera}=__desk.snapshot(),q=s.people.child
      const center=__desk.screen(q,.692)
      return {center,camera,w:innerWidth,h:innerHeight}
    })
    r.views[label]=d
    check(d.center.x>d.w*.155&&d.center.x<d.w*.61&&d.center.y>d.h*.18&&d.center.y<d.h*.74,'seat framing '+label)
  }
  await child('child')
  if(name==='road'||name==='narrow'){
    const portrait=name==='road'
    await p.setViewportSize(portrait?{width:390,height:740}:{width:1280,height:720});await step(4)
    await child('resize');await shot('resize')
    await p.setViewportSize({width:w,height:h});await step(4)
    await child('restored')
  }
  if(name==='narrow'){
    await p.mouse.move(280,316);await p.mouse.down({button:'right'});await p.mouse.move(183,316,{steps:8});await p.mouse.up({button:'right'});await step(6)
    const yaw=(await snap(p)).camera.yaw
    check(Math.abs(yaw-36)>15,'user takes lens')
    await p.setViewportSize({width:900,height:670});await step(6)
    check(Math.abs((await snap(p)).camera.yaw-yaw)<.05,'resize keeps manual framing')
    await p.setViewportSize({width:w,height:h});await step(3)
  }
  await p.click('#pause');await p.click('#turnPages')
  const pages=await p.locator('#historyList button').evaluateAll(items=>items.map(q=>q.dataset.leaf))
  check(pages[0]==='gift'&&pages.filter(q=>q==='carving').length===1,'history order')
  const card=p.locator('[data-leaf=carving]')
  await card.click()
  const words=await p.innerText('#historyTitle')
  check(words.includes(r.story==='water'?'麦田':'灯路'),'meal sets motif')
  check(await p.isVisible('#historyPicture svg')&&await p.isEnabled('#historyLive'),'picture and action')
  await p.waitForTimeout(220);await shot('page')
  await p.click('#historyLive');await step(67)
  const rect=await view('carving')
  check(rect[0]>=0&&rect[2]<=w&&rect[1]>0&&rect[3]<h,'album scene')
  check(!(await snap(p)).paused,'back to world')
  if(name==='reverse'){
    await p.mouse.move(900,360);await p.mouse.down({button:'right'})
    await p.mouse.move(807,369,{steps:7});await p.mouse.up({button:'right'})
    await step(6)
    check(Math.abs((await snap(p)).camera.yaw-r.views.carving.camera.yaw)>12,'first drag takes over')
    await key('Home');await step(90)
  }else if(name==='narrow'){
    await key('Escape');await step(100)
  }else{
    await step(170)
  }
  let done=await snap(p)
  check(!done.paused&&done.camera.zoom>=29,'return to table')
  check(done.s.log.filter(x=>x.kind==='take').length===1&&done.s.night.taken===state.night.taken&&done.s.night.review===-1&&done.s.night.served===state.night.served,'no repeat settlement')
  assert.deepEqual(done.s.night.plates,state.night.plates)
  check(done.s.night.gift.id===state.night.gift.id,'gift unchanged')
  if(name==='road'){
    await p.click('#pause');await p.reload();await p.waitForSelector('#resume',{timeout:23000})
    await p.click('#turnPages')
    check(await card.count()===1,'kept after reload')
    await key('Escape');await p.click('#restart');await p.click('#reset');await step(3)
    await p.click('#pause');await p.click('#turnPages')
    check(await card.count()===0,'new village has no earlier carving')
  }
 }



 await p.close()
}
try{
 await run('road','road',1280,720)
 await run('reverse','farm',1280,720,-176)
 await run('narrow','mixed',390,740)
 if(full)await run('calm','farm',958,692,0,true)
 if(!base&&full)await run('skip','road',1280,720)
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 writeFileSync(join(folder,'lens.json'),JSON.stringify(log,null,2))
 await b.close()
}


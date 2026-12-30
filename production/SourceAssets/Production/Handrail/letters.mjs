import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Handrail'),file=resolve(root,process.argv.includes('--old')?'../Laneway/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'letters',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('letters.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'letters.json'),JSON.stringify(log,null,2))
process.env.GRAYBOX_RESULTS=folder
const {bridge,aim,letGo,drag,road}=await import('../../../Game/Prayer/tests/play.mjs')
const old=process.argv.includes('--old')
const run=async(name,w,h,target=null)=>{
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:name==='calm'?'reduce':'no-preference'})
 const row=log.cases[name]={checks:[],trace:[],pass:false}
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>{console.log(e.message);log.errors.push(e.message)})
 p.on('request',q=>{if(/^https?:/.test(q.url()))log.errors.push(q.url())})
 const step=(n=0)=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))
   let {camera:c,s,inputs}=__desk.snapshot()
   let v=document.getElementById('attention'),el=document.getElementById('wishStory')
   return {t:s.tick,pr:s.prayer,rep:s.replay,n:inputs.length,f:[c.focus.x,c.focus.z,c.zoom,c.pitch,c.yaw],text:v.hidden?'':v.innerText,leaf:el?.hidden?'':el?.innerText,action:s.people.child.motion,meal:s.eaten}
 },n)
 const btn=p.locator('#attention'),card=p.locator('#wishStory')
 const check=(ok,title)=>{assert.ok(ok,name+' '+title);row.checks.push(title)}
 const snap=async label=>{
  let file=name+'-'+label+'.jpg'
  await p.waitForTimeout(110)
  await p.screenshot({path:join(folder,file),quality:94})
  log.shots[file]=sha(join(folder,file))
 }
 const focus=async key=>{
    for(let j=0;j<12;j++){
      await p.keyboard.press('Tab')
      if(await p.evaluate(key=>document.activeElement.id===key,key))return
    }
    throw Error('keyboard could not reach '+key)
 }
 const note=async(label,keyboard=false)=>{
   const before=await step()
   if(keyboard)await focus('attention')
   else await btn.hover()
   await card.waitFor({state:'visible'})
   await p.waitForTimeout(205)
   const after=await step()
   const box=await card.boundingBox()
   await snap(label)
   check(JSON.stringify(after.f)===JSON.stringify(before.f)&&before.n===after.n,label+' only reads')
   check(box.x>=0&&box.y>=0&&box.x+box.width<=w&&box.y+box.height<=h,label+' fits')
   check(after.leaf.includes('心愿')&&after.leaf.includes('走近听听'),label+' note')
   console.log(name,label,after.t,after.pr,after.leaf.replaceAll('\n',' '))
   row[label]=after
 }
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(name==='low'?'&low':''))
  await p.click('#whole',{timeout:23000})
  await p.mouse.move(80,125)
  const first=await step(452)
  row.early=first
  check(first.text.includes('听听黄帽子'),'original timed cue')
  if(!old&&name==='cancel'){
    await p.keyboard.press('v')
    await step(338)
    await p.keyboard.press('m');await step(3)
    check(await p.isVisible('#postmarks')&&!await btn.isVisible(),'map has priority')
    await p.keyboard.press('Escape');await step(6)
    await note('beforeCancel')
    await btn.click();await step(2)
    await p.keyboard.press('Escape');const back=await step(90)
    check(back.rep<0&&back.n===0&&Math.abs(back.f[0]-.45)<.05,'cancel before arrival')
    await p.click('#pause')
    await p.click('#journal')
    await p.click('#resume')
    await step(112)
    check(!await btn.isVisible()&&!await card.isVisible(),'story hints disabled')
    await p.click('#pause');await p.click('#journal');await p.click('#resume')
    await step(5)
    check(await btn.isVisible(),'restore story hints')
    const switchAt=await p.evaluate(()=>__desk.anchors().switch)
    await p.mouse.click(switchAt.x,switchAt.y);await step(55)
    await note('evening')
    check(await card.evaluate(x=>x.classList.contains('dusk')),'night illustration')
    row.pass=true;return
  }
  if(!old&&name==='day'){await note('earlyWish');await p.mouse.move(w/2,h/2);await card.waitFor({state:'hidden'})}
  if(target){
    await p.keyboard.press('v');await step(48)
    if(target[0]===2.3)for(let i=0;i<4;i++){
      await p.mouse.move(1010,441);await p.mouse.down({button:'right'})
      await p.mouse.move(1010-45/.19,441,{steps:5});await p.mouse.up({button:'right'});await step(4)
    }
    const point=await p.evaluate(([x,z,y])=>__desk.screen({x,z},y),target)
    await p.mouse.move(point.x,point.y)
    for(let i=0;i<8;i++){await p.mouse.wheel(0,-150);await p.waitForTimeout(28);await step(10)}
    await step(36)
    await p.mouse.move(w*.66,h*.4)
  }
  row.waiting=await step(1000-(await step()).t)
  console.log(name,row.waiting)
  await snap('late')
  if(old){check(row.waiting.text.includes('心愿'),'baseline reminder');row.pass=true;return}
  check(row.waiting.text.includes('心愿'),'unmet request remains')
  check(!(await card.isVisible()),'no automatic popup')
  if(target)check(Math.hypot(row.waiting.f[0]-target[0],row.waiting.f[1]-target[1])<6,'start at object')
  const keyboard=name==='calm'
  await note('letter',keyboard)
  if(keyboard)await p.keyboard.press('Enter')
  else if(name==='thread'||name==='day'){
    const box=await card.boundingBox()
    await p.mouse.move(box.x+box.width*.5,box.y+box.height-24,{steps:12})
    check(await card.isVisible(),'letter remains clickable')
    await p.mouse.click(box.x+box.width*.5,box.y+box.height-24)
  }else await btn.click()
  await p.mouse.move(47,132)
  const follow=async n=>p.evaluate(n=>{
   let a=[],still={}
   for(let i=0;i<n;i++){
    __desk.advance(1)
    const {camera:c,s,inputs}=__desk.snapshot()
    if(i===15||i===84||i===119)still[i+1]=document.getElementById('desk').toDataURL('image/jpeg',.95).split(',')[1]
    a.push([s.tick,c.focus.x,c.focus.z,c.zoom,c.pitch,c.yaw,s.replay,inputs.length,s.people.child.motion])
   }
   return {a,still}
  },n)
  const {a,still}=await follow(220)
  row.trace=a
  for(let [k,data] of Object.entries(still)){
    const f=name+'-frame'+k+'.jpg'
    writeFileSync(join(folder,f),Buffer.from(data,'base64'))
    log.shots[f]=sha(join(folder,f))
  }
  const end=await step()
  row.end=end
  console.log(name,'end',end)
  check(!end.leaf,'closed on activation')
  const prayer=row.trace.find(t=>t[6]>row.waiting.rep)
  check(prayer&&end.n===row.waiting.n+1,'one replay')
  check(end.meal===0&&end.pr===1,'no reward')
  check(Math.abs(end.f[0]-.45)<.05&&Math.abs(end.f[1]-.45)<.05,'table again')
  if(target){
   const changes=row.trace.slice(1).map((r,i)=>{let prev=row.trace[i];return [Math.abs(Math.log(r[3]/prev[3])),Math.abs((r[5]-prev[5]+540)%360-180),Math.hypot(r[1]-prev[1],r[2]-prev[2])/prev[3]]})
   row.peak=[0,1,2].map(k=>Math.max(...changes.map(r=>r[k])))
   console.log(name,row.peak,prayer)
   check(Math.hypot(prayer[1]-.45,prayer[2]-.45)<.05,'only call at village')
   check(row.peak[0]<.16&&row.peak[1]<5.2&&row.peak[2]<.065,'bounded increments')
  }
  if(name==='day'){
   const preview=await drag(p,'cookie',{x:-1.2,z:-3.05},.427)
   check(preview?.valid&&!await btn.isVisible(),'hands busy')
   await letGo(p)
   const serving=await step(1)
   check(!serving.text.includes('心愿'),'clear at handoff')
   const fed=await step(930)
   check(fed.meal===6&&fed.pr>1,'next need')
   await note('road')
   await p.mouse.move(w/2,h/2)
   await bridge(p);const light=await step(357)
   console.log('light',light)
   check(light.pr===6,'needs light')
   await note('lamp')
   await p.mouse.move(w/2,h/2)
   await aim(p,road)
   const done=await step(430)
   console.log('recovered',done)
   check(![1,2,5,6].includes(done.pr)&&!done.leaf,'clears after progress')
  }
  row.pass=true
 }catch(err){console.log(name,await step().catch(()=>null));await snap('error').catch(()=>{});throw err}
 finally{write();await p.close()}
}
try{
 let modes=process.argv.slice(2).filter(k=>!k.startsWith('--'))
 for(let a of [['day',1280,720],['thread',1280,720,[-35,2.1,-1.2]],['parcel',1280,720,[2.3,-29.9,0]],['low',640,360],['tiny',320,320],['calm',390,740],['cancel',1280,720]])if(!modes.length||modes.includes(a[0]))await run(...a)
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

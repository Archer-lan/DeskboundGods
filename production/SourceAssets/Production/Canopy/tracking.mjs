import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Canopy'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'tracking',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('tracking.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.setDefaultTimeout(6200)
const shot=async id=>{const f=id+'.jpg',path=join(folder,f);await p.mouse.move(90,290);await p.waitForTimeout(88);await p.screenshot({path,quality:91});log.shots[f]=sha(path)}
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const follow=async id=>{await p.click('#pause');await p.click('[data-villager='+id+']');await step(25)}
const check=(value,text)=>{assert.ok(value,text);(log.checks??=[]).push(text)}
const visible=()=>p.locator('#watching').isVisible()
const press=async key=>{await p.keyboard.press(key);await step(35);return (await snap(p)).camera}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:31000});await step(60)
 await follow('artisan')
 check((await snap(p)).camera.follow==='artisan'&&await visible(),'choose during opening')
 const ids=await p.locator('#people button').evaluateAll(els=>els.map(e=>e.dataset.villager))
 const seq=log.sequence=['artisan']
 for(let i=0;i<6;i++){
   const c=await press('ArrowRight')
   seq.push(c.follow)
   check(c.follow===ids[(ids.indexOf('artisan')+i+1)%6]&&await visible(),'right '+i)
 }
 check(new Set(seq).size===6&&seq.at(-1)==='artisan','cycle')
 const prev=(await press('ArrowLeft')).follow
 check(prev===seq[5],'left')
 await p.locator('#watching button').last().click();await step(30)
 check((await snap(p)).camera.follow==='artisan','button')
 await p.mouse.move(1110,380);await p.mouse.down({button:'right'})
 await p.mouse.move(168,380,{steps:7});await step(1)
 check(!await visible(),'no chrome while orbiting')
 await p.mouse.up({button:'right'});await step(1)
 check(await visible(),'restored on first frame after release')
 const c=(await snap(p)).camera
 check(c.follow==='artisan'&&c.yaw<-145,'reverse')
 await p.mouse.wheel(0,-125);await p.waitForTimeout(100);await step(25)
 const z=(await snap(p)).camera
 check(z.follow==='artisan'&&z.zoom<c.zoom-.5&&z.yaw===c.yaw,'magnify')
 await shot('joinery')
 await p.click('#pause');await p.keyboard.press('ArrowLeft')
 check((await snap(p)).paused&&(await snap(p)).camera.follow==='artisan','pause locks portrait')
 await p.click('#resume');await step(3)
 check((await snap(p)).camera.follow==='artisan','resume')
 check(!(await press('Home')).follow&&!await visible(),'return')
 await step(30)
 await bridge(p)
 const frames=log.bridge=[]
 await tickTo(p,2400);await aim(p,road)
 let next=2420
 await tickTo(p,next)
 for(;next<=4100;next+=20){
   const s=await tickTo(p,next)
   if(!frames.length)await follow('driver')
   const state=await snap(p)
   const id=state.camera.follow,cart=state.s.cart
   if(!id)throw Error('lost traveler')
   const a=await p.evaluate(id=>__desk.anchors()[id],id)
   frames.push({tick:state.s.tick,id,motion:state.s.people[id].motion,phase:cart.phase,food:cart.food,x:cart.x,z:cart.z,anchor:a,focus:state.camera.focus,y:state.camera.y,label:await p.innerText('#watching')})
   if(frames.length===1)next+=25
   if(next+20>4100)break
 }
 console.log(frames.filter((q,i)=>!i||q.phase!==frames[i-1].phase||q.anchor.height>.68).map(q=>[q.tick,q.phase,q.label,Math.round(q.x),q.anchor.height]))
 check(frames.every(q=>q.id==='driver'),'uninterrupted')
 await press('Home');await step(25)
 await tickTo(p,4200);await aim(p,field)
 const finish=await tickTo(p,7580)
 check(finish.night.invited>=0&&finish.stock===12&&finish.eaten===6,'supper unchanged')
 check(!log.errors.length,'page clean')
 log.complete=true
}finally{
 writeFileSync(join(folder,'tracking.json'),JSON.stringify(log))
 await b.close()
}
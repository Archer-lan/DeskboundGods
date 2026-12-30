import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {snap,advance,anchors,project,moveto,pick} from '../../../Game/Prayer/tests/browser.mjs'
import {bridge,aim,letGo,drag,field,road} from '../../../Game/Prayer/tests/play.mjs'
import {tap,pour,clickGift} from '../../../Game/Prayer/tests/meal.mjs'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='lens'?join(dir,'Production/Relay/trial.html'):tag==='stage'?join(dir,'Production/Relay/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Relay/shoot',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(3500)
const log={sha256:id,name,script:hash('shoot.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
const save=()=>writeFileSync(join(out,name+'.json'),JSON.stringify(log,null,1))
const check=(ok,msg)=>{assert.ok(ok,msg);log.checks.push(msg)}
p.on('pageerror',e=>{if(log.errors.length<6)log.errors.push(e.stack.slice(0,350))})
p.on('console',m=>{if(m.type()==='error'&&log.errors.length<6)log.errors.push(m.text().slice(0,200))})
const step=async n=>{if(n)assert.ok(await advance(p,n))}
const state=async()=> (await snap(p)).s
const visible=s=>p.isVisible(s)
const shot=async k=>{
 const f=name+'-'+k+'.jpg';await p.screenshot({path:join(out,f),quality:91});log.shots[f]=hash(join(out,f))
 const {s,camera:c}=await snap(p)
 const row={k,t:s.tick,active:await visible('#sunWalk'),ready:await visible('#sunGo'),place:await p.innerText('#sunWord'),poses:[c.zoom,c.focus,c.yaw,c.pitch],count:await p.locator('#sunSlots img:visible').count(),b:s.night[key].progress,s:s.stock}
 log.samples.push(row);save();console.log(k,row.t,row.active,row.ready,row.place,c.zoom,row.count,row.b,log.errors[0]||'')
 return s
}
const wait=async(fn,limit=3800,stride=14)=>{
 for(let i=0;i<limit;i+=stride){const s=await state();if(fn(s))return s;await step(stride)}
 throw Error('timeout '+fn)
}
const settle=async(n=15)=>{for(let i=0;i<n;i++)await step(2)}
const open=async()=>{
 await p.click('#sunGo');await settle()
 check(await visible('#sunWalk')&&!await visible('#mealTrail'),'Open viewfinder, retire world UI')
}
const take=async(method,k)=>{
 const before=await state()
 if(method==='key')await p.keyboard.press('Space')
 else if(method==='tap')await p.mouse.click(small?231:480,small?175:270)
 else await p.click('#sunShutter')
 await advance(p,0)
 await p.waitForFunction(()=>!document.getElementById('sunWalk').hasAttribute('aria-busy'),undefined,{timeout:4000})
 check(JSON.stringify(await state())===JSON.stringify(before),'Photo never plays a step ('+k+')')
 await shot(k)
}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:25000});await p.click('#whole');await step(330)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p);await step(385)
 check((await state()).prayer===2&&!await visible('#sunGo'),'Quiet at the seed')
 if(farm){
   await pour(p,{x:-12.5,z:.5},54)
   await step(6)
 }else{
   await bridge(p);await step(118);await aim(p,road);await step(19)
 }
 await shot('offer')
 await open()
 await shot('arrival')
 await step(55);await settle(6);await take('click','first')
 if(farm){
    await wait(s=>s.water.plots[0].growth>840,2400,31)
    await settle()
    await shot('wheat')
 }else{
    await wait(s=>s.runtime.signal>=0)
    await settle(23)
    await shot('return')
    check(!await visible('#sunWalk')&&!await visible('#sunGo'),'Time to return the light')
    await aim(p,field);await step(97)
    await open();await step(32);await settle(7)
    await shot('relay')
 }
 await take('key','second')
 await wait(s=>s.night[key].progress>=1360,6000,38)
 await settle()
 await shot('house')
 await take('tap','third')
 check(await p.locator('#sunSlots img:visible').count()===3,'Three images')
 await p.click('#sunRoll');await p.waitForSelector('#sunBook');await p.waitForFunction(()=>!document.querySelector('#sunSave').disabled)
 await shot('album')
 check((await snap(p)).paused,'Book pauses the world')
 const download=async(id,ext)=>{
   const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)])
   const f=name+'-'+id+ext;await dl.saveAs(join(out,f));log.shots[f]=hash(join(out,f))
 }
 await download('sunSave','.png')
 await download('sunOne','.jpg')
 await p.click('#sunBook [data-return]');await p.click('#resume');await step(12)
 await wait(s=>s.night.invited>=0,2400)
 await step(95);await shot('invite')
 await tap(p,'switch');await wait(s=>s.night.served>=0,2500)
 await step(45);await clickGift(p);await step(450);await shot('seated')
 check((await snap(p)).camera.seated,'Seat reached')
 check(!log.errors.length,'No page errors')
 log.complete=true
}catch(e){console.log(e.message,log.errors);log.failure=e.stack;await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

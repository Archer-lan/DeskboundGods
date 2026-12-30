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
const id=hash(file),out=join(dir,'Production/Relay/reprint',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(3500)
const log={sha256:id,name,script:hash('reprint.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
const save=()=>writeFileSync(join(out,name+'.json'),JSON.stringify(log,null,1))
const check=(ok,msg)=>{assert.ok(ok,msg);log.checks.push(msg)}
p.on('pageerror',e=>{if(log.errors.length<6)log.errors.push(e.stack.slice(0,350))})
p.on('console',m=>{if(m.type()==='error'&&log.errors.length<6)log.errors.push(m.text().slice(0,200))})
const step=async n=>{if(n)assert.ok(await advance(p,n))}
const state=async()=> (await snap(p)).s
const lost=name.includes('offline'),still=small
if(lost)await p.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{configurable:true,get(){throw new DOMException('Disabled in test','SecurityError')}}))
const vis=id=>p.isVisible('#'+id)
const shot=async k=>{
 const f=name+'-'+k+'.jpg';await p.screenshot({path:join(out,f),quality:90});log.shots[f]=hash(join(out,f))
 const {s,camera:c}=await snap(p)
 const row={k,t:s.tick,active:await vis('sunWalk'),ready:await vis('sunGo'),place:await p.innerText('#sunWord'),pose:[c.zoom,c.focus,c.yaw,c.pitch],b:s.night.granary.progress,w:c.wanted}
 log.samples.push(row);save();console.log(k,row.t,row.active,row.ready,row.place,c.zoom,row.b,log.errors[0]||'')
 return s
}
const settle=async(n=16)=>{for(let j=0;j<n;j++)await step(2)}
const film=async()=>p.evaluate(()=>[...document.querySelectorAll('#sunSlots img')].map(i=>i.getAttribute('src')||''))
const take=async()=>{await p.keyboard.press('Space');await advance(p,0);await p.waitForFunction(()=>!document.getElementById('sunWalk').hasAttribute('aria-busy'),undefined,{timeout:4000})}
const usable=async selectors=>await p.evaluate(selectors=>selectors.every(s=>{
  const e=document.querySelector(s),b=e.getBoundingClientRect()
  return b.width>0&&b.left>=0&&b.right<=innerWidth+.2&&b.top>=0&&b.bottom<=innerHeight+.2&&e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
}),selectors)
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:26000});await p.click('#whole');await step(325)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p);await step(320)
 await pour(p,{x:-12.5,z:.5},54);await step(5)
 check(await usable(['#sunGo','#sundial','#mealTrail .news']),'Launch and clock do not occlude each other')
 await p.click('#sundial');await p.click('#sunGo');await settle()
 check(await p.getAttribute('#sunSpeed','aria-pressed')==='true','Follow current speed')
 const s=await shot('start')
 const box=['#sunExit','#sunPause','#sunShutter','#sunSpeed']
 check(await usable(box),'All camera controls can be clicked')
 await p.keyboard.press('f')
 check(await p.getAttribute('#sunSpeed','aria-pressed')==='false','Keyboard returns to normal')
 await p.mouse.move(259,165);await p.mouse.down();await p.mouse.move(374,175,{steps:5});await p.mouse.up()
 await p.mouse.wheel(0,-156);await p.waitForTimeout(120);await settle()
 await shot('drag')
 const [z,_,yaw]=log.samples[0].pose
 check(log.samples[1].pose[0]<z*.9&&Math.abs(yaw-log.samples[1].pose[2])>10,'Orbit and optical zoom')
 check(!(await film()).filter(Boolean).length,'Framing never fires shutter')
 await take()
 const a=await film()
 check(a[0]&&!a[1],'Captured one')
 await p.keyboard.press('Escape');await settle(25)
 check(!await vis('sunWalk')&&!await vis('note')&&await vis('sunGo'),'One escape gives control back, no pause')
 await p.click('#sunGo');await settle()
 const c1=await snap(p)
 await step(32)
 const c2=await snap(p)
 if(still)check(Math.abs(c1.camera.zoom-c2.camera.zoom)<.001&&Math.abs(c1.camera.yaw-c2.camera.yaw)<.001&&JSON.stringify(c1.camera.focus)===JSON.stringify(c2.camera.focus),'Static view in reduced motion')
 await take();await step(60);await take()
 const b=await film()
 check(b[0]===a[0]&&b[1]&&b[2],'Returning keeps all earlier frames')
 check(await usable([...box,'#sunRoll','#sunSlots button:nth-child(1)','#sunSlots button:nth-child(3)']),'Album and film controls are unobstructed')
 await p.click('#sunSlots button:nth-child(2)');await step(62)
 await take()
 const c=await film()
 check(b[0]===c[0]&&b[2]===c[2]&&c[1]!==b[1],'Only the chosen frame changes')
 await shot('replaced')
 await p.click('#sunPause');await p.waitForSelector('#note[open]')
 const atPause=(await state()).tick
 await shot('paused')
 if(!lost){
   await p.reload();await p.waitForSelector('#note[open]',{timeout:25000})
   check((await state()).tick===atPause&&!await vis('sunWalk'),'Actual world restored with photo mode closed')
 }
 await p.click('#sunPrints');await p.waitForFunction(()=>!document.getElementById('sunSave').disabled)
 await shot('restored')
 check(await usable(['#sunOne','#sunSave','#sunBook [data-return]']),'Sheet and single frame download visible')
 const msg=await p.innerText('#sunMsg')
 check(msg.includes(lost?'只在当前页面':'这一局'),'Clear storage notice '+msg)
 for(let i=0;i<3;i++){
   await p.click('#sunSelect button:nth-child('+(i+1)+')')
   check(await p.getAttribute('#sunFocus','src')===c[i],'Accurate album reproduction '+i)
 }
 await p.keyboard.press('Escape');await p.click('#resume');await step(13)
 check(await vis('sunGo')&&!await vis('sunWalk'),'No invisible capture after pause')
 await p.click('#sunGo');await settle();await step(2100);await settle(18);await shot('work')
 await step(2600);await settle(24);const dinner=await shot('called')
 check(dinner.night.invited>=0&&!await vis('sunWalk')&&!await vis('sunGo')&&(await snap(p)).camera.zoom>20,'Invitation automatically returns the desk')
 await p.click('#pause');await p.click('#restart');await p.click('#reset');await step(6);await p.click('#pause')
 check(!await vis('sunPrints')&&(await state()).prayer===1&&(await film()).every(f=>!f),'Restart clears the roll')
 check(!log.errors.length,'Clean page')
 log.complete=true
}catch(e){console.log(e.message,log.errors);log.failure=e.stack;await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

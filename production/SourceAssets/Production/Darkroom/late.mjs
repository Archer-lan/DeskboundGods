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
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='lens'?join(dir,'Production/Darkroom/trial.html'):tag==='stage'?join(dir,'Production/Darkroom/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Darkroom/late',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(3500)
const log={sha256:id,name,script:hash('late.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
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
 if(name==='direct')await p.addInitScript(()=>{window.Worker=undefined})
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:26000});await p.click('#whole');await step(325)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p);await step(320)
 await pour(p,{x:-12.5,z:.5},54);await step(5)
 check(await usable(['#sunGo','#sundial','#mealTrail .news']),'Launch and clock do not occlude each other')
 await p.click('#sundial');await p.click('#sunGo');await settle()
 check(await p.getAttribute('#sunSpeed','aria-pressed')==='true','Follow current speed')

 const ready=async()=>p.waitForFunction(()=>!document.getElementById('sunWalk').hasAttribute('aria-busy'))
 const queue=async()=>{
   await p.keyboard.press('Space');await advance(p,0)
   await p.waitForFunction(()=>window.heldPhoto!==null)
   check(await p.getAttribute('#sunWalk','aria-busy')==='true','Immediate shutter feedback')
 }
 const release=ok=>p.evaluate(ok=>{heldPhoto(ok);window.heldPhoto=null},ok)
 await p.evaluate(()=>{
   const original=FileReader.prototype.readAsDataURL
   window.heldPhoto=null
   FileReader.prototype.readAsDataURL=function(blob){
     if(blob.type!=='image/jpeg')return original.call(this,blob)
     window.heldPhoto=ok=>ok?original.call(this,blob):this.onerror()
   }
 })
 await queue()
 const t=(await state()).tick
 await step(4)
 check((await state()).tick>t,'The village moves during a pending read')
 await p.keyboard.press('Escape');await step(4)
 await release(true);await ready()
 const before=await film()
 check(before[0]?.startsWith('data:image/jpeg;')&&!before[1]&&!await vis('sunWalk')&&!await vis('note'),'Leave and finish in the background')
 await settle(22);await p.click('#sunGo');await settle()
 await p.click('#sunSlots button:nth-child(1)')
 await queue()
 await release(false);await ready()
 check((await film())[0]===before[0]&&/没拍到/.test(await p.innerText('#sunHint')),'Failed replacement keeps the original photo')
 await queue()
 await p.click('#sunRoll')
 check(await vis('sunBook')&&await vis('note')&&await p.isDisabled('#sunSave'),'Open right away while developing')
 await p.click('#sunBook [data-return]');await p.click('#resume')
 await release(true);await ready();await step(8)
 check(!await vis('note')&&!await vis('sunWalk')&&(await film())[0]!==before[0],'No late reopening of the album after resume')
 await settle(22);await p.click('#sunGo');await settle()
 await queue()
 await p.click('#sunPause');await p.click('#restart');await p.click('#reset');await step(6)
 await release(true);await p.waitForTimeout(190);await step(1);await p.click('#pause')
 check(!await vis('sunPrints')&&(await state()).prayer===1&&(await film()).every(f=>!f),'No photo survives restarting during a pending exposure')
 check(!await p.evaluate(()=>Object.keys(sessionStorage).some(k=>k.endsWith('.photos'))),'No stale photo in storage')
 check(!log.errors.length,'No browser error')
 log.complete=true
}catch(e){console.log(e.message,log.errors);log.failure=e.stack;await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

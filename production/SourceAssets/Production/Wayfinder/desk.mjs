import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Wayfinder'),file=resolve(root,'../../神明的桌面-空碟-RC47.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'desk',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap,clickGift}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('desk.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'desk.json'),JSON.stringify(log,null,2))
// Play the actual distributable without lab flags or a simulated clock.
const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
p.on('pageerror',e=>log.errors.push(e.message))
p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url())})
p.setDefaultTimeout(9000)
const see=sel=>p.waitForSelector(sel,{state:'visible',timeout:21500})
const key=k=>p.keyboard.press(k),click=sel=>p.click(sel)
const check=(v,k)=>{assert.ok(v,k);(log.checks??=[]).push(k)}
const active=id=>p.evaluate(id=>document.activeElement?.id===id,id)
const shot=async id=>{
   await p.mouse.move(20,12);await p.waitForTimeout(240)
   const name=id+'.jpg',dest=join(folder,name)
   await p.screenshot({path:dest,quality:94});log.shots[name]=sha(dest)
}
const visit=async n=>{
   await key(n)
   await p.waitForFunction(n=>document.querySelectorAll('#postmarks button')[n-1].classList.contains('stitched'),+n)
   return p.innerText('#edgeName')
}
const count=()=>p.locator('#starThread i.lit').count()
try{
 await p.goto(pathToFileURL(file).href)
 await see('#whole');await click('#whole')
 await see('#atlas')
 check(await p.evaluate(()=>!window.__desk&&!location.search),'no lab flags')
 await key('Escape');await see('#resume')
 await key('Tab');check(await active('guide'),'Tab after Resume')
 await key('Enter');await see('#tabProps');await key('End')
 check(await active('tabStudy')&&await count()===0,'last tab via End')
 await key('Tab')
 check(await active('useStudy'),'panel reachable')
 await key('Tab');check(await active('mapBack'),'return reachable')
 await key('Tab');check(await active('mapGo'),'survey reachable')
 await key('Enter');await see('#pinKey')
 await key('m');await see('#postmarks')
 const names=log.names=[]
 for(let n of ['1','2','5'])names.push(await visit(n))
 await click('#pause');await click('#guide');await click('#tabStudy')
 check(await count()===3,'three visits read from play')
 check(!await p.isVisible('#mapGo'),'cannot interrupt active tour')
 await shot('live')
 await p.reload()
 await see('#resume')
 await click('#guide');await click('#tabStudy')
 check(await count()===3,'three after reloading paused game')
 check((await p.innerText('#starThread small')).includes('缝星星的小兔'),'suggests fourth visit')
 await p.setViewportSize({width:320,height:320})
 await p.waitForTimeout(350)
 const pos=()=>p.evaluate(()=>{const c=document.getElementById('mapCopy');return [c.scrollTop,c.scrollHeight-c.clientHeight,document.getElementById('note').scrollTop]})
 const first=await pos()
 check(first[0]===0&&first[1]>60,'short page actually overflows')
 await p.mouse.move(180,171);await p.mouse.wheel(0,738);await p.waitForTimeout(360)
 const last=await pos()
 log.scroll=[first,last]
 check(last[0]===last[1]&&last[2]===0,'wheel reaches the final line and keeps controls fixed')
 await shot('wheel')
 await click('#tabPeople');check((await pos())[0]===0,'tab change resets reading position')
 await click('#mapBack')
 check(await active('guide'),'return restores focus')
 await p.setViewportSize({width:1280,height:720})
 await click('#resume')
 await key('Home');await see('#atlas')
 await key('v');await see('#pinKey')
 await key('m');await see('#postmarks')
 names.push(await visit('3'))
 await click('#pause');await click('#guide');await click('#tabStudy')
 check(await count()===4,'next visit after reloading')
 await shot('again')
 check(log.errors.length===0,'no network or page errors')
 log.complete=true
 console.log(log.checks.length,names)
}catch(e){await shot('failed');throw e}
finally{write();await b.close()}

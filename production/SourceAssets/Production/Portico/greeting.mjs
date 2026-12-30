import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Portico')
const old=process.argv.includes('--old'),file=resolve(root,old?'../Threshold/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=sha(file).slice(0,10),folder=join(root,'greeting',id)
mkdirSync(folder,{recursive:true})
const log={sha256:sha(file),script:sha("greeting.mjs"),checks:[],shots:{},errors:[],complete:false}
const save=()=>writeFileSync(join(folder,'greeting.json'),JSON.stringify(log,null,2))
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync']})
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.setDefaultTimeout(4500)
p.on('pageerror',e=>log.errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
const shot=async name=>{const path=join(folder,name+'.jpg');await p.screenshot({path,quality:93});log.shots[name+'.jpg']=sha(path)}
const wait=n=>p.waitForTimeout(n)
const space=async()=>p.evaluate(()=>({act:document.body.dataset.shelf||'',name:document.querySelector('#cabinetBack')?.innerText,ready:!!document.getElementById('atlas')?.offsetWidth,nav:!!document.getElementById('shelfNav')?.offsetWidth,home:!!document.getElementById('home')?.offsetWidth,paused:!!document.querySelector('#note[open]'),late:performance.now()-(performance.getEntriesByName('desk-start')[0]?.startTime||0),lab:!!window.__desk,down:window.observed}))
const check=async (key,fn)=>{
 const s=await space(),pass=!!fn(s)
 log.checks.push({key,s,pass})
 console.log(key,pass,s.name,s.act);save()
 if(!old)assert.ok(pass,key+' '+JSON.stringify(s))
}
const twice=async selector=>{
 await p.waitForSelector(selector,{timeout:21000})
 let a=await p.locator(selector).boundingBox()
 const x=a.x+a.width/2,y=a.y+a.height/2
 await p.mouse.move(x,y);await wait(130)
 await p.mouse.click(x,y);await wait(135);await p.mouse.click(x,y)
}
try{
 await p.addInitScript(()=>{window.observed=[];window.addEventListener('pointerdown',e=>{if(e.isTrusted)window.observed.push([e.target.closest('button')?.id||e.target.id,performance.now(),e.clientX,e.clientY])},true)})
 await p.goto(pathToFileURL(file).href)
 await twice('#begin')
 await p.mouse.move(56,260)
 await wait(1670);await shot('first')
 await wait(2600);await shot('prayer')
 await wait(6850);await shot('at-table')
 await check('double tap on begin still reaches the table',q=>q.ready&&!q.home&&!q.lab&&!q.paused&&q.down.length===2&&q.down[1][1]-q.down[0][1]<310)
 if(!await p.isVisible('#atlas')){await p.keyboard.press('Home');await wait(1500)}
 await p.keyboard.press('v')
 await p.waitForSelector('#shelfWalk');await wait(1050)
 await twice('#home');await wait(1730);await shot('back')
 await check('double tap on Home reaches the table',q=>q.ready&&!q.home&&!q.paused)
 if(!await p.isVisible('#atlas')){await p.keyboard.press('Home');await wait(1500)}
 await p.keyboard.press('v');await p.waitForSelector('#shelfWalk');await wait(1180)
 await p.click('#shelfWalk');await p.waitForSelector('#shelfNext')
 await p.click('#shelfNext');await wait(1430)
 await p.click('#shelfNext');await wait(1580)
 await check('third view',q=>q.nav&&q.name==='卷图')
 await p.click('#pause');await wait(270)
 await p.keyboard.press('c');await p.keyboard.press('ArrowLeft')
 await check('pause has priority',q=>q.paused&&!q.nav)
 await p.click('#resume');await wait(550)
 await shot('resume')
 await check('resume rolls',q=>!q.paused&&q.nav&&q.name==='卷图'&&q.act==='view')
 if(!old){
   await p.keyboard.press('ArrowRight');await wait(1610)
   await check('can keep looking',q=>q.nav&&q.name==='小沙漏')
   await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
   await p.waitForSelector('#note[open]')
   await p.keyboard.press('Escape');await wait(460)
   await check('continue from a simulated window blur',q=>!q.paused&&q.nav&&q.name==='小沙漏')
 }
 await p.click('#pause')
 await p.waitForSelector('#note[open]')
 await p.reload()
 await p.waitForSelector('#resume',{timeout:22000})
 await p.click('#resume');await wait(1320);await shot('restore')
 await check('reload resumes from the shelf',q=>!q.paused&&q.nav&&q.name===(old?'卷图':'小沙漏'))
 if(!old){
   await p.keyboard.press('Escape');await wait(1710)
   await check('escape returns to overview',q=>!q.paused&&!q.nav&&q.home)
   await p.waitForSelector('#shelfWalk')
   await p.click('#shelfWalk')
   await wait(320);await p.click('#pause')
   await p.waitForSelector('#resume');await p.click('#resume')
   await wait(1410)
   await check('resume the first trip mid-shot',q=>q.nav&&q.name==='月相钟'&&!q.paused)
   await p.click('#pause');await p.click('#restart');await p.click('#reset')
   await wait(1450);await shot('restart')
   await check('fresh game discards saved shelf',q=>!q.nav&&!q.act&&!q.home&&!q.paused)
 }
 assert.deepEqual(log.errors,[]);log.complete=true
}finally{save();await b.close()}
// Ordinary build, native keyboard, pointer and compositor. No access to game state.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Alcove'),file=join(root,'../../神明的桌面-空碟-RC54.html')
const h=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'words',h(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const log={sha256:h(file),script:h('words.mjs'),errors:[],complete:false,checks:[],shots:{}}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio','--disable-sync','--disable-background-networking']})
const p=await browser.newPage({viewport:{width:1280,height:720},offline:true})
p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,132))})
p.on('pageerror',e=>log.errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url().slice(0,108))})
const save=()=>writeFileSync(join(folder,'words.json'),JSON.stringify(log,null,2))
const shot=async n=>{const path=join(folder,n+'.jpg');await p.screenshot({path,quality:93});log.shots[n+'.jpg']=h(path)}
try{
   await p.goto(pathToFileURL(file).href)
   assert.ok(await p.evaluate(()=>!location.search&&!window.__desk))
   await p.click('#whole')
   await p.waitForTimeout(1000);await p.keyboard.press('v')
   await p.waitForSelector('#shelfWalk',{timeout:5000})
   await p.click('#shelfWalk')
   await p.waitForSelector('#shelfNext')
   await p.click('#shelfNext')
   await p.waitForFunction(()=>document.body.dataset.shelf==='view')
   const note=()=>p.locator('#chapterNote').evaluate(el=>{
      const {visibility,opacity}=getComputedStyle(el),{top,bottom,left,right}=el.getBoundingClientRect()
      return {text:el.textContent,hidden:el.hidden,visibility,opacity:Number(opacity),fits:top>=0&&bottom<=innerHeight&&left>=0&&right<=innerWidth}
   })
   await p.waitForSelector('#attention',{timeout:32000})
   log.onShelf=await note();assert.equal(log.onShelf.visibility,'hidden')
   await shot('from-book');log.checks.push('quiet shelf')
   await p.click('#attention')
   await p.waitForFunction(()=>{const e=document.getElementById('chapterNote');return !e.hidden&&e.textContent.includes('一口能分给大家')&&Number(getComputedStyle(e).opacity)>.95},null,{timeout:13500})
   log.request=await note()
   assert.equal(log.request.visibility,'visible')
   assert.ok(log.request.fits&&log.request.opacity>.95)
   assert.ok(!await p.isVisible('#shelfNav'))
   await shot('spoken')
   log.checks.push('request legible after sightseeing')
   await p.waitForSelector('#chapterNote',{state:'hidden',timeout:9600})
   await p.waitForSelector('#home',{state:'hidden',timeout:10000})
   await p.waitForSelector('#atlas',{state:'visible',timeout:9600})
   await p.waitForTimeout(950)
   await p.mouse.move(48,480);await p.mouse.move(792,601,{steps:11})
   await p.waitForFunction(()=>!document.getElementById('hint').hidden&&document.getElementById('hint').innerText.includes('铅笔'),null,{timeout:3900})
   await shot('action')
   log.checks.push('pencil hint after automatic return')
   assert.deepEqual(log.errors,[])
   log.complete=true
}catch(e){await shot('error');console.log(await p.locator('#hint').innerText());throw e}finally{save();await browser.close()}
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Grace')
const file=resolve(root,'../../神明的桌面-空碟-RC44.html')
const result={script:createHash('sha256').update(readFileSync('offline.mjs')).digest('hex'),sha256:createHash('sha256').update(readFileSync(file)).digest('hex'),errors:[],complete:false}
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>result.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))result.errors.push(r.url())})
 await p.goto(pathToFileURL(file).href)
 await p.click('#whole')
 assert.equal(await p.evaluate(()=>typeof window.__desk),'undefined')
 const start=Date.now()
 await p.waitForTimeout(1800);await p.keyboard.press('v')
 await p.waitForTimeout(1400);await p.mouse.move(1122,350)
 for(let i=0;i<8;i++){await p.mouse.wheel(0,-150);await p.waitForTimeout(165)}
 await p.mouse.move(485,710)
 await p.waitForSelector('#attention[data-folio="new"]',{timeout:32000})
 result.first=(Date.now()-start)/1000
 await p.waitForSelector('#attention[data-folio="quiet"]')
 result.quiet=(Date.now()-start)/1000
 await p.hover('#attention')
 await p.waitForSelector('#wishStory')
 await p.waitForTimeout(450)
 result.title=await p.innerText('#wishStory')
 await p.screenshot({path:join(root,'live-wish.jpg'),quality:94})
 await p.click('#wishStory .hear')
 await p.waitForSelector('#chapterNote:visible',{timeout:8000})
 result.note=await p.innerText('#chapterNote')
 await p.waitForTimeout(650)
 await p.screenshot({path:join(root,'live-plate.jpg'),quality:94})
 await p.waitForTimeout(6200)
 result.back=await p.isVisible('#atlas')&&!await p.isVisible('#home')&&!await p.isVisible('#wishStory')
 assert.ok(result.back&&result.note.includes('一口')&&result.title.includes('黄帽子'))
 assert.deepEqual(result.errors,[])
 await p.waitForSelector('#attention[data-folio="quiet"]',{timeout:8500})
 result.path=[]
 const focus=()=>p.evaluate(()=>[document.hasFocus(),document.activeElement.id,document.activeElement.tagName,document.querySelector('dialog[open]')?.id||'',document.querySelector('#attention').hidden,...Array.from(document.querySelectorAll('canvas,button')).filter(n=>n.offsetHeight&&n.tabIndex>=0).map(n=>n.id||n.innerText.slice(0,4))])
 result.path.push(await focus())
 for(let i=0;i<12&&result.path.at(-1)[1]!=='attention';i++){
   await p.keyboard.press('Shift+Tab')
   result.path.push(await focus())
 }
 assert.equal(await p.evaluate(()=>document.activeElement.id),'attention')
 await p.keyboard.press('Enter')
 await p.waitForSelector('#chapterNote:visible',{timeout:8500})
 result.encore=await p.innerText('#chapterNote')
 assert.equal(result.note,result.encore)
 await p.close()
 result.clocks=[]
 for(const mode of ['no mark','no return']){
  const tab=await b.newPage({viewport:{width:1024,height:600},offline:true})
  tab.on('pageerror',e=>result.errors.push(e.message))
  tab.on('request',r=>{if(/^https?:/.test(r.url()))result.errors.push(r.url())})
  await tab.addInitScript(m=>{performance.mark=m==='no mark'?undefined:()=>{}},mode)
  await tab.goto(pathToFileURL(file).href)
  await tab.click('#whole')
  await tab.waitForSelector('#cover',{state:'hidden',timeout:6000})
  await tab.waitForSelector('#atlas',{timeout:6000})
  await tab.keyboard.press('v')
  await tab.waitForSelector('#pinKey',{timeout:4500})
  result.clocks.push(mode)
  await tab.close()
 }
 assert.deepEqual(result.errors,[])
 result.complete=true
}finally{await b.close();console.log(result);writeFileSync(join(root,'live-wish.json'),JSON.stringify(result,null,2))}
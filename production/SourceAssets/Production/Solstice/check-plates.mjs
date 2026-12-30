import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Solstice'),file=resolve(root,'../../空碟书房对照-RC58.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const meta=JSON.parse(readFileSync(join(root,'plates.json')))
const report={sha256:meta.sources[1],script:sha('check-plates.mjs'),page:sha(file),errors:[],cases:{},shots:{},complete:false}
assert.equal(report.page,meta.page)
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
try{
 const p=await b.newPage({viewport:{width:1440,height:940},offline:true})
 p.on('pageerror',e=>report.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
 await p.goto(pathToFileURL(file).href)
 const l=p.locator('#list button')
 const state=()=>p.evaluate(async()=>{
   const pics=[...document.images]
   await Promise.all(pics.map(t=>t.decode()))
   return {widths:pics.map(t=>t.naturalWidth),names:pics.map(t=>t.alt),current:[...document.querySelectorAll('#list button')].findIndex(t=>t.getAttribute('aria-current')==='true'),night:document.getElementById('sun').getAttribute('aria-pressed')==='true',split:Number(document.getElementById('split').value),overflow:document.body.scrollWidth>innerWidth||[...document.querySelectorAll('button')].some(t=>t.scrollWidth>t.clientWidth+1)}
 })
 const snap=async name=>{let f=join(root,name+'.jpg');await p.screenshot({path:f,quality:93,fullPage:true});report.shots[name+'.jpg']=sha(f)}
 assert.equal(await l.count(),12)
 for(const width of [1440,820,390,320]){
   await p.setViewportSize({width,height:width<600?820:940})
   if((await state()).night)await p.click('#sun')
   await l.first().click()
   if(width===1440)await snap('light-table')
   const r=report.cases[width]={checks:[],pass:false}
   for(const night of [false,true]){
    if(night)await p.click('#sun')
    for(let i=0;i<12;i++){
     await l.nth(i).click()
     const t=await state()
     assert.ok(t.night===night&&t.current===i&&!t.overflow&&t.widths.every(n=>n>=1280),JSON.stringify(t))
     r.checks.push({name:t.names[1],pass:true})
     if(night&&i===8&&width===390)await snap('phone')
    }
   }
   await p.keyboard.press('ArrowRight');assert.equal((await state()).current,0)
   await p.keyboard.press('ArrowLeft');assert.equal((await state()).current,11)
   await p.keyboard.press('d');assert.equal((await state()).night,false)
   for(let [control,x] of [['#earlier',100],['#latest',0],['#pair',50]]){
     await p.click(control);assert.equal((await state()).split,x)
   }
   await p.locator('#split').scrollIntoViewIfNeeded()
   const q=await p.locator('#split').boundingBox()
   await p.mouse.move(q.x+q.width*.5,q.y+q.height*.5);await p.mouse.down()
   await p.mouse.move(q.x+q.width*.71,q.y+q.height*.5,{steps:6});await p.mouse.up()
   let before=(await state()).split
   assert.ok(before>=67&&before<=76)
   await p.keyboard.press('ArrowRight')
   const after=await state()
   assert.ok(after.split===before+1&&after.current===11)
   r.keys=true;r.pass=true
   console.log(width,r.checks.length,'pairs',before)
 }
 assert.deepEqual(report.errors,[])
 report.complete=true
}finally{writeFileSync(join(root,'plates-check.json'),JSON.stringify(report,null,2));await b.close()}

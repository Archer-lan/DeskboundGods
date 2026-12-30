import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Annals'),file=resolve(root,'../Brook/game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'baseline')
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const results={sha256:sha(file),cases:{},errors:[],complete:false}
async function run(mode){
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>results.errors.push(e.message))
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:30000})
 const seq=results.cases[mode]=[]
 const observe=async t=>{
    const s=await tickTo(p,t)
    const ui=await p.evaluate(()=>['attention','chapterNote','home','atlas'].map(id=>{let b=document.getElementById(id);return b.hidden?'':b.innerText}))
    seq.push([t,s.prayer,s.runtime.lastPrayer,s.runtime.farm.phase,s.runtime.farm.carrier,s.runtime.phase,s.runtime.relay,s.cart.trip,s.runtime.town.builder,...ui])
 }
 const diary=async t=>{
    await p.click('#pause');await p.waitForTimeout(430)
    await p.screenshot({path:join(folder,mode+'-'+t+'.jpg'),quality:92})
    await p.click('#resume')
 }
 if(mode==='farm'){
   await farming(p)
   for(let t=2410;t<7610;t+=40){
     await observe(t)
     if([3490,3850,5970].includes(t))await diary(t)
   }
 }else{
   await tickTo(p,1451);await pour(p,{x:-4,z:.5},44)
   await tickTo(p,3300);await bridge(p)
   for(let t=3340;t<=8880;t+=40){
     await observe(t)
     if(t===3580){await tickTo(p,3600);await aim(p,road)}
     if(t===4060){await tickTo(p,4100);await pour(p,{x:-6.5,z:.5},44);t+=80}
     if(t===4780){await tickTo(p,4800);await aim(p,field)}
     if([4660,7260,8580].includes(t))await diary(t)
   }
 }
 const s=(await snap(p)).s
 console.log(mode,s.tick,s.log.filter(q=>['waterLearned','learned','farmIndependent','independent','plan'].includes(q.kind)).map(x=>[x.kind,x.step]))
 await p.close()
}
try{
 for(const mode of ['farm','mixed'])await run(mode)
 results.complete=true
}finally{writeFileSync(join(folder,'plot.json'),JSON.stringify(results));await b.close()}

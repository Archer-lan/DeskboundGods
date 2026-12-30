import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const old=process.argv.includes('--old'),name=old?'RC29':'RC30'
const file=resolve('../../../Builds/神明的桌面-空碟-'+name+'.html'),out=resolve('../../../Builds/Production/Carving')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
const report={sha256:sha(file),script:sha('recover.mjs'),checks:[],errors:[],cases:[],browser:b.version(),complete:false}
try{
 for(let [width,height] of (old?[[390,740]]:[[390,740],[320,740],[1280,720]])){
 const p=await b.newPage({viewport:{width,height},offline:true})
 p.on('pageerror',e=>report.errors.push(e.message))
 const check=(v,k)=>{assert.ok(v,k);report.checks.push([width,k])}
 const row={width,height};report.cases.push(row)
 await p.goto(pathToFileURL(file).href)
 await p.click('#whole',{timeout:21000})
 check(await p.evaluate(()=>!location.search&&!window.__desk),'ordinary file')
 await p.waitForTimeout(1650);await p.click('#pause');await p.click('#turnPages');await p.click('#historyLive')
 await p.waitForTimeout(100);await p.click('#pause')
 const save=()=>p.evaluate(()=>{
   const key=Object.keys(sessionStorage).find(k=>k.startsWith('DeskboundGods:')&&k.endsWith('/game'))
   const data=JSON.parse(sessionStorage.getItem(key))
   if(!data)return null
   const {snapshot:s,camera:c}=data
   return {tick:s.tick,life:s.life,food:s.stock,run:data.run,zoom:c.frame.zoom,origin:c.flight?.origin.zoom,mode:c.flight?.mode}
 })
 row.paused=await save()
 await p.reload()
 await p.waitForFunction(()=>!!document.querySelector('#resume').getClientRects().length||!!document.querySelector('#whole').getClientRects().length,null,{timeout:21000})
 row.after=await save()
 row.open=await p.isVisible('#resume')
 console.log(width,row.paused?.zoom,row.paused?.mode,row.paused?.origin,row.open,row.after?.tick)
 if(!old){
  check(row.paused.tick>0&&row.open&&row.paused.run===row.after.run&&row.paused.tick===row.after.tick,'same session and step')
  check(row.paused.mode==='back'&&row.paused.origin>=(width<440?100:24),'wide camera saved')
  assert.deepEqual(row.paused.life,row.after.life)
  await p.click('#resume');await p.waitForTimeout(3700);await p.click('#pause')
  const again=await save();row.back=again
  check(again.tick>row.paused.tick&&again.run===row.paused.run&&again.zoom>=(width<440?100:27),'continues without loss')
 }
 await p.close()
 }
 assert.deepEqual(report.errors,[]);report.complete=true
}finally{writeFileSync(join(out,name+'-resume.json'),JSON.stringify(report,null,2));await b.close()}

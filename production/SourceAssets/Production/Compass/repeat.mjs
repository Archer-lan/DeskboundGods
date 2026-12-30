// Exercise the exported diagnostic just as a local tester would.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const dir=new URL('../../../Builds/Production/Compass/',import.meta.url)
const source=new URL('../../神明的桌面-空碟-RC19.html',dir)
const file=new URL('../../空碟性能复测-RC19.html',dir)
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const result={sha256:sha(source),script:sha(new URL(import.meta.url)),diagnostic:sha(file),complete:false,problems:[],runs:[]}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync']})
// New context per preset. Use the in-game settings and exit the menu normally.
async function play(quality){
 const p=await browser.newPage({viewport:{width:1280,height:720},offline:true,acceptDownloads:true})
 const run={quality,completed:0}
 result.runs.push(run)
 p.on('pageerror',e=>result.problems.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))result.problems.push(r.url())})
 p.setDefaultTimeout(8800)
 await p.goto(file.href)
 await p.click('#whole')
 await p.click('#pause');await p.click('#settingsButton')
 if(quality==='轻量')await p.click('#detail')
 assert.equal(await p.getAttribute('#detail','aria-pressed'),quality==='精细'?'true':'false')
 await p.keyboard.press('Escape')
 await p.click('#resume')
 await p.waitForTimeout(1000)
 const tip=p.locator('#hint'),samples=p.locator('#readingRoom dialog')
 const wait=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
 run.graphics=await p.evaluate(()=>{const g=document.querySelector('#desk').getContext('webgl2');return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
 for(let n=1;n<=20;n++){
   const begin=Date.now()
   for(const [kind,x,y,a,b] of [['cookie',1129,166,868,335],['pencil',829,603,825,370],['cup',139,183,94,368]]){
     run.action=kind
     await p.mouse.move(x,y)
     await p.mouse.down()
     await p.mouse.move(x-4,y)
     await p.mouse.move(x-10,y)
     await tip.waitFor({state:'visible'})
     await p.mouse.move(a,b,{steps:4})
     if(kind==='cup'){
       await p.keyboard.down('Space')
       await tip.filter({hasText:'停水'}).waitFor()
       await p.keyboard.up('Space')
       await tip.filter({hasText:'倒水'}).waitFor()
     }
     await p.keyboard.press('Escape')
     await p.mouse.up()
     await wait()
     assert.ok(!await p.isVisible('#note'))
   }
   await p.keyboard.press('v')
   await p.waitForTimeout(924)
   await p.mouse.move(631,350)
   await p.mouse.down({button:'right'})
   await p.mouse.move(n%2===1?300:968,350,{steps:22})
   await p.mouse.up({button:'right'})
   await p.keyboard.press('Home')
   await p.waitForSelector('#atlas')
   await p.waitForTimeout(Math.max(40,4620-(Date.now()-begin)))
   run.completed=n
 }
 await p.keyboard.press('F8')
 await samples.waitFor()
 const d=p.waitForEvent('download')
 await samples.locator('.primary').click()
 const raw=JSON.parse(readFileSync(await (await d).path(),'utf8'))
 assert.equal(raw.source,result.sha256)
 run.groups=raw.interactions
 run.records=raw.sets
 assert.ok(raw.sets.some(v=>v.blocks.length>=3))
 assert.equal(raw.interactions.length,4)
 assert.equal(await samples.locator('.latency').count(),4)
 const actions=raw.sets.flatMap(s=>s.actions||[])
 assert.equal(actions.length,80)
 assert.deepEqual(raw.interactions.map(g=>g.kind),['拿起饼干','拿起铅笔','拿起水杯','松开空格停水'])
 for(const g of raw.interactions){
   const times=actions.filter(a=>a.kind===g.kind).map(a=>a.ms).sort((a,b)=>a-b)
   assert.equal(times.length,20)
   assert.equal(g.timing.p95,times[18])
   assert.equal(g.timing.max,times[19])
   assert.equal(g.quality,quality)
   assert.deepEqual(g.window,[1280,720])
 }
 const snapshot=quality==='精细'?'timing-fine.jpg':'timing-lite.jpg'
 writeFileSync(new URL(snapshot,dir),await p.screenshot({type:'jpeg',quality:95}))
 delete run.action
 console.log(quality,run.groups.map(g=>[g.kind,g.timing.p95,g.timing.max]))
 await p.close()
}
try{
 for(const preset of ['精细','轻量'])await play(preset)
 assert.ok(result.runs[0].groups[0].width>result.runs[1].groups[0].width)
 assert.equal(sha(source),result.sha256)
 assert.equal(sha(file),result.diagnostic)
 assert.deepEqual(result.problems,[])
 result.complete=true
}finally{
 writeFileSync(new URL('repeat.json',dir),JSON.stringify(result,null,2))
 await browser.close()
}

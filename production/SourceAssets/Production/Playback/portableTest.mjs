// Drive the packed, offline hardware notebook through public controls. No game clock or state writes.
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {setTimeout as sleep} from 'node:timers/promises'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root=resolve('../../..'),req=createRequire(resolve(root,'Game/Prayer/package.json'))
const {chromium}=req('playwright-core'),full=process.argv.includes('--full'),edge=process.argv.includes('--edge'),n=full?21:2
const gpu=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(a=>a.vendor===(edge?4318:4098))
const out=resolve(root,'Builds/Production/Playback'),meta=JSON.parse(fs.readFileSync(resolve(out,'bench.json')))
const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const game=resolve(root,'Builds',meta.file)
assert.equal(hash(game),meta.sha256)
const name='local-'+(edge?'edge':'chrome')+(full?'-full':'-quick')
const dir=resolve(out,name)
fs.mkdirSync(dir,{recursive:true})
const file=f=>resolve(dir,f)
const b=await chromium.launch({channel:edge?'msedge':'chrome',headless:true,args:['--use-adapter-luid='+gpu.luid,'--disable-background-networking','--disable-sync','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND']})
const p=await b.newPage({viewport:{width:1280,height:720},offline:true,deviceScaleFactor:1,acceptDownloads:true})
const result={build:meta.sha256,probe:hash('portableTest.mjs'),browser:b.version(),profile:gpu.name,full,n,errors:[],external:[],files:{}}
const save=()=>fs.writeFileSync(file('proof.json'),JSON.stringify(result,null,2))
p.on('pageerror',e=>{console.log('ERROR',e.message.slice(0,150));result.errors.push(e.message.slice(0,150))})
p.on('request',r=>{if(/^https?:/.test(r.url()))result.external.push(new URL(r.url()).origin)})
p.setDefaultTimeout(8000)
const shot=async k=>{await p.screenshot({path:file(k+'.jpg'),quality:92,timeout:6000})}
async function download(k){
 const pending=p.waitForEvent('download')
 await p.click('#testExport')
 const d=await pending
 assert.equal(d.suggestedFilename(),'DeskboundGods-RC75-report.json')
 await d.saveAs(file(k+'.json'))
 const v=JSON.parse(fs.readFileSync(file(k+'.json')))
 assert.equal(v.reference,meta.source)
 assert.equal(v.game,'RC75')
 assert.equal(v.browser[0],edge?'Edg':'Chrome')
 assert.deepEqual(Object.values(v.issues),[0,0,0])
 assert.ok(!/file:|https?:|sessionstorage|localstorage|userdata|keydown|pointerdown|snapshot|useragent|[A-Z]:\\/i.test(JSON.stringify(v)))
 return v
}
async function box(id){
 return p.locator(id).evaluate(el=>[el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight])
}
try{
 await p.goto(pathToFileURL(game).href,{timeout:30000})
 await p.waitForSelector('#testProceed')
 await p.waitForFunction(()=>document.body.classList.contains('ready'),{},{timeout:40000})
 await shot('intro')
 if(!full){
    await p.setViewportSize({width:390,height:760})
    await sleep(160);result.narrow=await box('#testWelcome');await shot('narrow')
    await p.setViewportSize({width:1280,height:720});await sleep(400)
 }
 await p.click('#testProceed');await p.click('#whole')
 const start=performance.now()
 await sleep(800)
 for(let i=0;i<n;i++){
    await p.mouse.move(1129,166);await sleep(205)
    await p.mouse.down();await sleep(70)
    await p.mouse.move(1117,166)
    await sleep(225)
    await p.mouse.move(951,217,{steps:5})
    await sleep(135)
    await p.keyboard.press('Escape');await p.mouse.up()
    await p.mouse.move(874,321);await sleep(full?760:230)
 }
 console.log('drag',n)
 await p.mouse.move(178,227);await sleep(490);await p.mouse.click(178,227)
 await p.mouse.move(858,351,{steps:16});await sleep(550)
 for(let i=0;i<n;i++){
    await p.keyboard.down('Space');await sleep(455);await p.keyboard.up('Space');await sleep(full?900:370)
    await p.mouse.move(i%2?858:828,i%2?351:356,{steps:5})
 }
 await p.keyboard.press('Escape')
 console.log('release',n)
 await sleep(full?Math.max(450,108000-(performance.now()-start)):530)
 await p.click('#pause');await p.waitForSelector('#testOpen')
 result.elapsed=(performance.now()-start)/1000
 await sleep(500);await shot('pause')
 await p.click('#testOpen')
 await p.waitForSelector('#testBack')
 result.reportBox=await box('#testScreen')
 await shot('stats')
 const a=await download('basic')
 console.log('results',JSON.stringify([a.activeSeconds,a.frames,a.sizes,a.cookie,a.cup,a.tick,a.storage,a.windows.length]))
 assert.ok(!('renderer' in a))
 await p.click('#testBack')
 await p.waitForSelector('#note')
 await p.click('#testOpen')
 await p.check('#includeModel')
 await sleep(1150)
 const perf=await download('model')
 assert.match(perf.renderer,edge?/NVIDIA/:/AMD/)
 const {renderer,...other}=perf
 assert.deepEqual(other,a)
 await p.keyboard.press('Escape')
 await p.waitForSelector('#note')
 assert.ok(!await p.isVisible('#testScreen'))
 await p.click('#resume')
 await sleep(1060)
 await p.click('#pause');await p.click('#testOpen')
 await p.uncheck('#includeModel')
 const c=await download('resumed')
 assert.ok(!('renderer' in c))
 assert.ok(c.partitions>a.partitions&&c.activeSeconds-a.activeSeconds>=.7&&c.activeSeconds-a.activeSeconds<=1.65)
 assert.ok(c.frames.max<1000)
 assert.equal(c.cookie.n,n);assert.equal(c.cup.n,n)
 assert.ok(a.tick.n>0&&a.storage.n>0)
 assert.ok(Math.abs(a.activeSeconds-result.elapsed)<1.2)
 if(full)assert.ok(a.windows.length>=3&&a.tick.n>=2040&&a.storage.n>=20)
 for(const [w,width] of [result.reportBox,result.narrow].filter(Boolean))assert.ok(width<=w+1)
 assert.deepEqual(result.external,[]);assert.deepEqual(result.errors,[])
 if(!full){
    await p.reload({timeout:30000})
    await p.waitForSelector('#resume',{timeout:25000})
    await p.click('#resume');await sleep(1600)
    await p.click('#pause');await p.click('#testOpen')
    const next=await download('reloaded')
    assert.ok(next.activeSeconds>1&&next.lastTick>c.lastTick&&!next.cookie.n&&!next.cup.n)
    result.restored=true
 }
 result.files=Object.fromEntries(['intro.jpg','pause.jpg','stats.jpg','basic.json','model.json','resumed.json',...full?[]:['narrow.jpg','reloaded.json']].map(k=>[k,hash(file(k))]))
 result.ok=true
} catch(e){
 await shot('diagnostic').catch(()=>{})
 console.log('failure',String(e.stack).slice(0,650))
 process.exitCode=1
} finally{save();await b.close()}

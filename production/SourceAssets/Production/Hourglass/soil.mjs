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
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='stage'?join(dir,'Production/Hourglass/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Hourglass/soil',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const report={tag,id,script:hash('soil.mjs'),shots:{},rows:[],errors:[],complete:false}
const previous=tag==='RC75'
const cap={x:-12.5,z:.5},at={x:-4,z:.5}
const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
p.on('pageerror',err=>report.errors.push(String(err)))
const s=async()=> (await snap(p)).s
const step=async n=>assert.ok(await advance(p,n))
const capture=async(name,save=true)=>{
 const a=await s()
 const ui=await p.evaluate(()=>{
    const text=q=>{const e=document.querySelector(q);return e?.getClientRects().length?e.innerText:''}
    return {ask:text('#mealTrail .news'),letter:text('#mealLetter'),aim:text('#hint'),help:text('#seedHelp'),meter:text('#bowls'),step:text('#waypost')}
 })
 const r={name,t:a.tick,height:p.viewportSize().height,water:a.water.plots.map(x=>[x.water,x.growth,x.assisted]),cap:a.water.capLeft,has:a.runtime.farm.supplied,stock:a.stock,ready:a.runtime.farm.independent,phase:a.runtime.farm.phase,...ui}
 console.log(name,r.t,r.water,r.cap,r.ask.replaceAll('\n',' '),r.aim.replaceAll('\n',' '),r.help)
 if(save){const path=join(out,name+'.jpg');await p.screenshot({path,quality:94});report.shots[name]=hash(path)}
 report.rows.push(r);return r
}
const note=async k=>{
 await p.click('#mealTrail .news');await step(1)
 await p.click('#mealLetter .how');await step(1)
 const row=await capture(k)
 await p.click('#mealLetter .fold');await step(1)
 return row
}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:30000});await p.click('#whole');await step(260)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
 await step(1200)
 const before=await note('before')
 if(!previous)assert.match(before.letter,/从头浇/)
 await drag(p,'cup',at);await step(17);const aimed=await capture('aim')
 if(!previous)assert.match(aimed.help,/蓝瓶盖/)
 await p.keyboard.down('Space');await step(44);await p.keyboard.up('Space');await step(10);await capture('poured')
 await letGo(p,true);await step(30);await capture('rest')
 const wet=await note('wet')
 if(!previous){assert.match(wet.ask,/下一畦/);assert.match(wet.letter,/指给我看/)}
 await step(220)
 await drag(p,'cup',cap);await step(17);await capture('need')
 await p.keyboard.down('Space');await step(44);await p.keyboard.up('Space');await step(10);const ready=await capture('filled')
 assert.equal(ready.cap,64000);assert.match(ready.meter,/两碗齐了/)
 assert.equal(ready.aim.includes('按住'),previous)
 await letGo(p,true);await step(150)
 await capture('sent')
 await step(1850);await capture('later')
 const first=(await s()).log.find(e=>e.kind==='harvest')
 assert.ok(first&&!first.independent)
 await step(5300)
 const end=await s()
 report.crops=end.log.filter(e=>e.kind==='harvest')
 report.invited=end.night.invited
 await capture('outcome')
 assert.ok(end.runtime.farm.independent&&end.night.invited>=0)
 assert.deepEqual(report.errors,[]);report.complete=true
} catch(e){console.log(e.stack.slice(0,560));process.exitCode=1}
finally{writeFileSync(join(out,'soil.json'),JSON.stringify(report,null,2));await browser.close()}

// Produce the separate diagnostic HTML. The two insertion boundaries are
// checked by round-trip removal. Never write to game.html or the Web archive.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const out=new URL('../../../Builds/Production/Grove/',import.meta.url)
const file=new URL('../../神明的桌面-空碟-RC29.html',out),perf=new URL('../../空碟性能复测-RC29.html',out)
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const source=sha(file),inc=new URL('meter.inc',import.meta.url)
const html=readFileSync(file,'utf8'),script=readFileSync(inc,'utf8').replace('__GAME_DIGEST__',source)
assert.equal(source,JSON.parse(readFileSync(new URL('build.json',out))).sha256)
assert.ok(!script.includes('</script>')&&!html.includes('readingRoom')&&html.includes('<title>'))
const added='<script>'+script+'</script>'
// Read only the post-render preview id and tilt. Identify their minified
// bindings using the audio listener and the first-render marks in the same call.
const anchor=/[\w$]+\(([\w$]+),([\w$]+)\.time\),[^;{}]{0,130}?([\w$]+\([\w$]+,[\w$]+,[\w$]+\.camera\)),[^;{}]{0,80}?performance\.mark\("desk-presented"\)[^;{}]{0,70}?\.preview\?\.id==="cookie"/g
const found=[...html.matchAll(anchor)]
assert.equal(found.length,1)
const [part,state,ui,draw]=found[0]
assert.ok(part.includes(ui+'.preview?.id==="cookie"'))
const addedCall=draw+',window.__THREE_DEVTOOLS__.afterHearth('+ui+'.preview?.id,'+state+'.water.tilting)'
const modified=html.replace('<title>',()=>added+'<title>性能复测 · ').replace(part,()=>part.replace(draw,addedCall))
assert.ok(modified.includes(addedCall))
assert.equal(modified.replace(added+'<title>性能复测 · ','<title>').replace(addedCall,draw),html)
writeFileSync(perf,modified)
const errors=[]
const r={sha256:source,diagnostic:sha(perf),script:sha(new URL(import.meta.url)),observer:sha(inc),errors,complete:false}
if(process.argv.includes('--build'))process.exit()
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const b=await chromium.launch({executablePath:process.env.TEST_BROWSER||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true})
try{
 r.browser=b.version()
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720},acceptDownloads:true})
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('network')})
 await p.goto(perf.href)
 await p.waitForSelector('#whole',{timeout:25000})
 await p.waitForSelector('#boot',{state:'hidden',timeout:20000})
 await p.keyboard.press('F8')
 const panel=p.locator('#readingRoom dialog')
 await panel.waitFor()
 assert.ok(await panel.locator('.primary').isDisabled())
 await p.keyboard.press('Escape')
 await p.click('#whole')
 await p.waitForTimeout(6000)
 await p.mouse.move(1129,166);await p.mouse.down();await p.mouse.move(564,456,{steps:14})
 assert.match(await p.innerText('#hint'),/碟里/)
 await p.mouse.up()
 await p.click('#attention')
 await p.waitForFunction(()=>document.getElementById('chapterNote').innerText.includes('够六个人'),null,{timeout:15500})
 await p.keyboard.press('Home')
 await p.waitForTimeout(21100)
 await p.keyboard.press('F8');await panel.waitFor()
 assert.ok(await p.isVisible('#note'))
 const read=async()=>{
   const saved=p.waitForEvent('download')
   await panel.locator('.primary').click()
   const d=await saved
   const report=JSON.parse(readFileSync(await d.path(),'utf8'))
   assert.ok(report.sets.length>0)
   for(const segment of report.sets){
      assert.ok(Number.isFinite(segment.summary.p95)&&segment.summary.samples>0)
      assert.equal(segment.slow.length,segment.summary.above50)
      assert.ok(segment.blocks.every(b=>b.duration>=30000&&b.max>=b.median))
   }
   assert.equal(report.source,source)
   assert.ok(!JSON.stringify(report).includes('file:/'))
   return report
 }
 const first=await read()
 assert.ok(first.sets.some(q=>q.blocks.some(block=>block.duration>=30000&&block.samples>100)))
 await p.screenshot({path:fileURLToPath(new URL('meter.jpg',out)),quality:94})
 await panel.locator('.back').click()
 await p.click('#resume')
 await p.waitForTimeout(660)
 await p.click('#pause');await p.click('[data-villager=artisan]')
 await p.waitForSelector('#watching')
 await p.waitForTimeout(1510)
 await p.click('#pause');await p.click('#turnPages');await p.keyboard.press('End')
 await p.click('#historyLive')
 await p.waitForTimeout(2270)
 await p.keyboard.press('Home');await p.waitForTimeout(1700)
 await p.keyboard.press('F8');await panel.waitFor()
 const study=await read()
 assert.deepEqual(study.turns.map(a=>a.type),['继续游戏','从手记跟随村民','从村史看现场'])
 assert.ok(study.turns.every(a=>a.dispatch>=0&&a.first>=a.dispatch&&a.next>=0))
 r.turns=study.turns
 await p.screenshot({path:fileURLToPath(new URL('meter-turns.jpg',out)),quality:94})
 await panel.locator('.back').click()
 await p.click('#resume')
 await p.setViewportSize({width:800,height:450})
 await p.waitForTimeout(1000)
 await p.click('#pause');await p.click('#viewSamples');await panel.waitFor()
 const next=await read()
 assert.ok(next.sets.length>first.sets.length)
 assert.deepEqual(next.sets.at(-1).window,[800,450])
 assert.deepEqual(next.sets[0],first.sets[0])
 assert.ok(next.cuts.some(v=>v.reason==='pause'))
 r.summary={firstBlocks:first.sets.flatMap(s=>s.blocks).length,windows:next.sets.map(s=>s.window),firstDuration:first.sets[0].duration,first:first.sets[0],last:next.sets.at(-1)}
 r.complete=!errors.length&&sha(file)===source&&sha(perf)===r.diagnostic
 assert.ok(r.complete)
 console.log('export and pause OK',r.summary)
}finally{
 writeFileSync(new URL('meter.json',out),JSON.stringify(r,null,2))
 await b.close()
}

import {go} from '../../../Game/tests/browser.mjs'
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve,dirname} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const base=fileURLToPath(new URL('../../../',import.meta.url))
const packed=process.argv[2]
const root=packed?resolve(packed):base
const local=rel=>pathToFileURL(resolve(root,rel)).href
const output=resolve(base,'Game/test-output/sampleReview')
mkdirSync(output,{recursive:true})
const folder=resolve(base,'Builds/SampleA_Evidence')
const read=p=>readFileSync(resolve(base,p))
const sha=p=>createHash('sha256').update(read(p)).digest('hex')
const json=p=>JSON.parse(read(p))
const a=json('Builds/SampleA_Evidence/Actor/results-final.json')
const b=json('Builds/SampleA_Evidence/Bridge/results.json')
const lean=json('SourceAssets/SampleA/Lean/CH05-lean.json')
const lines=json('Builds/SampleA_Evidence/web.json')
const src='SourceAssets/SampleA/'
const real=sha('Game/dist/'+b.source.bundle)
assert.equal(real,b.source.bundleSHA256)
assert.equal(real,json('Builds/SampleA_Evidence/Actor/results.json').bundleSHA256)
assert.equal(b.source.sourceSHA256,sha(src+'PR03/PR03-fit.glb'))
assert.equal(b.source.htmlSHA256,sha('Builds/铅笔试装-A.html'))
assert.equal(a.sourceSHA256,sha(src+'CH05/CH05-fit.glb'))
assert.equal(lean.source.sha256,a.sourceSHA256)
assert.equal(lean.target.sha256,sha(src+'Lean/CH05-lean.glb'))
assert.equal(a.check.crossingPairs,0)
assert.ok(Object.values(b.results).every(x=>x.identical))
assert.equal(lines.isolatedMainPass.length,5)
assert.ok(lines.isolatedMainPass.every(r=>r.start.calls===9&&r.end.calls===2&&r.delta.peak===0))
const motion='Builds/SampleA_Evidence/Motion/'
const movie=json(motion+'film.json'), playback=json(motion+'web.json'), stamp=json(motion+'build.json')
assert.equal(sha('Builds/双辫子取水-A2.html'),stamp.sha256)
assert.equal(movie.pageHash,playback.sha256)
assert.equal(playback.sha256,stamp.sha256)
const realtime=json(motion+'realtime.json')
assert.equal(realtime.sha256,stamp.sha256)
assert.equal(realtime.playbackRate,1)
assert.deepEqual(realtime.errors,[])
assert.equal(new Set(realtime.observations.map(o=>o.units)).size,3)
assert.equal(new Set(realtime.observations.map(o=>o.tag)).size,5)
assert.equal(movie.videoHash,sha(motion+'water.mp4'))
for(const [name,expected] of Object.entries(stamp.sources))assert.equal(sha(name),expected,name)
for(const o of playback.snapshots)assert.equal(sha(motion+o.image),o.sha256,o.image)
const baseMotion=src+'Motion/'
const report=json(baseMotion+'routeResults.json'), effects=json(baseMotion+'waterResults.json')
for(const f of [report.hashes,effects.sources])for(const [path,digest] of Object.entries(f))assert.equal(sha(baseMotion+path),digest,path)
assert.deepEqual(report.surfaces.hits,[])
assert.equal(playback.steps.length,258)
assert.ok(playback.seekPixelStable)
assert.equal(json(baseMotion+'rigResults.json').crossings,0)
const opening='Builds/SampleA_Evidence/Opening/'
const sample=src+'Opening/'
const clip=json(opening+'film.json'), web=json(opening+'web.json'), build=json(opening+'build.json')
const time=json(opening+'realtime.json')
assert.equal(sha('Builds/空篮祈愿-A2.html'),build.sha256)
for(const id of [clip.pageHash,web.sha256,time.sha256])assert.equal(id,build.sha256)
assert.equal(clip.videoHash,sha(opening+'opening.mp4'))
assert.deepEqual(time.errors,[])
assert.equal(web.steps.length,402)
assert.ok(web.returnToFrame.sameCount&&web.returnToFrame.maxTransform===0)
assert.ok(web.returnToFrame.maxLevel<=1&&web.returnToFrame.changed<=32)
assert.equal(web.measurements.length,3)
for(const o of web.snapshots)assert.equal(sha(opening+o.image),o.sha256,o.image)
for(const [name,digest] of Object.entries(build.sources))assert.equal(sha(name),digest,name)
const skeleton=json(sample+'gestureResults.json')
assert.deepEqual(skeleton.intersections,[])
assert.ok(skeleton.palmGapH[1]<.002)
for(const f of [skeleton.sources,json(sample+'sceneResults.json').hashes,json(sample+'visibilityResults.json').sources])
 for(const [name,digest] of Object.entries(f))assert.equal(sha(sample+name),digest,name)
const checked=new Set()
const link=f=>{assert.ok(existsSync(f),f);checked.add(f)}
for(const filename of ['AGENTS.md','Docs/09_ArtBible.md','Docs/10_AssetList.md','Game/README.md']){
 const file=resolve(base,filename)
 for(const [,name] of read(file).toString().matchAll(/\]\(([^)]+)\)/g)){
  if(!name||name.startsWith('http')||name.startsWith('#'))continue
  link(resolve(dirname(file),name.split(/[?#]/)[0]))
 }
}
const summary={links:0,versions:0,views:[],errors:[]}
await go(async(_,browser)=>{
 const p=await browser.newPage({viewport:{width:1440,height:960}})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>summary.errors.push(e.message))
 summary.supersededMediaReads=0
 p.on('requestfailed',r=>{
   // Chromium may cancel the previous local MP4 range on seek.
   // Require the target frame and a valid decoder below on every seek.
   if(['/Motion/water.mp4','/Opening/opening.mp4'].some(end=>r.url().endsWith(end))&&r.resourceType()==='media'&&r.failure()?.errorText==='net::ERR_ABORTED'){
     summary.supersededMediaReads++
     return
   }
   summary.errors.push('Failed request '+r.url().split('/').at(-1))
 })
 p.on('request',r=>{if(r.url().startsWith('http'))summary.errors.push('Unexpected network request')})
 const links=async()=>{
   const all=await p.evaluate(()=>[...document.querySelectorAll('a[href],img[src],video[src]')].map(x=>x.href||x.src).filter(x=>x.startsWith('file:')))
   for(const u of all){
     if(packed)assert.ok(u.startsWith(pathToFileURL(root).href+'/'),u)
     link(fileURLToPath(u))
   }
 }
 const see=async()=>{await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await links()}
 if(packed){
   await p.goto(local('References/ArtSheets/index.html'))
   await see()
   await p.goto(local('Builds/空篮祈愿-A2.html'))
   await p.waitForFunction(()=>document.getElementById('loading').hidden)
   await links()
   await p.locator('a[href="双辫子取水-A2.html"]').click()
   await p.waitForURL(local('Builds/双辫子取水-A2.html'))
   await p.waitForFunction(()=>document.getElementById('loading').hidden)
   await links()
   await p.locator('a[href="SampleA_Evidence/index.html"]').click()
   await p.waitForURL(local('Builds/SampleA_Evidence/index.html'))
 }else await p.goto(local('Builds/SampleA_Evidence/index.html'))
 await see()
 for(const w of [1440,1024,768,390,360]){
   await p.setViewportSize({width:w,height:w<500?860:960})
   await p.evaluate(()=>window.scrollTo(0,0))
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
   await p.screenshot({path:resolve(output,'page-'+w+'.png')})
   summary.views.push(w)
 }
 await p.setViewportSize({width:1280,height:800})
 await p.waitForFunction(()=>document.getElementById('intro').readyState>=1)
 assert.equal(await p.evaluate(()=>document.getElementById('intro').duration),10)
 assert.equal(await p.locator('[data-intro]').count(),4)
 for(const b of await p.locator('[data-intro]').all()){
   const value=Number(await b.getAttribute('data-intro'))
   await b.click()
   await p.waitForFunction(t=>{const v=document.getElementById('intro');return !v.error&&v.videoWidth===1280&&v.videoHeight===720&&!v.seeking&&Math.abs(v.currentTime-t)<.015&&v.readyState>=2},value)
 }
 await p.waitForFunction(()=>document.getElementById('film').readyState>=1)
 assert.equal(await p.evaluate(()=>document.getElementById('film').duration),12.85)
 for(const b of await p.locator('[data-film]').all()){
   const value=Number(await b.getAttribute('data-film'))
   await b.click()
   await p.waitForFunction(t=>{const v=document.getElementById('film');return !v.error&&v.videoWidth===1280&&v.videoHeight===720&&!v.seeking&&Math.abs(v.currentTime-t)<.015&&v.readyState>=2},value)
 }
 const paths=new Set()
 for(const b of await p.locator('#brRail button').all()){
   await b.click()
   await see()
   paths.add(await p.locator('#brImg').getAttribute('src'))
 }
 for(const b of await p.locator('#acRail button').all()){
   await b.click()
   for(const v of await p.locator('#acVersion button').all()){
     await v.click();await see()
     paths.add(await p.locator('#acImg').getAttribute('src'))
   }
 }
 assert.equal(paths.size,22)
 summary.versions=paths.size
 await p.goto(local('Builds/首件试装-A.html')+'#PR03')
 await p.waitForFunction(()=>!!window.sampleMetrics)
 await links()
 for(const [id,v] of [['PR03','raw'],['PR03','fit'],['CH05','raw'],['CH05','fit'],['CH05','lean']]){
   await p.click('[data-model='+id+']')
   if(v==='lean')await p.click('#lean')
   const wait=p.waitForEvent('download')
   await p.click(v==='raw'?'#orig':'#glb')
   const dl=await wait,filename=id+'-'+v+'.glb'
   assert.equal(dl.suggestedFilename(),filename)
   assert.equal(sha(await dl.path()),sha(src+(v==='lean'?'Lean':id)+'/'+filename))
 }
 assert.deepEqual(summary.errors,[])
})
summary.links=checked.size
console.log(summary)
writeFileSync(resolve(output,packed?'extracted.json':'result.json'),JSON.stringify(summary,null,2))


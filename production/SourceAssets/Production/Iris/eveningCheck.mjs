// Restore the unmodified RC70 world under the local test slot of this
// renderer. Rebind only the sessionStorage location and version label.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import os from 'node:os'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const req=createRequire(resolve('../../../Game/Prayer/package.json'))
const {chromium}=req('playwright-core')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const file=resolve('../../../Builds/Production/Iris/game.html'),url=pathToFileURL(file).href
const uid=sha(file)
assert.equal(uid,JSON.parse(readFileSync('../../../Builds/Production/Iris/build.json')).sha256)
const [profile='rtx',name='hands',index='0']=process.argv.slice(2)
assert.match(profile,/^(rtx|apu|edge|native)$/)
assert.equal(name,'service')
assert.match(index,/^\d+$/)
const sample=index==='0',amd=profile==='apu'||profile==='edge'
const prefix=profile+'-'+name+'-'+index
const out=resolve('../../../Builds/Production/Iris',uid.slice(0,10),sample?'probe':'runs')
mkdirSync(out,{recursive:true})
const dest=join(out,prefix+'.json')
assert.ok(sample||!existsSync(dest),'Preserve raw trials')
const exe=profile==='edge'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'C:/Program Files/Google/Chrome/Application/chrome.exe'
const gpu=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'})).find(v=>v.vendor===(amd?4098:4318))
assert.ok(gpu&&/^-?\d+,\d+$/.test(gpu.luid))
const viewport=amd?{width:1280,height:720}:{width:1920,height:1080}
const zoom=viewport.width/1280
const config={executablePath:exe,headless:true,args:['--disable-sync','--disable-background-networking','--no-first-run','--mute-audio',...(amd?['--use-adapter-luid='+gpu.luid]:[])]}
const browser=await chromium.launch(config)
const row={sha256:uid,script:sha('eveningCheck.mjs'),started:new Date().toISOString(),prefix,profile,name,index,viewport,gpu,os:os.version(),cpu:os.cpus()[0].model,ramGiB:Math.round(os.totalmem()/2**30),browser:browser.version(),headless:true,notes:[],errors:[],complete:false}
const page=await browser.newPage({offline:true,viewport,deviceScaleFactor:1})
const p=page
p.setDefaultTimeout(7500)
p.on('pageerror',e=>row.errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))row.errors.push('network activity')})
p.on('console',m=>{if(m.type()==='error')row.errors.push(m.text().slice(0,195))})
const save=()=>writeFileSync(dest,JSON.stringify(row))
function observe(){
 if(location.search)return
 const info=window.sceneProbe={live:false,frames:[],events:[],writes:[],delays:[],occlusion:[],labels:[],errors:[],shutter:[]}
 let clears=0,held=null,frameNumber=0,current=null
 const captureObserver=new MutationObserver(events=>{
    if(!info.live)return
    for(const e of events){
      if(e.target.id==='sunWalk'&&e.target.dataset.shot==='yes'){
        const last=info.events.findLast(v=>v.kind==='photo')
        if(last&&!last.indicated)last.indicated=performance.now()-last.start
      }
      if(e.target.id==='sunHint'&&e.target.textContent.includes('已拍下')){
        const last=info.events.findLast(v=>v.kind==='photo')
        if(last&&!last.confirmed)last.confirmed=performance.now()-last.start
      }
    }
 })
 document.addEventListener('DOMContentLoaded',()=>captureObserver.observe(document.body,{attributes:true,attributeFilter:['data-shot'],childList:true,subtree:true}))
 const ctx=WebGL2RenderingContext.prototype,clear=ctx.clear,raf=requestAnimationFrame.bind(window)
 ctx.clear=function(...args){if(this.canvas.id==='desk')clears++;return clear.apply(this,args)}
 window.requestAnimationFrame=fn=>raf(t=>{
   const was=clears,pre=performance.now()
   try{return fn(t)}finally{
     if(info.live&&clears>was){
       const end=performance.now(),el=document.getElementById('desk')
       const act=el.hasAttribute('data-drag')?1:0
       const event=info.events.at(-1)
       if(event?.frame===frameNumber&&event.kind==='ring')event.pressed=document.getElementById('dinnerBell').getAttribute('aria-pressed')
       if(event?.frame===frameNumber&&event.kind==='plate')event.place=document.querySelector('#moonTable .place[aria-pressed=true]')?.dataset.place
       if(event?.frame===frameNumber&&event.kind==='release')event.hint=document.getElementById('hint').textContent
       info.frames.push([t,pre,end,act])
       const label=document.getElementById('sunWord')?.textContent||''
       if(label!==current){current=label;info.labels.push([end,label])}
       frameNumber++
     }
   }
 })
 // Record serialisation and the subsequent synchronous write separately.
 const encodeSave=JSON.stringify
 info.encoded=[]
 JSON.stringify=function(value,...rest){
   if(!info.live||!value?.snapshot||typeof value.key!=='string'||!value.key.endsWith('/game'))return encodeSave.call(this,value,...rest)
   const start=performance.now(),result=encodeSave.call(this,value,...rest)
   info.encoded.push([start,performance.now()-start,result.length])
   return result
 }
 const put=Storage.prototype.setItem
 Storage.prototype.setItem=function(k,v){
   const at=performance.now()
   try{return put.call(this,k,v)}finally{
    if(info.live)info.writes.push([at,performance.now()-at,k.endsWith('/game')?'village':k.endsWith('.photos')?'album':'settings',v.length])
   }
 }
 const encode=HTMLCanvasElement.prototype.toDataURL
 HTMLCanvasElement.prototype.toDataURL=function(type,q){
  const at=performance.now()
  try{return encode.call(this,type,q)}finally{if(info.live)info.shutter.push([at,performance.now()-at,type])}
 }
 if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
  new PerformanceObserver(list=>{for(const f of list.getEntries())if(info.live)info.delays.push([f.startTime,f.duration,f.blockingDuration,f.scripts.map(s=>[s.sourceFunctionName,s.duration])])}).observe({type:'long-animation-frame'})
 }
 const record=(e,kind)=>info.events.push({kind,start:e.timeStamp,seen:performance.now(),frame:frameNumber})
 for(const kind of ['pointerdown','pointerup','pointermove','keyup','keydown','click']){
  addEventListener(kind,e=>{
   if(!info.live||!e.isTrusted)return
   if(e.type==='pointerdown'&&e.target.id==='desk')held={x:e.clientX,y:e.clientY,button:e.button}
   if(e.type==='pointermove'&&held&&e.buttons&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>=6){
     record(e,held.button===2?'spin':info.job);held=null
   }
   if(e.type==='pointerup')held=null
   if(e.type==='click'&&e.target.closest?.('#sunShutter'))record(e,'photo')
   if(e.type==='click'&&e.target.closest?.('#dinnerBell'))record(e,'ring')
   if(e.type==='click'&&e.target.closest?.('#moonTable .place'))record(e,'plate')
   if(e.type==='click'&&e.target.closest?.('#sunGo'))record(e,'follow')
   if(e.type==='keyup'&&e.code==='Space'&&document.getElementById('desk')?.hasAttribute('data-drag'))record(e,'release')
   if(e.type==='keydown'&&e.code==='Escape'&&document.getElementById('desk')?.hasAttribute('data-drag'))record(e,'cancel')
  },true)
 }
 for(const ev of ['blur','visibilitychange','pagehide'])addEventListener(ev,()=>{if(info.live)info.occlusion.push([performance.now(),ev])})
}
const wait=ms=>p.waitForTimeout(ms)
const stats=vals=>{
 if(!vals.length)return {n:0}
 const a=vals.toSorted((x,y)=>x-y),q=n=>+a[Math.ceil(n*a.length)-1].toFixed(3)
 return {n:a.length,median:q(.5),p95:q(.95),max:q(1),over50:a.filter(v=>v>50).length,over100:a.filter(v=>v>100).length}
}
const checkpoint=()=>p.evaluate(()=>{
 const k=Object.keys(sessionStorage).find(k=>k.endsWith('/game'))
 const s=JSON.parse(sessionStorage.getItem(k)).snapshot
 return {tick:s.tick,day:s.on,meals:s.eaten,offering:s.night.gift?.source,plates:s.night.plates.filter(Boolean).length,taken:s.night.taken,seated:s.runtime.town.seated,trip:s.cart.trip,stock:s.stock,lanterns:s.lamps.length,signal:s.runtime.signal,independent:s.independent,farm:s.runtime.farm.phase}
})
function summarize(){
 const a=row.trace,frames=a.frames
 const diffs=frames.slice(1).map((r,i)=>r[0]-frames[i][0])
 const fin=frames.slice(1).map((r,i)=>r[2]-frames[i][2])
 row.duration=frames.at(-1)[0]-frames[0][0]
 row.raf=stats(diffs);row.done=stats(fin)
 row.draw=stats(frames.map(r=>r[2]-r[1]))
 row.encode=stats(a.shutter.map(v=>v[1]))
 row.storage=Object.fromEntries(['village','album'].map(key=>[key,stats(a.writes.filter(v=>v[2]===key).map(v=>v[1]))]))
 const groups={}
 for(const event of a.events){
  const f=frames[event.frame]
  assert.ok(f&&f[2]>=event.start,'Input misses a draw '+event.kind)
  if(['biscuit','cup','pencil'].includes(event.kind))assert.equal(f[3],1,'dragging on next draw')
  if(event.kind==='cancel')assert.equal(f[3],0,'cancel shown on next draw')
  event.interval=f[2]-event.start
  ;(groups[event.kind]??=[]).push(event.interval)
 }
 row.inputs=Object.fromEntries(Object.entries(groups).map(([k,a])=>[k,stats(a)]))
 row.stalls=diffs.flatMap((dt,i)=>dt>50||fin[i]>50?[{id:i,t:frames[i][0],gap:dt,finishGap:fin[i],event:a.events.filter(e=>Math.abs(e.frame-i)<=2).map(e=>e.kind)}]:[])
}
const job=kind=>p.evaluate(k=>sceneProbe.job=k,kind)
const label=async k=>row.notes.push([k,await p.evaluate(()=>performance.now())])
const scale=(x,y)=>[Math.round(x*zoom),Math.round(y*zoom)]
const move=(x,y,steps=1)=>p.mouse.move(...scale(x,y),{steps})
const begin=async()=>{
 await p.evaluate(()=>{if(document.hidden||!document.hasFocus())throw Error('background tab');sceneProbe.live=true;sceneProbe.start=performance.now()})
}
const finish=async()=>{
 await p.evaluate(()=>{sceneProbe.stop=performance.now();sceneProbe.live=false})
 row.trace=await p.evaluate(()=>window.sceneProbe)
 assert.deepEqual(row.trace.occlusion,[])
 assert.deepEqual(row.errors,[])
 summarize()
 console.log('frames',prefix,row.raf,'callbacks',row.draw,'events',row.inputs)
 if(!sample)assert.ok(row.duration>30000)
}
const until=async ms=>{
 const now=await p.evaluate(()=>performance.now()-sceneProbe.start)
 if(ms>now)await wait(ms-now)
}
const picture=async label=>{
 const f=prefix+'-'+label+'.jpg'
 await p.screenshot({path:join(out,f),quality:94})
 ;(row.images??={})[f]=sha(join(out,f))
}
async function setup(){
 await p.addInitScript(observe)
 await p.goto(url,{timeout:30000})
 await p.waitForSelector('#whole',{timeout:35000})
 if(name==='hands'){
   await p.click('#whole');await wait(600);await p.click('#pause')
 }else{
   const d=resolve('../../../Builds/Production/Framecheck/3345b434a1/origin'),f=join(d,name+'.json')
   const record=JSON.parse(readFileSync(join(d,'result.json')))
   assert.ok(record.sha256===JSON.parse(readFileSync('../../../Builds/Production/Iris/build.json')).source&&record.steps.some(r=>r.event==='bookmark-'+name&&r.hash===sha(f)))
   row.bookmark=sha(f)
   const rebased=JSON.parse(readFileSync(f))
   rebased.key='DeskboundGods:RC71 · 空碟:'+new URL(url).pathname+':normal//game'
   const data=JSON.stringify(rebased)
   row.body=createHash('sha256').update(JSON.stringify(rebased.snapshot)).digest('hex')
   await p.evaluate(s=>{const k=JSON.parse(s).key;if(!k.endsWith('/game'))throw Error('wrong key');sessionStorage.setItem(k,s)},data)
   await p.reload({timeout:35000})
   await p.waitForSelector('#note[open]',{timeout:20000})
   assert.equal((await checkpoint()).tick,JSON.parse(data).snapshot.tick)
   assert.equal(await p.evaluate(k=>JSON.stringify(JSON.parse(sessionStorage.getItem(k)).snapshot),rebased.key),JSON.stringify(rebased.snapshot))
 }
 await p.click('#settingsButton')
 if((await p.getAttribute('#detail','aria-pressed')==='true')===amd)await p.click('#detail')
 assert.equal(await p.getAttribute('#detail','aria-pressed'),String(!amd))
 await p.keyboard.press('Escape')
 await p.click('#resume');await wait(450)
 row.device=await p.evaluate(()=>{
   const c=document.querySelector('#desk'),g=c.getContext('webgl2')
   if(window.__desk||location.search||document.hidden||!document.hasFocus()||window.sceneProbe.live)throw Error('ordinary foreground entry only')
   return {renderer:g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
    css:[c.clientWidth,c.clientHeight],resolution:[g.drawingBufferWidth,g.drawingBufferHeight],scale:visualViewport.scale,devicePixelRatio,
    detail:document.querySelector('#detail').getAttribute('aria-pressed')}
 })
 assert.ok(row.device.renderer.includes(gpu.name),row.device.renderer)
 console.log(prefix,row.device.renderer,row.device.resolution)
 assert.deepEqual(row.device.css,[viewport.width,viewport.height])
 row.start=await checkpoint()
}
const repeated=sample?2:7
async function hands(){
 await begin()
 for(let i=0;i<repeated;i++){
   await until(i*4300)
   await label('turn')
   for(const d of [1,-1]){
     await move(640-125*d,388);await p.mouse.down({button:'right'})
     await move(640+125*d,388,28)
     await p.mouse.up({button:'right'});await wait(80)
   }
   await p.keyboard.press('Home');await wait(sample?490:800)
   for(const [id,x,y] of [['biscuit',1129,166],['pencil',790,602],['cup',164,202]]){
     await job(id)
     await move(x,y);await p.mouse.down()
     await p.mouse.move(Math.round(x*zoom)-4,Math.round(y*zoom))
     assert.ok(!await p.locator('#desk[data-drag]').count())
     await move(x-11,y)
     await p.waitForSelector('#desk[data-drag]',{timeout:1600})
     if(id==='pencil')await p.keyboard.press('e')
     await move(id==='cup'?99:726,id==='cup'?356:384,15);await wait(115)
     await p.keyboard.press('Escape');await p.mouse.up()
     await p.waitForSelector('#desk:not([data-drag])')
     await wait(102)
   }
 }
 if(!sample)await until(31880)
 await finish()
 for(const [id,n] of [['spin',2],['biscuit',1],['pencil',1],['cup',1],['cancel',3]])assert.equal(row.inputs[id]?.n,repeated*n,id)
 assert.ok(!await p.isVisible('#note'))
}
async function water(){
 const h=p.locator('#hint')
 await begin()
 for(let i=0;i<repeated;i++){
  await until(i*4070);await job('cup')
  await move(166,206);await p.mouse.down()
  await move(99,361,14);await h.filter({hasText:'倒水'}).waitFor()
  await wait(170)
  await p.keyboard.down('Space')
  await h.filter({hasText:'停水'}).waitFor({timeout:1200})
  await wait(131)
  await p.keyboard.up('Space')
  await h.filter({hasText:'停水'}).waitFor({state:'hidden',timeout:1500})
  await wait(240)
  await p.keyboard.press('Escape');await p.mouse.up()
  await wait(115)
 }
 if(!sample)await until(31350)
 await finish()
 assert.equal(row.inputs.release?.n,repeated)
 assert.ok(row.trace.events.filter(e=>e.kind==='release').every(e=>e.hint&&!e.hint.includes('停水'))) 
}
async function cart(){
 await p.waitForSelector('#sunGo')
 await begin();await p.click('#sunGo');await p.waitForSelector('#sunWalk')
 for(let i=0;i<repeated;i++){
   await until(1520+i*4190)
   if(i>=3)await p.click('#sunSlots button:nth-child('+(1+i%3)+')')
   await p.click('#sunShutter')
   await p.waitForFunction(()=>document.querySelector('#sunWalk').dataset.shot==='yes')
   await p.locator('#sunHint').filter({hasText:'已拍下'}).waitFor({timeout:2700})
   await move(610,360)
   await p.mouse.down();await job('orbit')
   await move(i%2===0?733:487,360,27);await p.mouse.up()
   await p.mouse.wheel(0,i%2===0?60:-60)
   await wait(320)
 }
 if(!sample)await until(32300)
 await finish()
 assert.equal(row.inputs.photo?.n,repeated)
 assert.equal(row.trace.events.filter(e=>e.kind==='photo'&&e.confirmed>0&&e.indicated>0).length,repeated)
 assert.equal(await p.locator('#sunSlots img:not([hidden])').count(),Math.min(repeated,3))
 if(!sample)assert.ok(row.trace.labels.some(a=>a[1].includes('满载')))
}
async function service(){
 await begin()
 await p.click('#attention')
 const bell=p.locator('#dinnerBell'),places=p.locator('#moonTable .place')
 await bell.waitFor()
 assert.equal(await bell.getAttribute('aria-pressed'),'false')
 for(let j=0;j<7;j++){
   await until(1475+j*1980)
   await bell.click()
   assert.equal(await bell.getAttribute('aria-pressed'),String(!(j%2)))
   await wait(365)
   const plate=places.nth(j%6)
   await plate.click()
   assert.equal(await plate.getAttribute('aria-pressed'),'true')
 }
 await p.waitForSelector('#dinnerBell:disabled',{timeout:18500})
 assert.equal(await bell.getAttribute('aria-pressed'),'false')
 assert.equal(await p.locator('#dinnerBell i.ready').count(),7)
 await label('offered')
 await p.locator('#attention').filter({hasText:'座位'}).waitFor({timeout:12000})
 await label('receive')
 await until(32150)
 await finish()
 const e=row.trace.events
 assert.deepEqual(e.filter(x=>x.kind==='ring').map(x=>x.pressed),['true','false','true','false','true','false','true'])
 assert.deepEqual(e.filter(x=>x.kind==='plate').map(x=>x.place),['farmer','artisan','bun','braids','driver','child','farmer'])
}
async function supper(){
 await begin()
 await p.click('#attention')
 await wait(1840)
 await label('gift')
 await move(669,400)
 const h=p.locator('#hint')
 await h.filter({hasText:/接礼|蓝边小碟/}).waitFor({timeout:2000})
 await wait(sample?200:5050)
 await p.mouse.click(...scale(669,400))
 await label('took')
 await move(68,229)
 await p.waitForSelector('#epilogue',{timeout:31000})
 row.title=await p.innerText('#epilogue strong')
 await label('end')
 await until(32200)
 await finish()
 assert.equal(row.title,'灯火过桥')
}
try{
 await setup()
 await service()
 await picture('finish')
 if(await p.isVisible('#sunPause'))await p.click('#sunPause')
 else await p.click('#pause')
 row.finish=await checkpoint()
 row.steps=row.finish.tick-row.start.tick
 if(name==='service')assert.ok(row.finish.plates===6&&row.finish.offering==='trip'&&row.finish.taken<0)
 if(name==='supper')assert.ok(row.finish.taken>=0&&row.finish.seated)
 if(name==='cart')assert.ok(row.finish.trip>0)
 if(!sample)assert.ok(row.steps>=590)
 row.complete=true
}catch(e){
 row.failure=e.stack.slice(0,900);console.error(e.message,row.errors)
 console.log(await p.locator('body').innerText({timeout:1000}).then(s=>s.slice(-215)).catch(()=>''))
 await picture('error').catch(()=>{})
 process.exitCode=1
}finally{
 row.ended=new Date().toISOString()
 save();await browser.close()
}

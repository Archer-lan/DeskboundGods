import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Threshold')
const file=resolve(root,process.argv[2]||'../Lacquer/game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=sha(file).slice(0,10),record=process.argv.includes('--trace')
const folder=join(root,'opening-tests',id)
mkdirSync(folder,{recursive:true})
const runs=Number(process.argv[3])||12,mode=process.argv[4]||'plain'
const log={game:sha(file),script:sha('firstframe.mjs'),mode,runs,record,tests:[],errors:[],complete:false}
const round=n=>Math.round(n*10)/10
const save=()=>writeFileSync(join(folder,mode+'.json'),JSON.stringify(log,null,1))
for(let i=0;i<runs;i++){
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync']})
 try{
  const fhd=i%4<2,button=i%2===0?'whole':'begin'
  const p=await b.newPage({viewport:fhd?{width:1920,height:1080}:{width:1280,height:720},offline:true})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
  await p.addInitScript(()=>{
   const results=window.localTrace={frames:[],loaf:[],clicks:[],visibility:[]}
   document.addEventListener('visibilitychange',()=>results.visibility.push(document.visibilityState))
   addEventListener('click',e=>{if(e.isTrusted)results.clicks.push([performance.now(),e.target.closest('button')?.id])},true)
   if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
    new PerformanceObserver(list=>{for(const row of list.getEntries())results.loaf.push([row.startTime,row.duration,row.blockingDuration,row.renderStart,row.scripts.map(s=>[s.sourceFunctionName,s.duration])])}).observe({type:'long-animation-frame'})
   }
   const gl=WebGL2RenderingContext.prototype,old=gl.clear,raf=window.requestAnimationFrame.bind(window)
   let count=0
   gl.clear=function(...args){if(this.canvas.id==='desk')count++;return old.apply(this,args)}
   window.requestAnimationFrame=cb=>raf(t=>{
    const start=performance.now(),k=count
    try{return cb(t)}finally{if(count>k)results.frames.push([t,start,performance.now()])}
   })
  })
  await p.goto(pathToFileURL(file).href)
  await p.waitForSelector('#'+button,{timeout:20000})
  const dev=await p.context().newCDPSession(p),threads={},events=[],marks=[]
  const done=new Promise(ok=>dev.on('Tracing.tracingComplete',ok))
  if(record){
    dev.on('Tracing.dataCollected',({value})=>{for(const r of value){
      if(r.name==='thread_name')threads[r.tid]=r.args.name
      if(r.name==='startHere')marks.push(r.ts)
      if(r.dur>6000)events.push(r)
    }})
    await dev.send('Tracing.start',{categories:'gpu,devtools.timeline,blink.user_timing,v8,cc,blink,renderer.scheduler,toplevel,disabled-by-default-gpu.service',options:'record-continuously'})
  }
  const start=await p.evaluate(()=>performance.mark('startHere').startTime)
  if(i%8>=4)await p.waitForTimeout(1100)
  await p.click('#'+button,{timeout:2600})
  await p.waitForTimeout(1350)
  const t=await p.evaluate(()=>({...localTrace,start:performance.getEntriesByName('desk-start')[0]?.startTime,ready:performance.getEntriesByName('desk-ready')[0]?.startTime}))
  assert.equal(t.clicks.length,1);assert.equal(t.clicks[0][1],button);assert.ok(t.start>=t.ready);assert.deepEqual(t.visibility,[])
  const f=t.frames,click=t.clicks[0][0]
  let k=f.findIndex(e=>e[1]>=click);assert.ok(k>=1)
  const rows=f.slice(k).map(([ts,a,d],ix)=>{let [before,s,e]=f[ix+k-1];return [round(ts-click),round(ts-before),round(d-e),round(d-a),round(a-e)]})
  const largest=col=>rows.reduce((m,r)=>r[col]>m[col]?r:m,rows[0])
  const test={i,fhd,button,ready:t.ready,sinceReady:round(click-t.ready),toStart:round(t.start-click),first:round(f[k][2]-click),n:rows.length,max:largest(1),post:largest(2),over50:rows.filter(r=>r[1]>50||r[2]>50),loaf:t.loaf.filter(r=>r[0]+r[1]>=click).map(([at,...rest])=>[round(at-click),...rest]),head:rows.slice(0,20)}
  if(record){
    await dev.send('Tracing.end');await done
    assert.ok(marks.length)
    const base=marks[0]/1000-start+click
    test.trace=events.filter(e=>e.ts/1000+e.dur/1000>base-10).map(r=>[round(r.ts/1000-base),round(r.dur/1000),r.name,threads[r.tid],JSON.stringify(r.args).slice(0,120)])
  }
  assert.ok(rows.length>=25)
  log.tests.push(test);save()
  console.log(i,fhd?1080:720,button,test.first,test.max,test.loaf.length)
 }finally{await b.close()}
}
assert.deepEqual(log.errors,[])
log.complete=true;save()
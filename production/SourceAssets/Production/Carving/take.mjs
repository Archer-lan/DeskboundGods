import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {once} from 'node:events'
import {spawn,execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
async function go(job){
  const exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
  const browser=await chromium.launch({headless:true,executablePath:exe,args:['--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--disable-sync','--disable-background-timer-throttling']})
  try{await job(null,browser)}finally{await browser.close()}
}
const out=new URL('../../../Builds/Production/Carving/',import.meta.url)
const deliver=new URL(process.argv.includes('--compare')?'test-output/':'.',process.argv.includes('--compare')?import.meta.url:out)
mkdirSync(deliver,{recursive:true})
mkdirSync(new URL('test-output/',import.meta.url),{recursive:true})
const file=new URL('../../神明的桌面-空碟-RC30.html',out)
const isWater=process.argv.includes('--water'),name=isWater?'Wheat':'Lanterns'
const movie=fileURLToPath(new URL(name+'.mp4',deliver))
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const report={sha256:digest(file),mixScript:digest(new URL('./mix.inc',import.meta.url)),script:digest(new URL(import.meta.url)),method:'Real-time real-clock lab file, recording graph routed to a 48 kHz software sink. Game assets and events unchanged. This captures its pre-device mix, not actual speaker playback. Every second browser compositor frame is sampled (JPEG 92, deferred decoding) and resampled to 60 Hz. The game compressor was also connected to a read-only PCM tap. Route played under controlled clock, game paused, same save reopened in the same lab session, with manual stepping disabled before real-time capture. No microphone or operating system mixer.',errors:[],timeline:[],complete:false}
const probe=process.argv.includes('--probe')
const frames=[]
let track,start,end,firstSound
await go(async(_,browser)=>{
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
  // Play through the build, pause and reopen in the same session without manual stepping.
  process.env.GRAYBOX_RESULTS=fileURLToPath(new URL('test-output/',import.meta.url))
  const {tickTo,road,aim,bridge,field}=await import('../../../Game/Prayer/tests/play.mjs')
  const {tap,farming}=await import('../../../Game/Prayer/tests/meal.mjs')
  await p.goto(file.href+'?lab=1&manual=1&shadows&intro')
  await p.click('#whole',{timeout:24000})
  if(isWater){
    await farming(p);await tickTo(p,7920)
  }else{
    await bridge(p);await tickTo(p,2400);await aim(p,road);await tickTo(p,4200);await aim(p,field);await tickTo(p,7580)
  }
  const night=await tap(p,'switch')
  const expected=night.tick+895
  let s=await tickTo(p,expected-12)
  assert.ok(s.night.invited>0)
  for(let j=0;j<22&&s.night.served<0;j++)s=await tickTo(p,s.tick+8)
  assert.ok(s.night.served>=0&&s.night.taken<0)
  const gift=await p.evaluate(()=>__desk.anchors().gift)
  await p.click('#pause');await p.waitForTimeout(220)
  const readSave=()=>p.evaluate(()=>{
    const key=Object.keys(sessionStorage).find(k=>k.startsWith('DeskboundGods:')&&k.endsWith('/lab'))
    const data=JSON.parse(sessionStorage.getItem(key)),s=data.snapshot,n=s.night
    return {tick:s.tick,story:n.story,taken:n.taken,served:n.served,rx:n.review,total:n.reviewLength,stock:s.stock,food:n.plates.map(x=>x.id),gift:n.gift.id,takes:s.log.filter(x=>x.kind==='take').length,ends:s.log.filter(x=>x.kind==='reviewEnd').length,zoom:data.camera.frame.zoom}
  })
  report.start=await readSave()
  console.log('prepared',report.start,gift)
  await p.addInitScript({path:fileURLToPath(new URL('./mix.inc',import.meta.url))})
  await p.evaluate(()=>history.replaceState(null,'',location.pathname+'?lab=1&shadows&intro&score'))
  await p.reload()
  await p.waitForSelector('#resume',{timeout:19000})
  assert.ok(await p.evaluate(()=>window.__desk&&!window.__desk.info().manual))
  console.log('restored')

  const cdp=await p.context().newCDPSession(p)
  cdp.on('Page.screencastFrame',packet=>{
    cdp.send('Page.screencastFrameAck',{sessionId:packet.sessionId}).catch(()=>{})
    const at=packet.metadata.timestamp*1000
    if(!Number.isFinite(at)||at<start-200)return
    frames.push({at,data:packet.data})
  })
  const log=(name,more={})=>report.timeline.push({name,ms:Date.now()-start,...more})
  const wait=n=>p.waitForTimeout(n)
  await wait(240);await p.click('#resume');await p.mouse.move(82,423)
  await wait(850);await p.waitForFunction(()=>typeof window.finishTrack==='function',null,{timeout:5500})
  start=Date.now()
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1280,maxHeight:720,everyNthFrame:2})
  await wait(760);await p.mouse.move(gift.x,gift.y,{steps:7});await wait(410)
  await p.mouse.click(gift.x,gift.y);log('take')
  await p.mouse.move(80,351,{steps:9})
  if(probe){
    await wait(2100);await p.click('#pause')
    const q=await readSave();console.log(q);assert.equal(q.takes,1)
    await p.close();return
  }
  await p.waitForFunction(()=>!document.getElementById('epilogue').hidden,null,{timeout:34000})
  log('seat');await wait(2570)
  log('pause');await p.click('#pause');await wait(560);await p.click('#turnPages')
  await wait(1050);await p.click('[data-leaf=carving]');await p.mouse.move(130,440);log('page')
  await wait(2440)
  await p.click('#historyLive');log('resume');await p.mouse.move(103,437)
  await wait(10460)
  log('table')

  end=Date.now()
  await cdp.send('Page.stopScreencast')
  await wait(500)
  const raw=await p.evaluate(()=>window.finishTrack())
  const {encoded,...timing}=raw
  report.audio=timing
  if(timing.timestampDiscontinuities||timing.counter.errors||Math.abs(timing.driftMs)>=65)writeFileSync(new URL('test-output/timing-'+Date.now()+'.json',import.meta.url),JSON.stringify(report,null,2))
  assert.equal(timing.sink,'none')
  assert.equal(timing.counter.checked,timing.blocks*4096)
  assert.equal(timing.counter.errors,0)
  // Chromium can publish a stale currentFrame even while its graph advances.
  // Retain the raw anomalies. Require exact graph sample sequence, exact
  // endpoints and recovery, and reject repeated non-silent stereo quanta.
  assert.equal(timing.end-timing.first,timing.counter.checked)
  assert.equal(timing.counter.stampLast,0)
  assert.ok(timing.counter.stampMax<=256)
  const bytes=Buffer.from(encoded,'base64')
  assert.equal(bytes.length,timing.counter.checked*8)
  const samples=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
  let duplicate=0,loudest=0,active=0
  for(let i=0;i<samples.length;i+=256){
    let same=i>0,peak=0
    for(let j=i;j<i+256;j++){
      peak=Math.max(peak,Math.abs(samples[j]))
      if(same&&samples[j]!==samples[j-256])same=false
    }
    if(peak>.00001){active++;if(same)duplicate++}
    loudest=Math.max(loudest,peak)
  }
  timing.stereo={active,duplicate,loudest,quantum:128,total:samples.length/256}
  assert.ok(active>0&&loudest<1&&Number.isFinite(loudest))
  assert.equal(duplicate,0)
  assert.ok(timing.details.every(([a,b])=>Math.abs(a-b)<=384&&(a-b)%128===0))
  assert.ok(Math.abs(timing.driftMs)<65,JSON.stringify(timing))
  console.log('Mix',timing)
  if(probe){assert.ok(timing.blocks>40);await p.close();return}
  track=bytes;firstSound=raw.at;report.sampleRate=raw.sampleRate
  const stamp=name=>report.timeline.find(x=>x.name===name).ms
  const ms=i=>firstSound-start+i*1000/report.sampleRate
  for(const [a,b] of timing.counter.silent){
    assert.ok(ms(a)>stamp('pause')-150 && ms(b)<stamp('resume')+240,'Missing channels outside journal')
    assert.ok(samples.subarray(2*a,2*b).every(x=>x===0))
  }
  await p.click('#pause')
  const state=await readSave()
  assert.equal(state.takes,1);assert.equal(state.ends,1);assert.equal(state.rx,-1)
  assert.deepEqual(state.food,report.start.food);assert.equal(state.gift,report.start.gift)
  assert.ok(state.zoom>=30)
  report.state=state
  await p.close()
})
if(probe)process.exit(0)
frames.sort((a,b)=>a.at-b.at)
const span=end-start,rate=60,total=Math.floor(rate*span/1000)
const intervals=frames.slice(1).map((f,i)=>f.at-frames[i].at).sort((a,b)=>a-b)
report.capture={frames:frames.length,ms:span,longest:intervals.at(-1),p95:intervals[Math.floor(.95*intervals.length)],offset:firstSound-start,trackBytes:track.length,rate,total}
report.capture.gaps=frames.slice(1).flatMap((f,i)=>f.at-frames[i].at>60?[{startMs:Math.round(frames[i].at-start),gap:Math.round(f.at-frames[i].at)}]:[])
console.log(report.capture)
assert.ok(frames.length>span*.022&&track.length>20000&&report.errors.length===0)
mkdirSync(new URL('test-output/',import.meta.url),{recursive:true})
const temp=fileURLToPath(new URL('test-output/'+name+'.f32',import.meta.url))
writeFileSync(temp,track)
assert.ok(track.length/(report.sampleRate*8)*1000>span-(firstSound-start))
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(rate),'-vcodec','mjpeg','-i','pipe:0',
 '-f','f32le','-ac','2','-ar',String(report.sampleRate),'-i',temp,'-filter_complex','[1:a]adelay='+Math.max(0,firstSound-start)+':all=1,afade=t=out:st='+(span/1000-.64)+':d=0.60[a]',
 '-map','0:v','-map','[a]','-t',String(span/1000),'-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-color_range','tv','-colorspace','bt709','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',movie],{windowsHide:true,stdio:['pipe','ignore','inherit']})
const done=once(ff,'close')

let pos=0
for(let k=0;k<total;k++){
  const at=start+k*1000/rate
  while(pos<frames.length-1&&frames[pos+1].at<=at)pos++
  if(typeof frames[pos].data==='string')frames[pos].data=Buffer.from(frames[pos].data,'base64')
  if(!ff.stdin.write(frames[pos].data))await once(ff.stdin,'drain')
}
ff.stdin.end()
assert.equal((await done)[0],0)
report.streams=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_entries','stream=codec_name,width,height,nb_frames,duration',movie],{windowsHide:true})).streams
execFileSync('ffmpeg',['-v','error','-xerror','-i',movie,'-f','null','-'],{windowsHide:true})
assert.equal(report.streams[0].nb_frames,total.toString())
assert.equal(report.streams[1].codec_name,'aac')
assert.ok(Math.abs(+report.streams[0].duration-Number(report.streams[1].duration))<.09)
report.video=digest(movie);report.complete=true
writeFileSync(new URL(name+'.json',deliver),JSON.stringify(report,null,2))
console.log(report.video,report.state)

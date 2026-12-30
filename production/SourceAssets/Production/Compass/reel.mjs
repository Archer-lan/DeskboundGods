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
const out=new URL('../../../Builds/Production/Compass/',import.meta.url)
const deliver=new URL(process.argv.includes('--compare')?'test-output/':'.',process.argv.includes('--compare')?import.meta.url:out)
mkdirSync(deliver,{recursive:true})
mkdirSync(new URL('test-output/',import.meta.url),{recursive:true})
const file=new URL('../../神明的桌面-空碟-RC19.html',out)
const movie=fileURLToPath(new URL('VillageDay.mp4',deliver))
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const report={sha256:digest(file),mixScript:digest(new URL('mix.inc',import.meta.url)),script:digest(new URL(import.meta.url)),method:'Real-time ordinary file, recording graph routed to a 48 kHz software sink. Game assets and events unchanged. This captures its pre-device mix, not actual speaker playback. Every fourth browser compositor frame is sampled (JPEG 92, deferred decoding) and resampled to 60 Hz. The game compressor was also connected to a read-only PCM tap. No microphone, operating system mixer or game test API.',errors:[],timeline:[],complete:false}
const probe=process.argv.includes('--probe')
const frames=[]
let track,start,end,firstSound
await go(async(_,browser)=>{
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
  await p.addInitScript({path:fileURLToPath(new URL('mix.inc',import.meta.url))})
  await p.goto(file.href)
  await p.waitForSelector('#begin',{timeout:30000})
  assert.ok(await p.evaluate(()=>!window.__desk&&!location.search))
  const cdp=await p.context().newCDPSession(p)
  cdp.on('Page.screencastFrame',packet=>{
    cdp.send('Page.screencastFrameAck',{sessionId:packet.sessionId}).catch(()=>{})
    const at=packet.metadata.timestamp*1000
    if(!Number.isFinite(at)||at<start-200)return
    frames.push({at,data:packet.data})
  })
  const log=(name,more={})=>report.timeline.push({name,ms:Date.now()-start,...more})
  const wait=n=>p.waitForTimeout(n)
  const sweep=async(a,b,n,duration)=>{
    const t=Date.now()
    for(let i=1;i<=n;i++){
      const u=i/n,v=u*u*(3-2*u)
      await p.mouse.move(a[0]+v*(b[0]-a[0]),a[1]+v*(b[1]-a[1])-Math.sin(Math.PI*v)*72)
      const delay=t+duration*u-Date.now()
      if(delay>0)await wait(delay)
    }
  }
  await wait(900)
  start=Date.now()
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1280,maxHeight:720,everyNthFrame:4})
  await wait(1240)
  await p.click('#whole');log('table');await p.mouse.move(93,403);await wait(1790)
  if(!probe){
    await p.click('#atlas');log('overhead');await p.mouse.move(88,347);await wait(3670)
    const sweepTable=async(x,dx,duration)=>{
       await p.mouse.move(x,351);await p.mouse.down({button:'right'})
       const start=Date.now()
       for(let i=1;i<=112;i++){
          const u=i/112
          await p.mouse.move(x-dx*(u*u*(3-2*u)),351)
          const rest=start+u*duration-Date.now()
          if(rest>0)await wait(rest)
       }
       await p.mouse.up({button:'right'})
    }
    await sweepTable(1120,947,2930);log('reverse');await wait(2090)
    log('rail');await p.keyboard.press('Home');await wait(3430)
    const click=async(x,y,name,re)=>{
      await p.mouse.move(x,y,{steps:13});await wait(520)
      assert.match(await p.innerText('#hint'),re)
      await p.mouse.click(x,y);log(name);await p.mouse.move(94,410);await wait(400)
    }
    await click(306,199,'mill',/风车/);await wait(3250)
    await click(125,499,'book',/蘑菇绘本/);await wait(4150)
    await p.mouse.move(1129,166);await wait(520)
    assert.match(await p.innerText('#hint'),/饼干/)
    await p.mouse.down();log('first grab')
    await sweep([1129,166],[564,456],55,1110);await wait(340)
    const hint=await p.innerText('#hint')
    assert.match(hint,/放到碟里/)
    await p.mouse.up();log('place on dish',{hint});await p.mouse.move(107,405)
    await p.waitForFunction(()=>!document.querySelector('#attention').hidden&&document.querySelector('#attention').innerText.includes('走近看看'),null,{timeout:3700})
    await wait(280);await p.click('#attention');await p.mouse.move(117,184)
    await p.waitForFunction(()=>document.querySelector('#chapterNote').innerText.includes('正好够六个人分'),null,{timeout:11000});log('meal')
    await wait(2150);await p.keyboard.press('Home');await wait(1700)
    await click(306,199,'mill again',/风车/);await wait(3000)
    await click(1196,325,'bell',/花铃/);await wait(3600)
    await p.mouse.move(846,171,{steps:13});await wait(480);await p.mouse.click(846,171);log('dusk')
    await p.mouse.move(104,427);await wait(830);await p.keyboard.press('v');await wait(4200);await p.keyboard.press('Home');await wait(1390)
    await p.mouse.click(846,171);log('sunrise');await p.mouse.move(104,427);await wait(1300)
    await p.mouse.move(530,341)
    for(let i=0;i<7;i++){await p.mouse.wheel(0,-120);await wait(165)}
    log('workshop');await p.mouse.move(110,400);await wait(4300)
  }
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
  await p.click('#pause')
  const state=await p.evaluate(()=>{
    const key=Object.keys(sessionStorage).find(k=>k.startsWith('DeskboundGods:')&&k.endsWith('/game'))
    const data=JSON.parse(sessionStorage.getItem(key)),s=data.snapshot
    return {life:s.life,water:s.water.plots[s.life.target].water,cap:s.water.capLeft,growth:s.water.plots[s.life.target].growth,cup:s.water.cupLeft,drips:s.water.drops.length,held:s.water.held,tick:s.tick,eaten:s.eaten,pieces:s.pieces,aid:s.aid,stock:s.stock,events:s.log.filter(e=>['feed','pickup','collect','eat','thanks'].includes(e.kind)),zoom:data.camera.frame.zoom,bridge:s.bridge.cart,lamps:s.lamps.length,received:s.log.filter(e=>e.kind==='deliver').length}
  })
  assert.equal(state.eaten,6);assert.equal(state.pieces,1);assert.equal(state.aid,0)
  assert.equal(state.events.filter(e=>e.kind==='pickup').length,1)
  assert.equal(state.events.filter(e=>e.kind==='collect').length,1)
  console.log(state);assert.ok(state.water===64000&&state.growth>0&&state.cap===0&&state.cup===192000&&!state.held&&state.drips===0&&state.zoom<20)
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
const temp=fileURLToPath(new URL('test-output/game-mix.f32',import.meta.url))
writeFileSync(temp,track)
assert.ok(track.length/(report.sampleRate*8)*1000>span-(firstSound-start))
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(rate),'-vcodec','mjpeg','-i','pipe:0',
 '-f','f32le','-ac','2','-ar',String(report.sampleRate),'-i',temp,'-filter_complex','[1:a]adelay='+Math.max(0,firstSound-start)+':all=1,afade=t=out:st='+(span/1000-.64)+':d=0.60[a]',
 '-map','0:v','-map','[a]','-t',String(span/1000),'-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',movie],{windowsHide:true,stdio:['pipe','ignore','inherit']})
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
writeFileSync(new URL('reel.json',deliver),JSON.stringify(report,null,2))
console.log(report.video,report.state)

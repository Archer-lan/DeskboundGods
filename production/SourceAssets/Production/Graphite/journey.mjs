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
const out=new URL('../../../Builds/Production/Graphite/',import.meta.url)
const deliver=new URL(process.argv.includes('--compare')?'test-output/':'.',process.argv.includes('--compare')?import.meta.url:out)
mkdirSync(deliver,{recursive:true})
mkdirSync(new URL('test-output/',import.meta.url),{recursive:true})
const file=new URL('../../神明的桌面-空碟-RC34.html',out)
const name='Starbridge'
const movie=fileURLToPath(new URL(name+'.mp4',deliver))
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const report={sha256:digest(file),mixScript:digest(new URL('./mix.inc',import.meta.url)),script:digest(new URL(import.meta.url)),method:'Unmodified ordinary game entry, no query flags, recording graph routed to a 48 kHz software sink. Game assets and events unchanged. This captures its pre-device mix, not actual speaker playback. Every second browser compositor frame is sampled (JPEG 92, deferred decoding) and resampled to 60 Hz. The game compressor was also connected to a read-only PCM tap. Browser input at real speed after choosing the full desk. No microphone or operating system mixer.',errors:[],timeline:[],complete:false}
const probe=process.argv.includes('--probe')
const frames=[]
let track,start,end,firstSound
await go(async(_,browser)=>{
  const p=await browser.newPage({viewport:{width:1280,height:720},offline:true})
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
  await p.addInitScript({path:fileURLToPath(new URL('./mix.inc',import.meta.url))})
  await p.goto(file.href)
  await p.waitForSelector('#whole',{timeout:22000})
  assert.ok(await p.evaluate(()=>!location.search&&!window.__desk))
  p.setDefaultTimeout(3200)
  const cdp=await p.context().newCDPSession(p)
  cdp.on('Page.screencastFrame',packet=>{
    cdp.send('Page.screencastFrameAck',{sessionId:packet.sessionId}).catch(()=>{})
    const at=packet.metadata.timestamp*1000
    if(!Number.isFinite(at)||at<start-200)return
    frames.push({at,data:packet.data})
  })
  const log=(name,more={})=>report.timeline.push({name,ms:Date.now()-start,...more})
  const wait=n=>p.waitForTimeout(n)
  await p.click('#whole')
  await p.mouse.move(80,375)
  await p.waitForFunction(()=>typeof window.finishTrack==='function',null,{timeout:5500})
  await wait(3140)
  start=Date.now()
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1280,maxHeight:720,everyNthFrame:2})
  await wait(1070)
  log('pause');await p.click('#pause')
  await wait(1270)
  log('resume');await p.click('#resume')
  await p.mouse.move(45,400)
  await wait(540)
  const scene=label=>log('step',{label})
  const hint=async s=>p.waitForFunction(s=>!document.getElementById('hint').hidden&&document.getElementById('hint').innerText.includes(s),s)
  const glide=async(x,y,n)=>p.mouse.move(x,y,{steps:n})
  const home=async()=>{await p.keyboard.press('Home');await p.mouse.move(58,384);await wait(1370)}
  scene('笔尖的星座')
  await p.mouse.move(792,601);await hint('黄铅笔');await wait(720)
  await p.mouse.wheel(0,-735);await wait(1390)
  await p.mouse.move(59,377);await wait(1340)
  await home()
  scene('转动笔身')
  await p.mouse.click(792,601);await hint('拿起');await wait(780)
  await glide(810,377,79)
  await wait(640)
  await p.keyboard.press('e');await hint('对岸没搭稳');await wait(1680)
  scene('少搭了一头')
  await p.mouse.click(810,377);await wait(1120)
  scene('水里的星星')
  await p.mouse.wheel(0,-669);await wait(1220)
  await p.mouse.move(61,386);await wait(1940)
  await home()
  scene('捞起来')
  await p.mouse.move(808,399);await hint('黄铅笔')
  await p.mouse.click(808,399);await hint('拿起');await wait(980)
  await glide(846,364,29);await wait(950)
  await glide(831,378,24);await hint('两端稳了')
  scene('两端稳了')
  await wait(1410);await p.mouse.click(831,378);await wait(1310)
  scene('新桥')
  await p.mouse.move(834,359);await p.mouse.wheel(0,-605);await wait(1360)
  await p.mouse.move(62,385);await wait(1510)
  await p.mouse.move(475,331);await p.mouse.down({button:'right'});await glide(629,376,78);await p.mouse.up({button:'right'})
  await p.mouse.move(65,388);await wait(1920)
  await home();await wait(720)
  console.log('bridge',report.timeline)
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
  report.cleanEntry=await p.evaluate(()=>!window.__desk&&!location.search&&!document.querySelector('#desk').hasAttribute('data-lift'))
  assert.ok(report.cleanEntry)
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
 '-f','f32le','-ac','2','-ar',String(report.sampleRate),'-i',temp,'-filter_complex','[1:a]atrim=start_sample='+Math.max(0,start-firstSound)*48+',asetpts=PTS-STARTPTS,adelay='+Math.max(0,firstSound-start)+':all=1,afade=t=out:st='+(span/1000-.64)+':d=0.60[a]',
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

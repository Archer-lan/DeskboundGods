import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/FirstBell'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=root
mkdirSync(folder,{recursive:true})
const {aim:lightRoad}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('arrival.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'Arrival.json'),JSON.stringify(log,null,2))
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const {bridge,tickTo}=await import('../../../Game/Prayer/tests/play.mjs')
const movie=join(root,'Arrival.mp4')
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
log.method='Uncut silent game canvas, normal visit controls and real train simulation. Manual clock at 20 ticks per second, three samples per tick.'
let ff,done
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:32000})
 await p.click('#whole');await tickTo(p,525)
 const runTo=t=>p.evaluate(t=>{let n=t-__desk.snapshot().s.tick;while(n>0){__desk.advance(Math.min(n,2));n-=2}},t)
 await p.keyboard.press('v');await runTo(599)
 const point=await p.evaluate(()=>__desk.screen({x:11.247,z:-9.938},1.18))
 await p.mouse.move(point.x,point.y);await p.waitForTimeout(210);await runTo(601)
 console.log(point,await p.evaluate(()=>__desk.snapshot().camera))
 assert.equal(await p.textContent('#edgeTip'),'小站长 · 走近看')
 const before=await p.evaluate(()=>__desk.snapshot().inputs.length)
 const sections=[['call',602,949]]
 // Suppress competing animation frames only while sampling at 60 fps.
 await p.evaluate(()=>new Promise(done=>{
  const draw=window.requestAnimationFrame
  window.requestAnimationFrame=()=>0
  draw.call(window,()=>done())
 }))
 ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','pipe:0','-an','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-color_range','tv','-colorspace','bt709','-c:v','libx264','-crf','16','-preset','veryfast','-movflags','+faststart',movie],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 done=once(ff,'close')
 let count=0
 for(const [leg,from,to] of sections){
    const trace=[],q=log.cases[leg]={from,to,frame:count,trace}
    await tickTo(p,from-1)
    for(let i=from;i<=to;i++){
      if(i===613||i===814){
        if(i===814){
         const pt=await p.evaluate(()=>__desk.screen({x:11.247,z:-9.938},1.18))
         await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(215)
         assert.ok(pt.x>0&&pt.y>0)
        }
        await p.mouse.down();await p.mouse.up()
        await p.mouse.move(79,370)
        await p.evaluate(()=>__desk.advance(0))
      }
      const row=await p.evaluate(()=>{
        __desk.advance(1)
        const {s,camera,inputs}=__desk.snapshot()
        const photos=[0,1/3,2/3].map(t=>{
          __desk.subframe(t)
          return document.querySelector('canvas#desk').toDataURL('image/jpeg',.96).split(',')[1]
        })
        return {data:[s.tick,camera.zoom,camera.yaw,inputs.length],photos}
      })
      assert.equal(row.data[0],i)
      if(i===615||i===818)assert.equal(await p.innerText('#edgeName'),'小站长')
      trace.push(row.data)
      for(const code of row.photos){
         const bytes=Buffer.from(code,'base64')
         assert.ok(bytes.length>35000&&bytes[0]===255&&bytes[1]===216,'draw buffer')
         if(!ff.stdin.write(bytes))await once(ff.stdin,'drain')
         if(count%3===0&&[651,673,761,821,848,918].includes(i)){
           const name='arrival-'+i+'.jpg',path=join(root,name)
           writeFileSync(path,bytes);log.shots[name]=sha(path)
         }
         count++
      }
    }
    assert.ok(trace.every(q=>q[3]===before))
    assert.ok(trace.slice(80).every(q=>Math.abs(q[1]-9.96)<.001))
 }
 ff.stdin.end()
 assert.equal((await done)[0],0)
 const streams=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_entries','stream=codec_name,width,height,nb_frames,duration',movie],{windowsHide:true})).streams
 execFileSync('ffmpeg',['-v','error','-xerror','-i',movie,'-f','null','-'],{windowsHide:true})
 assert.equal(streams.length,1);assert.equal(Number(streams[0].nb_frames),count)
 assert.deepEqual(log.errors,[])
 log.video=sha(movie);log.streams=streams;log.complete=true
 console.log(log.video,streams)
}finally{
 if(ff&&!ff.stdin.writableEnded)ff.stdin.end()
 write();await b.close()
}

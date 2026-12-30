import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Graphite'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=root
mkdirSync(folder,{recursive:true})
const {aim:lightRoad}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('freight.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'Freight.json'),JSON.stringify(log,null,2))
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const {bridge,tickTo}=await import('../../../Game/Prayer/tests/play.mjs')
const movie=join(root,'Freight.mp4')
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
log.method='Original canvas without DOM. Two chronological shots. 20 game ticks per second at three rendered samples each. Waiting at the tin omitted. No audio.'
let ff,done
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:32000})
 await p.click('#whole');await tickTo(p,365)
 await bridge(p);await tickTo(p,2700);await lightRoad(p)
 const pos=await p.evaluate(()=>__desk.screen({x:5.06,z:.46},.3))
 await p.mouse.move(pos.x,pos.y);await p.mouse.wheel(0,-566)
 await p.waitForTimeout(766);await tickTo(p,2748)
 await p.mouse.move(58,186)
 const sections=[['out',2749,2900],['back',3325,3484]]
 ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','pipe:0','-an','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-color_range','tv','-colorspace','bt709','-c:v','libx264','-crf','16','-preset','veryfast','-movflags','+faststart',movie],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 done=once(ff,'close')
 let count=0
 for(const [leg,from,to] of sections){
    const trace=[],q=log.cases[leg]={from,to,frame:count,trace}
    await tickTo(p,from-1)
    for(let i=from;i<=to;i++){
      const row=await p.evaluate(()=>{
        __desk.advance(1)
        const {s}=__desk.snapshot(),c=s.cart,r=s.runtime.route
        const photos=[0,1/3,2/3].map(t=>{
          __desk.subframe(t)
          return document.querySelector('canvas#desk').toDataURL('image/jpeg',.96).split(',')[1]
        })
        return {data:[s.tick,s.runtime.phase,c.food,c.distance-r.entry,c.distance-r.exit,c.x,c.z],photos}
      })
      assert.equal(row.data[0],i)
      trace.push(row.data)
      for(const code of row.photos){
         const bytes=Buffer.from(code,'base64')
         assert.ok(bytes.length>35000&&bytes[0]===255&&bytes[1]===216,'draw buffer')
         if(!ff.stdin.write(bytes))await once(ff.stdin,'drain')
         count++
      }
    }
    const mid=trace.filter(([t,v,n,u,w])=>v===leg&&u>.2&&w<-.2&&n===(leg==='out'?0:6))
    q.onDeck=mid.length
    assert.ok(q.onDeck>=60,'deck time')
    console.log(leg,q.onDeck,count)
 }
 ff.stdin.end()
 assert.equal((await done)[0],0)
 const end=await tickTo(p,4200);assert.equal(end.eaten,6)
 log.served=end.eaten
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

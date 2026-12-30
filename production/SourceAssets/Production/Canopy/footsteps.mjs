import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Canopy'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'footsteps',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('footsteps.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.setDefaultTimeout(6200)
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const follow=async id=>{await p.click('#pause');await p.click('[data-villager='+id+']');await step(25)}
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const movie=join(root,'Footsteps.mp4'),ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','20','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',movie],{windowsHide:true,stdio:['pipe','ignore','inherit']})
const done=once(ff,'close')
const frames=log.frames=[],marks=log.marks={}
const snapFrame=async(id,still)=>{
 const m=await p.evaluate(()=>{
   __desk.advance(1)
   const {s,camera}=__desk.snapshot(),id=camera.follow
   return [s.tick,id,camera.yaw,camera.zoom,__desk.anchors()[id],s.people[id]?.motion,document.querySelector('#watching').innerText]
 })
 assert.equal(m[1],id)
 const jpeg=await p.screenshot({type:'jpeg',quality:93})
 if(still){
    const path=join(folder,still+'.jpg')
    writeFileSync(path,jpeg)
    log.shots[still+'.jpg']=sha(path)
 }
 if(!ff.stdin.write(jpeg))await once(ff.stdin,'drain')
 frames.push(m)
}
const cue=async id=>{
 await p.mouse.move(3,717)
 marks[id]=frames.length
 console.log(id,frames.length)
}
const scene=async()=>{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:31000})
}
try{
 await scene()
 await step(240);await follow('artisan')
 await cue('artisan')
 for(let i=0;i<30;i++)await snapFrame('artisan')
 await p.mouse.move(1118,368);await p.mouse.down({button:'right'})
 for(let i=0;i<91;i++){
    await p.mouse.move(1118-947*(.5-.5*Math.cos(i/90*Math.PI)),368)
    await snapFrame('artisan')
 }
 await p.mouse.up({button:'right'})
 await p.mouse.move(2,717)
 for(let i=0;i<39;i++)await snapFrame('artisan',i===19?'workshop':null)
 await p.keyboard.press('Home');await step(60)
 await farming(p);await tickTo(p,3457)
 await follow('braids')
 await cue('braids')
 for(let i=0;i<280;i++)await snapFrame('braids',({49:'seam',72:'thread',112:'spring',193:'return',258:'roots'})[i])
 await p.goto('about:blank')
 await scene()
 await bridge(p);await tickTo(p,2400);await aim(p,road)
 await tickTo(p,2986);await follow('driver')
 await cue('driver')
 for(let i=0;i<200;i++)await snapFrame('driver',({44:'bank',106:'bridge',153:'home'})[i])
 ff.stdin.end();assert.equal((await done)[0],0)
 log.streams=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_entries','stream=codec_name,width,height,nb_frames,duration',movie],{windowsHide:true})).streams
 execFileSync('ffmpeg',['-v','error','-xerror','-i',movie,'-f','null','-'],{windowsHide:true})
 log.video=sha(movie)
 assert.equal(log.streams.length,1)
 assert.equal(Number(log.streams[0].nb_frames),640)
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 if(!ff.stdin.writableEnded)ff.stdin.end()
 writeFileSync(join(folder,'footsteps.json'),JSON.stringify(log))
 await b.close()
}
import {spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Handrail'),file=resolve(root,process.argv.includes('--old')?'../Laneway/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'butterfly',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('butterfly.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'butterfly.json'),JSON.stringify(log,null,2))
// Let the browser start normally. During capture deliver the game its own
// scheduled animation frames on a 40 ms grid. No actor or camera writes.
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',err=>log.errors.push(err.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
const wait=t=>p.waitForTimeout(t)
try{
 await p.addInitScript(()=>{
  const real=window.requestAnimationFrame.bind(window)
  let waiting=null,last=0
  window.requestAnimationFrame=fn=>real(t=>{
    if(fn.name!=='N'||!window.__desk)return fn(t)
    if(window.capturePace){waiting=fn;return}
    last=t;fn(t)
  })
  // Pointer timestamps and frames must refer to the same clock.
  for(const type of ['pointerdown','pointerup','pointermove','wheel','keydown','keyup'])
    addEventListener(type,e=>{if(window.capturePace)Object.defineProperty(e,'timeStamp',{value:last})},{capture:true})
  window.alignAfterResume=()=>{last=performance.now()}
  window.captureStep=()=>{
   if(!waiting)return false
   let f=waiting;waiting=null;last+=40;f(last);return true
  }
 })
 await p.goto(pathToFileURL(file).href+'?lab=1&shadows&intro')
 await p.waitForSelector('#whole',{timeout:25000})
 await p.waitForSelector('#boot',{state:'hidden',timeout:25000})
 await p.waitForTimeout(580)
 await p.click('#whole',{timeout:22000})
 await p.waitForSelector('#cover',{state:'hidden',timeout:5000})
 await p.waitForFunction(()=>__desk.snapshot().s.tick>210,null,{timeout:32000})
 await p.click('#pause')
 await p.evaluate(()=>window.capturePace=true)
 await p.click('[data-villager=child]')
 // The game resets its elapsed-time reference on leaving the journal.
 // Align once, discard this one partial frame, then deliver only 40 ms steps.
 await p.evaluate(()=>window.alignAfterResume())
 await p.waitForFunction(()=>window.captureStep(),null,{polling:6,timeout:4500})
 const info=()=>p.evaluate(()=>{
   const {s,camera:c,inputs,ui}=__desk.snapshot()
   const a=__desk.anchors().child
   return [s.tick,c.zoom,c.yaw,c.follow,inputs.length,s.people.child.motion,a.x,a.y,ui.lifted,!document.querySelector('#hold').hidden]
 })
 const frames=[],trace=[],begin=await info()
 const snap=async()=>{
    await p.waitForFunction(()=>window.captureStep(),null,{polling:6,timeout:4500})
    frames.push(await p.screenshot({type:'jpeg',quality:96}))
    trace.push(await info())
 }
 const at=Math.round((339-begin[0])/.8)
 const start=async()=>{
   const a=await p.evaluate(()=>{
     const a=__desk.anchors().child
     for(let y of [0,-9,19,-21,36,-37])for(let x of [0,12,-12,19,-19])
       if(__desk.pick(a.x+x,a.y+y)?.target==='child')return [a.x+x,a.y+y]
   })
   assert.ok(a)
   await p.mouse.move(...a);await p.mouse.down()
 }
 console.log('begin',begin,at)
 assert.ok(at>115&&at<190)
 for(let i=0;i<380;i++){
   if(i===0)await p.mouse.move(1078,325)
   if(i===42)await p.mouse.down({button:'right'})
   if(i>42&&i<=96){
      const f=(1-Math.cos(Math.PI*(i-42)/54))/2
      await p.mouse.move(1078-f*90/.19,325)
   }
   if(i===97)await p.mouse.up({button:'right'})
   if(i>=96&&i<120&&i%3===0){await p.mouse.wheel(0,-68);await wait(36)}
   if(i===at)await start()
   if(i===at+48){await p.mouse.up();await p.mouse.move(204,410)}
   if(i>=238&&i<262&&i%3===1){await p.mouse.wheel(0,62);await wait(36)}
   if(i===302)await p.keyboard.press('v')
   await snap()
   if([at+5,at+24,at+75,379].includes(i)){
      const f=i===at+5?'arc.jpg':i===at+24?'hands.jpg':i===379?'study.jpg':'leave.jpg'
      writeFileSync(join(folder,f),frames[i])
      log.shots[f]=sha(join(folder,f))
   }
   if(i%60===0||i===at+24)console.log('sample',i,trace.at(-1))
 }
 assert.equal(trace[at+5][9],true)
 assert.ok(trace.slice(at+10,at+48).every(t=>t[8]==='child'))
 assert.ok(trace.every((t,i)=>t[4]===begin[4]&&(i>=302||t[3]==='child')&&(!t[8]||i>=at&&i<at+48)))
 assert.ok(Math.abs(trace.at(-1)[0]-begin[0]-304)<3)
 assert.ok(trace.at(-1)[1]>40)
 const out=join(folder,'butterfly.mp4')
 const ff=spawnSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','25','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-preset','fast','-crf','16','-movflags','+faststart',out],{windowsHide:true,input:Buffer.concat(frames)})
 assert.equal(ff.status,0,ff.stderr?.toString())
 log.cases.child={frames:frames.length,video:sha(out),trace,at,begin}
 assert.deepEqual(log.errors,[])
 log.complete=true
} catch(error){await p.screenshot({path:join(folder,'failure.jpg')}).catch(()=>{});console.log(log.errors,await p.evaluate(()=>window.__desk?.snapshot().s.tick).catch(()=>null));throw error}
finally{write();await b.close()}

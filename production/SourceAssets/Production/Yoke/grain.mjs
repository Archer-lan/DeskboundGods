import {spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Yoke'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'grain',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('grain.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
// The game uses its real scheduler and its player camera. Only the time
// supplied to the scheduled callbacks is controlled for video encoding.
try{
 await p.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window)
   let queue=null,last=0
   window.requestAnimationFrame=fn=>{
      if(fn.name!=='N'||!window.__desk)return raf(fn)
      if(window.takeover){queue=fn;return 1}
      return raf(t=>{
         if(window.takeover)queue=fn
         else {last=t;fn(t)}
      })
   }
   window.advanceFrame=(delta,reset=false)=>{
      if(!queue)throw Error('game callback missing')
      const f=queue;queue=null
      if(reset)last=performance.now()
      last+=delta;f(last)
   }
   window.armed=()=>!!queue
   for(const k of ['pointerdown','pointermove','pointerup','wheel','keydown','keyup'])
     addEventListener(k,event=>{if(window.takeover)Object.defineProperty(event,'timeStamp',{value:last})},{capture:true})
 })
 await p.goto(pathToFileURL(file).href+'?lab=1&shadows&intro')
 await p.click('#whole',{timeout:30000})
 await p.waitForFunction(()=>__desk.snapshot().s.tick>=60,null,{timeout:26000})
 await bridge(p)
 await p.evaluate(()=>{window.takeover=true})
 await p.waitForFunction(()=>armed(),null,{polling:10})
 const flyTo=async goal=>{
    for(let i=0;i<120;i++){
       let {tick,paused}=await p.evaluate(t=>{
          let n=0
          for(;n<32;n++){
             const q=__desk.snapshot(),d=t-q.s.tick
             if(d<1||q.paused)return {tick:q.s.tick,paused:q.paused}
             advanceFrame(d>=2?100:50)
          }
          return {tick:__desk.snapshot().s.tick}
       },goal)
       if(paused)throw Error('game paused')
       if(tick>=goal){assert.equal(tick,goal);return}
    }
    throw Error('clock stopped')
 }
 await flyTo(2400)
 await aim(p,road)
 await flyTo(2420)
 await p.click('#pause')
 await p.click('[data-villager=driver]')
 await p.evaluate(()=>advanceFrame(17,true))
 await flyTo(2760)
 await p.mouse.move(683,384);await p.mouse.wheel(0,-530);await p.waitForTimeout(170)
 await p.mouse.move(55,435)
 await flyTo(2840)
 const trace=log.trace=[],frames=[]
 for(let n=0;n<540;n++){
    const sample=await p.evaluate(()=>{
       advanceFrame(1000/30)
       const {s,camera:c,inputs}=__desk.snapshot()
       const f=__desk.anchors().driver
       return [s.tick,s.cart.phase,s.cart.food,c.follow,c.zoom,c.yaw,inputs.length,f.x,f.y,c.focus.x,c.focus.z,document.hidden]
    })
    trace.push(sample)
    frames.push(await p.screenshot({type:'jpeg',quality:96}))
    if(n%90===0)console.log(n,sample.slice(0,4))
    let key=({13:'mill',151:'turn',352:'road',441:'home'})[n]
    if(key){
       const shot=key+'.jpg'
       writeFileSync(join(folder,shot),frames[n])
       log.shots[shot]=sha(join(folder,shot))
    }
 }
 assert.ok(trace.every((t,i)=>!t[11]&&t[3]==='driver'&&Math.abs(t[4]-3.8)<.01&&t[5]===trace[0][5]&&t[6]===trace[0][6]&&(!i||t[0]-trace[i-1][0]>=0&&t[0]-trace[i-1][0]<=1)))
 assert.ok(trace[0][1]==='load'&&trace.at(-1)[1]==='back'&&trace.at(-1)[2]===6)
 assert.ok(trace.at(-1)[0]-trace[0][0]>=359)
 const out=join(folder,'grain.mp4')
 const ff=spawnSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-preset','fast','-crf','16','-movflags','+faststart',out],{windowsHide:true,input:Buffer.concat(frames)})
 assert.equal(ff.status,0,ff.stderr?.toString())
 log.video=sha(out)
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 writeFileSync(join(folder,'grain.json'),JSON.stringify(log))
 await b.close()
}

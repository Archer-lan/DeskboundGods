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
const folder=resolve(root,'stargaze',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('stargaze.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'stargaze.json'),JSON.stringify(log,null,2))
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
 await wait(1350)
 const {x,y}=await p.evaluate(()=>__desk.anchors().switch)
 await p.mouse.click(x,y)
 await p.mouse.move(40,413)
 await wait(1960)
 const info=()=>p.evaluate(()=>{
   const {s,camera:c,inputs}=__desk.snapshot()
   const by=id=>document.getElementById(id)
   return [s.tick,c.zoom,c.yaw,c.pitch,s.on,inputs.length,+by('stitches').dataset.stars,!by('edgeRibbon').hidden?by('edgeName').textContent:'',!!by('postSeal').offsetHeight,!by('postmarks').hidden]
 })
 const begin=await info();console.log('night',begin)
 assert.ok(!begin[4])
 await p.evaluate(()=>window.capturePace=true)
 const frames=[],trace=[],snap=async()=>{
   await p.waitForFunction(()=>window.captureStep(),null,{polling:6,timeout:4500})
   frames.push(await p.screenshot({type:'jpeg',quality:96}))
   trace.push(await info())
 }
 for(let i=0;i<950;i++){
    if(i===8)await p.keyboard.press('v')
    if(i===40)await p.keyboard.press('m')
    if(i===80)await p.keyboard.press('1')
    if(i>=164&&i<=794&&(i-164)%105===0)await p.keyboard.press('ArrowRight')
    if(i===887)await p.keyboard.press('Escape')
    await snap()
    if(i%100===0)console.log(i,trace.at(-1).slice(5))
 }
 const arrival=Array.from({length:8},(_,i)=>trace.findIndex(t=>t[6]===i+1))
 assert.ok(arrival.every((v,i)=>v>80&&(i===0||v>arrival[i-1])))
 assert.equal(new Set(arrival.map(i=>trace[i][7])).size,8)
 assert.ok(trace.every(t=>t[5]===begin[5]&&!t[4]&&t[8]===(t[6]===8&&!!t[7])))
 assert.ok(trace[64][9]&&trace.at(-1)[9]&&trace.at(-1)[6]===8&&trace.at(-1)[1]>52)
 assert.ok(Math.abs(trace.at(-1)[0]-trace[0][0]-759)<3)
 const out=join(folder,'constellation.mp4')
 const ff=spawnSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','25','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-preset','fast','-crf','16','-movflags','+faststart',out],{windowsHide:true,input:Buffer.concat(frames)})
 assert.equal(ff.status,0,ff.stderr?.toString())
 log.cases.stars={frames:frames.length,video:sha(out),trace,arrival}
 for(let i of [63,...arrival.map(i=>i+12),939]){
   const k=i+'.jpg'
   writeFileSync(join(folder,k),frames[i]);log.shots[k]=sha(join(folder,k))
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
} catch(error){await p.screenshot({path:join(folder,'failure.jpg')}).catch(()=>{});console.log(log.errors,await p.evaluate(()=>window.__desk?.snapshot().s.tick).catch(()=>null));throw error}
finally{write();await b.close()}

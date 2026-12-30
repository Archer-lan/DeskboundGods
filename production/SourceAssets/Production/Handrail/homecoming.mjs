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
const folder=resolve(root,'homecoming',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('homecoming.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'homecoming.json'),JSON.stringify(log,null,2))
// Let the browser start normally. During capture deliver the game its own
// scheduled animation frames on a 32 ms grid. No actor or camera writes.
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
   let f=waiting;waiting=null;last+=32;f(last);return true
  }
 })
 await p.goto(pathToFileURL(file).href+'?lab=1&shadows&intro')
 await p.waitForSelector('#whole',{timeout:25000})
 await p.waitForSelector('#boot',{state:'hidden',timeout:25000})
 await p.waitForTimeout(580)
 await p.click('#whole',{timeout:22000})
 await p.waitForSelector('#cover',{state:'hidden',timeout:5000})
 await wait(1350)
 await p.keyboard.press('v')
 await wait(1400)
 await p.mouse.move(162,347)
 for(let k=0;k<8;k++){await p.mouse.wheel(0,-150);await wait(133)}
 await p.mouse.move(625,616)
 const info=()=>p.evaluate(()=>{
  const {s,camera:c,inputs}=__desk.snapshot()
  const note=document.getElementById('chapterNote'),cue=__desk.prayer()
  return [s.tick,c.zoom,c.yaw,c.focus.x,c.focus.z,s.replay,inputs.length,s.people.child.motion,!document.getElementById('wishStory').hidden,note.hidden?'':note.innerText,note.hidden?0:+note.style.opacity,cue.palms,cue.bow,cue.gaze]
 })
 await p.waitForSelector('#attention[data-folio="quiet"]',{timeout:77000})
 const begin=await info();console.log('begin',begin)
 assert.ok(Math.abs(begin[3]+35)<.1)
 await p.evaluate(()=>window.capturePace=true)
 const frames=[],trace=[],snap=async()=>{
   await p.waitForFunction(()=>window.captureStep(),null,{polling:6,timeout:4500})
   frames.push(await p.screenshot({type:'jpeg',quality:96}))
   trace.push(await info())
 }
 const button=await p.locator('#attention').boundingBox()
 for(let i=0;i<400;i++){
  if(i===9)await p.mouse.move(button.x+30,button.y+17)
  if(i===15)await wait(210)
  if(i===49){
    const dst=await p.locator('#wishStory .hear').boundingBox()
    assert.ok(dst)
    await p.mouse.move(dst.x+80,dst.y+15,{steps:12})
  }
  if(i===74){await p.mouse.down();await p.mouse.up();await p.mouse.move(414,63)}
  await snap()
  if(i%100===0)console.log('sample',i,trace.at(-1).slice(0,8))
 }
 assert.equal(trace[56][8],true)
 assert.ok(trace.at(-1)[6]===begin[6]+1&&trace.at(-1)[5]>begin[0])
 assert.ok(Math.abs(trace.at(-1)[1]-32)<.1)
 assert.ok(Math.abs((trace.at(-1)[0]-trace[0][0])-255)<3)
 const out=join(folder,'listen.mp4')
 const ff=spawnSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','125/4','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-preset','fast','-crf','16','-movflags','+faststart',out],{windowsHide:true,input:Buffer.concat(frames)})
 assert.equal(ff.status,0,ff.stderr?.toString())
 const lit=r=>r[9].includes('一口')&&r[10]>.75
 const key=trace.findIndex(r=>lit(r)&&r[7]==='dish'&&r[11]>.89&&r[13]>.87)
 const bow=trace.findIndex(r=>lit(r)&&r[7]==='dish'&&r[12]>.9)
 assert.ok(bow>74&&key>bow&&!trace.some(r=>lit(r)&&r[7]==='walk'))
 log.cases.listen={frames:frames.length,video:sha(out),trace,key,bow}
 for(let [k,i] of [['grace.jpg',key],['bow.jpg',bow]]){
   writeFileSync(join(folder,k),frames[i])
   log.shots[k]=sha(join(folder,k))
 }
 for(let i of [1,56,90,115,171,236,276,393]){
   const k=i+'.jpg'
   writeFileSync(join(folder,k),frames[i])
   log.shots[k]=sha(join(folder,k))
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
} catch(error){await p.screenshot({path:join(folder,'failure.jpg')}).catch(()=>{});console.log(log.errors,await p.evaluate(()=>window.__desk?.snapshot().s.tick).catch(()=>null));throw error}
finally{write();await b.close()}

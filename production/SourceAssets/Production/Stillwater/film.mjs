import {spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Stillwater'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'film',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('film.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'film.json'),JSON.stringify(log,null,2))
const run=async(w,h,mode)=>{
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:'no-preference'})
 p.on('pageerror',e=>{console.log(e.message);log.errors.push(e.message)})
 p.on('console',m=>{if(['error','warning'].includes(m.type())){console.log(m.text().slice(0,460));if(m.type()==='error')log.errors.push(m.text())}})
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const snap=async label=>{
   await p.waitForTimeout(120)
   let k=w+'-'+mode+'-'+label+'.jpg'
   await p.screenshot({path:join(folder,k),quality:95})
   log.shots[k]=sha(join(folder,k))
 }
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(mode==='low'?'&low':''))
  await p.waitForSelector('#whole',{timeout:16000})
  await p.click('#whole')
  await step(252)
  if(mode==='night'){
    const {x,y}=await p.evaluate(()=>__desk.anchors().switch)
    await p.mouse.click(x,y);await step(58)
  }
  const frames=[],trace=[]
  async function shoot(count,drive=null){
   for(let j=0;j<count;j++){
    const i=frames.length
    if(drive)await drive(j)
    const r=await p.evaluate(i=>{
      if(i%2===0)__desk.advance(1)
      __desk.subframe(i%2?.51:.01)
      const {camera:c,inputs,s}=__desk.snapshot()
      return {image:document.getElementById('desk').toDataURL('image/jpeg',.94).split(',')[1],pose:[c.yaw,c.pitch,c.zoom,c.focus.x,c.focus.z,s.tick,inputs.length,s.on]}
    },i)
    frames.push(Buffer.from(r.image,'base64'));trace.push(r.pose)
   }
  }
  await shoot(16)
  await p.keyboard.press('v')
  await shoot(56)
  const start=trace.at(-1)
  let prev=0,anchor=null
  // Eased circular movement with real right-button drags. Regrip out of shot.
  await shoot(480,async j=>{
    const u=(j+1)/480,t=360*(u-Math.sin(u*2*Math.PI)/(2*Math.PI))
    if(anchor===null||t-anchor>133){
      if(anchor!==null)await p.mouse.up({button:'right'})
      await p.mouse.move(1070,366)
      await p.mouse.down({button:'right'})
      anchor=prev
    }
    await p.mouse.move(1070-(t-anchor)/.19,366)
    prev=t
  })
  await p.mouse.up({button:'right'})
  const end=trace.at(-1)
  console.log('orbit',start,end)
  const arc=trace.slice(72)
  assert.ok(arc.every(k=>Math.abs(k[2]-start[2])<1e-5&&k[6]===0))
  assert.ok(Math.abs(end[0])<.01&&Math.abs(arc[239][0])>179.99)
  await shoot(10)
  const point=()=>p.evaluate(()=>__desk.screen({x:-25.38,z:-2.09},-9.62))
  const m=await point()
  await p.mouse.move(m.x,m.y)
  await shoot(68,async i=>{
    if(i<48&&i%2===0){
      await p.mouse.wheel(0,-45)
      await p.waitForTimeout(19)
    }
  })
  const c=await point()
  assert.ok(Math.hypot(c.x-w*.5,c.y-h*.5)<1.6)
  await p.mouse.click(c.x,c.y)
  await shoot(98)
  await shoot(62,async i=>{
    if(i<42&&i%2===0){
     await p.mouse.wheel(0,54)
     await p.waitForTimeout(19)
    }
  })
  await shoot(10)
  assert.ok(trace.at(-1)[6]===0&&Math.abs(trace.at(-1)[2]-start[2])<.5)
  const lamp=await p.evaluate(()=>__desk.anchors().switch)
  await p.mouse.click(lamp.x,lamp.y)
  await shoot(80)
  assert.equal(trace.at(-1)[7],false)
  const out=join(folder,'turn.mp4')
  const ff=spawnSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','40','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-preset','fast','-crf','16','-movflags','+faststart',out],{windowsHide:true,input:Buffer.concat(frames)})
  assert.equal(ff.status,0,ff.stderr?.toString())
  console.log('movie',frames.length,frames.length/40)
  log.cases.turn={video:sha(out),frames:frames.length,rate:40,trace}
 }finally{write();await p.close()}
}
try{
 await run(1280,720,'day')
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

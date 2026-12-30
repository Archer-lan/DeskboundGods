import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Solstice'),file=resolve(root,process.argv[2]||'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'bays',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('bays.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'bays.json'),JSON.stringify(log,null,2))
log.method='Game canvas after an actual right-button turn. Sixteen prescribed turns, each followed by a settling period. No image interpolation.'
try{
 for(const mode of ['day','night']){
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
  p.on('pageerror',e=>{console.log(e);log.errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,600));log.errors.push(m.text().slice(0,120))}})
  p.on('request',req=>{if(/^https?:/.test(req.url()))log.errors.push(req.url().slice(0,120))})
  const frames=log.cases[mode]=[]
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
  await p.click('#whole')
  const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
  await step(252)
  if(mode==='night'){
   const {x,y}=await p.evaluate(()=>__desk.anchors().switch)
   await p.mouse.click(x,y)
   await step(57)
  }
  await p.keyboard.press('v')
  await step(64)
  await p.waitForSelector('#edgeWalk')
  // Keep actual gestures, without touching the camera directly.
  const turn=async(x,y)=>{
   const n=Math.ceil(Math.max(1,Math.abs(x)/72,Math.abs(y)/38))
   for(let k=0;k<n;k++){
     await p.mouse.move(602,340);await p.mouse.down({button:'right'})
     await p.mouse.move(602-x/n/.19,340+y/n/.16,{steps:4});await p.mouse.up({button:'right'})
     await step(3)
   }
  }
  const path=[[0,60],[0,42],[0,28],[45,36],[90,33],[90,48],[135,38],[180,32],[180,44],[-135,36],[-90,33],[-90,47],[-45,42],[-45,61],[-45,78],[0,28]]
  let camera=()=>p.evaluate(()=>__desk.snapshot().camera)
  for(const [index,[yaw,pitch]] of path.entries()){
    let q=await camera()
    await turn((yaw-q.yaw+540)%360-180,pitch-q.pitch)
    await step(18)
    let r=await p.evaluate(()=>{
      __desk.subframe(.5)
      let d=__desk.snapshot(),c=document.querySelector('canvas#desk')
      return {yaw:d.camera.yaw,pitch:d.camera.pitch,zoom:d.camera.zoom,tick:d.s.tick,input:d.inputs.length,day:d.s.on,pixels:c.toDataURL('image/jpeg',.947).split(',')[1]}
    })
    const {pixels,...data}=r
    const dest=join(folder,mode+'-'+index+'.jpg')
    writeFileSync(dest,Buffer.from(pixels,'base64'))
    log.shots[mode+'-'+index+'.jpg']=sha(dest)
    frames.push(data)
    console.log(mode,index,r.yaw,r.pitch,r.zoom)
    assert.ok(Math.abs((r.yaw-yaw+540)%360-180)<.02&&Math.abs(r.pitch-pitch)<.02&&r.input===frames[0].input)
  }
  await p.close()
 }
 assert.equal(Object.keys(log.shots).length,32)
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Alcove'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'orbit',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('orbit.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'orbit.json'),JSON.stringify(log,null,2))
log.method='Game canvas after an actual right-button turn. Each angle advances three 20 Hz steps. No image interpolation.'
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
  for(let i=0;i<=72;i++){
   if(i){
    await p.mouse.move(1140,369)
    await p.mouse.down({button:'right'})
    await p.mouse.move(1140-5/.19,369)
    await p.mouse.up({button:'right'})
   }
   const state=await p.evaluate(()=>{
    __desk.advance(2)
    __desk.advance(1)
    __desk.subframe(.5)
    const c=document.querySelector('canvas#desk'),q=__desk.snapshot()
    return {yaw:q.camera.yaw,tick:q.s.tick,day:q.s.on,w:c.width,h:c.height,input:q.inputs.length,jpeg:c.toDataURL('image/jpeg',.925).split(',')[1]}
   })
   const {jpeg,...pose}=state
   const err=Math.abs((pose.yaw-5*i+900)%360-180)
   assert.ok(err<.01&&pose.day===(mode==='day')&&pose.w>=1280&&pose.h*16===pose.w*9,JSON.stringify(pose))
   if(i)assert.ok(pose.tick===frames[0].tick+i*3&&pose.input===frames[0].input)
   frames.push(pose)
   if(i<72){
    const name=mode+'-'+i+'.jpg',dest=join(folder,name)
    const bytes=Buffer.from(jpeg,'base64')
    assert.ok(bytes.length>42000)
    writeFileSync(dest,bytes)
    log.shots[name]=sha(dest)
   }
   if(i%18===0)console.log(mode,i,pose.yaw)
  }
  await p.close()
 }
 assert.equal(new Set(Object.values(log.shots)).size,144)
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

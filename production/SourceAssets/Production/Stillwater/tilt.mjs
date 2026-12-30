import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Stillwater'),file=resolve(root,process.argv.includes('--old')?'../Viewfinder/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'tilt',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('tilt.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'tilt.json'),JSON.stringify(log,null,2))
const run=async(w,h,mode)=>{
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:'reduce'})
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
  await snap('title')
  await p.click('#whole')
  await step(252)
  if(mode==='night'){
   const {x,y}=await p.evaluate(()=>__desk.anchors().switch)
   await p.mouse.click(x,y);await step(57)
  }
  await snap('start')
  await p.keyboard.press('v');await step(63)
  await p.mouse.move(3,3)
  for(let angle of [28,78]){
   const x=w*.82, y=angle===28?h*.7:h*.29
   for(let j=0;j<2;j++){
    await p.mouse.move(x,y)
    await p.mouse.down({button:'right'})
    await p.mouse.move(x,y+(angle===28?-113:160),{steps:6})
    await p.mouse.up({button:'right'})
    await step(3)
   }
   for(let i=0;i<8;i++){
    await p.mouse.move(3,3)
    const cam=await p.evaluate(()=>__desk.snapshot().camera)
    assert.ok(Math.abs(cam.pitch-angle)<.01&&Math.abs(Math.sin((cam.yaw-i*45)*Math.PI/360))<.001,JSON.stringify(cam))
    log.cases[w+'-'+mode+'-'+angle+'-'+i]=cam
    await snap(angle+'-'+i)
    await p.mouse.move(x,y)
    await p.mouse.down({button:'right'})
    await p.mouse.move(x-45/.19,y,{steps:6})
    await p.mouse.up({button:'right'})
    await step(9)
   }
  }
  console.log(mode,w)
 }finally{write();await p.close()}
}
try{
 for(let args of [[1280,720,'day'],[1280,720,'night'],[390,740,'calm'],[640,360,'low'],[1720,660,'wide']]){
  if(!process.argv.slice(2).filter(k=>!k.startsWith("--")).length||process.argv.slice(2).includes(args[2]))await run(...args)
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

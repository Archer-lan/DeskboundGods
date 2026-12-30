import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Stillwater'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'kitten',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('kitten.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'kitten.json'),JSON.stringify(log,null,2))
const run=async(w,h,mode)=>{
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:mode==='calm'?'reduce':'no-preference'})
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
  await p.keyboard.press('v')
  await step(64)
  const now=()=>p.evaluate(()=>{let {camera,s,inputs}=__desk.snapshot();return {camera,day:s.on,count:inputs.length}})
  const initial=await now(),r=log.cases[mode]={initial}
  const pt=(dx=-25.38,dy=-9.62,dz=2.09,cam=initial.camera)=>{
    const rad=Math.PI/180,C=Math.cos(cam.yaw*rad),S=Math.sin(cam.yaw*rad),c=Math.cos(cam.pitch*rad),s=Math.sin(cam.pitch*rad)
    const x=dx-cam.focus.x,y=dy-cam.y,z=dz+cam.focus.z
    const d=x*S+z*C,k=h*.5/Math.tan(rad*cam.fov*.5)/(cam.zoom-d*c-y*s)
    return [w*.5+(C*x-S*z)*k,h*.5+(s*d-c*y)*k]
  }
  const coords=pt()
  const touch=async()=>p.locator('canvas#desk').evaluate(n=>n.hasAttribute('data-touch'))
  const scan=()=>p.evaluate(([x,y])=>{
    __desk.subframe(.25)
    const src=document.getElementById('desk'),c=document.createElement('canvas'),ctx=c.getContext('2d')
    c.width=c.height=90
    const k=src.width/innerWidth
    ctx.drawImage(src,(x-45)*k,(y-45)*k,90*k,90*k,0,0,90,90)
    const px=ctx.getImageData(0,0,90,90).data
    let n=0
    for(let i=0;i<px.length;i+=4)if(px[i]>215&&px[i+1]<121&&px[i+2]<132)n++
    return n
  },pt(-25.73,-4.87,2.09))
  await p.mouse.move(...coords)
  await step(3)
  r.point=coords;r.hover=await touch();r.before=await scan()
  await snap('sleep')
  await p.mouse.click(...coords);await step(15)
  r.during=await scan()
  await snap('stretch')
  await step(43)
  r.after=await scan()
  await snap('rest')
  assert.deepEqual(await now(),initial)
  console.log(mode,r)
  assert.ok(r.hover&&r.during>r.before+45&&r.after<r.during-45)
  await p.mouse.dblclick(...coords);await step(13)
  assert.deepEqual(await now(),initial)
  assert.ok(await scan()>r.before+45)
  await step(44)
  await p.mouse.move(...coords);await p.mouse.down({button:'right'})
  await p.mouse.move(coords[0]+64,coords[1],{steps:6});await p.mouse.up({button:'right'});await step(12)
  const turned=await now()
  assert.equal(turned.count,initial.count)
  assert.ok(Math.abs(turned.camera.yaw+12.16)<.01)
  r.turn=turned.camera.yaw
  await p.keyboard.press('Home');await step(64)
  const last=await now()
  assert.ok(last.camera.zoom<initial.camera.zoom&&last.camera.pitch===38)
  r.pass=true
 }finally{write();await p.close()}
}
try{
 for(let args of [[1280,720,'day'],[1280,720,'night'],[1280,720,'calm'],[854,480,'low']]){
  if(!process.argv[2]||process.argv.slice(2).includes(args[2]))await run(...args)
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

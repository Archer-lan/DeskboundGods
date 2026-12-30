import {spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Viewfinder'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'close',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('close.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'close.json'),JSON.stringify(log,null,2))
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
  const cat=await p.evaluate(()=>__desk.screen({x:-25.38,z:-2.09},-9.62))
  await p.mouse.move(cat.x,cat.y)
  for(let i=0;i<8;i++){
    await p.mouse.wheel(0,-150)
    await p.waitForTimeout(26)
    await step(9)
  }
  await step(38)
  const now=()=>p.evaluate(()=>{let {camera,s,inputs}=__desk.snapshot();return {camera,day:s.on,count:inputs.length}})
  const initial=await now(),r=log.cases[mode]={initial}
  const pt=(dx=-25.38,dy=-9.62,dz=2.09,cam=initial.camera)=>{
    const rad=Math.PI/180,C=Math.cos(cam.yaw*rad),S=Math.sin(cam.yaw*rad),c=Math.cos(cam.pitch*rad),s=Math.sin(cam.pitch*rad)
    const x=dx-cam.focus.x,y=dy-cam.y,z=dz+cam.focus.z
    const d=x*S+z*C,k=h*.5/Math.tan(rad*cam.fov*.5)/(cam.zoom-d*c-y*s)
    return [w*.5+(C*x-S*z)*k,h*.5+(s*d-c*y)*k]
  }
  const coords=pt()
  assert.ok(Math.hypot(coords[0]-w/2,coords[1]-h/2)<.2)
  assert.ok(Math.abs(initial.camera.zoom-19)<.001)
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
  // Record the actual rendered frames, two subframes per simulation tick.
  const stream=[]
  for(let i=-10;i<62;i++){
    if(i===0)await p.mouse.click(...coords)
    const pair=await p.evaluate(()=>{
      __desk.advance(1)
      return [.01,.51].map(t=>{
        __desk.subframe(t)
        return document.getElementById('desk').toDataURL('image/jpeg',.967).split(',')[1]
      })
    })
    for(const bytes of pair)stream.push(Buffer.from(bytes,'base64'))
    if(i===14){
      r.during=await scan()
      await snap('stretch')
    }
  }
  const out=join(folder,mode+'.mp4')
  const ff=spawnSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','40','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-preset','fast','-crf','15','-movflags','+faststart',out],{windowsHide:true,input:Buffer.concat(stream)})
  assert.equal(ff.status,0,ff.stderr?.toString())
  r.video=sha(out)
  r.frames=stream.length
  r.after=await scan()
  await snap('rest')
  console.log(mode,r)
  assert.ok(r.hover&&r.during>r.before+500&&r.after<r.during-500)
  const final=await now()
  r.zoomResidual=Math.abs(final.camera.zoom-initial.camera.zoom)
  assert.ok(r.zoomResidual<1e-8)
  r.focusResidual=Math.hypot(final.camera.focus.x-initial.camera.focus.x,final.camera.focus.z-initial.camera.focus.z)
  assert.ok(r.focusResidual<1e-8)
  assert.deepEqual({...final,camera:{...final.camera,focus:initial.camera.focus,zoom:initial.camera.zoom}},initial)
  assert.equal(r.frames,144)
  r.pass=true
 }finally{write();await p.close()}
}
try{
 for(let args of [[1280,720,'day'],[1280,720,'night']]){
  if(!process.argv[2]||process.argv.slice(2).includes(args[2]))await run(...args)
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

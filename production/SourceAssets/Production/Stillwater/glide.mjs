import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Stillwater'),file=resolve(root,process.argv.includes('--old')?'../Viewfinder/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'glide',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('glide.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'glide.json'),JSON.stringify(log,null,2))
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
  await step(255)
  await p.keyboard.press('v')
  await step(65)
  for(const pitch of [60,28,78]){
    if(pitch!==60){
     for(let i=0;i<3;i++){
       let x=w*.7,y=h*.5
       await p.mouse.move(x,y);await p.mouse.down({button:'right'})
       await p.mouse.move(x,y+(pitch===28?-88:111),{steps:3})
       await p.mouse.up({button:'right'});await step(2)
     }
    }
    const pose=()=>p.evaluate(()=>{
      __desk.advance(1)
      const c=__desk.snapshot().camera
      let edges=[1,1,1,1]
      for(const y of [0,-1.83])for(let x of [-19,19])for(let z of [-13,13]){
        const u=__desk.screen({x,z},y),r=u.x/innerWidth,d=u.y/innerHeight
        edges=edges.map((a,i)=>Math.min(a,[r,1-r,d,1-d][i]))
      }
      let actual=1
      // The bottom layer is 0.36 narrower, with a 0.2 edge radius.
      for(let y of [0,-1.628]){
        const inset=y===0?.95:.38
        for(let x of [-1,1])for(let z of [-1,1]){
          for(let a of [0,.5,1]){
            let rr=y===0?.95:.199
            let u=__desk.screen({x:x*(19-inset+rr*(1-a*a)),z:z*(13-inset+rr*(1-(1-a)**2))},y)
            actual=Math.min(actual,u.x/innerWidth,1-u.x/innerWidth,u.y/innerHeight,1-u.y/innerHeight)
          }
        }
      }
      return {yaw:c.yaw,pitch:c.pitch,zoom:c.zoom,edges,actual,steps:__desk.snapshot().inputs.length}
    })
    const trail=[await pose()]
    let travel=0,peak=0,kick=0,worst=0,last=0,min=1,bad=0
    for(let i=1;i<=180;i++){
      const x=w*.67,y=h*.45
      await p.mouse.move(x,y);await p.mouse.down({button:'right'})
      await p.mouse.move(x-2/.19,y);await p.mouse.up({button:'right'})
      const u=await pose(),v=trail.at(-1)
      assert.ok(Math.abs(u.pitch-pitch)<.01&&Math.abs((u.yaw-2*i+540)%360-180)<.01&&u.steps===v.steps,JSON.stringify(u))
      const step=Math.log(u.zoom/v.zoom)
      travel+=Math.abs(step)
      peak=Math.max(peak,Math.abs(step))
      if(i>1)kick=Math.max(kick,Math.abs(step-last))
      if(Math.min(...u.edges)<0)bad++
      last=step;min=Math.min(min,...u.edges)
      trail.push(u)
      if(w===1280&&[1,30,54,90].includes(i))await snap(pitch+'-'+2*i)
    }
    const span=trail.map(c=>c.zoom),ratio=Math.max(...span)/Math.min(...span)
    const stats={ratio,travel,peak,kick,min,bad,outline:Math.min(...trail.map(t=>t.actual)),cut:trail.slice(1).filter(t=>t.actual<0).length}
    const name=w+'x'+h+'-'+pitch
    console.log(name,...Object.values(stats).map(t=>t.toFixed(4)))
    log.cases[name]={trail,stats}
    write()
  }
 }finally{write();await p.close()}
}
try{
 for(let args of [[1280,720,'day'],[390,740,'calm'],[1720,660,'wide'],[680,640,'small']]){
  if(!process.argv.slice(2).filter(k=>!k.startsWith("--")).length||process.argv.slice(2).includes(args[2]))await run(...args)
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

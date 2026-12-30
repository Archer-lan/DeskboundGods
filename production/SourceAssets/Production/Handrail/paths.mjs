import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Handrail'),file=resolve(root,process.argv.includes('--old')?'../Laneway/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'paths',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('paths.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const old=process.argv.includes('--old')
const run=async(person,start,yaw,mode)=>{
 const calm=mode==='calm',low=mode==='low',w=calm?390:low?640:1280,h=calm?740:low?360:720
 const key=[person,start,yaw,mode].join('-')
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:calm?'reduce':'no-preference'})
 const record=log.cases[key]={w,h,person,start,yaw,mode,pass:false}
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=5)__desk.advance(Math.min(5,n-i))},n)
 const shot=async tag=>{
    const file=key+'-'+tag+'.jpg'
    await p.screenshot({path:join(folder,file),quality:94})
    log.shots[file]=sha(join(folder,file))
 }
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(low?'&low':''))
  await p.click('#whole',{timeout:24000});await step(start)
  await p.click('#pause');await p.click('[data-villager='+person+']');await step(30)
  if(yaw){
    const x=w*.84,y=h*.33
    for(let turn=yaw;turn>0;turn-=70){
       await p.mouse.move(x,y);await p.mouse.down({button:'right'});await p.mouse.move(x-Math.min(turn,70)/.19,y,{steps:5});await p.mouse.up({button:'right'})
    }
  }
  await p.mouse.move(w*.45,h*.53);await p.mouse.wheel(0,-525);await p.waitForTimeout(175)
  await p.mouse.move(37,h*.57);await step(40)
  const rows=record.rows=await p.evaluate(id=>{
    let q=[]
    for(let i=0;i<240;i++){
      __desk.advance(1)
      const a=__desk.snapshot(),z=a.camera,pt=__desk.anchors()[id],m=a.s.people[id]
      q.push({t:a.s.tick,follow:z.follow,px:pt.x,py:pt.y,height:pt.height,cam:z.focus,
       zoom:z.zoom,yaw:z.yaw,pitch:z.pitch,elevation:z.y,x:m.x,z:m.z,state:m.motion,
       job:m.job,food:a.s.eaten,inputs:a.inputs.length})
    }
    return q
  },person)
  await shot('close')
  const span=list=>Math.max(...list)-Math.min(...list)
  record.maxY=span(rows.map(t=>t.py));record.maxX=span(rows.map(t=>t.px))
  record.floor=span(rows.map(t=>t.height))
  const speed=rows.slice(1).map((t,k)=>Math.abs(t.py-rows[k].py)).sort((a,b)=>a-b)
  record.p95=speed[Math.floor(.95*speed.length)];record.peak=speed.at(-1)
  record.center=rows.filter(t=>t.px>w*.18&&t.px<w*.82&&t.py>h*.20&&t.py<h*.8).length
  record.pass=rows.every(t=>t.follow===person&&Math.abs(t.zoom-3.8)<.005&&t.t===start+71+rows.indexOf(t)&&t.inputs===0)&&record.center===rows.length
  console.log(key,record.pass,record.maxY.toFixed(2),record.maxX.toFixed(2),record.peak.toFixed(2),record.floor.toFixed(3),new Set(rows.map(t=>t.state)).size)
 }catch(e){record.error=e.stack.slice(0,450);console.log(key,record.error)}
 finally{await p.close();write()}
}
const write=()=>writeFileSync(join(folder,'paths.json'),JSON.stringify(log,null,2))
try{
 for(const args of [['child',249,0],['child',249,90],['child',249,180],['child',921,45],['driver',245,0],['braids',250,0],['bun',245,0],['farmer',260,40],['artisan',260,0],['child',249,0,'low'],['child',249,0,'calm']]){
    await run(args[0],args[1],args[2],args[3]||'day')
 }
 assert.deepEqual(log.errors,[])
 assert.ok(Object.values(log.cases).every(c=>c.pass))
 log.complete=true
}finally{write();await b.close()}

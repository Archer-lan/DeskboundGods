import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const out=resolve('../../../Builds/Production/Loupe')
const variant=process.argv[2]||'Rim',file=resolve(out,'..',variant,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(out,'feel',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const log={sha256:sha(file),script:sha('feel.mjs'),errors:[],complete:false,cases:{},shots:{}}
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.setDefaultTimeout(9000)
p.on('pageerror',e=>log.errors.push(e.message))
const shot=async key=>{let path=join(folder,key+'.jpg');await p.screenshot({path,quality:92});log.shots[key+'.jpg']=sha(path)}
const step=async n=>p.evaluate(n=>{for(let i=0;i<n;i+=4)__desk.advance(Math.min(n-i,4))},n)
const state=async()=>p.evaluate(()=>{
 let d=__desk,s=d.snapshot(),c=s.camera
 return {tick:s.s.tick,c:c.frame||c,corners:[[-19,-13],[19,-13],[19,13],[-19,13]].map(([x,z])=>d.screen({x,z},0)),cookie:d.anchors().cookie,atlas:!document.querySelector('#atlas').hidden}
})
const wheel=async dy=>{await p.mouse.wheel(0,dy);await p.waitForTimeout(90);await step(36)}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole');await step(247)
 for(let [name,dx] of [['front',0],['side',-474],['rear',-947]]){
   await p.keyboard.press('v');await step(42)
   if(dx){await p.mouse.move(1100,330);await p.mouse.down({button:'right'});await p.mouse.move(1100+dx,330,{steps:10});await p.mouse.up({button:'right'});await step(6)}
   const initial=await state(),[x,y]=[Math.round(initial.cookie.x),Math.round(initial.cookie.y)]
   await p.mouse.move(x,y)
   if(!dx)await shot(name+'-wide')
   await wheel(-1200);const close=await state()
   await shot(name+'-near')
   await wheel(1200);const away=await state()
   await shot(name+'-far')
   const drift=Math.hypot(initial.cookie.x-close.cookie.x,initial.cookie.y-close.cookie.y)
   const visible=away.corners.filter(a=>a.x>=0&&a.y>=0&&a.x<=1280&&a.y<=720).length
   log.cases[name]={initial,close,away,drift,visible}
   console.log(name,[x,y],initial.c.zoom,close.c.zoom,away.c.zoom,'drift',drift,'corners',visible)
   await p.keyboard.press('Home');await step(62)
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 writeFileSync(join(folder,'report.json'),JSON.stringify(log,null,2))
 await b.close()
}

import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Lamplight'),old=process.argv.includes('--old'),file=resolve(root,old?'../Prelude/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'beam',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,pick,anchors,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('cargo.mjs'),errors:[],complete:false,checks:[],shots:{},browser:b.version()}

async function route(mode){
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,320))})
 const record=log.cases[mode]={timeline:[]}
 const act=async (point,label)=>{
   const count=(await snap(p)).inputs.length
   const {lamp}=await anchors(p)
   const goal=await project(p,point)
   if(mode==='click'){
     await p.mouse.click(lamp.x,lamp.y)
     await p.mouse.move(goal.x,goal.y,{steps:25})
     await p.waitForFunction(()=>document.getElementById('hint').innerText.includes('轻点照这里'))
     assert.equal((await snap(p)).inputs.length,count)
     const f=mode+'-'+label+'.jpg',path=join(folder,f)
     await p.screenshot({path,quality:94});log.shots[f]=sha(path)
     await p.mouse.click(goal.x,goal.y)
   }else await aim(p,point)
   const {s,inputs}=await snap(p)
   record[label]={at:s.tick,light:s.light,delta:inputs.length-count}
   assert.ok(Math.hypot(point.x-s.light.x,point.z-s.light.z)<.001)
   assert.ok(s.on)
   assert.equal(inputs.at(-1).intent.type,'aim')
   if(mode==='click')assert.equal(inputs.length,count+1)
 }
 try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:28000})
 await tickTo(p,320);await bridge(p)
 for(let t=2200;t<=7600;t+=10){
    if(t===2400||t===4200){await tickTo(p,t);await act(t===2400?road:field,t===2400?'route':'farm')}
    const s=await tickTo(p,t),c=s.cart
    record.timeline.push([t,c.phase,c.x,c.z,c.food,s.eaten,s.stock,s.runtime.unlit,s.runtime.obstructed,s.lamps.length,s.night.invited,s.night.station.done])
 }
 const s=(await snap(p)).s
 record.final={eaten:s.eaten,stock:s.stock,lamps:s.lamps,invited:s.night.invited,station:s.night.station.done}
 console.log(mode,record.final)
 assert.ok(s.eaten===6&&s.stock===12&&s.lamps.length===3&&s.night.invited>=0&&s.night.station.done>=0)
 record.pass=true
 }finally{await p.close()}
}
log.cases={}
try{
 await route('click')
 await route('drag')
 const {click,drag}=log.cases
 assert.deepEqual(click.timeline,drag.timeline);assert.deepEqual(click.final,drag.final)
 assert.ok(click.timeline.some(row=>row[1]==='back'&&row[4]===6))
 assert.equal(log.errors.length,0);log.complete=true
}finally{writeFileSync(join(folder,'cargo.json'),JSON.stringify(log));await b.close()}

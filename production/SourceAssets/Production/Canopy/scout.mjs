import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Canopy'),file=resolve(root,process.argv.includes('--new')?'game.html':'../Annals/game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'scout',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('scout.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.setDefaultTimeout(6200)
const shot=async id=>{const f=id+'.jpg',path=join(folder,f);await p.mouse.move(90,290);await p.waitForTimeout(88);await p.screenshot({path,quality:91});log.shots[f]=sha(path)}
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const probe=()=>p.evaluate(()=>{
 const {s,camera:c}=__desk.snapshot(),id=c.follow,q=s.people[id],a=__desk.anchors()[id]
 if(!id)throw Error('no follow')
 const hit=[.32,.63,.84,1.07].map(v=>{
    const pt=__desk.screen(q,(a.height-.63)+v)
    return __desk.pick(pt.x,pt.y).target
 })
 return {tick:s.tick,id,x:q.x,z:q.z,yaw:c.yaw,pitch:c.pitch,zoom:c.zoom,hit,job:q.job,motion:q.motion,anchor:a,foot:__desk.screen(q,a.height-.63),focus:c.focus,ui:document.querySelector('#watching').innerText}
})
const turn=async(dx,dy=0)=>{
 await p.mouse.move(dx>0?160:1110,380);await p.mouse.down({button:'right'})
 await p.mouse.move((dx>0?160:1110)+dx,380+dy,{steps:6});await p.mouse.up({button:'right'})
}
const follow=async id=>{await p.click('#pause');await p.click('[data-villager='+id+']');await step(25)}
async function survey(ids){
 for(const id of ids){
   await p.keyboard.press('Home');await step(48);await follow(id)
   const q=log.cases[id]=[]
   let count=0
   await shot(id+'-front')
   for(let i=0;i<=12;i++){
     const x=await probe();q.push(x)
     if(x.hit.some(h=>h&&h!==id)&&++count<=4||i===6)await shot(id+'-'+i)
     if(i!==12){await turn(-158);await step(7)}
   }
   console.log(id,q.map(c=>Math.round(c.yaw)+':'+c.hit.map(i=>i===id?'.':i||'-').join('')).join(' '))
 }
}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:31000});await step(243)
 console.log('places',Object.entries((await snap(p)).s.people).map(([id,q])=>[id,q.x,q.z]))
 await survey(['artisan','farmer','child','braids','bun','driver'])
 await p.keyboard.press('Home');await step(60);await farming(p);await tickTo(p,3100)
 await follow('braids')
 const frames=log.water=[]
 for(let i=0;i<670;i++){
   await step(1)
   const q=await probe();frames.push(q)
   if(i%80===5)await shot('water-'+i)
 }
 log.complete=true
}finally{
 writeFileSync(join(folder,'scout.json'),JSON.stringify(log))
 await b.close()
}

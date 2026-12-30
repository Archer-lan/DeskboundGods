import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const prev=process.argv.includes('--old'),suffix=prev?'RC30':'RC31'
const root=resolve('../../../Builds/Production/Cradle'),file=resolve(root,'../../神明的桌面-空碟-'+suffix+'.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('fingers.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.setDefaultTimeout(6200)
const shot=async id=>{const f=id+'.jpg',path=join(folder,f);await p.waitForTimeout(88);await p.screenshot({path,quality:91});log.shots[f]=sha(path)}
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const follow=async id=>{await p.click('#pause');await p.click('[data-villager='+id+']');await step(25)}
const check=(value,text)=>{assert.ok(value,text);(log.checks??=[]).push(text)}
const visible=()=>p.locator('#watching').isVisible()
const press=async key=>{await p.keyboard.press(key);await step(35);return (await snap(p)).camera}
const get=async id=>p.evaluate(id=>{
 const a=__desk.anchors()[id]
 if(!a)return null
 for(const delta of [0,-6,6,-14,14,-26,26,-42,42,-58,58])
 for(const x of [0,-8,8,-16,16]){
   if(__desk.pick(a.x+x,a.y+delta)?.target===id)return {x:a.x+x,y:a.y+delta}
 }
 return null
},id)
const brief=async id=>p.evaluate(id=>{
 const z=__desk.snapshot(),person=z.s.people[id],desk=document.querySelector('#desk')
 return {tick:z.s.tick,motion:person.motion,job:person.job,doing:!!person.doing,work:z.s.runtime.town.working[id],follow:z.camera.follow,zoom:z.camera.zoom,yaw:z.camera.yaw,at:__desk.anchors()[id],held:z.ui.lifted,cursor:desk.hasAttribute('data-lift'),hint:document.querySelector('#hint')?.innerText,ring:!document.querySelector('#hold').hidden,reply:document.querySelector('#greeting:not([hidden])')?.innerText,last:z.trace.at(-1)?.kind}
},id)
const begin=async id=>{const a=await get(id);assert.ok(a,'could not pick '+id);await p.mouse.move(a.x,a.y);await p.mouse.down();return a}
const play=async(id,name,mode)=>{
 const at=await begin(id)
 await p.waitForTimeout(460);await step(6)
 const data=log.cases[name]=await brief(id)
 console.log(name,data.tick,data.motion,data.doing,data.held,data.zoom,data.at?.x.toFixed(2),data.reply)
 await shot(name)
 if(mode==='long'){
  await step(24);await shot(name+'-late')
 }
 if(mode==='cancel')await p.keyboard.press('Escape')
 await p.mouse.up();await step(8)
 data.returned=await brief(id)
 check(!data.returned.cursor&&!data.returned.held&&!data.returned.ring&&!data.returned.reply,name+' clear')
 return data
}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:22000})
 await step(25)
 await follow('child')
 const early=await play('child','bringing')
 if(!prev)check(early.reply?.includes('碟子')&&!early.cursor&&!early.held,'carrying a dish never floats')
 await press('Home')
 await tickTo(p,110)
 const ids=['child','farmer','driver','braids','bun','artisan']
 for(let id of ids){
  await follow(id)
  if(id==='child'){await p.mouse.wheel(0,-475);await p.waitForTimeout(80);await step(22)}
  const d=await play(id,id,id==='child'?'long':id==='braids'?'cancel':'')
  check(d.cursor&&d.held===id&&d.follow===id&&d.returned.follow===id,id+' locks identity and follow')
  check(!d.reply&&d.last==='lift'&&!d.ring,id+' free gesture')
  if(id==='child')await shot('after')
 }
 await press('Home')
 await bridge(p);await tickTo(p,2400);await aim(p,road)
 await tickTo(p,2840);await follow('driver')
 const c=await play('driver','cart','long')
 if(!prev)check(c.reply&&c.motion==='load'&&!c.cursor&&!c.held&&c.last==='occupied','a full load has priority')
 else check(c.held==='driver'&&c.motion==='load','prior version claimed lift while loading')
 await press('Home')
 let cargo=await snap(p)
 for(let i=0;i<88&&!(cargo.s.cart.food===6&&cargo.s.runtime.phase==='back'&&cargo.s.cart.distance<=9.65);i++){
   await advance(p,5);cargo=await snap(p)
 }
 check(cargo.s.cart.food===6&&cargo.s.runtime.phase==='back','no interruption of cart')
 const a=Math.atan2(11.9,13.5),inlet={x:4.5*Math.cos(a),z:4.5*Math.sin(a)-4}
 await pour(p,inlet,80)
 const until=async (test,delta=4,tries=150)=>{
   let s=(await snap(p)).s
   for(let i=0;i<tries&&!test(s);i++){await advance(p,delta);s=(await snap(p)).s}
   assert.ok(test(s),'did not reach expected water state')
   return s
 }
 const wet=await until(s=>s.hazard.victims.length===1)
 const id=wet.hazard.victims[0].id
 await follow(id)
 const hazard=await play(id,'distress')
 if(!prev)check(!hazard.held&&!hazard.cursor&&!hazard.reply&&hazard.returned.follow===id,'rescue cues never covered')
 await press('Home')
 const paper=await drag(p,'paper',inlet)
 check(paper?.valid,'rescue paper fits')
 await letGo(p)
 const saved=await until(s=>s.log.some(x=>x.kind==='landed'))
 check(saved.hazard.remembered.includes(id)&&saved.hazard.victims[0].rescuedBy==='player','player credited for the rescue')
 const home=await until(s=>s.log.some(x=>x.kind==='deliver'),12,200)
 check(home.eaten===6&&home.log.filter(x=>x.kind==='deliver'&&x.trip===1).length===1,'delivered once after rescue')
 log.ledger={trip:home.cart.trip,events:home.log,stock:home.stock,food:home.eaten,steps:home.tick,records:home.hazard.victims}
 await p.setViewportSize({width:390,height:740});await step(3)
 await follow('farmer')
 const bite=await play('farmer','first-bite')
 check(bite.motion==='eat','first meal sampled')
 if(!prev)check(!bite.held&&bite.reply?.includes('热')&&!bite.reply.includes('坐'),'first meal distinct from supper')
 await advance(p,160)
 for(const width of [390,640]){
   await p.setViewportSize({width,height:width===390?740:360})
   await step(3)
   await follow('farmer')
   const d=await play('farmer','window'+width)
   check(d.held==='farmer'&&!d.reply,'hands in window '+width)
 }

 log.complete=!log.errors.length
}finally{
 writeFileSync(join(folder,'hands.json'),JSON.stringify(log,null,2))
 await b.close()
}

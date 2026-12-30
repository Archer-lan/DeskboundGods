import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {snap,advance,anchors,project,moveto,pick} from '../../../Game/Prayer/tests/browser.mjs'
import {bridge,aim,letGo,drag,field,road} from '../../../Game/Prayer/tests/play.mjs'
import {tap,pour,clickGift} from '../../../Game/Prayer/tests/meal.mjs'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const tag='RC63', dir=resolve('../../../Builds'),file=tag==='stage'?join(dir,'Production/Reedlight/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Reedlight/edges',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
assert.ok(id.startsWith('40d9a6eb7b'))
const name='shortfield',short=name.startsWith('short')
const p=await browser.newPage({offline:true,viewport:name.endsWith('small')?{width:640,height:360}:{width:1280,height:720}})
const log={sha256:id,script:hash('witness.mjs'),name,checks:[],samples:[],errors:[],shots:{},complete:false}
const save=()=>writeFileSync(join(out,name+'.json'),JSON.stringify(log,null,1))
const check=(ok,msg)=>{assert.ok(ok,msg);log.checks.push(msg)}
p.on('pageerror',e=>log.errors.push(e.stack.slice(0,470)))
p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
const step=async n=>{if(n)assert.ok(await advance(p,n))}
const shot=async k=>{const n=name+'-'+k+'.jpg';await p.screenshot({path:join(out,n),quality:92});log.shots[n]=hash(join(out,n))}
const state=async()=> (await snap(p)).s
const read=async(k,n=0,pic=false)=>{
 await step(n)
 const {s,camera:c}=await snap(p),r=s.runtime,t=s.night,h=s.hazard,g=(await anchors(p)).gift
 const ui=await p.evaluate(()=>['#attention','#mealTrail .news','#moonTable .saying','#mealLetter','#chapterNote'].map(t=>{const e=document.querySelector(t);return e?.getClientRects().length?e.innerText.trim():''}))
 const q={k,farm:r.farm,events:s.log.slice(-6),plots:s.water.plots,cap:s.water.capLeft,bowl:s.water.bowl,couriers:t.couriers,t:s.tick,ui,on:s.on,zoom:c.zoom,food:s.eaten,stock:s.stock,bridge:s.bridge.cart,road:[r.phase,s.cart.trip,s.cart.food,s.lamps.length,r.cartIndependent,r.signal],water:[s.water.cupLeft,s.water.flood,s.water.flooded],hazard:[h.start,h.end,h.trust,h.fear,r.emergency.actualLoss],night:[t.invited,t.plates.filter(Boolean).length,t.served,t.taken,t.wary],g,pick:g?(await pick(p,g.x,g.y)).target:null,pencil:s.pencil}
 if(pic)await shot(k)
 log.samples.push(q);save()
 console.log(k,s.tick,ui.join('/'),s.stock,q.road.join(','),q.hazard.join(','),q.night.join(','),q.pick)
 return s
}
const wait=async(fn,limit=2000,stride=10)=>{
 for(let i=0;i<limit;i+=stride){const s=await state();if(fn(s))return s;await step(stride)}
 await read('timeout',0,true);throw Error('timeout '+fn)
}
const settle=async()=>{for(let i=0;i<48;i++)await step(2)}
const home=async()=>{await p.keyboard.press('Home');await settle()}
const a=Math.atan2(11.9,13.5),inlet={x:4.5*Math.cos(a),z:4.5*Math.sin(a)-4}
const place=async(xz,key,should)=>{
 await drag(p,'pencil',xz,.3)
 await p.keyboard.press(key)
 await step(1)
 const v=(await snap(p)).ui.preview
 console.log('place',JSON.stringify(v))
 check(v?.valid&&!!v?.bridge?.cart===should,'Valid pencil preview '+key)
 await letGo(p);await wait(s=>s.bridge.cart===should,300,5)
}
const attend=async()=>{await p.click('#attention',{timeout:2400});await settle()}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:30000});await p.click('#whole')
 const start=await read('start',260)
 await pour(p,{x:-12.5,z:.5},55)
 await read('poured',95,true)
 await wait(s=>s.runtime.farm.independent,5200,24)
 await read('independent',160)
 await read('building',550,true)
 await wait(s=>s.night.invited>=0,3200,15)
 const invite=await read('invited',115,true)
 await tap(p,'switch')
 await read('dark',130,true)
 await attend()
 await read('near',0,true)
 if(short){
  await wait(s=>s.night.plates.filter(Boolean).length>=1,2000,10)
  const paused=await read('empty',360,true)
  check(paused.night.served<0&&!paused.night.gift&&!paused.stock,'Short by one real portion')
  await home();await read('back',0,true)
  await tap(p,'switch');await read('relit',100,true)
  await pour(p,{x:-12.5,z:.5},55);await read('rebuilt',90,true)
  const again=await read('stopped',5000,true)
  check(again.runtime.farm.stuck>=4900&&again.runtime.farm.wait==='缺光'&&again.water.capLeft>0&&again.on&&!again.stock,'RC63 stalls in front of the granary')
  check(again.night.served===-1,'No gift despite light and water')
 }
 log.complete=true
} catch(err){console.log(err.stack,log.errors);log.failure=err.stack;await read('failed',0,true).catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}
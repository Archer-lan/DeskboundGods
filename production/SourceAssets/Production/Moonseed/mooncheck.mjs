import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {snap,advance,anchors,project,moveto} from '../../../Game/Prayer/tests/browser.mjs'
import {bridge,aim,letGo,drag,field,road} from '../../../Game/Prayer/tests/play.mjs'
import {tap,pour,clickGift} from '../../../Game/Prayer/tests/meal.mjs'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='stage'?join(dir,'Production/Moonseed/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Moonseed/supper',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
async function test(name){
 const p=await browser.newPage({offline:true,viewport:name==='mixed'?{width:640,height:360}:{width:1280,height:720}})
 const log={sha256:id,script:hash('mooncheck.mjs'),name,checks:[],samples:[],errors:[],shots:{},complete:false}
 const save=()=>writeFileSync(join(out,name+'.json'),JSON.stringify(log,null,1))
 const check=(ok,msg)=>{assert.ok(ok,msg);log.checks.push(msg)}
 p.on('pageerror',e=>{if(log.errors.length<5)log.errors.push(e.stack.slice(0,470))})
 p.on('console',m=>{if(m.type()==='error'&&log.errors.length<5)log.errors.push(m.text().slice(0,160))})
 const step=async n=>{if(n)assert.ok(await advance(p,n))}
 const shot=async k=>{const n=name+'-'+k+'.jpg';await p.screenshot({path:join(out,n),quality:94});log.shots[n]=hash(join(out,n))}
 const read=async (k,n=0,pic=false)=>{
  await step(n)
  const {s,camera:c}=await snap(p),f=s.runtime.farm,r=s.runtime
  const visible=await p.evaluate(()=>['attention','chapterNote','wishStory','home','fieldNote'].map(id=>{
    const e=document.getElementById(id);return e?.getClientRects().length?e.innerText.trim():''}))
  const q={k,t:s.tick,p:s.prayer,helper:s.life.helper,motion:s.people[s.life.helper]?.motion,seen:visible,zoom:c.zoom,wait:s.wait,food:s.eaten,stock:s.stock,bridge:s.bridge.cart,farm:[f.phase,f.wait,f.stuck,f.independent,f.harvested],water:[s.water.capLeft,s.water.bowl,s.water.cupLeft],plots:s.water.plots.map(v=>[v.water,v.growth,v.planted]),road:[r.phase,s.cart.trip,s.cart.food,s.lamps.length,r.cartIndependent,r.unlit],invited:s.night.invited,taken:s.night.taken}
  if(pic)await shot(k)
  log.samples.push(q);save()
  console.log(name,k,s.tick,'wish',s.prayer,s.life.helper,s.wait,f.wait,'zoom',c.zoom.toFixed(2),visible.slice(0,2).join(' / '),log.errors[0]??'')
  return s
 }
 const wait=async(fn,limit=2000,stride=10)=>{
  for(let i=0;i<limit;i+=stride){const {s}=await snap(p);if(fn(s))return s;await step(stride)}
  await read('timeout',0,true);throw Error('timeout '+fn)
 }
 const listen=async k=>{
  await p.click('#attention',{timeout:2500})
  for(let i=1;i<=95;i++){
   await step(2)
   if([17,49,95].includes(i))await read(k+'-'+i,0,true)
  }
 }
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
  await p.waitForSelector('#begin',{timeout:25000})
  async function ask(k,fragment,lane){
    await p.click('#mealTrail .news',{timeout:2200})
    if(lane)await p.click('[data-choice="'+lane+'"]',{timeout:1800})
    await p.click('#mealTrail .how',{timeout:2000})
    const note=await p.innerText('#mealLetter')
    check(note.includes(fragment),k+' explains '+fragment+' in '+note)
    await shot(k)
    await p.keyboard.press('Escape')
    check(!await p.isVisible('#mealLetter')&&!(await snap(p)).paused,k+' closes without pausing')
  }
  if(name==='mixed'){
    await p.click('#whole');await step(1451)
    await pour(p,{x:-4,z:.5},44)
    await wait(s=>s.runtime.farm.harvested>=1,3000,25)
    const first=await read('first',300)
    check(first.eaten===6&&first.stock===1,'First crop alone feeds village')
    await bridge(p);await step(295);await aim(p,road)
    await step(499);await pour(p,{x:-6.5,z:.5},44)
    await wait(s=>s.log.some(e=>e.kind==="deliver"),1500,15)
    await step(238);await aim(p,field)
  }else{
  await p.click('#begin');for(let j=0;j<130;j++)await step(2)
  await read('intro')
  const dish={x:-1.2,z:-3.05}
  let preview=await drag(p,'cookie',dish,.427);check(preview.valid,'A piece can land on the dish');await letGo(p)
  await wait(s=>s.eaten===6,800,4)
  await read('fed',1)
  await wait(s=>s.prayer>1,680,2)
  await read('seed',42,true)
  await listen('seed')
  let val=await read('patient',700,true)
  check(val.prayer===2&&val.life.helper==='farmer','A seed stays with the farmer after a 35 s observation and a complete wish camera')
  const text=async()=>p.locator('#mealTrail .news').innerText({timeout:2500})
  await ask('field-help','瓶盖','field')
  await ask('road-help','黄铅笔','road')
  if(name==='garden'||name==='cap'){
    if(name==='garden'){
      await pour(p,{x:-4,z:.5},44)
      await read('wet',65,true)
      await wait(s=>s.runtime.farm.harvested>=1,2600,20)
      const v=await read('loose',130,true)
      check(!v.independent&&v.stock===7&&v.prayer===3,'Direct watering alone does not earn independent harvest')
      await ask('regrow','瓶盖')
    }
    await pour(p,{x:-12.5,z:.5},55)
    await read('full',60,true)
    await wait(s=>s.runtime.farm.independent,5200,30)
    const v=await read('harvest',1)
    check(v.log.filter(a=>a.kind==='irrigate').length>=2&&v.stock>=7,'Villager watered an entire plot')
  }else {
    if(name==='both'){
      await pour(p,{x:-4,z:.5},12)
      const v=await read('little',100,true)
      check(v.prayer===3,'Partly watered first plot needs more')
    }else {
      let q=await drag(p,'pencil',{x:3.2,z:-7.1},.30)
      check(q?.valid&&!q.bridge.cart,'Short adjustment does not create a bridge')
      await letGo(p)
      const v=await read('wheel',64,true)
      check(v.prayer===5&&v.life.helper==='driver','Trying an incomplete crossing brings the cart request')
      await listen('wheel')
    }
    await bridge(p)
    let r=await read('bridge',130,true)
    check(r.prayer===6&&r.runtime.unlit&&r.bridge.cart,'The road needs light even if the field is dry')
    await ask('dark','车辙')
    await aim(p,road)
    r=await read('light',120)
    check(r.cart.trip>0&&!r.prayer,'A lit crossing quiets the old requests')
    await wait(s=>s.runtime.signal>=0,2000,18)
    await read('signal',180,true)
    await ask('pass-the-light','台灯罩')
    if(name==='story'){
      r=await read('linger',5100,true)
      check(r.stock>=30&&r.night.invited<0&&!r.runtime.cartIndependent,'Reproduce prolonged assistance without bypassing independence')
      await ask('persistent','台灯罩')
      await p.click('#pause');await p.reload()
      await p.waitForFunction(()=>!!window.__desk&&document.getElementById('boot').hidden)
      check((await snap(p)).paused,'Paused reload')
      await p.click('#resume');await step(3)
      await ask('reload','台灯罩')
    }
    await aim(p,field)
    const relay=await read('lanterns',240,true)
    check(relay.lamps.length>0,'Moving the desk lamp back starts the relay')
    await wait(s=>s.runtime.cartIndependent,3800,24)
    const done=await read('brought-it',50,true)
    check(done.lamps.length===3&&done.log.some(a=>a.kind==='deliver'&&!a.borrowed),'Three lamps and a full unassisted delivery')
  }
  }
  await wait(s=>s.night.invited>=0,5800,24)
  const before=await read('invitation',2,true)
  check(before.stock>=7&&before.prayer===0&&before.independent,'Invitation after a building and enough grain')
  await ask('dusk','拉绳')
  await tap(p,'switch');await step(1)
  let records=log.supper=[]
  for(let second=1;second<=47;second++){
   for(let t=0;t<10;t++)await step(2)
   const cur=await snap(p)
   const row={second:second,n:cur.s.night.plates.filter(Boolean).length,zoom:cur.camera.zoom,by:cur.s.night.couriers.map(a=>a.id+'-'+a.target+'-'+a.phase),attention:await p.locator('#attention').innerText(),caption:await p.locator('#mealTrail').isVisible()?await p.locator('#mealTrail .news').innerText():null}
   row.table=await p.evaluate(()=>{const box=document.querySelector('#moonTable');return {visible:!!box?.offsetWidth,count:box?.querySelectorAll('.place:not([hidden])').length,eyes:__desk.snapshot().camera.lensMoving,caption:box?.innerText}})
   records.push(row)
   if([9,13,17,20,23,26,31,35,39].includes(second))console.log('TABLE',second,row.table)
   const seat=[9,13,17,20,23,26].indexOf(second)
   if(seat>=0){
     check(row.table.visible,'Near view of dinner '+second)
     const old=await snap(p)
     await p.locator('#moonTable button').nth(seat).click({timeout:1200})
     const who=await p.locator('#moonTable .saying span').innerText()
     const now=await snap(p)
     const k=now.s.night,y=k.couriers.find(c=>c.target===seat),food=k.plates[seat]||y?.food
     const by=y?.id||now.s.log.findLast(x=>x.kind==='plate'&&x.target===seat)?.carrier
     const names={child:"黄帽子",braids:"双辫子",farmer:"宽檐帽",driver:"红头巾",artisan:"大胡子",bun:"高发髻"}
     const owner=['farmer','artisan','bun','braids','driver','child'][seat]
     check(who.includes(names[owner])&&(!by||who.includes(names[by]))&&(!food||(food.source==='plot'?/麦田|麦子/:/对岸/).test(who)),'Correct plate '+seat+' '+who)
     check(JSON.stringify(old.s)===JSON.stringify(now.s),'No food or timing changes '+seat)
     row.clicked=who
   }
   if(second===20){
     const layout=await p.evaluate(()=>[...document.querySelectorAll('#moonTable .place, #moonTable .saying')].every(el=>{
       const b=el.getBoundingClientRect()
       return b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&b.left>=0&&el.scrollWidth<=el.clientWidth+2
     }))
     check(layout,'All dish centers and the caption are in the viewport')
   }
   if(second===28)check(await p.locator('#moonTable em:visible').count()===6,'Six fireflies converge on the blue dish')
   if(second===46)check(!row.table.visible,'Seventh dish left to player')
   if([3,6,10,13,17,24,26,27,28,29,31,36,40,43,46].includes(second))await shot('table-'+second)
   if(second===6&&await p.isVisible('#attention'))await p.click('#attention')
  }
  save()
  await wait(s=>s.night.served>=0,2500,20)
  const gift=await read('gift',62,true)
  check(gift.night.taken===-1&&gift.night.gift&&gift.night.plates.every(Boolean)&&gift.stock===before.stock-7,'Teatime debits exactly seven portions and waits for the player')
  check(!await p.isVisible('#mealLetter'),'Meal stays in view without obstructing the dish')
  if(name==='mixed'){
    const sources=gift.night.plates.map(x=>x.source)
    check(new Set(sources).size===2,'Six place settings contain two food sources')
  }
  await clickGift(p);await step(2)
  await wait(s=>s.log.some(o=>o.kind==='reviewEnd'),700,10)
  await read('ending',100,true)
  const ending=await snap(p)
  check(ending.camera.seated&&ending.s.log.filter(o=>o.kind==='take').length===1&&ending.s.log.filter(o=>o.kind==='invite').length===1,'Single invitation and gift, final seated camera')
  check(!await p.isVisible('#mealTrail'),'Guide retired after gift')
  log.events=ending.s.log.map(e=>[e.step,e.kind,e.prayer??''])
  await p.click('#pause');await p.click('#restart');await p.click('#reset');await step(1)
  const fresh=await read('restart')
  check(!fresh.eaten&&!fresh.stock&&!fresh.lamps.length&&fresh.prayer===1&&!await p.isVisible('#mealTrail'),'Restart clears the guide, lamps and food')
  check(!log.errors.length,'No page errors')
  log.complete=true
 }catch(e){log.failure=e.stack.slice(0,780);console.log('FAIL',log.failure,log.errors);await shot('failure').catch(()=>{});process.exitCode=1}
 finally{save();await p.close()}
}
try{for(const k of process.argv.slice(3).length?process.argv.slice(3):['cap','both','mixed'])await test(k)}finally{await browser.close()}

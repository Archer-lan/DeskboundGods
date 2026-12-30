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
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='stage'?join(dir,'Production/Relay/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Relay/edges',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'short',short=name.startsWith('short'),farm=name.includes('field'),nightOnly=name.includes('night'),legacy=tag==='RC74',small=name.endsWith('small')
const p=await browser.newPage({offline:true,viewport:name.endsWith('small')?{width:640,height:360}:{width:1280,height:720}})
const log={sha256:id,script:hash('edges.mjs'),name,checks:[],samples:[],errors:[],shots:{},complete:false}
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
 const all=[...r.town.food,...t.plates,t.gift,...t.couriers.map(c=>c.food),r.town.sites.granary.sack].filter(Boolean)
 assert.equal(s.stock,r.town.food.length)
 assert.equal(all.length,r.town.serial)
 assert.equal(new Set(all.map(x=>x.id)).size,all.length)
 const q={k,farm:[r.farm.phase,r.farm.wait,r.farm.stuck,r.farm.harvested],path:r.farm.path,actor:s.people.braids,plates:t.plates.map(a=>a?.id),all:all.map(x=>x.id),gift:t.gift?.id,dial:await p.isVisible('#sundial'),t:s.tick,ui,on:s.on,zoom:c.zoom,food:s.eaten,stock:s.stock,bridge:s.bridge.cart,road:[r.phase,s.cart.trip,s.cart.food,s.lamps.length,r.cartIndependent,r.signal],water:[s.water.cupLeft,s.water.flood,s.water.flooded],hazard:[h.start,h.end,h.trust,h.fear,r.emergency.actualLoss],night:[t.invited,t.plates.filter(Boolean).length,t.served,t.taken,t.wary],g,pick:g?(await pick(p,g.x,g.y)).target:null,pencil:s.pencil}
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
const reload=async k=>{
 const prior=await state()
 await p.click('#pause');await p.reload()
 await p.waitForFunction(()=>!!window.__desk&&document.getElementById('boot').hidden)
 const save=await snap(p)
 check(save.paused&&save.s.tick===prior.tick&&JSON.stringify(save.s.night.plates)===JSON.stringify(prior.night.plates),'Saved '+k+' progress survives a reload')
 await p.click('#resume');await step(2)
}
const ask=async(k,words)=>{
 await p.click('#mealTrail .news',{timeout:2200})
 await p.click('#mealTrail .how',{timeout:2200})
 const lines=await p.innerText('#mealLetter')
 check(lines.includes(words),k+' includes '+words+' in '+lines.replaceAll('\n',' '))
 await shot(k);await p.keyboard.press('Escape')
 check(!await p.isVisible('#mealLetter')&&!(await snap(p)).paused,'Close '+k+' without pause')
}
const attend=async()=>{await p.click('#attention',{timeout:2400});await settle()}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:30000});await p.click('#whole')
 const start=await read('start',260)
 if(farm){
  await pour(p,{x:-12.5,z:.5},55)
  await wait(s=>s.runtime.farm.independent,5200,24)
  await read('independent',160)
 }else{
 await place({x:5.06,z:.46},'e',true);await aim(p,road)
 if(!short){
  for(let i=1;i<=3;i++){
   await wait(s=>s.cart.trip===i&&s.cart.food===6&&s.runtime.phase==='back'&&s.cart.distance<=9.65,2400,6)
   await pour(p,inlet,80)
   await wait(s=>s.hazard.start>=0&&s.hazard.end<0,150,3)
   await read('loss'+i,0,true)
   await wait(s=>s.cart.food===0&&s.hazard.end>=0,2500,5)
   const q=await read('dry'+i)
   if(!q.hazard.trust)break
  }
 }
 await wait(s=>s.runtime.signal>=0,1600,6)
 await read('lit')
 await aim(p,field)
 const loaded=await wait(s=>s.runtime.cartIndependent,3200,6)
 await read('independent')
 if(short)await place(start.pencil,'q',false)
 }
 await read('building',farm?550:140,true)
 await wait(s=>s.night.invited>=0,3200,15)
 const invite=await read('invited',115,true)
 if(!legacy&&short){
   check(invite.stock===(farm?1:6),'One crop or two carts pays for the first meal')
   await ask('before-help',farm?'蓝瓶盖':'黄铅笔')
 }
 await tap(p,'switch')
 await read('dark',130,true)
 await attend()
 await read('near',0,true)
 if(short){
  await wait(s=>s.night.plates.filter(Boolean).length===(farm?1:6),2000,10)
  const paused=await read('empty',360,true)
  check(await p.isVisible('#moonTable')&&!await p.isVisible('#dinnerBell'),'No bell when supper is short')
  check(paused.night.served<0&&!paused.night.gift&&!paused.stock,'Not enough provisions for the gift')
  await home();await read('back',0,true)
  if(!nightOnly){
   await tap(p,'switch');await read('relit',100,true)
   if(!legacy){
     const label=farm?'看看麦田':'看看粮路'
     check(log.samples.at(-1).ui[0].includes(label),'The camera button leads to the missing food')
     await ask('resolve',farm?'蓝瓶盖':'黄铅笔')
     await p.click('#pause')
     check((await p.innerText('#inspect')).includes(label),'Pause menu offers same lens')
     await p.click('#inspect');await settle();await read('inspect',0,true)
     await home()
   }
  }
  if(farm)await pour(p,{x:-12.5,z:.5},55)
  else await place({x:5.06,z:.46},'e',true)
  const moving=await read('rebuilt',farm?22:90,true)
  if(!legacy&&farm){
    check(moving.runtime.farm.path?.points.length>1&&moving.runtime.farm.path.lane==='dry','Detour avoids the granary on the same bank')
    await reload('detour');await read('recovered',8,true)
  }
  if(!legacy){
    const dial=p.locator('#sundial')
    if(!nightOnly){
      check(await dial.isVisible(),'Time control available during replenishment')
      await dial.click()
      check(await dial.getAttribute('aria-pressed')==='true','Optional speed can be selected')
    }else check(!await dial.isVisible(),'Moonlight stays at ordinary speed')
  }
  const goal=s=>s.stock+s.night.couriers.filter(c=>c.food).length+s.night.plates.filter(Boolean).length+Number(!!s.night.gift)>=7
  await wait(goal,farm?5100:2400,farm?20:8)
  const restored=await read('restored',32,true)
  check(JSON.stringify(paused.night.plates)===JSON.stringify(restored.night.plates),'Previously served plates unchanged')
  if(!legacy){
   check(!await p.isVisible('#sundial')&&await p.getAttribute('#sundial','aria-pressed')==='false','No fast forward after stock arrives')
   if(!nightOnly)await ask('enough','再拉一下')
   if(farm)check(restored.runtime.farm.harvested===2&&!restored.log.some(e=>e.kind==='waterCross'),'Second harvest, no false water crossing')
  }
  if(!nightOnly)await tap(p,'switch')
 }else check(invite.night.wary,'Wary ending reached from real water spills')
 await wait(s=>s.night.served>=0,2000,8)
 await settle();const end=await read('served',0,true)
 if(await p.isVisible('#attention')){await attend();await read('invited-camera',0,true)}
 if(!short&&!legacy){
   const {g,pick}=log.samples.at(-1),v=p.viewportSize()
   check(pick==='gift'&&Math.abs(g.x/v.width-.5)<.11&&Math.abs(g.y/v.height-.5)<.17,'Altar gift close to center, actual pointer target')
   check(log.samples.find(a=>a.k==='served').ui[0].includes('去祭坛收礼'),'Gift wording agrees with altar')
 }
 const after=await clickGift(p)
 await read('lift',36,true);await read('carving',55,true);await read('accepted',49,true)
 check(after.night.taken>=0,'Receive gift by pointer')
 await wait(s=>s.log.some(e=>e.kind==='reviewEnd'),700,10)
 await read('seated',120,true)
 const final=await snap(p)
 log.events=final.s.log.map(e=>[e.step,e.kind])
 check(final.camera.seated&&['invite','take','feast','reviewEnd'].every(name=>log.events.filter(e=>e[1]===name).length===1),'One invitation, one feast, one gift and a seated ending')
 check(log.events.filter(e=>e[1]==='tray').length===7&&log.events.filter(e=>e[1]==='plate').length===6,'Exactly seven trays and six guest plates')
 await p.click('#pause');await p.click('#restart');await p.click('#reset')
 const reset=await read('restart',1)
 check(reset.prayer===1&&!reset.stock&&reset.night.invited<0&&!reset.night.plates.some(Boolean)&&!reset.night.gift,'Reset to first prayer')
 check(!log.errors.length,'No runtime errors')
 log.complete=true
} catch(err){console.log(err.stack,log.errors);log.failure=err.stack;await read('failed',0,true).catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

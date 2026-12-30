import assert from 'node:assert/strict'
import {go,snap,save,shot,anchors,project,advance,pick,moveto} from './browser.mjs'
import {road,field,esc,grab,drag,letGo,tickTo,bridge,aim} from './play.mjs'
import {clickGift,moveHome,tap,dinner,pour,state} from './meal.mjs'
const withCase=(open,name,w=1280,h=720)=>open(w,h,'manual=1&case='+name)
const theta=Math.atan2(11.9,13.5)
const line=d=>({x:Math.cos(theta)*d,z:Math.sin(theta)*d-4})
const flood=line(4.5)
const events=(s,k)=>s.log.filter(e=>e.kind===k)
const plus=async(p,n)=>{await advance(p,n);return state(p)}
const paper=async p=>{const q=await drag(p,'paper',flood,.075);assert.ok(q?.valid,JSON.stringify(q));await letGo(p);return plus(p,11)}
const seedling=async p=>{await pour(p,{x:-4,z:.5},34);return plus(p,2)}
const summary=s=>[s.tick,s.cart.phase,s.cart.trip,s.prayer,s.stock,s.sun,s.hazard.joint,s.hazard.fieldResolved,s.hazard.roadResolved,s.hazard.mural,s.log.slice(-2).map(e=>[e.step,e.kind])]

const eq=assert.deepEqual,results={}
const finish=async(p,id,checks={})=>{
 const v=await snap(p),s=v.s
 eq(p.bootInfo.errors,[])
 results[id]={tick:s.tick,stock:s.stock,checks,env:p.bootInfo,events:s.log.filter(e=>['distress','discardMove','loss','reach','landed','allSafe','rescueHandover','rechecked','deliver','independent','fieldResolved','roadResolved','jointMural','sunHelp','invite','feast','take','reviewStop','relocate'].includes(e.kind)).map(e=>[e.step,e.kind,e.by??e.detail])}
 save('cross-'+id+'.json',{trace:v.trace,inputs:v.inputs,checks,log:s.log,hazard:s.hazard,night:s.night})
 console.log(id,...summary(s).slice(0,6))
 await p.context().close()
}
async function retreat(open){
 const p=await withCase(open,'withdraw')
 const a=await project(p,{x:3.8*Math.cos(theta)+.55*Math.sin(theta),z:-4+3.8*Math.sin(theta)-.55*Math.cos(theta)},-.26)
 const v=await state(p)
 for(const cancel of [true,false]){
   eq((await pick(p,a.x,a.y)).target,'eraser')
   await moveto(p,a);await p.mouse.down()
   await moveto(p,(await anchors(p)).driver,4)
   await moveto(p,await project(p,{x:-5,z:-6},-.26),4)
   await letGo(p,cancel)
   const q=await state(p)
   if(cancel){eq(q,v);continue}
   assert.ok(q.pending);eq(q.eraser,v.eraser)
   await shot(p,'retreat')
   await p.click('#pause');eq(await advance(p,200),false)
   await p.click('#resume');await esc(p)
   eq((await state(p)).pending,null)
 }
 const s=await plus(p,300)
 eq(events(s,'deliver').length,1);eq(s.eaten,6);eq(s.eraser,v.eraser)
 await finish(p,'01-release')
 const flood=await withCase(open,'withdrawFlood')
 const entry=await state(flood)
 assert.ok(entry.pending)
 const risk=await plus(flood,2)
 eq(risk.pending,null);eq(risk.eraser,entry.eraser)
 assert.ok(risk.hazard.start>=0&&risk.cart.food===6)
 await shot(flood,'withdraw-danger')
 const done=await plus(flood,750)
 eq(events(done,'discardMove').length,1)
 eq(done.eraser,entry.eraser);eq(events(done,'deliver').length,1)
 eq(done.eaten,6)
 await finish(flood,'01-flood',{entry:entry.pending,discard:risk.tick,retained:done.eraser})
}
async function joint(open){
 for(const mode of ['field','road','early']){
   const p=await withCase(open,mode==='early'?'jointEarly':'joint')
   const s=await state(p)
   if(mode!=='early')eq(s.prayer,8)
   if(mode==='field')await shot(p,'joint-both')
   if(mode==='field'){await seedling(p);await plus(p,50)}
   else {await paper(p);if(mode==='road')await plus(p,455)}
   const first=await state(p)
   if(mode!=='early'){
      eq(first.prayer,mode==='field'?5:3)
      await tap(p,'altar')
      eq((await state(p)).runtime.emergency.replay,mode==='field'?'road':'field')
      await shot(p,'joint-'+mode)
   }
   if(mode==='field')await paper(p)
   else await seedling(p)
   const v=await plus(p,512)
   eq(events(v,'jointMural').length,mode==='early'?0:1)
   if(mode==='early')eq(events(v,'joint').length,0)
   else{
     eq(events(v,'fieldResolved').length,1);eq(events(v,'roadResolved').length,1)
     for(let i=0;i<2;i++)await tap(p,'altar')
     eq(events(await state(p),'jointMural').length,1)
     if(mode==='field')await shot(p,'joint-picture')
   }
   await finish(p,'02-'+mode,{origin:s.prayer,remaining:first.prayer,resolved:v.hazard})
 }
}
async function miracle(open){
 const p=await withCase(open,'sun')
 let v=await plus(p,30)
 eq([v.cart.trip,v.sun],[0,true])
 await drag(p,'sun',line(16));await plus(p,25)
 await shot(p,'sun-cancel')
 await letGo(p,true)
 v=await state(p);eq([v.cart.trip,v.sun,v.water.sun],[0,true,null])
 const at=v.tick
 await drag(p,'sun',line(16));await letGo(p)
 v=await plus(p,280);assert.ok(v.water.sun&&!v.sun)
 await shot(p,'sun-help')
 await plus(p,80);await aim(p,road)
 const first=await tickTo(p,at+960)
 eq([events(first,'deliver')[0].borrowed,first.sun,first.stock],[true,false,14])
 await aim(p,field)
 const last=await plus(p,1700)
 eq([events(last,'deliver')[1].borrowed,last.sun,last.stock],[false,true,20])
 eq(events(last,'harvest').length,2)
 for(let i=0;i<2;i++)await tap(p,'altar')
 assert.ok((await state(p)).sun)
 await finish(p,'03-charge',{spent:at,afterBorrow:first.sun,second:last.sun})
}
async function rescue(open){
 const p=await withCase(open,'offscreen')
 const a=(await anchors(p)).cup
 await moveto(p,a)
 for(let i=0;i<9;i++)await p.mouse.wheel(0,-120)
 await p.waitForTimeout(720)
 const before=await plus(p,6)
 assert.ok(before.water.tilting&&before.hazard.victims.length===2)
 await shot(p,'alarm')
 await esc(p)
 const release=await snap(p)
 eq([release.paused,release.s.water.tilting,release.s.water.held],[false,false,null])
 eq(release.s.water.drops,before.water.drops)
 await p.click('#rescue',{timeout:2500})
 await p.waitForTimeout(610)
 await plus(p,12);await shot(p,'alarm-near')
 eq(await p.locator('#rescue').isVisible(),false)
 await tickTo(p,5489)
 const aid=await paper(p)
 assert.ok(aid.hazard.victims.some(v=>v.rescuedBy==='player'))
 await shot(p,'two-help')
 await plus(p,85)
 await shot(p,'two-reached')
 const end=await tickTo(p,6980)
 eq(events(end,'landed').length,2);eq(events(end,'loss').length,1)
 eq(new Set(events(end,'landed').map(e=>e.id)).size,2)
 eq(events(end,'deliver').filter(e=>e.trip===3).length,1)
 await finish(p,'04-cooperate',{before:before.water.drops,after:release.s.water.drops,victims:end.hazard.victims})
 for(const mode of ['natural','heat','nohelp']){
   const q=await withCase(open,mode)
   await plus(q,100);await shot(q,'rescue-'+mode)
   const s=await tickTo(q,7300)
   eq(events(s,'landed').length,2);eq(events(s,'rescueHandover').length,1)
   const first=events(s,'deliver').filter(e=>e.trip===3)
   eq(first.length,1)
   eq(first[0].step,mode==='heat'?6140:6540)
   eq(first[0].borrowed,mode==='heat')
   eq(events(s,'independent')[0].step,mode==='heat'?7100:6540)
   if(mode==='nohelp')assert.ok(s.hazard.victims.every(v=>v.rescuedBy==='self'))
   await finish(q,'04-'+mode,{first:first[0].step,by:s.hazard.victims.map(v=>v.rescuedBy)})
 }
}
async function seventh(open){
 const p=await withCase(open,'short')
 const a=await state(p)
 eq([a.stock,a.night.plates.filter(Boolean).length,a.night.gift],[0,6,null])
 await drag(p,'cookie',{x:-4.1,z:-4.35});await letGo(p)
 const wait=await plus(p,190)
 eq([wait.stock,wait.aid,wait.night.served],[0,6,-1]);eq(wait.night.plates,a.night.plates)
 await shot(p,'true-short')
 await tap(p,'switch');await bridge(p)
 const extra=await plus(p,1100)
 eq(extra.stock,6)
 await tap(p,'switch')
 const s=await plus(p,510)
 eq([s.stock,s.aid,s.night.gift.batch],[5,6,3])
 eq(s.night.plates,a.night.plates)
 eq(events(s,'feast').length,1);eq(s.night.taken,-1)
 await shot(p,'extra-served')
 await finish(p,'05-short',{previous:a.night.plates,gift:s.night.gift})
 const r=await withCase(open,'shortAid')
 const six=await state(r)
 eq([six.stock,six.aid,six.night.plates.filter(Boolean).length,six.night.couriers.length],[0,1,6,0])
 await drag(r,'cookie',{x:-4.1,z:-4.35});await letGo(r)
 const fed=await plus(r,190)
 eq([fed.aid,fed.stock,fed.night.served],[7,0,-1])
 await shot(r,'aid-only')
 await tap(r,'switch')
 await drag(r,'pencil',{x:5.06,z:.46},.3)
 for(let i=0;i<8;i++)await r.mouse.wheel(0,120)
 await r.waitForFunction(()=>window.__desk.snapshot().trace.filter(e=>e.kind==='wheel').length===8)
 const path=(await snap(r)).ui.preview
 assert.ok(path.valid&&path.bridge.foot&&!path.bridge.cart)
 await letGo(r)
 const gained=await plus(r,700)
 eq(gained.stock,1)
 await tap(r,'switch')
 const full=await plus(r,520)
 eq([full.stock,full.aid,full.night.gift.id],[0,7,7])
 eq(six.night.plates,full.night.plates)
 eq(events(full,'feast').length,1)
 await finish(r,'05-relief',{original:six.aid,added:fed.aid-six.aid,stock:gained.stock,gift:full.night.gift})
 const q=await withCase(open,'seventhEmpty')
 const b=await state(q)
 eq(b.stock,0);const meal=b.night.couriers[0].food
 await tap(q,'switch');await plus(q,21);await tap(q,'switch')
 const d=await plus(q,210)
 eq(d.night.gift,meal);eq(events(d,'tray').length,7);eq(events(d,'feast').length,1)
 await finish(q,'05-in-hand',{meal})
}
async function late(open){
 const p=await open()
 const s=await dinner(p)
 await tap(p,'switch')
 assert.ok((await moveHome(p,'granary',{x:-8.7,z:-5.4})).valid)
 await letGo(p);await plus(p,55)
 await clickGift(p);await plus(p,93)
 await p.click('#pause')
 const paused=await snap(p)
 eq(await advance(p,90),false)
 await p.click('#resume')
 eq((await snap(p)).camera,paused.camera)
 await plus(p,3);await shot(p,'late-wall')
 await plus(p,149)
 const a=(await anchors(p)).pencil
 console.log('pencil projected',a)
 const b=await p.evaluate(()=>{
   const d=window.__desk
   for(let y=42;y<innerHeight-12;y+=8)for(let x=innerWidth-15;x>20;x-=13)
    if(d.pick(x,y).target==='pencil')return {x,y}
 })
 assert.ok(b,'No visible pencil in current framing')
 await moveto(p,b);await p.mouse.down();await p.mouse.move(b.x-20,b.y-12)
 const handled=await snap(p)
 eq([handled.ui.preview?.id,handled.s.night.review,handled.paused],['pencil',-1,false])
 await shot(p,'late-catch')
 await letGo(p,true)
 const done=await plus(p,100)
 eq(done.stock,s.stock);eq(events(done,'feast').length,1);eq(events(done,'take').length,1)
 await p.click('#pause');await p.click('#restart');await p.click('#confirm button[data-return]')
 eq((await state(p)).night,done.night)
 await p.click('#restart')
 save('cross-06-prior.json',{s:done,inputs:(await snap(p)).inputs,trace:(await snap(p)).trace})
 await p.click('#reset')
 const fresh=await state(p)
 eq([fresh.tick,fresh.sun,fresh.cart.trip,fresh.night.invited,fresh.night.story,fresh.hazard.mural],[0,false,0,-1,null,false])
 await finish(p,'06-late',{at:handled.s.tick,hit:b,review:paused.s.night.review,events:done.log.slice(-8)})
}
await go(async open=>{
 for(const fn of [retreat,joint,miracle,rescue,seventh,late]){
   if(process.argv.length>2&&!process.argv.includes(fn.name))continue
   await fn(open)
 }
 save('cross.json',results)
})

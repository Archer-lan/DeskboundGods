import assert from 'node:assert/strict'
import {go,snap,save,advance,shot,anchors,moveto,project} from './browser.mjs'
import {grab,letGo,tickTo,esc} from './play.mjs'
import {state,tap,moveHome,invite,dinner,clickGift} from './meal.mjs'
const outcomes={}
const events=(s,id)=>s.log.filter(e=>e.kind===id)
const ledger=s=>{
 const n=s.night,t=s.runtime.town
 const queue=[...t.food,...n.plates,n.gift,...n.couriers.map(c=>c.food),t.sites.granary.sack].filter(Boolean)
 assert.equal(s.stock,t.food.length)
 assert.equal(queue.length,t.serial)
 assert.equal(new Set(queue.map(m=>m.id)).size,t.serial)
 return queue.map(m=>m.id)
}
const finish=async(p,mode,other={})=>{
 const v=await snap(p),s=v.s,n=s.night
 const rows=['waterLearned','learned','deliver','harvest','farmIndependent','independent','plan','passed','sackBack','built','invite','evening','plate','giftReady','feast','take','reviewEnd','reviewStop','relocate']
 const details=s.log.filter(e=>rows.includes(e.kind)).map(e=>[e.step,e.kind,e.detail])
 assert.deepEqual(p.bootInfo.errors,[])
 outcomes[mode]={invitation:n.invited,granary:n.granary.done,station:n.station.done,served:n.served,taken:n.taken,
    stock:s.stock,unique:ledger(s).length,story:n.story,plates:[...n.plates,n.gift].map(m=>m?.source),details,...other}
 save('supper-'+mode+'.json',{env:p.bootInfo,inputs:v.inputs,trace:v.trace,tick:s.tick,night:n,log:s.log})
 console.log(mode,n.invited,n.served,s.stock,n.story,n.taken)
 await p.context().close()
}
const base=async(open,mode,stock)=>{
 const p=await open(mode==='first'?1024:1280,mode==='first'?768:720)
 const s=await dinner(p,mode),n=s.night
 assert.equal(s.stock,stock)
 assert.equal(n.taken,-1);assert.equal(n.review,-1)
 assert.equal(events(s,'invite').length,1)
 assert.equal(events(s,'feast').length,1)
 assert.equal(events(s,'tray').length,7)
 assert.equal(events(s,'plate').length,6)
 if(mode==='farm')assert.deepEqual(events(s,'irrigate').map(x=>x.step),[3760,4020])
 if(mode==='first')assert.equal(n.station.done,-1)
 if(mode==='wait')assert.ok(n.station.done>n.granary.done)
 if(mode.startsWith('mixed')||['first','wait'].includes(mode))assert.equal(new Set(n.plates.map(m=>m.source)).size,2)
 assert.equal(n.story,mode==='road'||mode.startsWith('mixed')?'lamp':'water')
 ledger(s)
 await shot(p,'served-'+mode)
 await clickGift(p)
 assert.equal((await state(p)).night.review,0)
 assert.equal((await anchors(p)).gift,undefined)
 const screens=[]
 for(const to of [36,96,183,300]){
   const o=await tickTo(p,s.tick+to)
   if(to===36)assert.ok(Object.values(o.people).filter(a=>a.motion==='toast').length>=3)
   screens.push((await snap(p)).camera)
   if(['road','farm'].includes(mode))await shot(p,mode+'-look-'+to)
   if(to===96&&mode==='farm'){
     await p.click('#pause');assert.equal(await advance(p,6),false)
     assert.deepEqual((await snap(p)).camera,screens.at(-1))
     await p.click('#resume');assert.equal((await state(p)).night.review,96)
   }
 }
 assert.equal(screens.at(-1).seated,true)
 assert.equal((await state(p)).night.review,-1)
 assert.equal((await state(p)).stock,stock)
 await p.mouse.wheel(0,120)
 await p.waitForFunction(()=>window.__desk.snapshot().camera.zoom>30)
 assert.equal((await snap(p)).camera.seated,false)
 await tap(p,'switch')
 const after=await tickTo(p,s.tick+362)
 assert.ok(after.on);assert.equal(after.night.served,n.served)
 assert.equal(events(after,'take').length,1)
 await finish(p,mode,{screens})
}
await go(async open=>{
 for(const [mode,k] of [['farm',7],['road',5],['mixed',19],['mixed-early',13],['first',7],['wait',13]])await base(open,mode,k)
 const p=await open(),start=await invite(p)
 const id='granary',origin=start.night.granary.pose,done=start.night.granary.done
 await tap(p,'switch')
 let s=await tickTo(p,start.tick+251)
 assert.ok(s.night.couriers.some(c=>c.food));ledger(s)
 const suppers=structuredClone(s.night.couriers)
 await tap(p,'switch')
 await advance(p,80)
 assert.deepEqual((await state(p)).night.couriers,suppers)
 await tap(p,'switch')
 s=await tickTo(p,start.tick+80+892)
 assert.equal(s.night.offer,79);assert.equal((await anchors(p)).gift,undefined)
 const a=await project(p,{x:-2.51,z:-7.99},.525)
 await moveto(p,a);await p.mouse.down();await advance(p,2);await letGo(p)
 assert.equal((await state(p)).night.taken,-1)
 await advance(p,60)
 const g=await grab(p,'gift');await moveto(p,{x:g.x+6.5,y:g.y});await letGo(p)
 await grab(p,'gift');await letGo(p,true)
 assert.equal((await state(p)).night.taken,-1)
 await tap(p,'switch')
 const dest={x:-8.7,z:-5.4}
 assert.equal((await moveHome(p,id,{x:-3,z:-6.6})).valid,false)
 await letGo(p)
 assert.equal((await moveHome(p,id,dest)).valid,true)
 await letGo(p,true);assert.deepEqual((await state(p)).night[id].pose,origin)
 assert.equal((await moveHome(p,id,dest,120)).valid,true)
 await shot(p,'home-preview')
 await letGo(p);await advance(p,78)
 s=await state(p)
 assert.ok(Math.abs(s.night[id].pose.x-dest.x)<.03)
 assert.ok(Math.abs(s.night[id].pose.angle-origin.angle-Math.PI/36)<.0001)
 assert.equal(s.night[id].done,done)
 assert.equal(s.stock,7)
 await shot(p,'moved-home')
 await clickGift(p);await advance(p,94);await shot(p,'day-wall')
 await esc(p)
 const stopped=await snap(p)
 assert.equal(stopped.paused,false);assert.equal(stopped.camera.review,false)
 assert.equal(stopped.s.night.review,-1);assert.equal(stopped.s.stock,7)
 assert.equal(events(stopped.s,'invite').length,1)
 assert.equal(events(stopped.s,'feast').length,1)
 await esc(p)
 await p.click('#restart');await p.click('#confirm button[data-return]')
 assert.deepEqual((await state(p)).night,stopped.s.night)
 await p.click('#restart')
 save('before-reset.json',{night:stopped.s.night,inputs:stopped.inputs,trace:stopped.trace,log:stopped.s.log})
 await p.click('#reset')
 const fresh=await snap(p)
 assert.equal(fresh.generation,2);assert.equal(fresh.s.night.invited,-1)
 assert.equal(fresh.s.stock,0);assert.equal(fresh.s.night.story,null)
 assert.equal(fresh.s.night.granary.done,-1);assert.equal(fresh.s.tick,0)
 await finish(p,'cancel',{before:stopped.s.night,after:fresh.s.night})
 save('supper.json',outcomes)
})

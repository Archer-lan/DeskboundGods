import assert from 'node:assert/strict'
import {go,snap,advance,anchors,moveto,project,shot,save,pick,debug} from './browser.mjs'
import {esc,drag,grab,letGo,tickTo,field,near,bridge,aim,road} from './play.mjs'
const first={x:-4,z:.5},second={x:-6.5,z:.5},cap={x:-12.5,z:.5},far={x:11.25,z:2.35}
const direction=Math.atan2(11.9,13.5),c=Math.cos(direction),d=Math.sin(direction)
const shoal={x:7*c+3.42*d,z:-4+7*d-3.42*c},bank={x:4.5*c,z:-4+4.5*d}
const unit=32000, environment={}
const s=p=>snap(p).then(v=>v.s)
const advanceTo=async(p,n)=>{await advance(p,n);return s(p)}
const event=(row,key)=>row.log.filter(e=>e.kind===key).map(e=>e.step)
const finish=async(p,id,meta={})=>{
  const {inputs,s,trace,skipped}=await snap(p)
  assert.deepEqual(p.bootInfo.errors,[])
  const key=s.log.filter(e=>['ear','sown','waterLearned','irrigate','eat','harvest','farmIndependent','passed','recede','closeRoad'].includes(e.kind)).map(e=>[e.kind,e.step])
  environment[id]={...p.bootInfo,key,meta}
  save('field-'+id+'.json',{inputs,log:s.log,env:p.bootInfo,trace,meta,tick:s.tick,skipped})
  console.log(id,key)
  await p.context().close()
}
const pour=async(p,place,ticks,photo)=>{
 await drag(p,'cup',place)
 await p.keyboard.down('Space')
 await advance(p,ticks)
 if(photo)await shot(p,photo)
 await p.keyboard.up('Space')
 await letGo(p,true)
 return advanceTo(p,5)
}
async function put(p,id,target,turns=0){
 const height=id==='cap'?.42:.05
 let screen=await project(p,target,height)
 await grab(p,id)
 await moveto(p,screen,8)
 const before=(await snap(p)).trace.length
 for(let i=0;i<Math.abs(turns);i++)await p.mouse.wheel(0,120*Math.sign(turns))
 if(turns)await p.waitForFunction(n=>window.__desk.snapshot().trace.length>=n,before+Math.abs(turns))
 for(let i=0;i<2;i++){
   const preview=(await snap(p)).ui.preview
   assert.equal(preview?.id,id)
   const prev=await project(p,preview.pose,height)
   const final=await project(p,target,height)
   screen={x:screen.x+final.x-prev.x,y:screen.y+final.y-prev.y}
   await moveto(p,screen)
 }
 const preview=(await snap(p)).ui.preview
 assert.ok(preview?.valid,JSON.stringify(preview))
 await letGo(p)
 await advance(p,0)
 const dest=(await s(p)).water[id]
 assert.ok(Math.hypot(dest.x-target.x,dest.z-target.z)<.03,JSON.stringify(dest))
 return dest
}
async function hands(open,width,height){
 const p=await open(width,height)
 const points=await anchors(p)
 const hits={}
 await shot(p,'table-'+width)
 for(const id of ['cup','cap','paper','ruler','pencil','eraser','cookie','lamp','switch','altar','child','driver','farmer','braids','bun','artisan']){
   const a=points[id]
   assert.ok(a.x>0&&a.x<width&&a.y>0&&a.y<height)
   hits[id]=(await pick(p,a.x,a.y)).target
   assert.equal(hits[id],id)
 }
 for(const id of ['paper','cap','ruler','cup']){
   const old=(await s(p)).water[id]
   await drag(p,id,{x:-5,z:-4})
   assert.equal((await s(p)).water.held,id)
   await letGo(p,true)
   assert.deepEqual((await s(p)).water[id],old)
 }
 await p.keyboard.down('Space')
 await drag(p,'cup',first)
 await advance(p,15)
 assert.equal((await s(p)).water.cupLeft,8*unit)
 await p.keyboard.up('Space')
 await p.keyboard.down('Space')
 await advance(p,44)
 const mid=await s(p)
 assert.equal(mid.water.cupLeft,6*unit)
 assert.equal(mid.water.drops.length,5)
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 const paused=await snap(p)
 assert.ok(paused.paused&&!paused.s.water.held&&!paused.s.water.tilting)
 assert.equal(await advance(p,50),false)
 await p.keyboard.up('Space')
 await p.mouse.up()
 await p.click('#resume')
 await advance(p,5)
 const awake=await s(p)
 assert.equal(awake.water.plots[0].water,2*unit)
 assert.equal(awake.water.cupLeft,6*unit)
 await finish(p,'hands-'+width,{hits,points})
}
async function farm(open){
 const p=await open()
 await pour(p,first,44,'field-watering')
 const filled=await pour(p,cap,54,'field-cap')
 assert.equal(filled.water.capLeft,2.5*unit)
 await tickTo(p,1048); await shot(p,'field-ears')
 await tickTo(p,1315); await shot(p,'field-fetch')
 const start=event(filled,'watered')[0]
 assert.equal(start,49)
 const learned=await tickTo(p,start+1360)
 assert.ok(learned.sun&&learned.runtime.farm.learned)
 await shot(p,'field-first-bowl')
 const a=(await anchors(p)).sun
 assert.ok(a)
 await drag(p,'sun',{x:-1.2,z:-3.05})
 await letGo(p)
 assert.ok((await s(p)).sun)
 await drag(p,'sun',bank)
 assert.ok(!(await s(p)).water.sun)
 await shot(p,'sun-preview')
 await letGo(p)
 assert.ok(!(await s(p)).sun)
 await advance(p,2)
 await shot(p,'sun-live')
 const done=await tickTo(p,start+1620)
 assert.equal(done.water.capLeft,.5*unit)
 assert.equal(done.water.plots[1].water,2*unit)
 assert.equal(done.stock,1)
 const dark=await tickTo(p,start+1761)
 assert.ok(!dark.water.sun&&!dark.sun)
 const good=await tickTo(p,start+3420)
 assert.deepEqual([good.eaten,good.stock,good.runtime.farm.independent,good.sun],[6,8,true,true])
 assert.deepEqual(event(good,'irrigate'),[start+1360,start+1620])
 assert.deepEqual(event(good,'harvest'),[start+1500,start+3420])
 await shot(p,'field-finish')
 await debug(p,true)
 await advance(p,0)
 await shot(p,'field-debug')
 await finish(p,'farm')
}
async function blocked(open,moveCap){
 const p=await open()
 await drag(p,'cookie',near);await letGo(p);await advance(p,80)
 await pour(p,first,44)
 await pour(p,cap,54)
 await put(p,'cap',far)
 await tickTo(p,1400)
 let v=await s(p)
 assert.equal(v.water.capLeft,2.5*unit)
 assert.equal(v.prayer,4)
 assert.equal(v.runtime.farm.wait,'取水路断了')
 await shot(p,'field-blocked')
 if(moveCap){
   await put(p,'cap',cap)
 }else{
   await put(p,'ruler',shoal,7)
   await aim(p,{x:2.4,z:1})
 }
 let next=await advanceTo(p,moveCap?555:520)
 if(!moveCap){
   await shot(p,'field-ruler')
   assert.ok(next.log.some(e=>e.kind==='scoop'))
   await advance(p,1430)
   await aim(p,field)
 }
 next=await advanceTo(p,2300)
 assert.equal(event(next,'irrigate').length,2)
 assert.ok(next.stock>=14)
 await finish(p,moveCap?'cap-back':'ruler',{after:next.water.capLeft})
}
async function flooded(open){
 const p=await open()
 await bridge(p)
 await pour(p,first,164,'flood-pour')
 let state=await advanceTo(p,40)
 assert.ok(state.water.flooded&&state.runtime.closed)
 const initial=state.water.flood
 await shot(p,'flood-high')
 await put(p,'paper',bank)
 state=await advanceTo(p,9)
 assert.ok(state.water.flooded&&state.water.paperLeft<4*unit)
 state=await advanceTo(p,6)
 assert.ok(!state.water.flooded&&state.water.paperLeft<4*unit)
 await aim(p,road)
 state=await advanceTo(p,145)
 assert.ok(!state.runtime.closed&&state.cart.distance>0)
 await shot(p,'flood-restored')
 await finish(p,'flood',{initial})
}
async function mixed(open){
 const p=await open()
 await pour(p,first,44)
 await bridge(p)
 await advance(p,800)
 const old=(await s(p)).water.plots[0].growth
 await aim(p,road)
 const waiting=await advanceTo(p,900)
 assert.equal(waiting.water.plots[0].growth,old)
 assert.ok(waiting.cart.phase==='unload')
 await aim(p,field)
 const late=await advanceTo(p,2240)
 assert.deepEqual([late.eaten,late.stock,late.station],[6,13,'passed'])
 assert.equal(event(late,'eat').length,1)
 await finish(p,'mixed',{old,station:late.station})
}
await go(async open=>{
 const subset=process.argv.slice(2)
 for(const [name,test] of Object.entries({
   desktop:()=>hands(open,1280,720),small:()=>hands(open,1024,768),farm:()=>farm(open),
   cap:()=>blocked(open,true),ruler:()=>blocked(open,false),flood:()=>flooded(open),mixed:()=>mixed(open)
 }))if(!subset.length||subset.includes(name))await test()
 if(!subset.length)save('field-summary.json',environment)
})

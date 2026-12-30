import assert from 'node:assert/strict'
import {go,advance,snap,save,shot,anchors,moveto} from './browser.mjs'
import {tap,state,clickGift} from './meal.mjs'
import {drag,letGo,esc,near,grab} from './play.mjs'
const records={}
const eq=assert.deepEqual
const reload=async p=>{
 await p.reload();await p.waitForFunction(()=>!!window.__desk)
 return snap(p)
}
const stats=p=>p.evaluate(()=>window.__desk.saveInfo())
const resume=p=>p.click('#resume',{timeout:3000})
const count=(s,id)=>s.log.filter(e=>e.kind===id).length
async function final(p){
 eq(p.bootInfo.errors,[])
 await p.context().close()
}
async function tray(open){
 const p=await open(1280,720,'manual=1&case=seventhEmpty')
 const s=await state(p)
 eq([s.night.plates.filter(Boolean).length,s.stock,s.night.couriers[0].target,s.night.couriers[0].food.id],[6,0,6,7])
 await p.click('#pause')
 const before=await stats(p)
 const q=await reload(p)
 assert.ok(q.paused&&q.s.tick===s.tick)
 eq(q.s.night,s.night)
 await shot(p,'restored-tray')
 await resume(p);await advance(p,209)
 eq((await state(p)).night.served,-1)
 await advance(p,1)
 const end=await state(p)
 eq([end.stock,end.night.served,end.night.taken,count(end,'feast'),count(end,'tray')],[0,s.tick+210,-1,1,7])
 await clickGift(p);await advance(p,100)
 const orig=await snap(p)
 const after=await reload(p)
 eq(after.s.night,orig.s.night);eq(after.camera,orig.camera);assert.ok(after.paused)
 await resume(p);await advance(p,200)
 const f=await snap(p)
 eq([count(f.s,'take'),count(f.s,'reviewEnd'),f.camera.seated],[1,1,true])
 records.tray={before,ticks:[s.tick,q.s.tick,end.tick,after.s.tick,f.s.tick],camera:after.camera,events:f.s.log}
 await p.click('#pause');await p.click('#restart')
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 eq((await snap(p)).phase,'menu')
 await p.click('#restart');await p.click('#reset')
 const fresh=await reload(p)
 eq([fresh.s.night.invited,fresh.s.night.taken,fresh.s.sun,fresh.s.stock,fresh.generation],[-1,-1,false,0,2])
 await final(p)
}
async function lost(open){
 const p=await open(1280,720,'manual=1&case=tucked')
 await p.click('#pause');await p.click('#find')
 eq(await p.locator('#options button').count(),1)
 await p.click('#options button')
 await shot(p,'find-napkin')
 await p.click('#options button')
 const fixed=await state(p)
 assert.equal(fixed.water.paperTucked,false)
 assert.equal(fixed.water.paperLeft,64000)
 eq(await p.locator('#options button').count(),0)
 await esc(p);await resume(p)
 const a=(await anchors(p)).paper
 assert.ok(a.x>0&&a.x<1280&&a.y>0&&a.y<720)
 await grab(p,'paper');await letGo(p)
 eq(count(fixed,'putTool'),1)
 const restored=await reload(p)
 eq(restored.s.water.paper,fixed.water.paper)
 records.paper={after:fixed.water.paper,amount:fixed.water.paperLeft,anchor:a}
 await final(p)
}
async function cup(open){
 const p=await open()
 await drag(p,'cup',{x:-4,z:.5})
 await p.keyboard.down('Space');await advance(p,44)
 const v=await state(p)
 assert.ok(v.water.tilting&&v.water.drops.length)
 const q=await reload(p)
 assert.ok(q.paused)
 eq([q.s.water.cupLeft,q.s.water.held,q.s.water.tilting,q.s.tick],[192000,null,false,44])
 eq(q.s.water.drops,v.water.drops)
 await p.keyboard.up('Space');await p.mouse.up()
 await resume(p);await advance(p,5)
 eq((await state(p)).water.plots[0].water,64000)
 await p.click('#pause');await p.click('#find')
 eq(await p.locator('#options button').count(),0)
 records.cup={tick:q.s.tick,drops:q.s.water.drops,held:q.s.water.held,cup:q.s.water.cupLeft}
 await final(p)
}
async function invalid(open){
 const p=await open()
 const cases=[]
 for(const kind of ['broken','version','driver','duplicate','sun']){
   await drag(p,'cookie',near);await letGo(p);await advance(p,150)
   await p.click('#pause')
   await p.evaluate(kind=>{
     const key=Object.keys(sessionStorage).find(k=>k.startsWith('DeskboundGods:'))
     const saved=JSON.parse(sessionStorage.getItem(key)),v=saved.snapshot
     if(kind==='version')saved.schema=0
     if(kind==='driver')v.cart.driver='absent'
     if(kind==='sun')v.water.sun={until:v.tick+1000,at:v.light}
     if(kind==='duplicate'){
       const meal={id:1,source:'plot',batch:1}
       v.runtime.town.serial=2;v.runtime.town.food=[meal];v.stock=1;v.night.plates[0]=meal
     }
     window.addEventListener('pagehide',()=>sessionStorage.setItem(key,kind==='broken'?'{':JSON.stringify(saved)))
   },kind)
   const q=await reload(p)
   eq([q.s.tick,q.paused,(await stats(p)).unreadable],[0,false,true])
   cases.push(kind)
 }
 await p.click('#pause')
 await resume(p)
 const popup=await Promise.all([p.waitForEvent('popup'),p.evaluate(()=>{window.open(location.href,'_blank')})]).then(([page])=>page)
 await popup.waitForFunction(()=>!!window.__desk)
 eq([(await snap(popup)).s.tick,(await snap(popup)).paused],[0,false])
 await popup.close()
 records.rejected=cases;records.duplicateTab='fresh'
 await final(p)
}
async function disabled(open){
 for(const kind of ['quota','denied']){
   const p=await open()
   await p.addInitScript(kind=>{
     if(kind==='denied')Object.defineProperty(window,'sessionStorage',{get(){throw new DOMException('No storage','SecurityError')}})
     else Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')}
   },kind)
   const q=await reload(p)
   if(q.paused)await resume(p)
   await drag(p,'cookie',near);await letGo(p)
   await advance(p,150);await p.click('#pause')
   assert.ok((await stats(p)).unavailable)
   assert.ok(await p.locator('#storageHint').isVisible())
   await resume(p);await advance(p,2)
   records[kind]={tick:(await state(p)).tick,available:false,continued:true}
   await final(p)
 }
}
async function wheel(open){
 const p=await open()
 const series=(dy,mode=0,n=1,ctrlKey=false)=>p.evaluate(({dy,mode,n,ctrlKey})=>{
    for(let i=0;i<n;i++)document.querySelector('canvas').dispatchEvent(new WheelEvent('wheel',{deltaMode:mode,deltaY:dy,clientX:636,clientY:355,cancelable:true,ctrlKey}))
 },{dy,mode,n,ctrlKey})
 await series(-25,0,4,true);await series(-25,0,3)
 eq((await snap(p)).camera.zoom,32)
 await series(-25);await series(-3,1);await series(-1,2);await series(-120)
 await p.waitForTimeout(850)
 const zoom=(await snap(p)).camera.zoom
 assert.ok(Math.abs(zoom-32*.85**4)<.05)
 await p.mouse.dblclick(80,50)
 await p.waitForTimeout(1000)
 await drag(p,'pencil',{x:3,z:-5},.3)
 await series(-25,0,16)
 const v=await snap(p)
 assert.ok(Math.abs(v.ui.preview.pose.angle*180/Math.PI+20)<1e-6)
 records.wheel={zoom,turn:v.ui.preview.pose.angle*180/Math.PI}
 await letGo(p,true)
 await final(p)
}
await go(async open=>{
 for(const f of [tray,lost,cup,invalid,disabled,wheel]){
  if(process.argv.length>2&&!process.argv.includes(f.name))continue
  console.log('testing',f.name);await f(open);console.log('pass',f.name)
 }
 save('session.json',records)
})

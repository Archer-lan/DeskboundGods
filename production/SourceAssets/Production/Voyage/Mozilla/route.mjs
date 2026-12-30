// Use a paired control for this day's input. Do not compare RC19 to
// timers or logistics of a different route, resolution or release.
import {sha,evidence} from './firefox.mjs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export async function route({p,row,mark,frame,mode,snap,tickTo,advance,bridge,drag,letGo,aim,road,field,pour,tap,clickGift}){
 row.routeDriver=sha(fileURLToPath(import.meta.url))
 row.clock='Real browser events, fixed 20 Hz simulation manually advanced. All rules run; sampled rendering. Integer 1920 x 1080 pixels.'
 mark('fresh',row.boot.lab&&await p.evaluate(()=>__desk.info().manual&&__desk.snapshot().s.tick===0))
 await p.click('#whole');await p.mouse.move(60,114)
 const farm=mode==='field',mix=mode==='mixed'
 const get=async()=> (await snap(p)).s
 const wait=async(fn,max,step=24)=>{
   const from=await get()
   let s=from
   while(!fn(s)&&s.tick-from.tick<max){await advance(p,step);s=await get()}
   assert.ok(fn(s),'Missing '+fn.toString()+' at '+s.tick)
   return s
 }
 if(farm){
    await tickTo(p,257)
    const pos={x:-1.2,z:-3.05}
    await drag(p,'cookie',pos,.427);await letGo(p,true)
    mark('cancelled',!(await get()).pieces)
    await drag(p,'cookie',pos,.427);await letGo(p)
    mark('on dish',(await get()).gifts.length===1)
    await wait(s=>s.runtime.giftInHand>0,360,4)
    await frame('hold')
    const served=await wait(s=>s.eaten===6,250,4)
    mark('six portions',!served.gifts.length&&!served.runtime.giftInHand&&served.pieces===1)
    await tickTo(p,2292)
    await pour(p,{x:-12.5,z:.5},54)
    mark('cap receives water',(await get()).water.capLeft>0)
    await advance(p,1)
    await pour(p,{x:-4,z:.5},44)
    await wait(s=>s.water.bowl===32000,2600,10)
    await frame('water')
    await p.click('#pause')
    mark('pause holds bowl',!(await advance(p,10))&&(await get()).water.bowl===32000)
    await p.click('#resume')
    await wait(s=>s.water.bowl===0,600,5)
 }else{
    if(mix){
       await tickTo(p,1451)
       await drag(p,'cup',{x:-4,z:.5});await p.keyboard.down('Space')
       await advance(p,24)
       const s=await get()
       mark('active stream',s.water.tilting&&s.water.drops.length>0)
       await frame('pour')
       await advance(p,20);await p.keyboard.up('Space');await letGo(p,true);await advance(p,6)
       const grown=await wait(q=>q.log.some(e=>e.kind==='harvest'),3000,25)
       mark('field before road',grown.eaten===6&&grown.stock===1&&!grown.cart.trip)
       await advance(p,300)
    }
    await bridge(p)
    await advance(p,5)
    mark('pencil crossing',(await get()).bridge.cart)
    if(mix)await advance(p,295)
    else await tickTo(p,2400)
    await aim(p,road)
    if(mix){await advance(p,500);await pour(p,{x:-6.5,z:.5},44)}
    const full=await wait(s=>s.cart.food===6&&s.cart.distance<s.runtime.route.exit-.35&&s.cart.distance>s.runtime.route.entry+.35,1600,12)
    mark('return loaded',full.cart.phase==='back'&&full.cart.food===6)
    await frame('cargo')
    await wait(s=>s.log.some(e=>e.kind==='deliver'),950,15)
    if(mix)await advance(p,238)
    else await tickTo(p,4200)
    await aim(p,field)
    await wait(s=>s.runtime.cartIndependent,3700,34)
    mark('village lighting',(await get()).lamps.length===3)
    await frame('lights')
 }
 const ready=await wait(s=>s.night.invited>=0,8900,60)
 mark('invited',ready.eaten===6&&ready.stock===(farm?14:mix?26:12))
 await frame('invitation')
 await tap(p,'switch')
 const supper=await wait(s=>s.night.served>=0,1700,15)
 mark('six friends and guest',supper.night.plates.filter(Boolean).length===6&&!!supper.night.gift&&supper.stock===ready.stock-7)
 await frame('feast');await advance(p,60)
 const at=(await get()).tick
 await clickGift(p)
 const offer=await get()
 mark('accepted',offer.night.taken===at&&offer.night.review===0)
 await advance(p,92);await frame('gift')
 await advance(p,211)
 const seat=await snap(p)
 mark('seated and counted once',seat.camera.seated&&seat.s.night.review===-1&&seat.s.stock===ready.stock-7&&seat.s.log.filter(v=>v.kind==='take').length===1)
 await frame('seat')
 await p.keyboard.press('Home');await p.waitForFunction(()=>__desk.snapshot().camera.zoom>31.99)
 await tap(p,'switch');await advance(p,62)
 const v=await snap(p),s=v.s
 mark('back in village',!v.camera.seated&&s.on&&s.stock===ready.stock-7)
 const clean=o=>JSON.parse(JSON.stringify(o,(_,v)=>typeof v==='number'?+v.toFixed(5):v))
 row.trace=clean({inputs:v.inputs,log:s.log,night:s.night})
 row.events=s.log.length;row.inputs=v.inputs.length
 row.result={invited:s.night.invited,served:s.night.served,taken:s.night.taken,story:s.night.story,stock:s.stock,plates:s.night.plates.map(q=>q.source)}
 mark('food source and ending',s.night.story===(farm?'water':'lamp')&&(mix?new Set(row.result.plates).size===2:row.result.plates.every(x=>x===(farm?'plot':'trip'))))
 if(row.browser.browser==='firefox'){
   const id=process.argv[4]
   assert.match(id,/^chrome-(field|mixed|road)-[\dTZ]+$/)
   const ref=join(evidence,id,'report.json'),control=JSON.parse(readFileSync(ref))
   assert.ok(control.sha256===row.sha256&&control.mode===mode&&control.complete&&control.routeDriver===row.routeDriver)
   row.paired={id,digest:sha(ref)}
   row.comparison={night:JSON.stringify(row.trace.night)===JSON.stringify(control.trace.night),orderedInputs:JSON.stringify(row.trace.inputs)===JSON.stringify(control.trace.inputs),log:JSON.stringify(row.trace.log)===JSON.stringify(control.trace.log)}
   mark('all inputs, event values, times and ending agree to five decimals',Object.values(row.comparison).every(Boolean))
 }
}

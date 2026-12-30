// Use a paired control for this day's input. Do not compare RC76 to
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
    const afterCancel=(await get()).tick
    assert.ok(await advance(p,0))
    assert.equal((await get()).tick,afterCancel)
    await drag(p,'cookie',pos,.427);await letGo(p)
    mark('on dish',(await get()).gifts.length===1)
    await wait(s=>s.runtime.giftInHand>0,360,4)
    const cookie=await get(),grip=cookie.runtime.offering
    mark('contact precedes pickup',grip&&grip.piece===cookie.runtime.giftInHand&&grip.pick-grip.begin===9&&cookie.tick-grip.pick<4)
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
 await advance(p,33);await frame('hand');await advance(p,59);await frame('gift')
 await advance(p,211)
 const seat=await snap(p)
 mark('seated and counted once',seat.camera.seated&&seat.s.night.review===-1&&seat.s.stock===ready.stock-7&&seat.s.log.filter(v=>v.kind==='take').length===1)
 await frame('seat')
 // Verify the real layer on the packed build at the edges of the fade.
 const title=()=>p.evaluate(()=>{
   const stage=document.getElementById('epilogue'),main=stage.querySelector('strong')
   const style=getComputedStyle(stage),bounds=main.getBoundingClientRect()
   return {hidden:stage.hidden,alpha:+style.opacity,title:main.textContent,
     contains:bounds.x>0&&bounds.y>0&&bounds.right<innerWidth&&bounds.bottom<innerHeight,
     passThrough:style.pointerEvents==='none',baked:style.backgroundImage.includes('data:image/png'),
     notice:!document.getElementById('attention').hidden}
 })
 await advance(p,83)
 const before=await title()
 await advance(p,1)
 const start=await title()
 mark('fade in from zero',before.hidden&&!start.hidden&&start.alpha===0)
 await advance(p,19)
 const shown=await title()
 mark('ending title, shade and postcard',!shown.hidden&&shown.alpha===1&&shown.passThrough&&shown.baked&&shown.contains&&shown.notice&&shown.title===(farm?'一穗麦，七份饭':mix?'同桌':'灯火过桥'))
 await frame('closing')
 await advance(p,191)
 const dim=await title()
 await advance(p,13)
 const after=await title()
 mark('fade out and keep postcard',dim.alpha>0&&dim.alpha<1&&!dim.hidden&&after.hidden&&after.notice)
 row.closing={before,start,shown,dim,after}

 await p.keyboard.press('Home');await p.waitForFunction(()=>__desk.snapshot().camera.zoom>31.99)
 await tap(p,'switch');await advance(p,62)
 const v=await snap(p),s=v.s
 mark('back in village',!v.camera.seated&&s.on&&s.stock===ready.stock-7)
 const clean=o=>JSON.parse(JSON.stringify(o,(_,v)=>typeof v==='number'?+v.toFixed(5):v))
 // Read the actual ending in the modal, then pick up the same game.
 await p.click('#pause')
 await p.click('#snap')
 await p.waitForFunction(()=>!document.getElementById('turnCard').hidden)
 await p.click('#turnCard')
 await p.click('#readCard')
 await p.waitForFunction(()=>document.getElementById('folio').open)
 const sheet=await p.evaluate(()=>{
   const $=id=>document.getElementById(id)
   return {route:$('reply').dataset.route,page:$('folioPage').getAttribute('aria-label'),active:document.activeElement.id,reply:$('reply').getAttribute('aria-label')}
 })
 mark('letter and focus',sheet.route===(farm?'farm':mode)&&sheet.active==='putAway'&&sheet.page===sheet.reply)
 await p.click('#readInk')
 const ink=await p.evaluate(()=>{
   const el=id=>document.getElementById(id)
   const ids=Array.from(document.querySelectorAll('[id]'),e=>e.id)
   const title=el('folioGreeting'),box=title.getBoundingClientRect()
   return {unique:ids.length===new Set(ids).size,heading:title.innerText,signature:el('signed').innerText,
     lines:el('words').innerText,visible:box.width>1&&box.height>1&&box.top>=0&&box.bottom<=innerHeight&&
     title.closest('#typed')!==null&&getComputedStyle(title).visibility==='visible'}
 })
 mark('legible heading',ink.unique&&ink.visible&&ink.heading==='给桌边的你'&&ink.signature==='黄帽子和大家')
 const lines=ink.lines
 mark('typeset letter',ink.heading+'。'+lines.replaceAll('\n','')+' '+ink.signature+'。'===sheet.reply)
 await frame('letter')
 await p.keyboard.press('Escape')
 mark('return to letter',await p.evaluate(()=>!document.getElementById('folio').open&&document.activeElement.id==='readCard'&&!document.getElementById('reply').hidden))
 await p.keyboard.press('Escape')
 await p.click('#resume')
 const afterMail=await snap(p)
 mark('reading preserves supper',afterMail.s.tick===s.tick&&JSON.stringify(s.night)===JSON.stringify(afterMail.s.night))
 mark('close clears type',await p.evaluate(()=>['folioGreeting','words','signed'].every(k=>!document.getElementById(k).textContent)))
 row.mail={...sheet,...ink}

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

// Run with node paths.mjs against the existing A5 portable build.
// Player actions only. The lab clock runs every fixed simulation step, while
// scene probes and portraits intentionally sample selected display frames.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const root=new URL('../../../',import.meta.url)
const html=new URL('Builds/双辫子试玩-A5.html',root)
const out=new URL('Builds/SampleA_Evidence/Polish/',root)
process.env.GRAYBOX_RESULTS=fileURLToPath(out)
const {go,snap,save,shot,advance}=await import('../../../Game/Prayer/tests/browser.mjs')
const {drag,letGo,bridge,tickTo,near,aim,road,field}=await import('../../../Game/Prayer/tests/play.mjs')
const {tap,pour,clickGift}=await import('../../../Game/Prayer/tests/meal.mjs')
const sha=b=>createHash('sha256').update(b).digest('hex')
const hash=p=>sha(readFileSync(p))
const compact=n=>Math.round(n*1e5)/1e5
const roundTree=x=>JSON.parse(JSON.stringify(x,(_,n)=>typeof n==='number'?compact(n):n))
const signature=r=>sha(JSON.stringify(roundTree(r))).slice(0,16)
const viewport={width:1280,height:720}
const report={build:'双辫子试玩-A5.html',sha256:hash(html),tool:hash(new URL(import.meta.url)),
  mode:'file, lab=1, manual=1, 20 Hz, separate fresh contexts, Playwright pointer/wheel/keys',
  coverage:'Scripted functional checks, no human observers. Simulation steps are complete. Model, prop, transform and pose checks cover sampled frames only. Portraits use the optional lab camera on the same scene. No triangle intersection or timing-performance claim.',
  units:'H, world XYZ. Water stored in game units. Grips are distances to the head, handRadius is distance to the held object center. Pose digest uses 17 world matrices rounded to 5 decimals. bowlTurns lists single-tick bowl center distances over .25H.',
  viewport,routes:{},issues:[]}
function check(ok,where){
  if(!ok){report.issues.push(where);console.warn('FAIL',where)}
}
function ledger(s){
  const n=s.night,t=s.runtime.town
  const queue=[...t.food,...n.plates,n.gift,...n.couriers.map(c=>c.food),t.sites.granary.sack].filter(Boolean)
  assert.equal(s.stock,t.food.length)
  assert.equal(queue.length,t.serial)
  assert.equal(new Set(queue.map(x=>x.id)).size,t.serial)
  return queue.length
}
async function run(browser,key,invite,remaining){
 const reference='Game/Prayer/test-output/r4b/supper-'+key+'.json'
 const source=new URL(reference,root)
 const baseline=JSON.parse(readFileSync(source,'utf8'))
 const ctx=await browser.newContext({viewport,deviceScaleFactor:1})
 const p=await ctx.newPage()
 const result=report.routes[key]={reference,sourceSHA256:hash(source),errors:[],shots:[],samples:[],pauses:[]}
 p.on('pageerror',e=>result.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')result.errors.push(m.text().slice(0,300))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))result.errors.push('network '+r.url().slice(0,180))})
 p.on('requestfailed',r=>result.errors.push(r.url().slice(0,180)))
 await p.goto(html.href+'?lab=1&manual=1')
 await p.waitForFunction(()=>!!window.__desk?.live)
 result.env=await p.evaluate(()=>window.__desk.info())
 assert.ok(result.env.manual)
 const identities=new Set(),counts=new Set(),motions=new Set(),modes=new Set()
 const prefix='paths-'+key+'-'
 const mark=(ok,msg,t)=>check(ok,key+' @'+t+' '+msg)
 async function photo(label,lens){
   const name=prefix+label
   if(lens){
     // Read the framebuffer immediately after rendering this portrait. The next
     // regular draw uses the game's unchanged playing camera.
     const png=await p.evaluate(lens=>{
        if(!window.__desk.portrait(lens))throw Error('Portrait unavailable')
        return document.querySelector('canvas').toDataURL('image/png').split(',')[1]
     },lens)
     writeFileSync(new URL(name+'.png',out),Buffer.from(png,'base64'))
   }else await shot(p,name)
   result.shots.push({name:name+'.png',tick:result.samples.at(-1).tick,camera:lens||'play'})
 }
 async function at(t,label='',lens=''){
   const s=await tickTo(p,t)
   const h=await p.evaluate(()=>window.__desk.live())
   const a=s.people.braids, mode=h.mode, motion=h.motion
   identities.add(h.model);counts.add(h.meshCount);motions.add(a.motion);modes.add(mode)
   const validRig=h.rig.length===17&&h.rig.every(m=>m.length===16&&m.every(Number.isFinite)
       &&Math.abs(m[15]-1)<1e-5&&[0,4,8].every(j=>Math.hypot(...m.slice(j,j+3))>1e-7))
   if(!result.bones)result.bones=h.names
   mark(h.model&&identities.size===1&&h.fit&&!h.gray&&h.meshCount>0&&counts.size===1,'identity/visibility',t)
   mark(validRig&&h.names.join()==result.bones.join(),'rig',t)
   mark(h.p===a.motion&&Math.abs(h.time-t/20)<1e-4,'render state',t)
   const delta=Math.hypot(h.point[0]-a.x,h.point[2]+a.z)
   mark(delta<.161&&h.position.every(Number.isFinite),'interpolated XZ anchor',t)
   mark(h.eyes>=0&&h.eyes<=1,'eyes',t)
   if(t<s.runtime.meal||s.runtime.meal<0)mark(!h.expression.joy,'premature smile',t)
   if(h.cookie)mark(h.biscuitScale?.every(x=>x===1),'gift scale',t)
   if(h.shares.length)mark(s.log.some(e=>e.kind==='collect'&&e.step===s.runtime.meal&&e.served===6&&e.source==='gift')
       &&s.eaten===6&&t-s.runtime.meal<64,'incorrect source for biscuit portions',t)
   const active=a.motion==='basket'&&s.prayer===1&&s.eaten<6&&!s.night.setup
   const isWater=['bowl','scoop','water','pour'].includes(motion)
     ||motion==='thanks'&&s.runtime.farm.carrier==='braids'&&t===s.runtime.farm.lastPour
   const expected=active?'basket':isWater?'water':'body'
   mark(mode===expected,'mode '+mode+' expected '+expected,t)
   mark(h.water===+isWater&&(!h.water||!h.portion),'water bowl',t)
   // First meal: the second bite finishes by 1.56 s. The remainder of that
   // same eat action includes a free-handed thank-you. Supper uses sit.
   const holding=['carry','load','unload'].includes(motion)||motion==='eat'&&(t-a.since)/20<1.56
   mark(h.portion===+holding,'food portion on '+motion,t)
   const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
   const xyz=name=>h.rig[h.names.indexOf(name)].slice(12,15)
   const grips=['Grip_L','Grip_R'].map(xyz)
   const object=h.food[0]||h.bowl[0]
   const handRadius=object?grips.map(g=>distance(g,object)):undefined
   if(object)mark(handRadius.every(r=>r<.47),'object too far from grips',t)
   const prev=result.samples.at(-1)
   const bowlDelta=prev?.tick===t-1&&prev.bowl&&h.bowl[0]?distance(prev.bowl,h.bowl[0]):undefined
   const row={tick:t,motion:a.motion,since:a.since,rendered:motion,mode,job:s.runtime.town.working.braids??null,
     fit:h.fit,gray:h.gray,skinnedParts:h.meshCount,shares:h.shares.length,expression:h.expression,biscuitScale:h.biscuitScale,
     eyes:h.eyes,pose:signature(h.rig),point:h.point,offsetXZ:delta,water:h.water,portion:h.portion,
     angle:h.angle,bowlDelta,handRadius,grips:grips.map(v=>distance(v,xyz('Head'))),
     food:h.food[0],bowl:h.bowl[0],bowlUnits:s.water.bowl,cap:s.water.capLeft,stock:s.stock,eaten:s.eaten,
     blend:h.blending,review:s.night.review}
   result.samples.push(roundTree(row))
   if(label)await photo(label,lens)
   return s
 }
 async function series(...times){for(const t of times)await at(t)}
 async function windowTicks(start,end){for(let t=start;t<=end;t++)await at(t)}
 async function pause(){
    await p.click('#pause')
    const before=await snap(p),frozen=await p.evaluate(()=>window.__desk.live())
    assert.ok(before.paused)
    assert.equal(await advance(p,6),false)
    const after=await snap(p)
    assert.deepEqual(after.s,before.s)
    assert.deepEqual(after.camera,before.camera)
    assert.deepEqual(await p.evaluate(()=>window.__desk.live()),frozen)
    await p.click('#resume')
    const resumed=await snap(p)
    assert.equal(resumed.paused,false)
    assert.deepEqual(resumed.s,before.s)
    result.pauses.push({tick:before.s.tick,mode:frozen.mode,review:before.s.night.review,frozen:true,resumed:true})
 }
 console.log(key,'starting')
 await at(0)
 if(key==='farm'){
   await drag(p,'cookie',near);await letGo(p)
   await series(1,2,4,7,20);await windowTicks(39,54)
   await at(55,'carry','side')
   await windowTicks(70,84)
   await at(85,'eat','close')
   await series(100,103,104,105,137,138,174,2292)
   await pour(p,{x:-12.5,z:.5},54)
   await at(2351)
   await pour(p,{x:-4,z:.5},44)
   await series(2400,2401,2452,3201,3330,3499,3500,3501,3502,3510)
   await windowTicks(3576,3587)
   await at(3601,'scoop','side')
   await windowTicks(3616,3627)
   await series(3651,3652)
   await at(3653,'water','close')
   await pause()
   await at(3654);await windowTicks(3716,3727)
   await at(3744,'pour','side')
   await windowTicks(3756,3776)
   await windowTicks(3838,3845)
   await at(3860);await windowTicks(3878,3885)
   await at(3900);await windowTicks(3978,3985)
   await windowTicks(4018,4021);await series(5820,6261)
   const units=t=>result.samples.find(a=>a.tick===t).bowlUnits
   for(const [fill,empty] of [[3620,3760],[3880,4020]]){
     assert.deepEqual([units(fill-1),units(fill),units(empty-1),units(empty)],[0,32000,32000,0])
   }
 }else if(key==='road'){
   await bridge(p)
   await series(23,60,93,125,145,220,2400)
   await aim(p,road)
   await at(3100,'crossing')
   await series(3361,3362,3363,3370,3378,3394,4200)
   await aim(p,field)
   await series(4324,5101,5762,6203)
 }else{
   await series(24,125,1451)
   await pour(p,{x:-4,z:.5},44)
   await series(1500,1501,1556,2301,2601,2655,2656,2658,2661)
   await at(2675,'back','close')
   await series(2999,3000,3001,3008,3012,3032,3300)
   await bridge(p)
   await at(3600);await aim(p,road)
   await at(4100);await pour(p,{x:-6.5,z:.5},44)
   await series(4562,4800);await aim(p,field)
   await series(6124,6600,7086,7527)
 }
 const ready=await at(invite)
 assert.equal(ready.night.invited,invite)
 assert.equal(ready.stock,remaining+7)
 await tap(p,'switch')
 const plus=(...times)=>series(...times.map(t=>t+invite))
 await plus(1,67,101,179,180,208,237,265,296,330,406,504,643,783,813,814)
 await at(invite+854,key==='farm'?'offer':'','close')
 await plus(893,894,957)
 const supper=await at(invite+980,key==='mixed'?'feast':'')
 assert.deepEqual([supper.eaten,supper.stock,supper.night.plates.length,supper.night.taken],[6,remaining,6,-1])
 assert.ok(supper.night.gift)
 ledger(supper)
 await clickGift(p)
 assert.equal((await snap(p)).s.night.review,0)
 await plus(981,982)
 await at(invite+1016,key==='road'?'toast':'')
 await plus(1076)
 if(key==='farm')await pause()
 await plus(1080,1163,1280)
 const end=await snap(p)
 assert.ok(end.camera.seated)
 assert.equal(end.s.night.review,-1)
 await p.mouse.wheel(0,120)
 await p.waitForFunction(()=>window.__desk.snapshot().camera.zoom>30)
 assert.equal((await snap(p)).camera.seated,false)
 await tap(p,'switch')
 const s=await at(invite+1342)
 const v=await snap(p)
 const n=s.night
 assert.ok(s.on)
 assert.deepEqual([s.stock,n.taken,n.served],[remaining,invite+980,invite+893])
 result.outcome={tick:s.tick,invited:n.invited,served:n.served,taken:n.taken,review:n.review,
    story:n.story,stock:s.stock,eaten:s.eaten,serial:ledger(s),plates:n.plates.map(m=>m.source),gift:n.gift.source,
    granary:n.granary.done,station:n.station.done,light:s.on}
 result.inputs=v.inputs
 const same=(a,b)=>JSON.stringify(roundTree(a))===JSON.stringify(roundTree(b))
 result.comparison={inputs:same(v.inputs,baseline.inputs),log:same(s.log,baseline.log),night:same(n,baseline.night),
    inputCount:v.inputs.length,eventCount:s.log.length,precision:'5 decimal places'}
 result.events=s.log.filter(e=>['collect','irrigate','harvest','deliver','built','invite','evening','feast','take','reviewEnd'].includes(e.kind))
   .map(e=>[e.step,e.kind,e.detail,e.eaten,e.stock])
 for(const k of ['inputs','log','night'])mark(result.comparison[k],'R4b '+k,s.tick)
 for(const motion of ['basket','walk','eat','serve','set','offer','toast',...(key==='farm'?['carry','bowl','scoop','water','pour']:[])]){
    mark(motions.has(motion),'missing '+motion,s.tick)
 }
 const digests=motion=>new Set(result.samples.filter(row=>row.rendered===motion).map(row=>row.pose)).size
 result.poses=Object.fromEntries([...new Set(result.samples.map(row=>row.rendered))].map(m=>[m,digests(m)]))
 result.bowlTurns=result.samples.filter(row=>row.bowlDelta>.25).map(({tick,bowlDelta,angle})=>({tick,bowlDelta,angle}))
 result.maxBowlDeltaH=Math.max(0,...result.samples.map(row=>row.bowlDelta||0))
 result.handToPropCenterMaxH=Math.max(...result.samples.flatMap(row=>row.handRadius||[]))
 const eating=result.samples.filter(row=>row.rendered==='eat'&&row.portion)
 const raising=eating.map(row=>row.food[1])
 result.mealRaiseH=compact(Math.max(...raising)-Math.min(...raising))
 mark(result.mealRaiseH>.025,'first meal lifting food',s.tick)
 if(key!=='farm')mark(result.samples.some(row=>row.tick===125&&row.eyes>.95),'closed eyes while bowing',125)
 for(const motion of ['eat','toast','offer',...(key==='farm'?['carry','scoop','water','pour']:['basket'])]){
    mark(digests(motion)>1,'no visible pose change for '+motion,s.tick)
 }
 await p.click('#pause');await p.click('#restart');await p.click('#reset')
 const reset=await snap(p)
 assert.equal(reset.generation,v.generation+1)
 assert.deepEqual([reset.s.tick,reset.s.aid,reset.s.eaten,reset.s.stock,reset.s.night.taken],[0,0,0,0,-1])
 await at(0)
 const last=result.samples.at(-1)
 assert.deepEqual([last.motion,last.mode,last.water,last.portion],['basket','basket',0,0])
 result.restart={generation:reset.generation,from:v.generation,samePose:last.pose===result.samples[0].pose}
 mark(result.restart.samePose,'initial pose after restart',0)
 result.identity={models:[...identities],skinnedParts:[...counts],modes:[...modes],motions:[...motions],checks:result.samples.length}
 await ctx.close()
 check(!result.errors.length,key+' browser errors')
 console.log(key,result.identity.checks,result.comparison,result.outcome)
}
try{
 await go(async(_,browser)=>{
    for(const args of [['farm',7620,7],['road',7562,5],['mixed',8886,19]]){
      try{await run(browser,...args)}catch(e){check(false,args[0]+' '+e.stack)}
    }
 })
 check(hash(html)===report.sha256,'build changed during test')
 report.pass=report.issues.length===0
}finally{save('paths.json',report)}
assert.ok(report.pass,'See paths.json')


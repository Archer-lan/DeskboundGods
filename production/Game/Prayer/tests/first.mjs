import {go,output,save,snap,advance,project,pick,shot,anchors} from './browser.mjs'
import {tickTo,drag,letGo,grab,esc} from './play.mjs'
import {resolve} from 'node:path'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const review={windows:[],responses:[],replay:[],errors:[]}
const plate=(v)=>v.visible.filter(o=>o.name==='Blue rim')
const still=(p)=>p.evaluate(()=>window.__desk.study('desk'))
const desk=async(p,t)=>{
 const s=await tickTo(p,t)
 const v=await still(p)
 const dishes=plate(v)
 const waiting=s.eaten===0&&s.prayer===1
 if(waiting){
  assert.equal(dishes.length,1,'dish count @'+t)
  if(t>=93){
   assert.deepEqual(dishes[0].at,[-1.2,.389,3.05])
   assert.equal(dishes[0].owner,'altar')
  }else assert.equal(dishes[0].owner,'child')
 }else assert.ok(dishes.length<2)
 assert.equal(v.visible.filter(o=>o.name==='relief basket').length,1)
 assert.equal(v.visible.filter(o=>o.name==='public basket').length,1)
 assert.equal(v.visible.filter(o=>o.name==='Empty basket').length,0)
 return {t,cue:v.cues,dish:dishes[0],closed:v.visible.filter(o=>o.name==='Closed eyes').length,
   glow:v.visible.some(o=>o.name==='prayer · pollen'),eaten:s.eaten,aid:s.aid}
}
await go(async(open,browser)=>{
 for(const [w,h] of [[1280,720],[1024,768],[800,450]]){
  const p=await open(w,h)
  const overall={w,h,events:[],angles:[]}
  for(const t of [0,25,60,65,74,88,92,93,100,126,150,204,230]){
    const r=await desk(p,t)
    const a=await anchors(p)
    let [cx,cy]=[a.child.x,a.child.y]
    const child=await pick(p,cx,cy)
    const at=await project(p,{x:-1.2,z:-3.05},.426)
    const dish=await pick(p,at.x,at.y)
    overall.angles.push({tick:t,child:child.target,center:dish.target})
    if(t===126){assert.ok(r.cue.bow>.96&&r.closed>=2&&r.glow);assert.equal(dish.target,'altar')}
    if(t===150){assert.ok(r.cue.gaze>.55&&r.glow);assert.equal(dish.target,'altar');assert.equal(child.target,'child');await shot(p,'prayer-'+w)}
    if(t===204)assert.ok(!r.glow&&r.cue.palms===0)
    overall.events.push(r)
  }
  const before=await snap(p)
  const at=await project(p,{x:-1.2,z:-3.05},.426)
  await p.mouse.click(at.x,at.y)
  await p.mouse.click(at.x,at.y)
  const q=await desk(p,253)
  assert.ok(q.cue.palms>.95&&q.cue.bow>.95&&q.glow)
  assert.deepEqual((await snap(p)).s.people.child.x,before.s.people.child.x)
  const again=await desk(p,300)
  assert.ok(!again.glow)
  const end=(await snap(p)).s
  assert.equal(end.log.filter(e=>e.kind==='pray').length,1)
  assert.equal(end.log.filter(e=>e.kind==='emptyDish').length,1)
  assert.deepEqual([end.eaten,end.aid,end.stock,end.hazard.trust],[0,0,0,before.s.hazard.trust])
  review.replay.push({w,after:q,clear:again})
  review.windows.push(overall)
  assert.deepEqual(p.bootInfo.errors,[])
  await p.context().close()
 }
 for(const [t,point] of [[4,{x:-3.70,z:-2.78}],[70,{x:-3.75,z:-5.18}],[150,{x:-3.75,z:-5.18}],[235,{x:-1.8,z:-5.8}]]){
   const p=await open()
   await tickTo(p,t)
   const g=await drag(p,'cookie',point)
   assert.ok(g?.valid)
   await letGo(p)
   const intake=(await snap(p)).s
   assert.equal(intake.eaten,0);assert.equal(intake.gifts.length,1)
   let s=intake
   while(s.eaten!==6&&s.tick-t<165){await advance(p,1);s=(await snap(p)).s}
   assert.equal(s.eaten,6)
   assert.equal(s.aid,0)
   const facts=s.log.filter(e=>['emptyDish','feed','pickup','collect','eat'].includes(e.kind))
   for(const kind of ['feed','pickup','collect','eat'])assert.equal(facts.filter(e=>e.kind===kind).length,1)
   assert.equal(facts.filter(e=>e.kind==='emptyDish').length,Number(s.tick>93))
   const arrived=await desk(p,s.tick)
   assert.ok(!arrived.cue.active&&!arrived.cue.glow&&!arrived.dish)
   const wave=await desk(p,s.tick+36)
   assert.ok(wave.cue.thanks>.96)
   await tickTo(p,s.tick+79)
   assert.equal((await snap(p)).s.prayer,0)
   const next=await tickTo(p,s.tick+80)
   assert.equal(next.prayer,2)
   assert.equal(plate(await still(p)).length,1)
   assert.deepEqual(p.bootInfo.errors,[])
   review.responses.push({at:t,firstMeal:s.tick,second:next.tick,facts,events:(await snap(p)).inputs})
   await p.context().close()
 }
 const p=await open()
 await tickTo(p,126)
 const before=await still(p)
 await esc(p);assert.equal((await snap(p)).paused,true)
 assert.equal(await advance(p,100),false)
 await p.reload()
 await p.waitForFunction(()=>!!window.__desk)
 assert.ok((await snap(p)).paused)
 await p.click('#resume')
 const after=await still(p)
 assert.deepEqual(before.cues,after.cues);assert.deepEqual(plate(before),plate(after))
 await esc(p);await p.click('#restart');await p.click('#reset')
 const start=await desk(p,0)
 assert.ok(!start.cue.seated&&start.dish.owner==='child')
 review.pause={before:before.cues,after:after.cues,reset:start.cue}
 assert.deepEqual(p.bootInfo.errors,[])
 await p.context().close()
 const file=pathToFileURL(resolve('../../Builds/试玩-R4b.html'))
 if(!process.env.DESK_TEST){
   const real=await browser.newPage({viewport:{width:1280,height:720}})
   real.on('pageerror',e=>review.errors.push(e.message))
   real.on('requestfailed',r=>review.errors.push(r.url().slice(0,120)))
   real.on('request',r=>{if(/^https?:/.test(r.url()))review.errors.push('external')})
   await real.goto(file.href)
   await real.waitForSelector('#boot',{state:'hidden'})
   assert.equal(await real.evaluate(()=>!!window.__desk),false)
   await real.click('#pause');await real.click('#resume')
   await real.close()
   const p=await browser.newPage()
   await p.goto(file.href+'?lab=1')
   await p.waitForFunction(()=>!!window.__desk)
   const sample=await p.evaluate(async()=>{
      const api=window.__desk,now=performance.now(),events=[]
      let previous=''
      while(performance.now()-now<35000){
        await new Promise(requestAnimationFrame)
        const c=api.prayer()
        const phase=c.time>10?'quiet':c.gaze>.76?'gaze':c.bow>.85?'bow':c.palms>.75?'palms':c.seated?'altar':c.check>.7?'basket':'wait'
        if(phase!==previous)events.push({phase,t:c.time,ms:performance.now()-now})
        previous=phase
        if(phase==='quiet')return {events,tick:api.snapshot().s.tick,skipped:api.snapshot().skipped}
      }
   })
   for(const k of ['basket','altar','palms','bow','gaze','quiet'])assert.ok(sample.events.some(e=>e.phase===k))
   review.realtime=sample
   await p.close()
 }
 assert.deepEqual(review.errors,[])
 save('first.json',review)
 console.log(review.responses.map(o=>[o.at,o.firstMeal,o.second]),review.realtime?.tick)
})


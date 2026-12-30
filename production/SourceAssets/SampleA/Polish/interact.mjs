import {go,snap,advance,pick,anchors,project} from '../../../Game/Prayer/tests/browser.mjs'
import {drag,letGo,bridge,esc,tickTo} from '../../../Game/Prayer/tests/play.mjs'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
const page=new URL('../../../Builds/双辫子试玩-A5.html',import.meta.url)
const target=new URL('SampleA_Evidence/Polish/',page)
const report={sha256:hash(page),script:hash(new URL(import.meta.url)),layouts:[],deliveries:[],errors:[],shots:{},budgets:[]}
const image=async(p,name)=>{
 const dst=new URL(name+'.png',target)
 const bytes=await p.screenshot({animations:'disabled'})
 writeFileSync(dst,bytes)
 report.shots[name]=hash(dst)
}
const probe=p=>p.evaluate(()=>window.__desk.live())
const budget=async(p,point)=>{
 const b=await p.evaluate(()=>window.__desk.budget())
 report.budgets.push({point,...b})
 assert.ok(b.shadows&&b.main.calls>1&&b.total.calls>b.main.calls)
}
const inspect=(p)=>{
 p.on('pageerror',e=>{console.error(e.message);report.errors.push(e.message)})
 p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,250))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
 p.on('requestfailed',r=>report.errors.push(r.url().slice(0,80)))
}
await go(async(_,browser)=>{
 async function open(width=1280,height=720,flags='?lab=1&manual=1&shadows'){
   const p=await browser.newPage({viewport:{width,height}})
   p.setDefaultTimeout(8000)
   inspect(p)
   await p.goto(page.href+flags)
   await p.waitForSelector('#boot',{state:'hidden'})
   return p
 }
 const normal=await open(1280,720,'')
 assert.ok(!await normal.evaluate(()=>!!window.__desk))
 await normal.click('#pause')
 assert.ok((await normal.innerText('#build')).includes('A5'))
 await normal.click('#guide')
 assert.ok((await normal.innerText('#manual')).includes('拉近看表情'))
 await normal.click('#manual [data-return]')
 await normal.click('#resume')
 await normal.close()
 for(const [w,h] of [[1280,720],[1024,768],[800,450]]){
   const p=await open(w,h)
   const at=async id=>{
     const {x,y}= (await anchors(p))[id]
     assert.equal((await pick(p,x,y)).target,id)
     return {x,y}
   }
   const result={w,h}
   await at('child');await at('pencil')
   await tickTo(p,126)
   const first=await probe(p)
   assert.ok(first.eyes===1&&first.fit&&!first.gray)
   const {x,y}=await at('braids')
   if(w===1280){
     await budget(p,'basket')
     await image(p,'table')
   }
   await p.mouse.click(x,y)
   await p.waitForFunction(()=>window.__desk.snapshot().camera.follow==='braids')
   await p.mouse.wheel(0,-1200)
   await p.waitForFunction(()=>window.__desk.snapshot().camera.zoom<3.85)
   await p.mouse.move(100,95)
   await p.waitForFunction(()=>window.__desk.snapshot().camera.zoom<3.805)
   await image(p,'follow-'+w)
   result.zoom=(await snap(p)).camera.zoom
   await at('braids')
   await p.click('#pause')
   const before=await snap(p)
   await p.reload()
   await p.waitForFunction(()=>!!window.__desk)
   assert.ok((await snap(p)).paused)
   await p.click('#resume')
   const resumed=await snap(p)
   assert.deepEqual(resumed.s,before.s)
   assert.equal(resumed.camera.follow,'braids')
   const again=await probe(p)
   assert.ok(again.eyes===1&&again.fit&&!again.gray)
   result.restored=resumed.camera.zoom
   const pos=await at('braids')
   await p.mouse.move(pos.x,pos.y);await p.mouse.down()
   await p.waitForFunction(()=>window.__desk.snapshot().ui.lifted==='braids')
   await advance(p,5)
   const raised=await probe(p)
   assert.ok(raised.fit&&!raised.gray&&raised.model===again.model&&raised.position[1]>again.position[1]+.035)
   await p.mouse.up()
   await advance(p,6)
   await advance(p,6)
   await p.mouse.move(80,90)
   await tickTo(p,232)
   // The altar lies outside the closest portrait on a 4:3 screen.
   await p.mouse.wheel(0,600)
   await p.waitForFunction(()=>window.__desk.snapshot().camera.zoom>8.48)
   const altar=await project(p,{x:-1.2,z:-3.05},.426)
   assert.ok(altar.x>0&&altar.x<w&&altar.y>0&&altar.y<h)
   assert.equal((await pick(p,altar.x,altar.y)).target,'altar')
   await p.mouse.click(altar.x,altar.y)
   await tickTo(p,255)
   const replay=await probe(p)
   assert.ok(replay.eyes>.96&&replay.mode==='basket'&&replay.model===again.model)
   result.replay=[replay.time,replay.eyes]
   const after=(await snap(p)).s
   assert.deepEqual([after.eaten,after.aid,after.log.filter(e=>e.kind==='emptyDish').length],[0,0,1])
   await p.click('#pause');await p.click('#restart');await p.click('#reset')
   assert.equal((await snap(p)).s.tick,0)
   assert.equal((await probe(p)).model,again.model)
   if(w===1280){
      await bridge(p)
      assert.ok((await probe(p)).pencil)
      await budget(p,'pencil')
      await image(p,'pencil')
   }
   report.layouts.push(result)
   console.log(result)
   await p.close()
 }
 for(const [drop,at,meal] of [[4,{x:-3.70,z:-2.78},19],[25,{x:-3.75,z:-5.18},81],[70,{x:-3.75,z:-5.18},126],[150,{x:-3.75,z:-5.18},206],[235,{x:-1.8,z:-5.8},308]]){
    const p=await open()
    await tickTo(p,drop)
    const a=await probe(p)
    const v=await drag(p,'cookie',at)
    assert.ok(v.valid);await letGo(p)
    await p.mouse.move(70,98)
    const obs=await p.evaluate(n=>{
       const api=window.__desk
       return Array.from({length:n},()=>{
         api.advance(1)
         const h=api.live(),s=api.snapshot().s
         return {tick:s.tick,id:h.model,m:h.motion,mode:h.mode,render:h.fit&&!h.gray&&h.rig.flat().every(Number.isFinite),
           piece:!!s.runtime.giftInHand,crumb:h.cookie,amount:h.portion,plate:s.log.filter(e=>e.kind==='emptyDish').length,
           scale:h.biscuitScale,expression:h.expression,shares:h.shares,eaten:s.eaten}
       })
    },meal-drop+36)
    for(const o of obs){
      assert.ok(o.id===a.model&&o.render)
      assert.equal(o.piece,o.crumb)
      if(o.piece){
          assert.equal(o.amount,1)
          assert.deepEqual(o.scale,[1,1,1])
      }
      if(o.tick<meal)assert.deepEqual([o.expression.joy,o.shares.length],[0,0])
      if(o.tick===meal+1)assert.deepEqual(o.shares,['0','1','2','3','4','5'])
      if(o.tick===meal+35){
          assert.deepEqual([o.shares.length,o.expression.joy],[0,1])
          assert.ok(o.expression.closed>.96)
      }
      if(o.expression.joy>0)assert.equal(o.eaten,6)
      assert.ok(o.plate<=1)
    }
    const s=(await snap(p)).s
    const fields=['feed','pickup','collect','eat','thanks']
    const moments=fields.map(k=>s.log.filter(e=>e.kind===k).map(e=>e.step))
    assert.ok(moments.every(q=>q.length===1))
    assert.deepEqual([moments[0][0],s.runtime.meal,s.eaten,s.aid],[drop,meal,6,0])
    assert.equal(obs.at(-1).plate,Number(meal>93))
    assert.ok(obs.at(-1).amount===0)
    if(drop===25)await budget(p,'wave')
    report.deliveries.push({drop,at,moments,count:obs.length,stepsWithGift:obs.filter(o=>o.piece).length,plate:obs.at(-1).plate,
       portionsAtMeal:obs.find(o=>o.tick===meal+1).shares.length,firstSmile:obs.find(o=>o.expression.joy>0)?.tick,
       wave:obs.find(o=>o.tick===meal+35)?.expression})
    await p.close()
 }
 const run=await open(1280,720,'?lab=1')
 const seen=await run.evaluate(async()=>{
   const api=window.__desk,start=performance.now(),seen=new Set(),ids=new Set()
   const f=[]
   let prev=start
   while(performance.now()-start<23000){
     await new Promise(requestAnimationFrame)
     const now=performance.now(),h=api.live()
     ids.add(h.model)
     if(h.time>5.75&&h.time<7.15&&h.mode==='basket'&&h.eyes>.9)seen.add('bow')
     if(h.time>7.8&&h.eyes<.1)seen.add('gaze')
     f.push(now-prev);prev=now
     if(h.time>8.7)break
   }
   const frame=f.slice(4).sort((a,b)=>a-b)
   return {phases:[...seen],models:ids.size,elapsed:prev-start,frames:f.length,median:frame[Math.floor(frame.length*.5)],p95:frame[Math.floor(frame.length*.95)],env:api.info(),tick:api.snapshot().s.tick,skipped:api.snapshot().skipped}
 })
 assert.deepEqual(seen.phases,['bow','gaze'])
 assert.equal(seen.models,1)
 await run.close()
 report.realtime=seen
 assert.deepEqual(report.errors,[])
 assert.equal(hash(page),report.sha256)
 writeFileSync(new URL('interact.json',target),JSON.stringify(report,null,2))
 console.log(report.budgets,report.deliveries.length,seen.median,seen.p95)
})


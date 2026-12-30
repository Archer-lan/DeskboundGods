import { strict as assert } from 'node:assert'
import { go, snap, anchors, moveto, save, shot } from './browser.mjs'

await go(async open=>{
  const p=await open(1280,720,'')
  const a=await anchors(p)
  await moveto(p,a.pencil)
  await p.mouse.down()
  await moveto(p,{x:640,y:455},4)
  const before=await snap(p)
  assert.equal(before.ui.preview?.id,'pencil')
  await p.evaluate(()=>{
    window.events=[]
    for(const key of ['blur','focus','visibilitychange'])window.addEventListener(key,e=>window.events.push({key,trusted:e.isTrusted,hidden:document.hidden}))
  })
  const tab=await p.context().newPage()
  await tab.bringToFront()
  await p.waitForTimeout(300)
  let method='tab switch'
  if(!(await snap(p)).paused){
    const cdp=await p.context().newCDPSession(p)
    await cdp.send('Emulation.setFocusEmulationEnabled',{enabled:false})
    await cdp.send('Page.setWebLifecycleState',{state:'frozen'})
    await cdp.send('Page.setWebLifecycleState',{state:'active'})
    await p.waitForTimeout(250)
    method='Chromium lifecycle frozen to active'
  }
  if(!(await snap(p)).paused){
    method='synthetic window blur'
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
  }
  const locked=await snap(p)
  const start=performance.now()
  console.log(method,locked.paused,locked.s.tick,await p.evaluate(()=>window.events))
  assert.equal(locked.paused,true)
  assert.equal(locked.ui.preview,null)
  assert.equal(locked.trace.filter(e=>e.kind==='pause').length,1)
  await p.waitForTimeout(60050)
  await p.bringToFront()
  await tab.close()
  await p.mouse.up()
  const after=await snap(p)
  const interval=performance.now()-start
  assert.deepEqual(after.s,locked.s)
  assert.equal(after.skipped,locked.skipped)
  assert.equal(after.paused,true)
  assert.deepEqual(after.s.pencil,before.s.pencil)
  await shot(p,'pause')
  await p.click('#resume')
  await p.waitForTimeout(250)
  const resumed=await snap(p)
  assert.equal(resumed.paused,false)
  assert.equal(resumed.skipped,locked.skipped)
  assert.ok(resumed.s.tick>locked.s.tick && resumed.s.tick-locked.s.tick<15)
  assert.equal(resumed.inputs.length,0)
  assert.deepEqual(p.bootInfo.errors,[])
  const result={method,interval,env:p.bootInfo,events:await p.evaluate(()=>window.events),trace:resumed.trace,ticks:[before,locked,after,resumed].map(i=>i.s.tick),skipped:[locked.skipped,after.skipped,resumed.skipped]}
  console.log('R1-09 OK',result)
  save('pause.json',result)
})

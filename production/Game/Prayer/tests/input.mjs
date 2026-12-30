import assert from 'node:assert/strict'
import { go,snap,anchors,pick,advance,moveto,project,shot,save } from './browser.mjs'
import { esc,grab,drag,letGo,tickTo,bridge,aim,near,road,field } from './play.mjs'

const data={}
async function keep(p,name,extra={}){
  const v=await snap(p)
  assert.deepEqual(p.bootInfo.errors,[])
  const {trace,inputs,generation,s}=v
  data[name]={env:p.bootInfo,path:new URL(p.url()).pathname,trace,inputs,generation,log:s.log,...extra}
  await p.context().close()
  console.log('PASS',name)
}

async function cold(open,width,height) {
  const p=await open(width,height)
  const first=await snap(p),a=await anchors(p)
  assert.ok(p.bootInfo.glb&&first.camera.zoom===(width===1280?32:40.5))
  assert.ok(new URL(p.url()).pathname.startsWith('/play/desk/r4/'))
  const hits={}
  for(const [id,pos] of Object.entries(a)){
    hits[id]=(await pick(p,pos.x,pos.y)).target
    assert.equal(hits[id],id)
  }
  await shot(p,'opening-'+width)
  const target=await drag(p,'cookie',near)
  assert.ok(target?.valid&&target.id==='cookie')
  await shot(p,'biscuit-'+width)
  await letGo(p,true)
  let s=(await snap(p)).s
  assert.deepEqual([s.pieces,s.gifts.length,s.eaten,s.aid,s.on],[0,0,0,0,true])
  assert.deepEqual((await anchors(p)).cookie,a.cookie)
  await drag(p,'cookie',near)
  await letGo(p)
  s=await tickTo(p,80)
  assert.equal(s.eaten,6,'the collector must reach the near basket side within four seconds')
  s=await tickTo(p,s.runtime.meal+80)
  assert.deepEqual([s.eaten,s.aid,s.stock,s.pieces,s.prayer],[6,0,0,1,2])
  await drag(p,'cookie',near)
  await letGo(p)
  s=await tickTo(p,240)
  assert.deepEqual([s.eaten,s.aid,s.stock,s.pieces,s.prayer],[6,6,0,2,2])
  await grab(p,'altar')
  await letGo(p)
  s=(await snap(p)).s
  assert.deepEqual([s.prayer,s.replay],[2,240])
  await grab(p,'switch')
  await moveto(p,{x:610,y:305})
  await letGo(p)
  assert.equal((await snap(p)).s.on,true)
  for(const on of [false,true]){
    await grab(p,'switch')
    await letGo(p)
    assert.equal((await snap(p)).s.on,on)
  }
  await keep(p,'R1-01-02-'+width,{hits,anchors:a,camera:first.camera})
}
// Deterministic boundary timestamps, real DOM event listeners, no system sleep jitter.
async function timedGesture(p,dt,dx) {
  return p.evaluate(([dt,dx])=>{
    const el=document.querySelector('#desk')
    const center=window.__desk.anchors().child
    const t=performance.now()
    const emit=(type,offset,x)=>{
      const e=new PointerEvent(type,{bubbles:true,cancelable:true,isPrimary:true,pointerId:8,
        button:0,buttons:type==='pointerup'?0:1,clientX:Math.round(center.x)+x,clientY:Math.round(center.y)})
      Object.defineProperty(e,'timeStamp',{value:t+offset})
      el.dispatchEvent(e)
    }
    emit('pointerdown',0,0)
    if(dx)emit('pointermove',dt,dx)
    emit('pointerup',dt,dx)
    const z=window.__desk.snapshot()
    const release=z.trace.at(-1)
    return {ms:release.ms,follow:z.camera.follow,lifted:release.lifted,drag:release.drag}
  },[dt,dx])
}
async function gestures(open){
  const p=await open()
  const timed=[]
  for(const [ms,dx,follow,lifted,drag] of [[390,0,'child',false,false],[400,0,null,true,false],[400,6,null,false,true],[399,5,'child',false,false]]){
    const result=await timedGesture(p,ms,dx)
    assert.deepEqual(result,{ms,follow,lifted,drag})
    timed.push({dx,...result})
    if(follow)await esc(p)
  }
  await p.mouse.dblclick(100,80)
  await p.waitForTimeout(500)
  await grab(p,'farmer')
  await p.waitForTimeout(490)
  assert.equal((await snap(p)).ui.lifted,'farmer')
  await shot(p,'lift')
  await letGo(p)
  assert.equal((await snap(p)).camera.follow,null)
  await grab(p,'driver')
  await letGo(p)
  await p.waitForTimeout(610)
  let cam=(await snap(p)).camera
  assert.ok(cam.zoom<13&&cam.follow==='driver')
  await shot(p,'follow')
  await grab(p,'driver')
  await letGo(p)
  assert.equal((await snap(p)).camera.follow,null)
  await p.mouse.dblclick(60,64)
  await p.waitForTimeout(650)
  assert.ok((await snap(p)).camera.zoom>31.9)
  await p.mouse.move(510,350)
  for(const button of ['right','middle']){
    await p.mouse.down({button})
    await p.mouse.move(button==='right'?630:570,button==='right'?390:335,{steps:4})
    await p.mouse.up({button})
  }
  await p.mouse.wheel(0,-120)
  await p.waitForTimeout(330)
  cam=(await snap(p)).camera
  assert.ok(cam.zoom<30&&cam.yaw!==0&&cam.pitch!==38&&cam.focus.x!==.45)
  await p.mouse.dblclick(60,64)
  await p.waitForTimeout(620)
  assert.ok((await snap(p)).camera.zoom>31.9)
  const origin=(await snap(p)).s.pencil
  await grab(p,'pencil')
  await p.mouse.move(36,36,{steps:4})
  let v=await snap(p)
  assert.ok(!v.paused&&v.ui.preview?.id==='pencil'&&!v.ui.preview.valid)
  await shot(p,'outside-table')
  await letGo(p)
  assert.deepEqual((await snap(p)).s.pencil,origin)
  await drag(p,'pencil',near,.3)
  await p.mouse.move(-3,135,{steps:2})
  v=await snap(p)
  assert.equal(v.ui.preview,null)
  await p.mouse.up()
  assert.ok(!v.paused)
  await drag(p,'pencil',near,.3)
  await p.evaluate(()=>document.querySelector('#desk').dispatchEvent(new PointerEvent('pointercancel',{pointerId:1,bubbles:true})))
  await p.mouse.up()
  v=await snap(p)
  assert.ok(v.paused&&!v.ui.preview)
  assert.equal(v.trace.filter(e=>e.kind==='pause').length,1)
  assert.deepEqual(v.s.pencil,origin)
  await p.click('#guide')
  await shot(p,'controls')
  await esc(p)
  assert.equal((await snap(p)).phase,'menu')
  await p.click('#resume')
  await keep(p,'R1-09',{timed,cam})
}
async function interruptions(open){
  const p=await open(1280,720,'manual=1&seed=support')
  const a=Math.atan2(11.9,13.5)
  const handle=await project(p,{x:3.8*Math.cos(a)+.55*Math.sin(a),z:-4+3.8*Math.sin(a)-.55*Math.cos(a)},-.26)
  const grabPad=async()=>{
    assert.equal((await pick(p,handle.x,handle.y)).target,'eraser')
    await moveto(p,handle)
    await p.mouse.down()
    await moveto(p,await project(p,{x:-5,z:-6},-.26),4)
    const u=(await snap(p)).ui.preview
    assert.ok(u?.id==='eraser'&&u.valid)
  }
  await tickTo(p,80)
  await aim(p)
  const full=await tickTo(p,780)
  assert.ok(Math.abs(full.cart.distance-7)<1e-6 && full.cart.food===6)
  await grabPad()
  await letGo(p,true)
  assert.deepEqual((await snap(p)).s,full)
  await grabPad()
  await letGo(p)
  const pending=await snap(p)
  assert.ok(pending.s.pending)
  await shot(p,'support')
  await p.click('#pause')
  assert.equal(await advance(p,100),false)
  await p.click('#resume')
  assert.deepEqual((await snap(p)).s,pending.s)
  await esc(p)
  assert.equal((await snap(p)).s.pending,null)
  assert.deepEqual((await snap(p)).s.cart,full.cart)
  await grabPad()
  await letGo(p)
  let s=await tickTo(p,862)
  assert.ok(s.pending&&s.cart.food===6&&s.bridge.supported)
  s=await tickTo(p,863)
  assert.ok(!s.pending&&!s.bridge.supported&&!s.bridge.cart&&s.cart.food===6)
  await keep(p,'R1-05',{before:full.cart,after:s.cart})
}
async function restart(open){
  const p=await open()
  const initial=await snap(p)
  await drag(p,'cookie',near)
  await letGo(p)
  await tickTo(p,44)
  await bridge(p)
  let s=await tickTo(p,200)
  assert.ok(s.prayer===6&&!s.log.some(e=>e.prayer===5||e.prayer===2))
  await drag(p,'lamp',road)
  await advance(p,60)
  await letGo(p,true)
  s=(await snap(p)).s
  assert.deepEqual(s.light,field)
  assert.ok(s.cart.borrowed&&s.cart.distance>0)
  const cancelled=s.cart
  await aim(p)
  s=await tickTo(p,1110)
  assert.ok(s.cart.phase==='unload'&&s.cart.food>0&&s.cart.food<6)
  const old=await snap(p)
  await esc(p)
  await p.click('#restart')
  assert.equal(await p.evaluate(()=>document.activeElement.textContent),'保留这局')
  await p.click('#confirm [data-return]')
  await p.click('#resume')
  assert.deepEqual((await snap(p)).s,old.s)
  await p.click('#pause')
  await p.click('#restart')
  await p.click('#reset')
  const fresh=await snap(p)
  assert.equal(fresh.generation,2)
  assert.deepEqual(fresh.s,initial.s)
  await p.evaluate(()=>document.querySelector('#desk').dispatchEvent(new PointerEvent('pointerup',{pointerId:1,isPrimary:true,bubbles:true})))
  await advance(p,150)
  const now=await snap(p)
  assert.deepEqual([now.inputs,now.s.eaten,now.s.stock,now.s.aid,now.s.cart.food],[[],0,0,0,0])
  await keep(p,'R1-02-06-10',{cancelled,preReset:{tick:s.tick,cart:s.cart,trace:old.trace,log:s.log,inputs:old.inputs},newTick:fresh.s.tick})
}
await go(async open=>{
  const wide=await open(1024,768,'manual=1&compare32')
  data['32H']={camera:(await snap(wide)).camera,cookie:(await anchors(wide)).cookie}
  assert.ok(data['32H'].cookie.x>1024)
  await shot(wide,'crop-32H')
  await wide.context().close()
  await cold(open,1280,720)
  await cold(open,1024,768)
  await gestures(open)
  await interruptions(open)
  await restart(open)
  save('input.json',data)
})

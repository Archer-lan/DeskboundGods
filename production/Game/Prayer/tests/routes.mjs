import assert from 'node:assert/strict'
import {go,snap,advance,debug,shot,save} from './browser.mjs'
import {aim,bridge,tickTo,field} from './play.mjs'

const eventSteps=(s,k)=>s.log.filter(f=>f.kind===k).map(f=>f.step)
const summary=s=>({tick:s.tick,truck:s.cart,stock:s.stock,eaten:s.eaten,aid:s.aid,prayer:s.prayer,learned:s.learned,independent:s.independent,station:s.station,lamps:s.lamps.length,light:s.light,wait:s.wait})

async function route(open,mode){
  const p=await open()
  const checks=[]
  async function capture(t,name){
    const s=await tickTo(p,t)
    checks.push(summary(s))
    if(name)await shot(p,mode+'-'+name)
    return s
  }
  await capture(30)
  const setup=await bridge(p)
  const length=setup.runtime.route.length
  const goSteps=Math.ceil(length/.06-1e-7),backSteps=Math.ceil(length/.05-1e-7)
  const travel=goSteps+180+backSteps+120
  const departure=2400
  const first=departure+travel
  await capture(departure,mode==='B'?'bridge':null)
  await aim(p)
  await capture(departure+goSteps,mode==='B'?'box':null)
  const loaded=await capture(departure+goSteps+180,mode==='B'?'load':null)
  assert.equal(loaded.cart.food,6)
  await capture(first-120,mode==='B'?'signal':null)
  const one=await capture(first,mode==='B'?'one':null)
  assert.deepEqual([one.eaten,one.cart.food,one.stock,one.cart.borrowed],[6,0,0,true])
  if(mode==='A'){
    const late=await capture(first+travel*2,'still-assisted')
    assert.deepEqual([late.stock,late.independent,late.station,late.lamps.length],[12,false,'none',0])
    assert.equal(late.log.filter(e=>e.kind==='deliver'&&e.borrowed).length,3)
    await debug(p,true)
    await advance(p,0)
    await shot(p,'A-debug')
  } else {
    const shift=mode==='B'?first:first+travel-120
    if(mode==='C')await capture(shift,'arrival')
    await aim(p,field)
    if(mode==='C'){
      const two=await capture(first+travel)
      assert.deepEqual([two.cart.borrowed,two.stock,two.independent],[true,6,false])
    }
    const light=shift+600
    for(const [n,delta] of [160,400,600].entries()){
      const row=await capture(shift+delta,'lamp-'+(n+1))
      assert.equal(row.lamps.length,n+1)
    }
    const learn=light+goSteps,delivered=light+travel
    const learned=await capture(learn,'learned')
    assert.ok(learned.learned&&learned.sun&&!learned.independent)
    const firstBag=await capture(delivered-100)
    assert.deepEqual([firstBag.stock,firstBag.cart.food,firstBag.independent,firstBag.station],[mode==='B'?1:7,5,false,'none'])
    const delivery=await capture(delivered,'independent')
    assert.deepEqual([delivery.stock,delivery.independent,delivery.station],[mode==='B'?6:12,true,'mark'])
    await capture(delivered+240,'trial')
    const pass=await capture(delivered+360,'passed')
    assert.deepEqual([pass.station,pass.stock,pass.cart.food],['passed',delivery.stock,0])
    assert.deepEqual(eventSteps(pass,'learned'),[learn])
    if(mode==='B'){
      await debug(p,true)
      await advance(p,0)
      await shot(p,'B-debug')
    }
  }
  const v=await snap(p)
  assert.deepEqual(p.bootInfo.errors,[])
  save('route-'+mode+'.json',{env:p.bootInfo,generation:v.generation,seed:setup.seed,length,bridge:setup.bridge,goSteps,backSteps,travel,inputs:v.inputs,trace:v.trace,checks,facts:v.s.log})
  console.log(mode,{length,travel,learned:eventSteps(v.s,'learned'),delivered:eventSteps(v.s,'deliver'),trial:eventSteps(v.s,'passed')})
  await p.context().close()
}

await go(async open=>{
  for(const m of ['B','A','C'])await route(open,m)
  const p=await open(1280,720,'manual=1&seed=narrow&low=1')
  await aim(p)
  const bridgeState=(await snap(p)).s.bridge
  assert.ok(!bridgeState.cart&&bridgeState.foot)
  await tickTo(p,150)
  await shot(p,'narrow-walk')
  await tickTo(p,475)
  await shot(p,'narrow-carry')
  const s=await tickTo(p,660)
  assert.deepEqual([s.eaten,s.cart.food,s.stock],[1,0,0])
  assert.deepEqual(p.bootInfo.errors,[])
  save('narrow.json',{env:p.bootInfo,bridge:bridgeState,log:s.log,inputs:(await snap(p)).inputs})
})

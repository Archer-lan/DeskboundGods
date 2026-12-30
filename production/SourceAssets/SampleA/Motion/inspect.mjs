import {go} from '../../../Game/tests/browser.mjs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const folder=fileURLToPath(new URL('../../../Builds/SampleA_Evidence/Motion/',import.meta.url))
const file=new URL('../../../Builds/双辫子取水-A2.html',import.meta.url)
const hash=b=>createHash('sha256').update(b).digest('hex')
const sha256=hash(fs.readFileSync(file))
assert.equal(sha256,JSON.parse(fs.readFileSync(resolve(folder,'build.json'))).sha256)
const errors=[],requests=[],snapshots=[]
const record={sha256,steps:[],stats:{},snapshots,errors,requests}
await go(async(_,browser)=>{
 const p=await browser.newPage({viewport:{width:1280,height:1038},deviceScaleFactor:1})
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,340))}})
 p.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.url())})
 await p.goto(file.href+'?check')
 await p.waitForFunction(()=>!!window.qa)
 const events=await p.evaluate(()=>qa.route.events.map(({step,kind,detail})=>({step,kind,detail})))
 record.events=events
 record.underBowl=await p.evaluate(()=>qa.bowl.userData.a2Drop)
 assert.ok(record.underBowl.after[1]<record.underBowl.bottom)
 assert.ok(record.underBowl.before[1]>record.underBowl.bottom)
 assert.ok(events.some(r=>r.step===195&&r.kind==='scoop'))
 assert.ok(events.some(r=>r.step===377&&r.kind==='irrigate'))
 const readings=await p.evaluate(()=>{
  const {scene,anchor,bowl,fit,renderer}=qa
  const samples=[]
  const v=(...p)=>anchor.position.clone().set(...p)
  for(let t=132;t<=389;t++){
   qa.seek(t)
   const {cue,pose,effect}=qa.value
   const solids=[]
   scene.traverseVisible(o=>{if(o.name==='Water bowl')solids.push(o)})
   const gripError=Math.max(...['Grip_L','Grip_R'].map((name,i)=>anchor.worldToLocal(fit.getObjectByName(name).getWorldPosition(v())).distanceTo(v(...pose[i?'right':'left']))))
   const heel=Math.min(...['Foot_L','Foot_R'].map(name=>fit.getObjectByName(name).getWorldPosition(v()).y))
   samples.push({t,solid:solids.length,soleMesh:solids[0]===bowl,phase:cue.phase,location:cue.position.toArray(),volume:[cue.capUnits,cue.bowlUnits,cue.plotUnits],gripError,heel,tilt:pose.tilt,center:pose.center,rim:effect.rim,water:effect.surface,jet:effect.stream,landing:effect.landing,impact:effect.impact,ripple:effect.ripple&&cue.phase==='scoop',splash:effect.ripple&&cue.phase==='pour',calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})
  }
  return samples
 })
 record.steps=readings
 for(const r of readings){
   assert.equal(r.solid,1,'visible bowls @'+r.t)
   assert.ok(r.soleMesh)
   assert.ok(r.gripError<.02,'grip @'+r.t)
   assert.deepEqual(r.volume,r.t<195?[80000,0,0]:r.t<377?[48000,32000,0]:[48000,0,32000])
   if(r.t>=207&&r.t<=323)assert.ok(r.water&&r.tilt===0)
   if(r.t<195||r.t>=377)assert.ok(!r.water)
 }
 const span=key=>{
  const ticks=readings.filter(r=>r[key]).map(r=>r.t)
  assert.ok(ticks.length>3,key)
  assert.equal(ticks.length,ticks.at(-1)-ticks[0]+1)
  return [ticks[0],ticks.at(-1)]
 }
 record.stats={counts:readings.length,peakGripError:Math.max(...readings.map(r=>r.gripError)),ripple:span('ripple'),splash:span('splash'),jet:span('jet'),impact:span('impact'),peakMainCalls:Math.max(...readings.map(r=>r.calls)),peakMainTris:Math.max(...readings.map(r=>r.triangles))}
 console.log(record.stats)
 const image=async (cam,t,fit=true)=>{
  await p.evaluate(([cam,t,fit])=>{qa.mode(fit);qa.lens(cam);qa.seek(t)},[cam,t,fit])
  const url=await p.evaluate(()=>qa.renderer.domElement.toDataURL())
  const png=Buffer.from(url.split(',')[1],'base64')
  const name=(fit?'':'gray-')+cam+'-'+t+'.png'
  fs.writeFileSync(resolve(folder,name),png)
  snapshots.push({image:name,sha256:hash(png),width:png.readUInt32BE(16),height:png.readUInt32BE(20)})
  return hash(png)
 }
 await p.addStyleTag({content:'main,header{width:100% !important}#desk{height:720px!important}'})
 await p.evaluate(()=>window.onresize())
 const anchor=await image('stage',244)
 for(const t of [144,182,194,195,362,377,382])await image('stage',t)
 for(const t of [182,244,362]){
  await image('stage',t,false)
  await image('hand',t)
  await image('follow',t)
  await image('desk',t)
 }
 const recaptured=await image('stage',244)
 snapshots.pop()
 record.seekPixelStable=recaptured===anchor
 assert.equal(record.seekPixelStable,true,'pose after backwards seek differs')
 await p.reload()
 await p.waitForFunction(()=>!!window.qa)
 for(const w of [1440,1024,760,390,360]){
  await p.setViewportSize({width:w,height:w<500?810:900})
  await p.waitForFunction(w=>document.documentElement.scrollWidth===w,w)
  if(w===1440||w===390)await p.screenshot({path:resolve(folder,'interface-'+w+'.png')})
 }
 await p.setViewportSize({width:1280,height:860})
 for(const b of await p.locator('#marks button').all()){
   await b.click()
   assert.equal(await p.evaluate(()=>qa.value.frame),Number(await b.getAttribute('data-t')))
 }
 await p.click('[data-fit="0"]')
 assert.equal(await p.evaluate(()=>qa.anchor.visible),false)
 await p.click('[data-fit="1"]')
 for(const key of ['desk','follow','hand','stage']){
   await p.click('[data-camera='+key+']')
   assert.equal(await p.evaluate(()=>qa.value.view),key)
 }
 await p.click('#light');await p.click('#light')
 await p.click('#speed')
 await p.locator('#scrub').fill('177')
 await p.keyboard.press('ArrowRight')
 assert.equal(await p.evaluate(()=>qa.value.frame),178)
 const vector=()=>p.evaluate(()=>qa.camera.position.toArray())
 const v=await vector()
 await p.mouse.move(610,428);await p.mouse.down();await p.mouse.move(676,465,{steps:4});await p.mouse.up();await p.mouse.wheel(0,-140)
 assert.notDeepEqual(await vector(),v)
 await p.click('#reset');assert.deepEqual(await vector(),v)
 await p.click('#play')
 await p.waitForFunction(()=>qa.value.frame>=181)
 await p.click('#play')
 assert.equal(await p.evaluate(()=>qa.value.playing),false)
 await p.locator('#scrub').fill('387')
 await p.click('#play')
 await p.waitForFunction(()=>!qa.value.playing && qa.value.frame===389)
 await p.click('#play')
 await p.waitForFunction(()=>qa.value.playing && qa.value.frame<166)
 await p.click('#play')
 await p.goto(file.href)
 await p.waitForFunction(()=>document.getElementById('loading').hidden)
 await p.waitForFunction(()=>+document.getElementById('scrub').value>136 && +document.getElementById('scrub').value<200)
 await p.click('#play')
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
 fs.writeFileSync(resolve(folder,'web.json'),JSON.stringify(record,null,2)+'\n')
 console.log('fully offline',snapshots.length,'screenshots',record.seekPixelStable)
})


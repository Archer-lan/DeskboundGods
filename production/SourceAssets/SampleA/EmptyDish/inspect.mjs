import {go} from '../../../Game/Prayer/tests/browser.mjs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const folder=fileURLToPath(new URL('../../../Builds/SampleA_Evidence/EmptyDish/',import.meta.url))
const file=new URL('../../../Builds/空碟祈愿-A3.html',import.meta.url)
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
 await p.addStyleTag({content:'main,header{width:100%!important}#desk{height:720px!important}'})
 await p.evaluate(()=>window.onresize())
 const snap=async(lens,n,fit=true)=>{
    const name=lens+'-'+n+(fit?'':'-base')+'.png'
    const data=await p.evaluate(({lens,n,fit})=>{
       qa.mode(fit);qa.lens(lens);qa.seek(n)
       return qa.renderer.domElement.toDataURL().split(',')[1]
    },{lens,n,fit})
    const bytes=Buffer.from(data,'base64')
    fs.writeFileSync(resolve(folder,name),bytes)
    snapshots.push({name,sha256:hash(bytes),lens,n,fit})
 }
 for(const n of [0,24,51,65,93,126,153,199])await snap('stage',n)
 for(const n of [24,51,126,153])await snap('front',n)
 for(const k of ['desk','follow'])await snap(k,151)
 await snap('stage',24,false)
 await snap('stage',126,false)
 record.events=await p.evaluate(()=>qa.route.events.map(({kind,step})=>[kind,step]))
 assert.ok(record.events.some(([kind,t])=>kind==='emptyDish'&&t===93))
 record.steps=await p.evaluate(()=>{
   qa.mode(true);qa.lens('stage')
   return Array.from({length:201},(_,tick)=>{
     qa.seek(tick)
     const {cue}=qa.value
     const names=[]
     qa.scene.traverseVisible(o=>{if(['relief basket','public basket','Blue rim','Empty basket','CH05_Tripo'].includes(o.name))names.push(o.name)})
     const a=qa.route.relief
     let rim;qa.scene.traverseVisible(o=>{if(o.name==='Blue rim')rim=o})
     return {tick,closed:cue.blinkAmount,names:names.sort(),position:cue.position,meal:cue.eaten,active:cue.cues.active,placed:cue.cues.seated,
       plate:rim.matrixWorld.elements.slice(12,15),basket:a.position.toArray(),fit:qa.route.anchor.visible,base:qa.route.figure.visible}
   })
 })
 for(const r of record.steps){
   if(r.tick===126)assert.equal(r.closed,1)
   if(r.tick===153||r.tick===24)assert.equal(r.closed,0)
   assert.equal(r.fit,true)
   assert.equal(r.base,false)
   assert.deepEqual(r.names,['Blue rim','CH05_Tripo','public basket','relief basket'])
   assert.deepEqual(r.position,[-2.88,0,2.8])
   assert.deepEqual(r.basket,record.steps[0].basket)
   assert.deepEqual([r.active,r.meal,r.placed],[true,0,r.tick>=93])
   if(r.placed)assert.deepEqual(r.plate,[-1.2,.389,3.05])
 }
 record.stats=await p.evaluate(()=>{
   function capture(){
      qa.seek(24)
      const v=[]
      qa.fit.traverse(o=>{if(o.isBone)v.push(o.matrixWorld.toArray())})
      const gl=qa.renderer.getContext(),image=new Uint8Array(1280*720*4)
      gl.readPixels(0,0,1280,720,gl.RGBA,gl.UNSIGNED_BYTE,image)
      return {bones:v,image}
   }
   const original=capture()
   qa.seek(178);qa.mode(false);qa.lens('desk');qa.seek(11);qa.mode(true);qa.lens('stage')
   const again=capture()
   let changed=0,maximum=0
   for(let i=0;i<original.image.length;i++){
     const d=Math.abs(original.image[i]-again.image[i])
     if(d)changed++
     maximum=Math.max(d,maximum)
   }
   return {bones:original.bones.length,sameBones:JSON.stringify(original.bones)===JSON.stringify(again.bones),sameImage:changed===0,changed,maximum}
 })
 assert.ok(record.stats.bones>10&&record.stats.sameBones)
 console.log(record.stats)
 assert.ok(record.stats.changed<=32&&record.stats.maximum<=1)
 record.eyelids=await p.evaluate(()=>{
   qa.lens('front')
   qa.seek(126)
   const value=qa.fit.getObjectByName('CH05_Tripo_1').userData.lidAmount
   const gl=qa.renderer.getContext()
   const get=()=>{
      qa.renderer.render(qa.scene,qa.camera)
      const bytes=new Uint8Array(1280*720*4)
      gl.readPixels(0,0,1280,720,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
      return bytes
   }
   const closed=get()
   value.value=0
   const opened=get()
   qa.draw()
   let pixels=0
   for(let i=0;i<closed.length;i+=4)if(Math.abs(closed[i]-opened[i])>25)pixels++
   return {tick:126,pixels}
 })
 assert.ok(record.eyelids.pixels>40&&record.eyelids.pixels<2000)
 await p.click('[data-fit="0"]')
 assert.deepEqual(await p.evaluate(()=>[qa.route.anchor.visible,qa.route.figure.visible,qa.route.pencil.visible,qa.route.pen.material.visible]),[false,true,false,true])
 await p.click('[data-fit="1"]')
 for(const [i,t] of [24,51,65,93,126,153].entries()){
    await p.locator('#marks button').nth(i).click()
    assert.equal(await p.evaluate(()=>qa.value.frame),t)
 }
 await p.click('[data-camera="front"]')
 await p.click('#play')
 await p.waitForFunction(()=>qa.value.frame>158)
 await p.click('#play')
 assert.equal(await p.evaluate(()=>qa.value.playing),false)
 await p.evaluate(()=>qa.seek(24))
 await p.goto(file.href+'?check&layout')
 await p.waitForFunction(()=>!!window.qa)
 for(const [width,height] of [[1280,820],[390,844]]){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>{window.onresize();qa.seek(125)})
    const w=await p.evaluate(()=>document.documentElement.scrollWidth)
    await p.screenshot({path:resolve(folder,'layout-'+width+'.png')})
    assert.equal(w,width)
 }
 await p.goto(file.href)
 await p.waitForSelector('#loading',{state:'hidden'})
 assert.ok(await p.evaluate(()=>!window.qa))
 assert.deepEqual(errors,[])
 assert.deepEqual(requests,[])
 assert.equal(hash(fs.readFileSync(file)),sha256)
 fs.writeFileSync(resolve(folder,'web.json'),JSON.stringify(record,null,2)+'\n')
 console.log(record.stats,record.events,record.steps.length,snapshots.length)
})

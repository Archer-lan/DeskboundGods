import {go} from '../../../Game/tests/browser.mjs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const folder=fileURLToPath(new URL('../../../Builds/SampleA_Evidence/Opening/',import.meta.url))
const file=new URL('../../../Builds/空篮祈愿-A2.html',import.meta.url)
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
 record.events=await p.evaluate(()=>qa.route.events)
 record.inputs=await p.evaluate(()=>qa.route.inputs)
 const witness=JSON.parse(fs.readFileSync(new URL('sceneResults.json',import.meta.url)))
 for(const k of ['idle','fed'])assert.deepEqual(witness.events[k],record.events[k].map(({step,kind,detail})=>({step,kind,detail})))
 assert.deepEqual(witness.inputs,record.inputs)
 for(const fed of [false,true]){
  const rows=await p.evaluate(fed=>{
   qa.branch(fed)
   const rows=[]
   for(let t=0;t<=200;t++){
    qa.seek(t)
    const {cue}=qa.value
    const {original,relief,basket}=qa.route
    const shown=[]
    qa.scene.traverseVisible(o=>{
     if(o===original||o===relief||o===basket||o.name==='public basket')shown.push(o.name)
    })
    rows.push({fed,t,shown,motion:cue.motion,aid:cue.aid,eaten:cue.eaten,gifts:cue.gifts,inHand:cue.inHand,
      usingFit:cue.usingFit,position:cue.position.toArray(),bottom:cue.pose?.bottom})
   }
   return rows
  },fed)
  for(const r of rows){
   const {t}=r,held=!fed||t<41
   assert.deepEqual(r.shown.sort(),['public basket',held?'Empty basket':'relief basket'].sort())
   assert.equal(r.usingFit,held)
   assert.equal(r.aid,0)
   assert.equal(r.eaten,fed&&t>=93?6:0)
   assert.equal(r.gifts,fed&&t>=40&&t<64?1:0)
   assert.equal(!!r.inHand,!!(fed&&t>=64&&t<93))
   if(held&&t%100>=27&&t%100<=52)assert.ok(r.bottom[1]>.75&&r.bottom[2]>.46)
  }
  record.steps.push(...rows)
 }
 const capture=async (cam,t,fit=true,fed=false)=>{
   const {url,diff}=await p.evaluate(([cam,t,fit,fed])=>{
    qa.branch(fed);qa.mode(fit);qa.lens(cam);qa.seek(t)
    let diff=null
    if(cam==='stage'&&fit&&t===38&&!fed){
      const gl=qa.renderer.getContext(),channels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
      gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,channels)
      const poses=[]
      qa.scene.traverseVisible(o=>{if(o.isMesh||o.isBone)poses.push(...o.matrixWorld.elements)})
      if(!window.first)window.first={channels,poses}
      else {
       const prev=window.first
       let changed=0,maxLevel=0,maxTransform=0
       for(let i=0;i<channels.length;i++)if(channels[i]!==prev.channels[i]){
         ++changed
         maxLevel=Math.max(maxLevel,Math.abs(channels[i]-prev.channels[i]))
       }
       for(let i=0;i<poses.length;i++)maxTransform=Math.max(maxTransform,Math.abs(poses[i]-prev.poses[i]))
       diff={changed,maxLevel,maxTransform,channels:channels.length,poseCount:poses.length/16,sameCount:prev.poses.length===poses.length}
      }
    }
    return {url:qa.renderer.domElement.toDataURL(),diff}
   },[cam,t,fit,fed])
   const png=Buffer.from(url.split(',')[1],'base64')
   const name=(fed?'fed-':'')+(fit?'':'gray-')+cam+'-'+t+'.png'
   if(diff){record.returnToFrame=diff;return hash(png)}
   fs.writeFileSync(resolve(folder,name),png)
   snapshots.push({image:name,sha256:hash(png),width:png.readUInt32BE(16),height:png.readUInt32BE(20)})
   return hash(png)
 }
 const anchor=await capture('stage',38)
 for(const t of [0,18,63,73])await capture('stage',t)
 for(const t of [40,41,54,70,95])await capture('stage',t,true,true)
 for(const cam of ['stage','front','follow','desk']){
  if(cam!=='stage')await capture(cam,38)
  await capture(cam,38,false)
 }
 const retake=await capture('stage',38)
 record.seekPixelStable=retake===anchor
 assert.ok(record.returnToFrame.sameCount)
 assert.equal(record.returnToFrame.maxTransform,0)
 assert.ok(record.returnToFrame.maxLevel<=1&&record.returnToFrame.changed<=32)
 record.measurements=[]
 for(const [width,height] of [[1280,720],[1024,768],[800,450]]){
   await p.setViewportSize({width,height:height+400})
   await p.addStyleTag({content:'#desk{height:'+height+'px!important}'})
   const result=await p.evaluate(()=>{
     window.onresize()
     const result=[]
     for(const lens of ['desk','follow','stage','front']){
       qa.lens(lens)
       for(const t of [0,27,33,38,45,52,75]){
         qa.seek(t)
         const m=qa.measure()
         result.push({lens,t,...m})
       }
     }
     return result
   })
   for(const m of result){
     if(m.t===0||m.t===75)assert.equal(m.pixels,0)
     else assert.ok(m.pixels>0&&m.palmPixels>0)
   }
   record.measurements.push({width,height,results:result})
   console.log(width,result.filter(x=>x.t===38).map(x=>[x.lens,x.width,x.height,x.pixels,x.visibleFingers]))
   if(width!==1280){
     const file='desk-'+width+'-38.png'
     const data=Buffer.from(await p.evaluate(()=>{qa.lens('desk');qa.seek(38);return qa.renderer.domElement.toDataURL().split(',')[1]}),'base64')
     fs.writeFileSync(resolve(folder,file),data)
     snapshots.push({image:file,sha256:hash(data),width:data.readUInt32BE(16),height:data.readUInt32BE(20)})
   }
 }
 assert.equal(await p.evaluate(()=>{qa.branch(true);qa.seek(41);return qa.measure().pixels}),0)
 await p.reload()
 await p.waitForFunction(()=>!!window.qa)
 for(const w of [1440,1024,760,390,360]){
  await p.setViewportSize({width:w,height:w<500?810:900})
  await p.waitForFunction(w=>document.documentElement.scrollWidth===w,w)
  if(w===1440||w===390)await p.screenshot({path:resolve(folder,'interface-'+w+'.png')})
 }
 await p.setViewportSize({width:1280,height:860})
 for(const fed of [1,0]){
   await p.click('[data-branch="'+fed+'"]')
   let i=0
   for(const button of await p.locator('#marks button').all()){
      await button.click()
      assert.equal(await p.evaluate(()=>qa.value.frame),[[4,18,38,63,137],[32,40,54,76,104]][fed][i++])
   }
 }
 await p.click('[data-fit="0"]')
 assert.equal(await p.evaluate(()=>qa.value.cue.usingFit),false)
 await p.click('[data-fit="1"]')
 assert.equal(await p.evaluate(()=>qa.value.cue.usingFit),true)
 await p.locator('#scrub').fill('39')
 await p.keyboard.press('ArrowRight')
 assert.equal(await p.evaluate(()=>qa.value.frame),40)
 const camera=()=>p.evaluate(()=>qa.camera.position.toArray())
 const pos=await camera()
 await p.mouse.move(600,410);await p.mouse.down();await p.mouse.move(688,412,{steps:4});await p.mouse.up()
 assert.notDeepEqual(await camera(),pos)
 await p.click('#reset');assert.deepEqual(await camera(),pos)
 await p.locator('#scrub').fill('197')
 await p.click('#play')
 await p.waitForFunction(()=>!qa.value.playing&&qa.value.frame===200)
 await p.click('#play')
 await p.waitForFunction(()=>qa.value.playing&&qa.value.frame<50)
 await p.click('#play')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto(file.href)
 await p.waitForFunction(()=>document.getElementById('loading').hidden)
 assert.equal(await p.locator('#scrub').inputValue(),'36')
 await p.click('[data-branch="1"]')
 assert.equal(await p.locator('#scrub').inputValue(),'0')
 assert.deepEqual(errors,[])
 assert.deepEqual(requests,[])
 fs.writeFileSync(resolve(folder,'web.json'),JSON.stringify(record,null,2)+'\n')
 console.log('offline',snapshots.length,'screenshots',record.steps.length,'ticks',record.seekPixelStable)
})


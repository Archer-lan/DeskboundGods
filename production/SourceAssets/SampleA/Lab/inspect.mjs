import {go} from '../../../Game/tests/browser.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const folder=fileURLToPath(new URL('../../../Builds/SampleA_Evidence/',import.meta.url))
mkdirSync(folder,{recursive:true})
await go(async(_,browser)=>{
 const p=await browser.newPage({viewport:{width:1440,height:935},acceptDownloads:true})
 p.setDefaultTimeout(7200)
 const errors=[],requests=[]
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,100))})
 p.on('request',r=>{if(r.url().startsWith('http'))requests.push('external')})
 await p.goto(new URL('../../../Builds/首件试装-A.html?inspect',import.meta.url).href)
 await p.waitForFunction(()=>!!window.sampleMetrics)
 const shot=async name=>{await p.mouse.move(3,9);await p.screenshot({path:resolve(folder,name+'.png'),fullPage:true})}
 const click=async key=>p.click('[data-pose='+key+']')
 const data=[]
 const verify=async()=>{
   const start=await p.evaluate(()=>window.measureModel())
   const read=()=>p.evaluate(()=>{
     const c=document.querySelector('#desk'),d=document.createElement('canvas')
     d.width=c.width/2;d.height=c.height
     const ctx=d.getContext('2d',{willReadFrequently:true})
     ctx.drawImage(c,-d.width,0)
     const px=ctx.getImageData(0,0,d.width,d.height).data
     if(!window.origPixels){window.origPixels=px;return}
     const src=window.origPixels
     let delta=0,peak=0,count=0
     for(let i=0;i<px.length;i+=4){
       const hi=Math.max(...[0,1,2].map(k=>Math.abs(px[i+k]-src[i+k])))
       delta+=hi;peak=Math.max(peak,hi);if(hi>2)count++
     }
     window.origPixels=null
     return {count,pixels:px.length/4,peak,mean:delta/(px.length/4)}
   })
   await read();await p.click('#lean')
   const end=await p.evaluate(()=>window.measureModel())
   const delta=await read()
   assert.deepEqual([start.calls,end.calls,start.tris,end.tris],[9,2,11078,11078])
   assert.ok(delta.mean<.1,JSON.stringify(delta))
   if(end.position==='Bowl')await shot('lean')
   data.push({start,end,delta})
   await p.click('#lean')
 }
 await shot('ch-front');await verify()
 await p.click('#side');await shot('ch-side')
 await p.click('#reset')
 for(const k of ['Bowl','Sack','Push','Basket']){
   await click(k);await shot(k);await verify()
   await p.click('#prop');await shot(k+'-hands');await p.click('#prop')
   await p.click('#side');await shot(k+'-side')
   await p.click('#reset')
 }
 await p.locator('#phase').fill('370')
 await p.waitForFunction(()=>document.getElementById('clock').textContent==='0.37 秒')
 assert.match(await p.textContent('#qa'),/终点/)
 await p.click('#play')
 await p.waitForFunction(()=>document.getElementById('phase').value==='1000')
 assert.match(await p.textContent('#qa'),/小于 0.0001/)
 await p.locator('#phase').fill('0')
 assert.match(await p.textContent('#qa'),/终点/)
 await p.click('#play')
 await click('Rest')
 assert.ok(await p.locator('#timeline').isHidden())
 await p.click('[data-model=PR03]');await shot('pr-front');assert.equal((await p.evaluate(()=>window.measureModel())).calls,5)
 await p.click('#lighting');await shot('pr-relight')
 await click('Test');await shot('pr-cart')
 await p.click('#side');await shot('pr-side')
 await p.click('#reset')
 await p.mouse.move(420,345);await p.mouse.down();await p.mouse.move(460,370,{steps:4});await p.mouse.up()
 await p.mouse.wheel(0,-90)
 await p.setViewportSize({width:390,height:820})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390)
 await p.click('[data-model=CH05]')
 await click('Bowl');await shot('mobile')
 for(const id of ['orig','glb']){
  const file=p.waitForEvent('download')
  await p.click('#'+id)
  const d=await file
  assert.equal(d.suggestedFilename(),id==='orig'?'CH05-raw.glb':'CH05-fit.glb')
 }
 const metrics=await p.evaluate(()=>window.sampleMetrics)
 console.log(JSON.stringify(metrics))
 writeFileSync(resolve(folder,'web.json'),JSON.stringify({metrics,isolatedMainPass:data,errors,requests},null,2)+'\n')
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
 for(const key of ['Bowl','Sack','Push','Basket'])assert.ok(metrics[key].max<.02,key)
 assert.ok(metrics['PR03-fit'].tris>=1500&&metrics['PR03-fit'].tris<=2500)
 assert.ok(metrics['CH05-fit'].tris>=8000&&metrics['CH05-fit'].tris<=12000)
})

import {sha} from './firefox.mjs'
import {fileURLToPath} from 'node:url'
export async function route({p,row,mark,frame,snap,advance,tickTo,drag,letGo,aim,bridge}){
 row.routeDriver=sha(fileURLToPath(import.meta.url))
 row.clock='Manual 20 Hz simulation steps. WebDriver pointer and keyboard input. Browser-clock camera.'
 const look=async name=>{
  await p.waitForFunction(name=>{const b=document.querySelector('#attention');return !b.hidden&&b.textContent.includes(name)},name)
  await p.click('#attention');await p.mouse.move(80,250)
  await p.waitForTimeout(1550)
  return snap(p)
 }
 await p.click('#whole');await tickTo(p,257)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p);await advance(p,0)
 await tickTo(p,780);await bridge(p)
 await tickTo(p,2400);await aim(p)
 await tickTo(p,3500)
 const rise=await look('看大胡子举灯')
 mark('low two-light shot',rise.s.runtime.signal>=0&&rise.s.on&&rise.camera.pitch<4)
 await frame('rise')
 await p.mouse.move(936,412);await p.waitForTimeout(420)
 await p.waitForFunction(()=>/灯绳|关灯/.test(document.querySelector('#hint').innerText))
 await p.mouse.down();await p.mouse.up();await p.mouse.move(80,250)
 await advance(p,34)
 mark('pull switches off lamp',!(await snap(p)).s.on)
 await frame('night')
 await p.keyboard.press('Home')
 await p.waitForFunction(()=>window.__desk.snapshot().camera.zoom>=31.99)
 const offset=(await snap(p)).s.tick-(await snap(p)).s.runtime.relay
 await tickTo(p,offset+200)
 const enter=await look('看看村灯')
 mark('close walk',enter.camera.zoom<7&&enter.s.lamps.length===1)
 await frame('bridge')
 await tickTo(p,offset+260);await p.waitForTimeout(840)
 const midway=await snap(p)
 mark('travel not static',midway.camera.focus.x>enter.camera.focus.x+1.5)
 await p.click('#pause')
 await p.send('browsingContext.reload',{context:p.context,wait:'complete'})
 await p.ready()
 const found=await snap(p)
 mark('reload holds scene',found.s.tick===midway.s.tick&&found.paused&&Math.abs(found.camera.zoom-midway.camera.zoom)<.03)
 await p.click('#resume')
 for(const t of [309,362,400,474,554,599]){
    await tickTo(p,t+offset)
    await p.waitForTimeout(780)
    if(t===400){
      const stand=await snap(p)
      mark('resumed move',stand.camera.focus.x>midway.camera.focus.x+.9&&stand.s.lamps.length===2)
      await frame('post')
    }
 }
 await tickTo(p,600+offset)
 const last=await snap(p)
 mark('third lamp',last.s.lamps.length===3&&last.camera.zoom>10)
 await frame('all')
 await p.keyboard.press('Home')
 await p.waitForFunction(()=>window.__desk.snapshot().camera.zoom>=31.99)
 mark('return to table')
 row.lamps=last.s.lamps
 row.cameras=[enter,midway,found,last].map(s=>s.camera)
}

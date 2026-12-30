// Identical full-table frames and an input check on the five tall decorations.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const dir=new URL('../../../Builds/Production/Compass/',import.meta.url)
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync']})
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const report={frames:{},errors:[],drag:[],complete:false}
try{
 for(const id of ['RC18','RC19']){
   const page=new URL('../../神明的桌面-空碟-'+id+'.html',dir)
   report[id]=hash(page)
   const p=await browser.newPage({viewport:{width:1440,height:900},offline:true})
   p.on('pageerror',e=>report.errors.push(String(e)))
   await p.addInitScript(()=>{
     const api=window.__THREE_DEVTOOLS__=new EventTarget()
     api.addEventListener('observe',e=>{
       if(!e.detail.isWebGLRenderer)return
       const r=window.renderer=e.detail,render=r.render.bind(r)
       r.render=(scene,camera)=>{
         if(scene.getObjectByName('Village crafts'))window.village=scene
         return render(scene,camera)
       }
     })
   })
   await p.goto(page.href+'?lab=1&manual=1&shadows&intro')
   await p.click('#whole');await p.mouse.move(48,571)
   const step=n=>p.evaluate(async n=>{window.__desk.advance(n);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},n)
   const shot=async name=>{
     const dest=new URL(name+'.jpg',dir)
     writeFileSync(dest,await p.screenshot({type:'jpeg',quality:96}))
     const info=await p.evaluate(()=>{const {s}=__desk.snapshot();return {tick:s.tick,day:s.on,people:Object.values(s.people).map(p=>[p.id,p.x,p.z,p.motion]),budget:__desk.budget(),gl:renderer.getContext().getError()}})
     assert.equal(info.gl,0)
     report.frames[name]={...info,hash:hash(dest)}
   }
   await step(353);await shot(id)
   if(id==='RC19'){
     assert.equal(report.frames.RC18.tick,report.frames.RC19.tick)
     assert.deepEqual(report.frames.RC18.people,report.frames.RC19.people)
     const {cap,switch:toggle}=await p.evaluate(()=>__desk.anchors())
     for(const item of ['Red cotton','Fob watch','Favourite stories','Once upon a time','Nasturtium']){
        const visible=()=>p.evaluate(item=>village.getObjectByName('Desk · '+item).visible,item)
        const dest=await p.evaluate(item=>{const v=village.getObjectByName('Desk · '+item).position;return __desk.screen({x:v.x,z:-v.z},0)},item)
        const on=await visible()
        await p.mouse.move(cap.x,cap.y);await p.mouse.down();await p.mouse.move(dest.x,dest.y,{steps:6});await step(0)
        const away=await visible()
        const held=await p.evaluate(()=>__desk.snapshot().ui.preview?.id)
        await p.keyboard.press('Escape');await p.mouse.up();await step(0)
        const back=await visible()
        report.drag.push({item,on,held,away,back})
        console.log(report.drag.at(-1))
        assert.ok(on&&held==='cap'&&!away&&back,item)
     }
     await p.mouse.click(toggle.x,toggle.y);await p.mouse.move(48,571);await step(103);await shot('dusk')
     assert.equal(report.frames.dusk.day,false)
     await p.setViewportSize({width:1152,height:864});await step(0);await shot('small')
   }
   await p.close()
 }
 report.sha256=report.RC19
 assert.deepEqual(report.errors,[])
 report.complete=true
}finally{
 writeFileSync(new URL('shelf.json',dir),JSON.stringify(report,null,2))
 await browser.close()
}

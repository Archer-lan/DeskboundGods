// Optional RC19 integration check. The parent build supplies the standalone HTML.
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const req=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))
const {chromium}=req('playwright-core')
const path=new URL('../../../Builds/神明的桌面-空碟-RC19.html',import.meta.url)
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync']})
const details={htmlSha256:createHash('sha256').update(readFileSync(path)).digest('hex'),errors:[],views:[]}
try{
 for(const [width,height] of [[1280,720],[1024,768]]){
   const p=await browser.newPage({viewport:{width,height},offline:true})
   p.on('pageerror',e=>details.errors.push(e.message))
   const view={width,height}
   details.views.push(view)
   await p.goto(path.href+'?lab=1&manual=1&shadows&intro')
   await p.click('#whole')
   const advance=n=>p.evaluate(async n=>{window.__desk.advance(n);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},n)
   const shot=name=>p.screenshot({path:'scenery-RC19-'+width+'-'+name+'.jpg',quality:93})
   await p.mouse.move(10,404)
   await advance(245)
   await shot('wide')
   const check=await p.evaluate(()=>{
     const game=window.__desk,a=game.anchors()
     const centers={mill:[-8.17,5.16,1.96],storybook:[-9.66,-5.65,1.64],bell:[13.21,.02,1.71]}
     for(const [key,[x,z,y]] of Object.entries(centers))a[key]=game.screen({x,z},y)
     const out={}
     for(const id of ['cup','cap','paper','ruler','pencil','eraser','cookie','lamp','switch','altar','mill','storybook','bell']){
       const {x,y}=a[id]
       out[id]={x:+x.toFixed(2),y:+y.toFixed(2),hit:game.pick(x,y).target,inside:x>0&&x<innerWidth&&y>0&&y<innerHeight}
     }
     return out
   })
   view.hits=check
   view.budget=await p.evaluate(()=>window.__desk.budget())
   view.drags=[]
   for(const [id,x,z] of [['mill',-8.17,5.16],['bell',13.21,.02],['storybook',-9.66,-5.65]]){
      const p0=check.cap,at=check[id]
      const dest=await p.evaluate(({x,z})=>window.__desk.screen({x,z},0),{x,z})
      const hit=()=>p.evaluate(({x,y})=>window.__desk.pick(x,y).target,at)
      await p.mouse.move(p0.x,p0.y)
      await p.mouse.down()
      await p.mouse.move(dest.x,dest.y,{steps:3})
      await advance(0)
      const held=await p.evaluate(()=>window.__desk.snapshot().ui.preview?.id)
      const during=await hit()
      await p.keyboard.press('Escape')
      await p.mouse.up()
      await advance(0)
      const after=await hit()
      view.drags.push({id,held,during,after})
   }
   view.events=[]
   for(const id of ['mill','bell','storybook','switch']){
     const {x,y}=check[id]
     if(!check[id].inside||check[id].hit!==id)continue
     await p.mouse.click(x,y);await p.mouse.move(10,404)
     if(id==='mill'){
       // living.js enforces an eight-tick tap interval, including between scenes.
       await advance(7)
       await p.mouse.click(check.bell.x,check.bell.y)
       view.lockout=await p.evaluate(()=>window.__desk.snapshot().s.life.bell)
       assert.equal(view.lockout,-9999)
       await advance(4)
     }else await advance(11)
     const record=await p.evaluate(id=>{const s=window.__desk.snapshot().s;return {id,tick:s.tick,stamp:s.life[id],on:s.on}},id)
     view.events.push(record)
   }
   await advance(36)
   await shot('dusk')
   console.log(width, Object.entries(check).filter(([id,a])=>a.hit!==id||!a.inside),view.events,view.drags)
   await p.close()
 }
 writeFileSync('scenery-RC19.json',JSON.stringify(details,null,2))
 assert.deepEqual(details.errors,[])
 for(const {hits,events,drags} of details.views){
    for(const {id,held,during,after} of drags)assert.ok(held==='cap'&&during!==id&&after===id,'release '+id)
    for(const [id,{hit,inside}] of Object.entries(hits))assert.ok(hit===id&&inside,id)
    for(const {id,stamp,on} of events)assert.ok(id==='switch'?!on:stamp>=0,id)
 }
}finally{await browser.close()}

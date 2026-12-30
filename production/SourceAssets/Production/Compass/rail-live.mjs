import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const file=new URL('../../../Builds/神明的桌面-空碟-RC19.html',import.meta.url)
const report={sha256:createHash('sha256').update(readFileSync(file)).digest('hex'),errors:[],frames:[]}
const prefix='test-output/rail-'+report.sha256.slice(0,10)
mkdirSync('test-output',{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},offline:true})
 p.on('pageerror',e=>report.errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,300))})
 await p.addInitScript(()=>{
  window.__THREE_DEVTOOLS__=new EventTarget()
  window.__THREE_DEVTOOLS__.addEventListener('observe',e=>{
    if(!e.detail.isWebGLRenderer)return
    const r=window.renderer=e.detail,render=r.render.bind(r)
    r.render=(scene,camera)=>{
      if(scene.getObjectByName('Desk · Juniper express'))window.train=scene
      return render(scene,camera)
    }
  })
 })
 await p.goto(file.href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole')
 const step=n=>p.evaluate(async n=>{window.__desk.advance(n);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},n)
 const frame=async (name,n)=>{
   await step(n)
   const data=await p.evaluate(()=>{
     const stock=['Juniper express','Parcel wagon','Flower wagon','Brass connecting rods'].map(k=>window.train.getObjectByName('Desk · '+k))
     const s=window.__desk.snapshot().s
     return {tick:s.tick,cap:s.water.cap,x:stock.map(v=>v.position.x),visible:stock.map(v=>v.visible),gl:renderer.getContext().getError()}
   })
   report.frames.push({name,...data})
   console.log(name,data.tick,data.x[0],data.visible[0],data.cap)
   assert.equal(data.gl,0)
   for(let i=0;i<3;i++){
     assert.ok(Math.abs(data.x[0]-i*2.319-data.x[i])<1e-6)
     assert.equal(data.visible[i],data.visible[0])
   }
   if(name==='stop'||name==='restarted')await p.screenshot({path:prefix+'-'+name+'.jpg',quality:94})
   return data
 }
 await step(247);await p.click('#atlas')
 for(let j=0;j<10;j++)await p.evaluate(()=>__desk.advance(4))
 await frame('before',1)
 const move=async (x,z)=>{
    const {a,q}=await p.evaluate(({x,z})=>({a:__desk.anchors().cap,q:__desk.screen({x,z},0)}),{x,z})
    await p.mouse.move(a.x,a.y);await p.mouse.down()
    await p.mouse.move(q.x,q.y,{steps:6});await p.mouse.up()
    await p.mouse.move(20,455)
 }
 await move(-4,-11.51)
 const stop=await frame('stop',200)
 assert.ok(Math.abs(stop.cap.z+11.51)<1.05)
 assert.ok(Math.abs(stop.x[0]-5.823-stop.cap.x-1.05-.18)<.00001)
 const wait=await frame('wait',36)
 assert.ok(wait.visible[0]&&Math.abs(wait.x[0]-stop.x[0])<1e-8)
 await move(-12.5,.5)
 const go=await frame('restarted',52)
 assert.ok(go.visible[0]&&Math.abs(wait.x[0]-go.x[0])>.36)
 assert.deepEqual(report.errors,[])
 report.complete=true
}finally{writeFileSync(prefix+'.json',JSON.stringify(report,null,2));await b.close()}

import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const root=new URL('../../../Builds/神明的桌面-空碟-RC19.html',import.meta.url)
const browser=await chromium.launch({headless:true,executablePath:process.env.RC19_BROWSER||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--disable-sync']})
const report={build:createHash('sha256').update(readFileSync(root)).digest('hex'),frames:[],errors:[]}
try{
const p=await browser.newPage({offline:true,viewport:{width:1000,height:610}})
p.on('pageerror',e=>{console.log(e);report.errors.push(String(e))})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,650));report.errors.push(m.text().slice(0,650))}})
await p.addInitScript(()=>{
 const api=window.__THREE_DEVTOOLS__=new EventTarget()
 api.addEventListener('observe',e=>{
   if(e.detail.isWebGLRenderer){
     const r=window.renderer=e.detail,render=r.render.bind(r)
     r.render=(scene,camera)=>{
       if(scene.getObjectByName('Village crafts'))window.inspectScene={scene,camera}
       return render(scene,camera)
     }
   }
 })
})
await p.goto(root.href+'?lab=1&manual=1&shadows&intro')
await p.waitForFunction(()=>document.getElementById('boot').hidden,null,{timeout:27000})
await p.waitForTimeout(430)
report.titleBench=await p.evaluate(()=>window.inspectScene.scene.getObjectByName('Carpenter trestle').visible)
assert.equal(report.titleBench,false)
await p.screenshot({path:'vocation-title.jpg',quality:95})
await p.click('#whole')
const seen=new Set()
const stops=process.argv.length>2?process.argv.slice(2).map(Number):[0,12,28,53,81,120,159,219,245,280,289,311,335,362,418,450,513,581,630]
let old=0
for(const t of stops){
 await p.evaluate(d=>window.__desk.advance(d),t-old);old=t
 const data=await p.evaluate(()=>{
   const s=window.__desk.snapshot().s,{scene}=window.inspectScene
   const actors={}
   for(const [id,a] of Object.entries(s.people)){
     const tool=scene.getObjectByName('Trade · '+id)
     const bone=scene.getObjectByName(id).getObjectByName('Grip_R')
     const hand=bone.getWorldPosition(tool.position.clone())
     actors[id]={job:a.job,m:a.motion,doing:a.doing,slot:a.slot,visible:tool.visible,at:tool.position.toArray(),since:a.since,
       gripGap:tool.visible?hand.distanceTo(tool.position):null}
   }
   return {tick:s.tick,actors,gl:window.renderer.getContext().getError()}
 })
 report.frames.push(data)
 assert.equal(data.gl,0)
 for(const [id,a] of Object.entries(data.actors)){
    if(a.visible)assert.ok(a.job===id&&a.m==='idle'&&a.doing&&a.gripGap<.00001)
 }
 console.log(data.tick,Object.entries(data.actors).map(([id,a])=>id+':'+(a.visible?'tool':a.m)+(a.slot??'-')).join(' '))
 if(t===245||t===0)await p.screenshot({path:'vocation-wide'+t+'.jpg',quality:95})
 for(const [id,item] of Object.entries(data.actors))if(item.visible&&!seen.has(id+item.slot)){
    seen.add(id+item.slot)
    const dataUrl=await p.evaluate(id=>{
      const {scene,camera}=window.inspectScene,c=camera.clone(),actor=scene.getObjectByName(id)
      const ctr=actor.position.clone(),a=actor.rotation.y+Math.PI/2-.8
      ctr.x+=.16*Math.cos(actor.rotation.y);ctr.z-=.16*Math.sin(actor.rotation.y)
      ctr.y=.45
      c.position.set(ctr.x+2*Math.sin(a),1.67,ctr.z+2*Math.cos(a))
    if(id==='child'||id==='bun'||id==='artisan')c.position.set(ctr.x+.38,1.62,ctr.z+2.18)
      c.fov=33;c.updateProjectionMatrix();c.lookAt(ctr);c.updateMatrixWorld(true)
      window.renderer.render(scene,c)
      return window.renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
    },id)
    writeFileSync('vocation-'+id+item.slot+'.jpg',Buffer.from(dataUrl,'base64'))
 }
}
// Feed with an actual pointer, right after a bunch of flowers is visible.
if(!process.argv[2]){
 const {drag,letGo,near}=await import('../../../Game/Prayer/tests/play.mjs')
 await p.evaluate(()=>window.__desk.advance(0))
 await drag(p,'cookie',near);await letGo(p)
 report.meal=[]
 for(const n of [1,8,55,32,34,36,30,26,64,54]){
   const status=await p.evaluate(n=>{
     window.__desk.advance(n)
     const {scene}=window.inspectScene,s=window.__desk.snapshot().s
     const actors=Object.entries(s.people).map(([id,a])=>({id,motion:a.motion,tool:scene.getObjectByName('Trade · '+id).visible}))
     return {tick:s.tick,eaten:s.eaten,actors}
   },n)
   report.meal.push(status)
   for(const a of status.actors)if(a.motion!=='idle')assert.equal(a.tool,false)
 }
 console.log('first meal',report.meal.map(f=>[f.tick,f.eaten,f.actors.find(a=>a.id==='braids').motion]))
 assert.equal(report.meal.at(-1).eaten,6)
}
assert.deepEqual(report.errors,[])
report.seen=[...seen]
}finally{
 writeFileSync('vocation-frames.json',JSON.stringify(report,null,2))
 await browser.close()
}

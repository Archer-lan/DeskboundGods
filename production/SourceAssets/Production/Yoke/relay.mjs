import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Yoke'),file=resolve(root,process.argv.includes('--old')?'../Spool/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'relay',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('relay.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.setDefaultTimeout(6200)
const shot=async id=>{const f=id+'.jpg',path=join(folder,f);await p.waitForTimeout(88);await p.screenshot({path,quality:91});log.shots[f]=sha(path)}
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const follow=async id=>{await p.click('#pause');await p.click('[data-villager='+id+']');await step(25)}
const check=(value,text)=>{assert.ok(value,text);(log.checks??=[]).push(text)}
const visible=()=>p.locator('#watching').isVisible()
const press=async key=>{await p.keyboard.press(key);await step(35);return (await snap(p)).camera}
await p.addInitScript(()=>{
   const api=window.__THREE_DEVTOOLS__=new EventTarget()
   api.addEventListener('observe',e=>{
     const o=e.detail
     if(!o.isWebGLRenderer)return
     const render=o.render.bind(o)
     o.render=(scene,camera)=>{
       if(scene.getObjectByName('CH02 live'))window.live={scene,camera,renderer:o}
       return render(scene,camera)
     }
   })
 })
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:31000})
 await step(60)
 await bridge(p)
 await tickTo(p,2400);await aim(p,road);await tickTo(p,2420)
 await tickTo(p,2640)
 await p.evaluate(()=>__desk.handover())
 await step(5)
 await follow('farmer')
 await p.mouse.move(530,335);await p.mouse.wheel(0,-530);await p.waitForTimeout(175)
 await p.mouse.move(155,290);await step(30)
 const rows=log.rows=[]
 await p.evaluate(()=>{
   const {scene}=window.live
   const cart=scene.getObjectByName('Handcart'),mount=scene.getObjectByName('CH02 live')
   const v=()=>mount.position.clone().set(0,0,0)
   const sides=['L','R'].map((tag,i)=>{
     const vertices=[],bone=key=>mount.getObjectByName(key+'_'+tag)
     mount.traverseVisible(m=>{
       if(!m.isSkinnedMesh)return
       const index=m.skeleton.bones.indexOf(bone('Hand'))
       let {position,skinIndex,skinWeight}=m.geometry.attributes
       for(let k=0;k<position.count;k++)for(let q=0;q<4;q++)
        if(skinIndex.getComponent(k,q)===index&&skinWeight.getComponent(k,q)>.75)vertices.push([m,k])
     })
     return {vertices,bone,s:i?1:-1}
   })
   const round=a=>Math.round(a*1e5)/1e5,arr=v=>v.toArray().map(round)
   window.sampleCart=()=>{
     const {s}=__desk.snapshot()
     const inv=cart.matrixWorld.clone().invert()
     const root=mount.parent.parent
     const point=o=>o.getWorldPosition(v()).applyMatrix4(inv)
     const hands=sides.map(({vertices,bone,s})=>{
       let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
       let gap=Infinity,close=0,under=0,touch=[]
       const t=v()
       for(let [mesh,k] of vertices){
          mesh.getVertexPosition(k,t).applyMatrix4(mesh.matrixWorld).applyMatrix4(inv)
          const a=t.toArray()
          for(let i=0;i<3;i++){min[i]=Math.min(min[i],a[i]);max[i]=Math.max(max[i],a[i])}
          const radial=Math.hypot(t.y-.435,t.z-s*.185)
          const dx=Math.max(-.444-t.x,t.x+.355,0)
          const d=Math.hypot(dx,Math.max(0,radial-.035))+Math.min(0,Math.max(radial-.035,-.444-t.x,t.x+.355))
          if(d<gap){touch=arr(t);gap=d}
          if(d<.003)close++
          if(d<-.009)under++
       }
       return {n:vertices.length,gap:round(gap),close,under,touch,limits:[min.map(round),max.map(round)],
        shoulder:arr(point(bone('Arm'))),elbow:arr(point(bone('Forearm'))),wrist:arr(point(bone('Hand'))),grip:arr(point(bone('Grip')))}
     })
     const state=s.people.farmer
     const cartPos=cart.getWorldPosition(v()),ref=point(root)
     return {t:s.tick,phase:s.cart.phase,food:s.cart.food,motion:state.motion,actor:s.cart.driver,
       height:round(cartPos.y),delta:round(-ref.y),base:arr(ref),head:arr(point(mount.getObjectByName('Head'))),hands}
   }
 })
 const path=log.trace=[]
 for(let i=0;i<88;i++){
    const batch=await p.evaluate(()=>Array.from({length:12},()=>{
       __desk.advance(1)
       const a=__desk.snapshot(),s=a.s,c=s.cart
       const r={t:s.tick,id:c.driver,food:c.food,motion:s.people.farmer.motion,phase:c.phase,inputs:a.inputs.length}
       return [r,c.driver==='farmer'&&r.motion==='push'?window.sampleCart():null]
    }))
    let first=false
    for(const [q,f] of batch){
       if(f){if(!rows.length)first=true;rows.push(f)}
       path.push(q)
    }
    if(first||batch[11][1]&&i%10===1)await shot('relay-'+batch[11][0].t)
 }
 console.log(rows.length,path.filter((r,i)=>!i||path[i-1].motion!==r.motion||path[i-1].id!==r.id).map(r=>[r.t,r.id,r.motion,r.phase]).slice(0,14))
 const values=rows.flatMap(r=>r.hands.map(h=>h.gap))
 console.log(Math.min(...values),Math.max(...values))
 check(rows.length>200&&path[0].id==='driver'&&path.at(-1).id==='farmer','role changed')
 check(!log.errors.length,'no errors')
 log.complete=true
}finally{
 writeFileSync(join(folder,'relay.json'),JSON.stringify(log))
 await b.close()
}

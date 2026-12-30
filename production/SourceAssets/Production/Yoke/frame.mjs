import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Yoke'),file=resolve(root,process.argv.includes('--old')?'../Spool/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'frame',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('frame.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
async function run(label,w,h){
 const record=log.cases[label]={w,h,pass:false}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:label==='calm'?'reduce':'no-preference'})
p.on('pageerror',e=>log.errors.push(e.message))
p.setDefaultTimeout(6200)
const shot=async id=>{const f=label+'-'+id+'.jpg',path=join(folder,f);await p.waitForTimeout(88);await p.screenshot({path,quality:91});log.shots[f]=sha(path)}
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
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(label==='low'?'&low':''))
 await p.click('#whole',{timeout:31000})
 await step(60)
 await bridge(p)
 await tickTo(p,2400);await aim(p,road);await tickTo(p,2420)
 await p.setViewportSize({width:w,height:h})
 await follow('driver')
 await p.mouse.move(w*.55,h*.67);await p.mouse.wheel(0,-530);await p.waitForTimeout(170)
 await p.mouse.move(15,h*.55);await step(30)
 await p.evaluate(()=>{
    const {scene}=live,cart=scene.getObjectByName('Handcart')
    const v=cart.position.clone()
    const round=n=>Math.round(n*1000)/1000
    const corners=[]
    for(let x of [.0,.91])for(let z of [-.31,.31])for(let y of [.22,.59])corners.push([x,y,z])
    for(let t=0;t<12;t++)for(let z of [-.37,.37])corners.push([.45+.174*Math.cos(Math.PI*t/6),.173+.174*Math.sin(Math.PI*t/6),z])
    window.bounds=()=>{
       const data=__desk.snapshot(),cam=data.camera,s=data.s
       const a=__desk.anchors().driver,actor=scene.getObjectByName('CH03 live')
       const project=point=>{
          const pixel=__desk.screen({x:point.x,z:-point.z},point.y)
          return [pixel.x*2/innerWidth-1,1-pixel.y*2/innerHeight]
       }
       const pts=corners.map(c=>project(v.set(...c).applyMatrix4(cart.matrixWorld)))
       const lx=Math.min(...pts.map(t=>t[0])),rx=Math.max(...pts.map(t=>t[0]))
       const top=Math.max(...pts.map(t=>t[1])),btm=Math.min(...pts.map(t=>t[1]))
       const head=project(actor.getObjectByName("Head").getWorldPosition(v))
       return {t:s.tick,phase:s.cart.phase,motion:s.people.driver.motion,food:s.cart.food,input:data.inputs.length,
         yaw:cam.yaw,pitch:cam.pitch,angle:round(s.cart.angle),focus:cam.focus,follow:cam.follow,zoom:round(cam.zoom),
         face:head.map(round),cartYaw:round(cart.rotation.y),cartAt:cart.position.toArray().map(round),at:[a.x,a.y].map(round),
         box:[lx,btm,rx,top].map(round),edge:round(Math.max(Math.abs(lx),Math.abs(rx),Math.abs(top),Math.abs(btm))),
         mid:round((Math.min(lx,head[0])+Math.max(rx,head[0]))/2)}
    }
 })
 const rows=record.rows=[]
 const back=[2485,2540,2620,2680,2724,2742,2810,2904,2905,2910,2920,2930,2950,3000,3070,3120,3190,3265,3279]
 for(let t=2476;t<=3280;){
   const n=Math.min(...back.filter(x=>x>=t),3280)
   const take=Math.min(35,n-t+1)
   rows.push(...await p.evaluate(count=>Array.from({length:count},()=>{__desk.advance(1);return window.bounds()}),take))
   t+=take
   if([2540,2810,2905,2930,3070,3120].includes(t-1))await shot('cart-'+(t-1))
 }
 const push=rows.filter(x=>x.motion==='push'),valid=push.filter(x=>x.t<2905||x.t>2925)
 const profile=group=>[group.length,group.filter(t=>t.edge>1).length,Math.max(...group.map(r=>r.edge)),Math.max(...group.map(r=>Math.abs(r.face[0]))),Math.max(...group.map(r=>Math.abs(r.mid)))]
 console.log(label,'out',profile(valid.filter(r=>r.phase==='out')),'back',profile(valid.filter(r=>r.phase==='back')),'all',profile(push))
 check(rows.length===805&&rows.every((r,i)=>r.t===2476+i&&r.follow==='driver'&&r.input===rows[0].input),'timeline')
 const turns=record.turns=[]
 for(let i=0;i<36;i++){
   await p.mouse.move(w*.65,h*.51)
   await p.mouse.down({button:'right'})
   await p.mouse.move(w*.65-10/.19,h*.51,{steps:2})
   await p.mouse.up({button:'right'})
   await step(1)
   turns.push(await p.evaluate(()=>window.bounds()))
   if(i===8||i===26)await shot('turn-'+(i+1))
 }
 console.log(label,'spin',profile(turns))
 check(new Set(turns.map(r=>Math.round(r.yaw))).size===36,'full turn')
 await p.keyboard.press('Home');await step(45)
 check(!(await snap(p)).camera.follow,'return to village')
 record.pass=true
 }finally{await p.close();save()}
}
const save=()=>writeFileSync(join(folder,'frame.json'),JSON.stringify(log))
try{
 for(let args of [['day',1280,720],['portrait',390,740],['square',320,320],['calm',390,740],['low',640,360]]){
   if(!process.argv.includes('--day')||args[0]==='day')await run(...args)
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{save();await b.close()}

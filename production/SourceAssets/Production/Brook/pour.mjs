import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Brook'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'pour',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('pour.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'pour.json'),JSON.stringify(log,null,2))
async function walk(w,h,kind,start){
 const id=w+'x'+h+'-'+kind,r=log.cases[id]={checks:[],spots:[]}
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:kind==='calm'?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
 p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url().slice(0,100))})
 const check=(v,k)=>{assert.ok(v,id+' '+k);r.checks.push(k)}
 const shot=async label=>{
   const file=id+'-'+label+'.jpg',dest=join(folder,file)
   await p.screenshot({path:dest,quality:94});log.shots[file]=sha(dest)
 }
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const key=async (k,n=1)=>{await p.keyboard.press(k);if(n)await step(n)}
 const click=async (q,n=1)=>{await p.click(q);if(n)await step(n)}
 const project=([x,z,y])=>p.evaluate(([x,z,y])=>__desk.screen({x,z},y),[x,z,y])
 const state=()=>p.evaluate(()=>{
   const {s,ui,camera,paused}=__desk.snapshot(),w=s.water,a=__desk.anchors(),c=w.cup
   const hint=document.querySelector('#hint'),box=hint.getBoundingClientRect()
   const projected=(x,y,z)=>__desk.screen({x,z},y)
   const pt=(x,y,z)=>projected(c.x+x,y,c.z+z)
   return {draw:__desk.pourView(),held:w.held,tick:s.tick,paused,cap:w.cap,elbow:pt(-2.62,2,0),rim:pt(0,3.8,0),cup:c,point:a.cup,food:a.cookie,body:pt(0,1.7,-1.71),
     field:projected(-4,0,.5),bed:projected(-6.5,0,.5),lid:projected(w.cap.x,0,w.cap.z),wheat:w.plots[0],water:w.cupLeft,stored:w.capLeft,
     drops:w.drops,tilt:w.tilt,tilting:w.tilting,ripple:w.ripple,carry:ui.preview,angle:camera.yaw,
     frame:[box.x,box.y,innerWidth-box.right,innerHeight-box.bottom],hint:hint.hidden?'':hint.innerText,events:s.log.filter(x=>['tilt','putTool'].includes(x.kind)).map(x=>[x.kind,x.step])}
 })
 const see=async(name,save=true)=>{
    const row=r[name]=await state()
    if(save)await shot(name)
    return row
 }
 const move=async(q,n=4)=>{await p.mouse.move(q.x,q.y,{steps:n});await step(1)}
 const tap=async(q,button='left')=>{await p.mouse.click(q.x,q.y,{button});await step(1)}
 const hover=async q=>{await move(q);await p.waitForTimeout(450);await step(1)}
 const startPour=async n=>{await p.keyboard.down('Space');await step(n)}
 const endPour=async n=>{await p.keyboard.up('Space');await step(n)}
 const inside=row=>row.hint&&Math.min(...row.frame)>=1
 try{
   p.setDefaultTimeout(8500)
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(kind==='low'?'&low':''))
   await p.waitForSelector('#whole',{timeout:23000})
   await click('#whole',start)
   const home=await see('home',false)
   await hover(home.rim)
   const rim=await see('lip')
   console.log(id,home.point,home.body,home.elbow,rim.hint)
   check(inside(rim)&&rim.hint.includes('轻敲'),'rim hint')
   await tap(home.rim);await step(7)
   const ripple=await see('ripple')
   check(ripple.ripple>=rim.tick&&!ripple.held&&ripple.water===home.water,'rim tap')
   await hover(home.body)
   const body=await see('body')
   check(inside(body)&&body.hint.includes('点取'),'body hint')
   await tap(home.body)
   const held=await see('grip')
   check(inside(held)&&held.held==='cup'&&held.hint.includes('端稳了')&&!held.tilting,'click carry')
   await move(home.field,12)
   const at=await see('aim')
   check(inside(at)&&at.hint.includes('田畦')&&at.hint.includes('空格'),'aim only')
   await startPour(17)
   const wet=await see('water')
   check(wet.tilting&&wet.tilt===8&&wet.drops.length===5&&wet.wheat.water>0,'water at field')
   check(inside(wet)&&wet.hint.includes('停水'),'space feedback')
   await step(27)
   const full=await see('full')
   check(full.hint.includes('水够了')&&full.wheat.water<64000,'includes water in flight')
   await endPour(1)
   const out=await see('tail')
   check(!out.tilting&&out.held==='cup'&&out.drops.length===4,'release leaves airborne')
   await step(6)
   const dry=await see('sprinkled')
   check(!dry.drops.length&&dry.water===home.water-64000&&dry.wheat.water===64000,'two bowls')
   await key('Escape')
   const back=await see('back',false)
   check(!back.held&&!back.paused&&back.water===dry.water&&back.cup.x===home.cup.x,'return and preserve water')
   check(wet.draw.glaze>0&&wet.draw.pr01,'markup on fitted cup')
   check(wet.draw.lip&&wet.draw.segments===5&&wet.draw.beads===0,'pour reaches rim')
   check(wet.draw.ends.every(([x,y,z])=>Math.hypot(x+4,z-.5)<.001)&&wet.draw.ends[0][1]-wet.draw.ends[1][1]>3,'jet at aim')
   check(!out.draw.segments&&out.draw.beads===4&&!dry.draw.beads,'last drops clear')
   await tap(home.elbow)
   const handle=await see('handle',false)
   check(handle.held==='cup','handle picks up')
   await move(home.lid,8)
   await startPour(13)
   const into=await see('cap')
   check(inside(into)&&into.stored>0&&into.hint.includes('瓶盖'),'fill lid')
   await key('Escape')
   const esc=await see('escaped',false)
   check(!esc.tilting&&!esc.held&&!esc.paused,'escape stops')
   await endPour(6)
   const after=await see('settled',false)
   check(after.water===esc.water&&!after.drops.length&&after.stored===dry.water-after.water,'no free water')
   await tap(home.body);await move(home.field,8)
   await startPour(7)
   await tap(home.field)
   const blocked=await see('blocked')
   check(blocked.held==='cup'&&!blocked.tilting&&blocked.hint.includes('放不下'),'blocked landing stops flow')
   await endPour(1)
   await tap(home.field,'right')
   const cancel=await see('cancel',false)
   check(!cancel.held&&!cancel.tilting&&!cancel.paused&&cancel.cup.x===home.cup.x,'right click cancels')
   await tap(home.body)
   await startPour(2)
   check((await state()).tilting,'quick tilt')
   await endPour(1);await key('Escape')
   await tap(home.body);await move(home.bed,8);await startPour(8)
   for(const x of [-6.28,-6.04,-5.78,-5.53])await move(await project([x,.5,0]),2)
   const moving=await see('motion')
   check(moving.draw.segments===5&&moving.draw.ends[0][0]-moving.draw.ends[1][0]>.7,'tilted stream follows')
   await move(home.lid,1)
   const jumped=await see('jump')
   check(jumped.draw.spans.length>0&&jumped.draw.spans.every(([[x,y,z],[u,v,w]])=>Math.hypot(x-u,z-w)<.74)&&jumped.draw.ends[0][0]-jumped.draw.ends[1][0]<-5,'jump splits jet')
   await endPour(7);await key('Escape')
   await move(home.body);await p.mouse.down();await move(home.bed,12)
   check((await state()).held==='cup','held drag')
   await startPour(9);await p.mouse.up();await step(1)
   const released=await see('released',false)
   check(!released.held&&!released.tilting&&released.drops.length>0,'release stops')
   await endPour(6)
   await tap(home.body);await tap(home.body)
   check(!(await state()).held,'double tap returns')
   await tap(home.body);await move(home.bed,6)
   await p.mouse.wheel(0,100);await step(1)
   const turned=await state()
   check(Math.abs(turned.carry.pose.angle-Math.PI/36)<.002,'rotates')
   await key('Escape')
   await tap(home.body)
   const clear=await project([-11.8,3.65,0])
   await move(clear,7)
   const stepDown=await see('down',false)
   check(stepDown.carry.valid&&stepDown.hint.includes('轻点放下'),'clear ground')
   await tap(clear)
   const placed=await see('done')
   check(!placed.held&&Math.hypot(placed.cup.x-home.cup.x,placed.cup.z-home.cup.z)<.02,'put on cloth')
   r.pass=true
 }catch(e){r.failure=e.stack.slice(0,390);console.log('FAIL',id,r.failure);r.last=await state().catch(()=>({}));console.log(r.last.hint);await shot('failed')}
 finally{await p.close();write()}
}
try{
 for(const args of [[1280,720,'day',248],[640,360,'low',290],[390,740,'calm',315]])await walk(...args)
 console.log(Object.values(log.cases).map(q=>[q.pass,q.checks.length]),log.errors.slice(0,3))
 log.complete=!log.errors.length&&Object.values(log.cases).every(r=>r.pass)
 if(!log.complete)process.exitCode=1
}finally{write();await b.close()}
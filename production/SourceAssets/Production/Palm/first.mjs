import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Palm'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'first',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('first.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'first.json'),JSON.stringify(log,null,2))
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
   const {s,camera:c,ui,paused}=__desk.snapshot(),a=__desk.anchors(),t=document.getElementById('hint'),rect=t.getBoundingClientRect()
   return {tick:s.tick,paused,zoom:c.zoom,yaw:c.yaw,child:s.people.child.motion,slot:s.people.child.slot,
    bridge:s.bridge.cart,feed:s.log.filter(e=>e.kind==='feed').length,pieces:s.pieces,eaten:s.eaten,
    held:s.water.held,preview:ui.preview?.id,valid:ui.preview?.valid,pose:ui.preview?.pose,
    hint:t.hidden?'':t.innerText,frame:[rect.x,rect.y,rect.right,rect.bottom],point:a.child,
    dish:__desk.screen({x:-1.2,z:-3.05},.55),cookie:a.cookie,cue:__desk.prayer()}
 })
 const move=({x,y},n=1)=>p.mouse.move(x,y,{steps:n})
 const tap=async (q,button='left')=>{await p.mouse.click(q.x,q.y,{button});await step(1)}
 const aim=async name=>p.evaluate(name=>{
   const c=__desk.anchors()[name]
   for(let radius=0;radius<80;radius+=4)for(let i=0;i<12;i++){
     const x=c.x+Math.sin(i*Math.PI/6)*radius,y=c.y+Math.cos(i*Math.PI/6)*radius
     if(x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&__desk.pick(x,y).target===name)return{x,y}
   }
 },name)
 const seen=q=>q.x>0&&q.x<w&&q.y>0&&q.y<h
 const inside=q=>q.frame[0]>=0&&q.frame[1]>=0&&q.frame[2]<=w&&q.frame[3]<=h
 try{
   p.setDefaultTimeout(12000)
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(kind==='low'?'&low':''))
   await p.waitForSelector('#whole',{timeout:32000})
   await click('#whole',start)
   const home=r.home=await state()
   check((await p.innerText('#attention')).includes('黄帽子')&&await p.isVisible('#attention'),'invitation')
   await p.click('#attention');await p.mouse.move(w*.13,h*.45)
   const frames=r.frames=[]
   for(let i=0;i<150;i+=2){
     await step(2);let q=await state()
     frames.push([i+2,q.zoom,q.child,q.cue.bow,q.cue.palms,q.point?.x,q.point?.y,q.dish.x,q.dish.y])
     if(i===26){await shot('approach');check(seen(q.point)&&seen(q.dish),'arrival visible')}
     if(kind==='interrupt'&&i===30){
       await p.mouse.move(w*.4,h*.4);await p.mouse.down({button:'right'})
       await p.mouse.move(w*.68,h*.43,{steps:4});await p.mouse.up({button:'right'});await step(4)
       const at=await state();await step(154);const after=await state()
       check(Math.abs(at.yaw-after.yaw)<.01&&Math.abs(after.yaw)>10,'no automatic movement after manual orbit')
       await key('Home',47);check(Math.abs((await state()).zoom-home.zoom)<.01,'return by key')
       r.pass=true;return
     }
     if(!r.bow&&q.cue.bow>.88){
       r.bow=q;await shot('request')
       check(q.child==='dish'&&q.cue.palms>.9,'actual child prays after arrival')
       check(seen(q.point)&&seen(q.dish),'both in shot')
     }
   }
   const after=r.after=await state()
   check(r.bow&&frames.filter(q=>q[2]==='walk').every(q=>q[3]===0),'never pray in transit')
   check(Math.abs(after.zoom-home.zoom)<.01&&seen(after.cookie)&&seen(after.dish),'table is actionable again')
   if(kind==='calm')check(new Set(frames.map(a=>a[1])).size===2,'reduced motion')
   if(kind==='day'){
     r.tools={}
     for(const tool of ['pencil','eraser','ruler','cap','paper']){
        const at=await aim(tool);check(at,'pick '+tool);await tap(at)
        const q=r.tools[tool]=await state()
        check(!q.paused&&q.preview===tool&&q.hint.includes('拿起'),'hold '+tool)
        await move({x:w*.52,y:h*.58},5);await step(1)
        if(tool==='pencil'){
           const angle=(await state()).pose.angle
           await key('e');check(Math.abs((await state()).pose.angle-angle-Math.PI/4)<.0001,'rotate in hand')
           await shot('pencil')
        }
        await key('Escape')
        const reset=await state()
        check(!reset.paused&&!reset.held&&!reset.preview,'cancel '+tool)
     }
     await tap(home.cookie);await tap(home.cookie)
     check(!(await state()).preview&&!(await state()).feed,'double click does not spend')
     await tap(home.cookie);await tap(home.dish,'right')
     check(!(await state()).preview&&!(await state()).feed,'cancel on right click')
     await tap(home.cookie);await move({x:-5,y:100});await step(2)
     check(!(await state()).preview&&!(await state()).feed,'cancel at edge')
     await tap(home.cookie);await click('#pause',0)
     check((await state()).paused,'pause while carrying')
     await click('#resume',4)
     check(!(await state()).preview&&!(await state()).feed,'nothing stuck after resume')
     await tap(home.cookie);await p.setViewportSize({width:w-10,height:h});await p.waitForTimeout(175);await step(3)
     check(!(await state()).preview&&!(await state()).feed,'resize cancels carry')
     await p.setViewportSize({width:w,height:h});await p.waitForTimeout(175);await step(5)
   }
   await tap(home.cookie);await p.waitForTimeout(260)
   const picked=r.picked=await state()
   check(picked.preview==='cookie'&&picked.hint.includes('拿起')&&picked.feed===0&&inside(picked),'cookie click')
   await shot('carry')
   const water=await project([4.81,-.9,.03])
   await tap(water)
   const miss=r.miss=await state()
   check(miss.preview==='cookie'&&miss.valid===false&&!miss.feed&&miss.hint.includes('落水'),'invalid area keeps hand')
   await move(home.dish,7);await step(2)
   const dish=r.dish=await state()
   check(dish.valid&&inside(dish)&&dish.hint.includes('放到碟里')&&dish.hint.includes('轻点放下'),'dish preview')
   await shot('place')
   await tap(home.dish)
   check(!(await state()).preview&&(await state()).feed===1,'exactly one release')
   await move({x:w*.2,y:h*.44});await step(288)
   const end=r.end=await state()
   check(end.eaten===6&&end.pieces===1&&end.feed===1,'one piece serves all six')
   if(kind==='day'||kind==='low'){
     const source=await project([3.4,-7.1,.30]),bank=await project([5.06,.46,.30])
     await tap(source);await move(bank,12);await key('e',3)
     const held=r.bridge=await state()
     check(held.preview==='pencil'&&held.hint.includes('两端稳')&&held.hint.includes('轻点放下')&&inside(held),'both banks')
     await shot('span')
     await tap(bank)
     check((await state()).bridge&&!(await state()).preview,'bridge takes cart')
   }
   if(kind==='day'){
     const lamp=async(x,z)=>{
       const q=await aim('lamp'),dest=await project([x,z,0])
       await move(q);await p.mouse.down();await move(dest,9);await p.mouse.up();await step(1)
     }
     const to=n=>p.evaluate(n=>{for(let t=__desk.snapshot().s.tick;t<n;t+=30)__desk.advance(Math.min(n-t,30))},n)
     const sun=()=>p.evaluate(()=>{
       const s=__desk.snapshot().s
       return {tick:s.tick,earned:s.learned,available:s.sun,at:__desk.anchors().sun,placed:s.water.sun,n:s.log.filter(e=>e.kind==='sunlight').length,lamps:s.lamps.length,on:s.on,light:s.light}
     })
     await to(2400);await lamp(6.75,1.95)
     await to(4200);await lamp(-8,-1)
     for(let t=4250;t<8000&&!(await sun()).available;t+=50)await to(t)
     const gift=r.sun=await sun()
     check(gift.available&&gift.earned&&gift.at,'sun glyph earned '+JSON.stringify(gift))
     await tap(gift.at)
     check((await state()).preview==='sun','pick up sunlight')
     await key('Escape')
     check((await sun()).available&&!(await sun()).n,'keep sunlight after cancellation')
     await tap(gift.at)
     const target=await project([-3.4,-4.5,0])
     await move(target,5);await step(1)
     const lit=await state()
     check(lit.valid&&lit.hint.includes('轻点落光'),'sunlight destination '+lit.hint)
     await shot('sun');await tap(target)
     const day=r.light=await sun()
     check(day.n===1&&!day.available&&Math.hypot(day.placed.at.x+3.4,day.placed.at.z+4.5)<.08,'place one beam')
   }
   r.pass=true
 }catch(e){r.failure=e.stack.slice(0,460);console.log('FAIL',id,r.failure,JSON.stringify(await state()).slice(0,420));await shot('failed')}
 finally{write();await p.close()}
}
try{
 for(const [w,h,mode,start] of [[1280,720,'day',631],[640,360,'low',462],[390,740,'calm',537],[1024,640,'interrupt',414]]){
   if(process.argv[2]&&mode!==process.argv[2])continue
   await walk(w,h,mode,start)
 }
 log.complete=Object.keys(log.cases).length===4&&!log.errors.length&&Object.values(log.cases).every(r=>r.pass)
 console.log('checks',Object.values(log.cases).map(q=>[q.pass,q.checks.length]),log.errors.slice(0,4))
 if(!Object.values(log.cases).every(r=>r.pass)||log.errors.length)process.exitCode=1
}finally{write();await b.close()}

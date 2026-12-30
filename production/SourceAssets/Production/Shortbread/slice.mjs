import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Shortbread'),file=resolve(root,process.argv.includes('--old')?'../Spindle/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'slice',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('slice.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'slice.json'),JSON.stringify(log,null,2))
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
    gifts:s.gifts,held:s.water.held,preview:ui.preview?.id,valid:ui.preview?.valid,pose:ui.preview?.pose,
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
   const box=await aim('cookie')
   check(box&&seen(box),'reachable tin')
   const snap=async label=>{await p.waitForTimeout(165);const q=r[label]=await state();await shot(label);return q}
   if(kind==='day'){
     await move(box);await p.mouse.wheel(0,-1250)
     await p.waitForTimeout(770);await step(40)
     await p.mouse.move(1030,245);await p.mouse.down({button:'middle'});await p.mouse.move(682,350,{steps:16});await p.mouse.up({button:'middle'});await step(4)
     const source=(await state()).cookie
     await move(source);await p.waitForTimeout(464)
     const close=await snap('close')
     check(seen(source)&&!close.preview&&close.zoom<home.zoom,'close up before pick')
     await tap(source);await p.waitForTimeout(160)
     const cut=await snap('cut')
     check(cut.preview==='cookie'&&!cut.pieces&&!cut.feed&&inside(cut),'break is a preview')
     await move({x:source.x-183,y:source.y+65});await step(5)
     const lift=await snap('lift')
     check(lift.preview==='cookie'&&!lift.pieces&&inside(lift),'drag without consuming a serving')
     await key('Escape');await p.waitForTimeout(250)
     const reset=await snap('undo')
     check(!reset.paused&&!reset.preview&&!reset.pieces&&!reset.gifts.length,'cancel and restore')
     await key('Home',100);await p.waitForTimeout(330)
   }
   if(kind==='calm'){await p.click('#attention');await move({x:36,y:274});await step(167)}
   const at=await aim('cookie'),water=await project([4.81,-.9,.03])
   check(at&&seen(water),'both ends in frame')
   await move(at);await p.mouse.down();await move(water,10);await step(3)
   const soak=await snap('water')
   check(soak.preview==='cookie'&&!soak.valid&&!soak.pieces&&inside(soak),'no drop over water')
   await p.mouse.up();await step(2);await p.waitForTimeout(374)
   const reject=r.reject=await state()
   check(!reject.preview&&!reject.pieces&&!reject.gifts.length&&!reject.feed,'invalid drag release')
   await tap(at);await p.waitForTimeout(214)
   const hold=await snap('hold')
   check(hold.preview==='cookie'&&!hold.pieces&&inside(hold),'click to carry')
   if(kind==='day'){
     await move({x:631,y:263},13);await step(5)
     const roof=await snap('roof')
     check(roof.preview==='cookie'&&inside(roof)&&!roof.pieces,'cross the rooftops')
   }
   const q=await project(kind==='low'?[-2.68,-3.47,.398]:[-1.2,-3.05,.43])
   await move(q,9);await step(2)
   const ready=await snap('dish')
   check(ready.valid&&!ready.feed&&inside(ready),'on support')
   await tap(q)
   const served=await snap('served')
   check(served.feed===1&&!served.preview&&served.pieces===1,'one delivery')
   await move({x:w*.2,y:h*.4});await step(288)
   const end=await snap('end')
   check(end.eaten===6&&end.pieces===1&&end.feed===1,'one chip feeds six')
   r.pass=true
 }catch(e){r.failure=e.stack.slice(0,460);console.log('FAIL',id,r.failure,JSON.stringify(await state()).slice(0,530));await shot('failed')}
 finally{write();await p.close()}
}
try{
 for(const args of [[1280,720,'day',565],[640,360,'low',580],[390,740,'calm',545]])await walk(...args)
 log.complete=Object.keys(log.cases).length===3&&!log.errors.length&&Object.values(log.cases).every(r=>r.pass)
 console.log('checks',Object.values(log.cases).map(q=>[q.pass,q.checks.length]),log.errors.slice(0,4))
 if(!log.complete)process.exitCode=1
}finally{write();await b.close()}

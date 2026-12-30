import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Fork'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'trail',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('trail.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'trail.json'),JSON.stringify(log,null,2))
async function walk(w,h,kind,start){
 const id=w+'x'+h+'-'+kind,r=log.cases[id]={checks:[],spots:[]}
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:kind==='calm'?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
 p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url().slice(0,100))})
 const check=(v,k)=>{assert.ok(v,id+' '+k);r.checks.push(k)}
 const shot=async label=>{
   const file=id+'-'+label+'.jpg',dest=join(folder,file)
   if(/^(sprout|wheel|lamp)(-view)?$/.test(label)){
     const lane=await p.evaluate(()=>{
       const rect=id=>document.getElementById(id).getBoundingClientRect()
       const a=rect('chapterNote'),b=rect('home')
       return [a.x,a.y,innerWidth-a.right,innerHeight-a.bottom,Math.max(b.x-a.right,b.y-a.bottom),a.width,b.width]
     })
     r.spots.push([label,lane])
     check(Math.min(...lane)>=6,label+' caption clears return control and edges')
   }
   await p.screenshot({path:dest,quality:94});log.shots[file]=sha(dest)
 }
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const key=async (k,n=1)=>{await p.keyboard.press(k);if(n)await step(n)}
 const click=async (q,n=1)=>{await p.click(q);if(n)await step(n)}
 const project=([x,z,y])=>p.evaluate(([x,z,y])=>__desk.screen({x,z},y),[x,z,y])
 const probe=()=>p.evaluate(()=>{
   const {s,camera:c,paused}=__desk.snapshot()
   const t=s.runtime.offering,a=__desk.anchors(),l=__desk.live(),r=s.runtime
   const dish=__desk.screen({x:-1.2,z:-3.05},.51),basket=__desk.screen({x:-2.68,z:-3.47},.401)
   const line=id=>{const e=document.getElementById(id);return e.hidden?'':e.innerText}
   return {tick:s.tick,prayer:s.prayer,meal:r.meal,eaten:s.eaten,mark:t,held:r.giftInHand,paused,
     food:l.food[0],cookie:l.cookie,skin:l.fit&&!l.gray,motion:l.motion,grip:l.names.flatMap((n,i)=>n.includes('Grip')?[l.rig[i].slice(12,15)]:[]),
     height:s.people.braids.motion,bank:[__desk.screen(s.cart,.5),__desk.screen(s.runtime.route.b,.2)],driver:s.people[s.cart.driver],cart:s.cart,people:[a.braids,a.child],tin:a.cookie,plate:dish,basket,
     attention:line('attention'),note:line('chapterNote'),bridge:s.bridge.cart,
     view:[c.zoom,c.pitch,c.yaw,c.focus.x,c.focus.z],gifts:s.gifts,
     events:s.log.filter(e=>['feed','refeed','pickup','collect','eat'].includes(e.kind)).map(e=>[e.kind,e.step])}
 })
 const seen=q=>q&&q.x>=0&&q.x<w&&q.y>=0&&q.y<h
 const tap=async pt=>{await p.mouse.click(pt.x,pt.y);await step(1)}
 const until=async(fn,limit=300,by=6)=>{
   for(let i=0;i<=limit;i+=by){const q=await probe();if(fn(q))return q;await step(by)}
   const last=await probe()
   throw Error('missing '+String(fn)+' '+[last.tick,last.attention,last.prayer,last.held,last.note])
 }
 const sample=async(label,q)=>{r[label]=q||await probe();await shot(label);return r[label]}
 const attention=async(name)=>{await until(q=>q.attention.includes(name),600,8);await p.click('#attention');await p.mouse.move(w*.17,h*.61)}
 const stop=async(home)=>until(q=>Math.abs(q.view[0]-home.view[0])<.001,270,4)
 const arrived=async(home)=>{const q=await stop(home);return seen(q.tin)&&seen(q.plate)}
 const walkScene=async(home,code,caption,prefix,extra)=>{
   await attention(caption);await step(32)
   const close=await sample(prefix)
   check(close.prayer===code&&seen(close.plate)&&close.view[0]<home.view[0]*.5,prefix+' charm')
   await step(71)
   const away=await sample(prefix+'-view')
   check(away.prayer===code&&!!away.note&&away.view[0]>close.view[0],prefix+' caption')
   if(extra)await extra(away)
   check(await arrived(home),prefix+' returns')
 }
 try{
   p.setDefaultTimeout(10500)
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(kind==='low'?'&low':''))
   await p.waitForSelector('#whole',{timeout:40000})
   await click('#whole',start)
   const home=r.home=await probe()
   await tap(home.tin);await tap(kind==='low'?home.basket:home.plate)
   const redirect=kind==='redirect'
   if(!redirect)await attention('走近看看')
   const dipping=await until(q=>q.mark?.pick===-1,220,2)
   check(!dipping.held&&dipping.gifts.length===1,'piece remains until contact')
   if(redirect){
     const here=await project([-1.2,-3.05,.526])
     await tap(here)
     const selected=await p.evaluate(()=>__desk.snapshot().ui.preview?.giftIndex)
     check(selected===0,'same biscuit selected')
     await tap(home.basket);await step(1)
     const q=await probe()
     check(!q.held&&!q.mark&&q.events.map(v=>v[0]).join()==='feed,refeed','old reach withdrawn')
     await attention('走近看看');await until(q=>q.mark?.pick===-1,255,2)
   }
   await step(5)
   const close=await sample('reach')
   check(close.people.every(seen)&&!close.held&&close.skin,'actors in frame before contact')
   const hand=await until(q=>q.held>0,15,1)
   await sample('contact',hand)
   check(hand.mark.pick-hand.mark.begin===9&&hand.mark.piece===hand.held,'one real grasp after nine steps')
   check(hand.motion==='carry'&&hand.skin&&hand.food&&hand.cookie,'Tripo biscuit and body')
   const offset=Math.hypot(hand.food[0]-hand.mark.at.x,hand.food[2]+hand.mark.at.z)
   check(offset<.03,'no pop '+offset)
   const path=r.path=[]
   for(let i=0;i<=20;i++){
      const q=await probe()
      path.push([q.tick,q.food,q.grip,...q.view])
      if(i===7)await sample('lift',q)
      if(i===17)await sample('turn',q)
      check(q.held===hand.held&&q.skin&&q.cookie&&q.people.every(seen)&&!q.attention,'continuous grip '+i)
      await step(1)
   }
   check(path[8][1][1]>path[0][1][1]+.03,'raised above dish')
   const span=path.map(q=>q[2].map(g=>Math.hypot(...g.map((v,j)=>v-q[1][j]))))
   check(span.every(q=>q.length===2&&q.every(d=>d>.17&&d<.43)),'both hands meet edges '+JSON.stringify(span.at(-1)))
   const served=await until(q=>q.eaten===6,210,2)
   await step(31)
   const meal=await sample('sharing')
   if(kind==='low'||redirect)check(served.meal-hand.tick===21,'serve on arrival at basket')
   check(served.events.map(k=>k[0]).join()===(redirect?'feed,refeed,pickup,collect,eat':'feed,pickup,collect,eat'),'one collection')
   check(meal.note.includes('六个人分')&&!meal.held,'sharing')
   check(await arrived(home),'automatic full view')
   if(redirect){
     await attention('一颗种子');await step(43)
     await p.mouse.move(w*.4,h*.4);await p.mouse.down({button:'right'});await p.mouse.move(w*.6,h*.4,{steps:4});await p.mouse.up({button:'right'})
     await step(6);const angle=await probe();await step(180)
     check(Math.abs(angle.view[2]-(await probe()).view[2])<.001&&Math.abs(angle.view[2])>12,'player control outlasts shot')
     await key('Home',42);await attention('停下的车轮');await step(48);await key('Escape',49)
     check(Math.abs((await probe()).view[0]-home.view[0])<.001,'escape returns')
   }else{
     await walkScene(home,2,'一颗种子','sprout',q=>check(Math.abs(q.view[3]+5.87)<.05,'two plots'))
     await walkScene(home,5,'停下的车轮','wheel',async q=>{
       check(Math.abs(q.view[3]-4.45)<.05,'wheel ruts')
       await click('#pause',0);const here=await probe()
       check(here.paused,'pause clue')
       await p.waitForTimeout(130)
       check((await probe()).tick===here.tick,'no elapsed time')
       await click('#resume',1)
     })
     const pencil=await project([3.4,-7.1,.30]),pose=await project([5.06,.46,.30])
     await tap(pencil);await p.mouse.move(pose.x,pose.y,{steps:5});await key('e',3);await tap(pose)
     check((await probe()).bridge,'bridge placed from returned frame')
     await walkScene(home,6,'看不清的路','lamp',q=>check(q.bank.every(seen),'cart and far bank'))
   }
   r.pass=true
 }catch(e){r.failure=e.stack.slice(0,385);console.log('FAIL',id,r.failure);r.last=await probe();await shot('failed')}
 finally{write();await p.close()}
}
try{
 for(const [w,h,mode,start] of [[1280,720,'day',253],[640,360,'low',332],[390,740,'calm',460],[1024,640,'redirect',253]]){
   if(process.argv[2]&&mode!==process.argv[2])continue
   await walk(w,h,mode,start)
 }
 log.complete=Object.keys(log.cases).length===4&&!log.errors.length&&Object.values(log.cases).every(r=>r.pass)
 console.log(Object.values(log.cases).map(q=>[q.pass,q.checks.length]),log.errors.slice(0,3))
 if(!Object.values(log.cases).every(r=>r.pass)||log.errors.length)process.exitCode=1
}finally{write();await b.close()}

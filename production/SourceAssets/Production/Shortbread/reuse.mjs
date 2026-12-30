import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Shortbread'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'reuse',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('reuse.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'reuse.json'),JSON.stringify(log,null,2))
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
   await tap(box)
   const index=()=>p.evaluate(()=>__desk.snapshot().ui.preview?.giftIndex)
   const target=await project([11,6.8,0])
   await move(target,7);await step(2)
   check((await state()).valid,'clear dry surface')
   await tap(target);await p.waitForTimeout(430)
   const here=await snap('ground')
   check(here.gifts.length===1&&here.pieces===1&&!here.preview,'one gift on ground')
   const gift=here.gifts[0],pt=await project([gift.x,gift.z,.17])
   check((await p.evaluate(m=>__desk.pick(m.x,m.y),pt)).giftIndex===0,'gift is pickable')
   await tap(pt);await p.waitForTimeout(240)
   check(await index()===0,'picked existing gift')
   await move({x:w*.66,y:h*.34},7);await step(2)
   const back=await snap('moved')
   check(back.pieces===1&&back.gifts.length===1&&back.preview==='cookie'&&inside(back),'tin does not supply another piece')
   await key('Escape');await p.waitForTimeout(350)
   const undo=await snap('restore')
   check(!undo.preview&&undo.pieces===1&&!undo.paused&&JSON.stringify(undo.gifts)===JSON.stringify(here.gifts),'same position after cancellation')
   await move(pt);await p.mouse.down();await move(home.dish,18);await step(2)
   const dish=r.dish=await state()
   check(dish.valid&&await index()===0&&dish.hint.includes('碟里'),'drag existing gift to plate')
   await p.mouse.up();await step(2)
   await move({x:120,y:340});await step(296)
   const end=await snap('meal')
   check(end.pieces===1&&end.eaten===6&&end.gifts.length===0&&end.feed===1,'only one piece consumed')
   r.pass=true
 }finally{write();await p.close()}
}
try{
 await walk(1280,720,'day',662)
 log.complete=!log.errors.length
 if(!log.complete)process.exitCode=1
 console.log('reuse',log.complete,log.cases['1280x720-day'].checks.length)
}finally{write();await b.close()}

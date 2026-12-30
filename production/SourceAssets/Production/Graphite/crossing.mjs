import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Graphite'),file=resolve(root,process.argv.includes('--old')?'../Shortbread/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'crossing',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const {aim:lightRoad}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('crossing.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'crossing.json'),JSON.stringify(log,null,2))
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
    pencil:s.pencil,phase:s.runtime.phase,bank:s.bridge,seen:ui.preview?.bridge,offset:s.cart.distance-s.runtime.route.entry,cart:s.cart,ink:s.log.filter(e=>e.kind==='place').length,gifts:s.gifts,held:s.water.held,preview:ui.preview?.id,valid:ui.preview?.valid,pose:ui.preview?.pose,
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
   const mark=async label=>{await p.waitForTimeout(83);const q=r[label]=await state();await shot(label);return q}
   const source=await project([3.4,-7.1,.3])
   const bank=await project([5.06,.46,.30])
   const toward=await project([4.45,-.14,.30]),across=await project([5.93,1.34,.3])
   const zoom=async(q,n)=>{await move(q);await p.mouse.wheel(0,n);await p.waitForTimeout(741);await step(35)}
   check(seen(source)&&seen(bank),'reachable')
   const rotate=async()=>{await key('e');await p.waitForTimeout(125)}
   await tap(source);await p.waitForTimeout(235)
   const carry=await mark('held')
   check(carry.preview==='pencil'&&inside(carry)&&carry.hint.includes('拿起'),'click to hold')
   await rotate()
   await move(toward,6);await step(3)
   const tip=await mark('red')
   check(tip.preview==='pencil'&&tip.valid&&tip.seen.near>.4&&tip.seen.far<.4&&!tip.seen.cart&&inside(tip),'near bank only')
   await move(across,9);await step(3)
   const far=await mark('teal')
   check(far.valid&&far.seen.far>.4&&far.seen.near<.4&&!far.seen.foot&&inside(far),'far bank only')
   await key('Escape')
   const undo=r.undo=await state()
   check(!undo.preview&&!undo.paused&&!undo.ink&&JSON.stringify(undo.pencil)===JSON.stringify(home.pencil),'cancel leaves original position')
   if(kind==='short'||kind==='reverse'||kind==='calm'){
      const spot=kind==='reverse'?across:toward
      await move(source);await p.mouse.down();await move(spot,10);await rotate()
      const ready=await state()
      check(ready.valid&&!ready.seen.stable&&inside(ready),'one side on dry land')
      await p.mouse.up();await step(1)
      const drop=await mark('tip')
      check(drop.ink===1&&!drop.bank.stable&&!drop.preview&&!drop.bank.foot,'reject crossing')
      await move({x:85,y:125});await step(7)
      const dip=await mark('dip')
      await step(4);await mark('wake')
      await step(30);const after=await mark('wet')
      check(dip.ink===after.ink&&after.cart.distance===0&&!after.bank.cart,'cart stays clear')
      if(kind!=='calm'){
         await zoom(spot,-669);await move({x:66,y:171});await step(3)
         const close=await mark('half')
         check(close.zoom<after.zoom,'inspect the wet end')
         await key('Home',66)
      }
      const pen=await aim('pencil')
      check(pen&&seen(pen),'wet pencil can be lifted again')
      await tap(pen);await move(bank,7);await step(3)
      check((await state()).preview==='pencil','pick wet wood')
      await key('Escape')
      const again=await state()
      check(again.ink===1&&!again.preview&&!again.bank.stable,'restore wet wood')
   }else{
     await move(source);await p.mouse.down();await move(bank,9)
     for(let n=0;n<8;n++)await p.mouse.wheel(0,120)
     await p.waitForFunction(()=>__desk.snapshot().trace.filter(e=>e.kind==='wheel').length>=8)
     await step(3)
     const span=await mark('span')
     check(span.valid&&span.seen.stable&&span.seen.foot&&span.seen.cart&&inside(span),'eight wheel turns')
     await p.mouse.up();await step(6);await move({x:47,y:240})
     const settle=await mark('land')
     check(settle.bank.cart&&settle.ink===1&&!settle.preview,'one placement')
     if(kind==='day'){
       await zoom(bank,-618);await move({x:67,y:177});await step(56)
       const close=await mark('finish')
       check(close.zoom<span.zoom,'inspect both banks')
       await key('Home',78)
       await p.evaluate(()=>{for(let i=__desk.snapshot().s.tick;i<2700;i+=25)__desk.advance(Math.min(25,2700-i))})
       await lightRoad(p);await step(2)
       await zoom(bank,-562);await move({x:73,y:179});await step(2)
       const reach=async (phase,limit)=>{
         for(let i=0;i<limit;i+=8){
           const q=await state()
           if(q.phase===phase&&q.offset>2.5&&q.offset<4.14)return q
           await step(8)
         }
         throw Error('never arrived '+phase+' '+JSON.stringify((await state()).cart))
       }
       const out=await reach('out',660)
       check(out.cart.food===0&&out.bank.cart,'empty crossing')
       await mark('out')
       const back=await reach('back',920)
       check(back.cart.food===6&&back.bank.cart,'loaded crossing')
       await mark('back')
       await p.evaluate(()=>{for(let i=0;i<75;i++)__desk.advance(10)})
       const table=await mark('table')
       check(table.eaten===6&&table.pieces===0&&table.ink===1,'real delivery')
     }
   }
   r.pass=true
 }catch(e){r.failure=e.stack.slice(0,405);console.log('FAIL',id,r.failure,JSON.stringify(await state()).slice(0,350));await shot('failed')}
 finally{write();await p.close()}
}
try{
 for(const args of [[1280,720,'short',435],[1280,720,'reverse',435],[1280,720,'day',435],[640,360,'low',435],[390,740,'calm',435]]){
   if(process.argv.includes('--case')&&!process.argv.includes(args[2]))continue
   await walk(...args)
 }
 log.complete=Object.keys(log.cases).length===5&&!log.errors.length&&Object.values(log.cases).every(r=>r.pass)
 console.log('checks',Object.values(log.cases).map(q=>[q.pass,q.checks.length]),log.errors.slice(0,4))
 if(!log.complete)process.exitCode=1
}finally{write();await b.close()}

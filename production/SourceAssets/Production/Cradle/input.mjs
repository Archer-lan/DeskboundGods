import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const prev=process.argv.includes('--old'),suffix=prev?'RC30':'RC31'
const root=resolve('../../../Builds/Production/Cradle'),file=resolve(root,'../../神明的桌面-空碟-'+suffix+'.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'input',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('input.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.setDefaultTimeout(6200)
const shot=async id=>{const f=id+'.jpg',path=join(folder,f);await p.waitForTimeout(88);await p.screenshot({path,quality:91});log.shots[f]=sha(path)}
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const follow=async id=>{await p.click('#pause');await p.click('[data-villager='+id+']');await step(25)}
const check=(value,text)=>{assert.ok(value,text);(log.checks??=[]).push(text)}
const visible=()=>p.locator('#watching').isVisible()
const press=async key=>{await p.keyboard.press(key);await step(35);return (await snap(p)).camera}
const get=async id=>p.evaluate(id=>{
 const a=__desk.anchors()[id]
 if(!a)return null
 for(const delta of [0,-6,6,-14,14,-26,26,-42,42,-58,58])
 for(const x of [0,-8,8,-16,16]){
   if(__desk.pick(a.x+x,a.y+delta)?.target===id)return {x:a.x+x,y:a.y+delta}
 }
 return null
},id)
const brief=async id=>p.evaluate(id=>{
 const z=__desk.snapshot(),person=z.s.people[id],desk=document.querySelector('#desk')
 return {tick:z.s.tick,motion:person.motion,job:person.job,doing:!!person.doing,work:z.s.runtime.town.working[id],follow:z.camera.follow,zoom:z.camera.zoom,yaw:z.camera.yaw,at:__desk.anchors()[id],held:z.ui.lifted,cursor:desk.hasAttribute('data-lift'),hint:document.querySelector('#hint')?.innerText,ring:!document.querySelector('#hold').hidden,reply:document.querySelector('#greeting:not([hidden])')?.innerText,last:z.trace.at(-1)?.kind}
},id)
const begin=async id=>{const a=await get(id);assert.ok(a,'could not pick '+id);await p.mouse.move(a.x,a.y);await p.mouse.down();return a}
const timed=async(dt,dx,late=false)=>p.evaluate(([dt,dx,late])=>{
 const desk=document.querySelector('#desk'),center=window.__desk.anchors().child
 const clock=performance.now()
 const emit=(type,offset,x)=>{
    const e=new PointerEvent(type,{bubbles:true,cancelable:true,isPrimary:true,pointerId:25,button:0,buttons:type==='pointerup'?0:1,clientX:center.x+x,clientY:center.y})
    Object.defineProperty(e,'timeStamp',{value:clock+offset})
    desk.dispatchEvent(e)
 }
 emit('pointerdown',0,0)
 if(late)emit('pointermove',400,0)
 if(dx)emit('pointermove',dt,dx)
 emit('pointerup',dt,0)
 const z=__desk.snapshot(),last=z.trace.at(-1)
 return {ms:last.ms,held:last.lifted,moved:last.drag,follow:z.camera.follow,hidden:document.getElementById('hold').hidden}
},[dt,dx,late])
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:20000});await advance(p,145)
 const data=log.timed=[]
 for(const [t,dx,lift,moved,late=false] of [[399,0,false,false],[400,0,true,false],[399,5,false,false],[400,5,true,false],[400,6,false,true],[327,7,false,true],[640,96,true,false,true]]){
    const v=await timed(t,dx,late)
    data.push([t,dx,v])
    check(v.ms===t&&v.held===lift&&v.moved===moved&&v.hidden,'boundary '+t+' ms '+dx+' px')
    check(v.follow===((lift||moved)?null:'child'),'follow after release '+t+'/'+dx)
    if(v.follow)await press('Home')
    await step(9)
 }
 await follow('child');await p.mouse.wheel(0,-465);await p.waitForTimeout(160);await step(36)
 const before=await brief('child')
 await begin('child')
 await p.waitForFunction(()=>{const el=document.querySelector('#hold');return !el.hidden&&el.getContext('2d').getImageData(0,0,132,132).data.some((a,i)=>i%4===3&&a>160)},null,{polling:12})
 check(await p.locator('#hold').evaluate(el=>el.tagName==='CANVAS'&&el.width===132&&el.getContext('2d').getImageData(0,0,132,132).data.filter((a,i)=>i%4===3&&a>80).length>20),'visible twin arcs')
 await p.waitForFunction(()=>__desk.snapshot().ui.lifted==='child')
 await step(7)
 const frame=await brief('child')
 check(frame.held==='child'&&frame.cursor&&frame.at.y-before.at.y>32,'headroom in a tight frame')
 await p.mouse.move(34,252,{steps:6});await step(18)
 check((await brief('child')).held==='child','dragging after threshold does not drag a person')
 await p.keyboard.press('Escape');await step(14);await p.mouse.up()
 const stop=await brief('child')
 log.compose={before,frame,stop}
 check(stop.follow==='child'&&!stop.held&&!stop.cursor&&!(await snap(p)).paused,'escape releases before pause')
 check(Math.abs(stop.at.y-before.at.y)<4,'framing returns within 4 px')
 await p.mouse.move(1102,360)
 await p.mouse.down({button:'right'});await p.mouse.move(162,360,{steps:9});await p.mouse.up({button:'right'});await step(12)
 await begin('child');await p.waitForFunction(()=>__desk.snapshot().ui.lifted==='child');await step(16)
 const rear=await brief('child')
 check(Math.abs(rear.yaw)>148&&rear.held==='child','reverse hold')
 await shot('rear');await p.mouse.up();await step(10)
 await press('Home')
 await begin('farmer')
 await p.waitForFunction(()=>__desk.snapshot().ui.lifted==='farmer')
 await step(5);await p.setViewportSize({width:870,height:620});await p.waitForTimeout(270)
 await step(4);await p.mouse.up()
 const resized=await brief('farmer')
 check(!resized.held&&!resized.cursor&&!resized.follow&&!resized.reply,'resize releases')
 await p.setViewportSize({width:1280,height:720})
 await step(18)
 if((await snap(p)).paused)await p.click('#resume')
 await press('Home')
 let scene=await snap(p),moving='driver'
 for(let j=0;j<32&&scene.s.people[moving].motion!=='walk';j++){await step(5);scene=await snap(p)}
 check(scene.s.people[moving].motion==='walk','driver walking')
 await follow(moving)
 for(let j=0;j<79&&(await brief(moving)).motion!=='walk';j++)await step(2)
 await begin(moving)
 await p.waitForFunction(()=>__desk.snapshot().ui.lifted==='driver')
 const frames=log.travel=[]
 for(let j=0;j<22;j++){await step(2);const row=await brief(moving);frames.push([row.tick,row.motion,row.at.x,row.at.y,row.held,row.follow])}
 await p.mouse.up();await step(9)
 check(frames.some(x=>x[1]==='walk')&&frames.every(x=>x[4]===moving&&x[5]===moving),'follow does not fall behind hands')
 check(frames.every(x=>x[2]>320&&x[2]<960),'kept in middle half of wide view')
 await press('Home')
 await bridge(p);await tickTo(p,2400);await aim(p,road)
 await tickTo(p,2840);await follow('driver')
 await begin('driver');await p.waitForFunction(()=>!document.getElementById('greeting').hidden)
 await step(4)
 check((await brief('driver')).last==='occupied','busy reply once')
 const busy=log.busy=[]
 for(let i=0;i<50;i++){await advance(p,6);const q=await brief('driver');busy.push([q.tick,q.held,q.motion,q.reply||''])}
 await p.mouse.up()
 check(new Set(busy.map(row=>row[2])).size>1&&busy.every(row=>row[1]==null),'one hold cannot restart when work finishes')
 check(!busy.at(-1)[3]&&(await brief('driver')).follow==='driver','no stale reply or second tap')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.reload();await p.waitForSelector('#resume',{timeout:19000})
 await p.click('#restart');await p.click('#reset');await step(150)
 await follow('child');await p.mouse.wheel(0,-480);await p.waitForTimeout(200);await step(27)
 const calm=await brief('child')
 await begin('child');await p.waitForTimeout(465);await step(12)
 const still=await brief('child')
 log.calm={calm,still}
 check(still.held==='child'&&Math.abs(calm.at.y-still.at.y)<3,'reduced motion keeps camera still')
 await shot('calm');await p.mouse.up()
 assert.deepEqual(log.errors,[]);log.complete=true
 console.log(log.checks.length,'hold and motion checks')
}finally{
 writeFileSync(join(folder,'input.json'),JSON.stringify(log,null,2))
 await b.close()
}

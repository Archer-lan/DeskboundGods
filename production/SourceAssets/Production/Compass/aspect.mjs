import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {snap,advance,project,moveto,anchors,pick} from '../../../Game/Prayer/tests/browser.mjs'
import {drag,grab,letGo} from '../../../Game/Prayer/tests/play.mjs'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const dir=new URL('../../../Builds/Production/Compass/',import.meta.url)
const file=id=>new URL('../../神明的桌面-空碟-'+id+'.html',dir)
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
const data={sha256:hash(file('RC19')),baseline:hash(file('RC14')),script:hash(new URL(import.meta.url)),runs:[],errors:[],shots:{},complete:false}
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const wait=p=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
const photo=async(p,id,name)=>{
 const f=id+'-view-'+name+'.jpg',path=new URL(f,dir)
 await wait(p)
 writeFileSync(path,await p.screenshot({type:'jpeg',quality:95,scale:'css'}))
 data.shots[f]=hash(path)
}
async function open(id,dpr,reduce,manual=true){
 const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:dpr,offline:true,reducedMotion:reduce?'reduce':'no-preference'})
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>data.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))data.errors.push(r.url())})
 await p.goto(file(id).href+(manual?'?lab=1&manual=1&shadows&intro':''))
 await p.click('#whole')
 if(manual)await advance(p,257)
 return p
}
async function check(id,dpr=1,reduce=false){
 const base=id==='RC14',p=await open(id,dpr,reduce)
 const r={id,dpr,reduce,checks:[],frames:[]}
 data.runs.push(r)
 const ok=(v,msg)=>{assert.ok(v,id+' '+dpr+' '+msg);r.checks.push(msg)}
 async function travel(){for(let i=0;i<12;i++)await advance(p,2)}
 async function size(width,height){
   await p.setViewportSize({width,height})
   await wait(p)
   if(!(await snap(p)).paused)await advance(p,0)
 }
 async function stage(name,visible=true){
   const {width,height}=p.viewportSize()
   const {camera:c,s,paused,ui}=await snap(p)
   const a=await anchors(p)
   const items={}
   for(const key of ['cookie','cup','pencil','cap']){
     const {x,y}=a[key]
     const hit=(await pick(p,x,y)).target
     const front=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id??'', [x,y])
     items[key]={x,y,front,hit,margin:Math.min(x,width-x,y,height-y)}
     if(!base&&visible)ok(items[key].margin>15&&hit===key&&front==='desk',name+' can touch '+key)
   }
   const note=await p.evaluate(()=>{const n=document.querySelector('#chapterNote');return {top:n.getBoundingClientRect().top,opacity:+getComputedStyle(n).opacity,shown:!n.hidden&&getComputedStyle(n).visibility==='visible',text:n.innerText}})
   const m={name,width,height,t:s.tick,c,paused,items,held:s.water.held,aim:ui.preview?.pose,note}
   r.frames.push(m)
   if(visible&&!base)ok(c.zoom===Math.max(32,Math.min(55.5,55.5/(width/height))),name+' fitted')
   if(dpr===1&&['cancel','short','after','lift','wide'].includes(name))await photo(p,id,name)
   return m
 }
 await size(800,450)
 await advance(p,6)
 let m=await stage('short')
 ok(m.note.shown&&m.note.opacity>.9&&m.note.text.includes('桌上'),'compact caption visible')
 if(!base)ok(m.note.top-m.items.pencil.y>22,'compact caption leaves wood below pencil')
 await size(1280,720)
 await drag(p,'cookie',{x:1,z:-3})
 await letGo(p,true)
 await p.mouse.move(338,45)
 await size(1024,768)
 m=await stage('cancel')
 console.log(id,dpr,'margin',1024-m.items.cookie.x,m.items.cup.x)
 ok(base?m.items.cookie.x>1024:m.items.cookie.margin>85,'biscuit after cancel')
 await size(800,450)
 const before=await snap(p)
 await drag(p,'cup',{x:-4,z:.5})
 await p.keyboard.down('Space')
 await advance(p,23)
 const wet=(await snap(p)).s.water
 ok(wet.tilting&&wet.drops.length===5,'pouring over plot')
 await size(1024,768)
 m=await stage('lift',false)
 ok(base?m.held==='cup':!m.held&&!m.aim,'grip across aspect change')
 await p.keyboard.up('Space');await p.mouse.up()
 await advance(p,8)
 m=await stage('after')
 const w=(await snap(p)).s.water
 const expected=wet.plots[0].water+wet.drops.reduce((s,d)=>s+d.amount,0)
 ok(!w.held&&!w.tilting&&!w.stream&&w.cupLeft===wet.cupLeft,'no extra water')
 ok(w.plots[0].water===expected&&!w.drops.length,'last drops reach only original soil')
 r.pour={expected,cupLeft:w.cupLeft,start:before.s.water.cup,finish:w.cup}
 ok((JSON.stringify(w.cup)===JSON.stringify(r.pour.start))!==base,'cup return after release')
 await p.keyboard.press('Home');await travel()
 await drag(p,'pencil',{x:0,z:0});await letGo(p,true)
 await p.mouse.move(365,36)
 await size(1280,720)
 m=await stage('wide')
 ok(base?m.c.zoom>40:m.c.zoom===32,'back to 16:9 after pencil')
 if(base){await p.close();return}
 // A real aspect change releases only the active input, even for equal
 // aspect ratios, while a notification with unchanged size is harmless.
 for(const [key,width,height] of [['cookie',960,540],['pencil',1024,768],['cap',1280,720],['lamp',1440,900]]){
   const first=await snap(p)
   await drag(p,key,{x:0,z:.5})
   await p.evaluate(()=>dispatchEvent(new Event('resize')))
   ok((await p.locator('#desk[data-drag]').count())===1&&(key==='lamp'?(JSON.stringify((await snap(p)).s.light)!==JSON.stringify(first.s.light)):(await snap(p)).ui.preview),'same dimensions keep '+key)
   await size(width,height)
   await p.mouse.up();await advance(p,1)
   const now=await snap(p)
   ok(!now.ui.preview&&!now.paused&&!now.s.water.held&&!(await p.locator('#desk[data-drag]').count()),'safe resize '+key)
   for(const [a,b] of [[first.s.light,now.s.light],[first.s.pencil,now.s.pencil],[first.s.gifts,now.s.gifts],[first.s.water.cap,now.s.water.cap]])assert.deepEqual(a,b)
 }
 await p.mouse.move(92,24)
 for(const [width,height] of [[960,540],[844,800],[1024,768],[1920,1080],[1680,720],[1280,720]]){
   await size(width,height);await stage(width+'x'+height)
 }
 await p.mouse.wheel(0,120)
 await wait(p)
 await size(1024,768)
 await stage('wheel')
 await p.click('#pause')
 const frozen=(await snap(p)).s.tick
 await size(1280,720)
 const paused=await snap(p)
 ok(paused.paused&&paused.camera.zoom===32&&paused.s.tick===frozen,'paused fit')
 await p.reload()
 await p.waitForSelector('#resume')
 ok((await snap(p)).s.tick===frozen,'paused progress on reload')
 await size(1024,768)
 await p.click('#resume')
 await advance(p,1)
 await stage('restored')
 const orbit=async(button,x,y)=>{
   await p.mouse.move(480,420);await p.mouse.down({button})
   await p.mouse.move(x,y,{steps:5});await p.mouse.up({button});await advance(p,3)
 }
 await orbit('right',355,474)
 const manual=(await snap(p)).camera
 await size(1280,720)
 const rotated=(await snap(p)).camera
 ok(manual.yaw>20&&rotated.yaw===manual.yaw&&rotated.zoom===manual.zoom&&rotated.pitch===manual.pitch,'manual orbit survives')
 await orbit('middle',440,425)
 const pan=(await snap(p)).camera
 await size(1024,768)
 assert.deepEqual((await snap(p)).camera,pan)
 ok(Math.abs(pan.focus.x-manual.focus.x)>.1,'pan survives')
 await p.keyboard.press('Home');await travel()
 await p.mouse.move(454,348)
 await p.evaluate(()=>window.addEventListener('wheel',e=>window.observedZoom=[e.deltaY,e.deltaMode],{capture:true,once:true}))
 await p.mouse.wheel(0,-360*dpr)
 await p.waitForFunction(()=>window.observedZoom)
 r.wheel=await p.evaluate(()=>window.observedZoom)
 console.log('Zoom gesture',r.wheel)
 await wait(p);await travel()
 const zoom=(await snap(p)).camera
 await size(1280,720)
 const z2=(await snap(p)).camera
 r.zoom=[zoom.zoom,z2.zoom]
 const expectedZoom=41.625*.85**3
 ok(r.zoom.every(z=>Math.abs(z-expectedZoom)<.001),'manual zoom survives '+r.zoom)
 await p.keyboard.press('Home');await travel()
 await p.click('#pause');await p.click('[data-villager=child]');await travel()
 const portrait=(await snap(p)).camera
 await size(1024,768)
 const portrait2=(await snap(p)).camera
 ok(portrait.follow==='child'&&portrait2.follow==='child'&&portrait2.zoom===portrait.zoom,'following survives')
 await p.keyboard.press('Home');await travel()
 await stage('home')
 await p.close()
 console.log(r.id,dpr,r.checks.length)
}
async function release(){
 const p=await open('RC19',1,false,false)
 assert.equal(await p.evaluate(()=>typeof window.__desk),'undefined')
 await p.waitForTimeout(5700)
 await p.mouse.move(1129,166);await p.mouse.down();await p.mouse.move(1040,200,{steps:4})
 await p.keyboard.press('Escape');await p.mouse.up()
 await p.setViewportSize({width:1024,height:768})
 await wait(p)
 await p.mouse.move(926,220);await p.mouse.down();await p.mouse.move(445,464,{steps:12})
 await p.waitForFunction(()=>document.getElementById('hint').innerText.includes('放到碟里'))
 await p.mouse.up()
 await p.click('#attention')
 await p.waitForFunction(()=>document.getElementById('chapterNote').innerText.includes('正好够六个人分'))
 data.firstMeal=true
 await photo(p,'RC19','meal')
 await p.close()
}
try{
 await check('RC14')
 await check('RC19')
 await check('RC19',1.5,true)
 await check('RC19',2)
 await release()
 assert.deepEqual(data.errors,[])
 data.complete=true
}finally{
 await browser.close()
 writeFileSync(new URL('aspect.json',dir),JSON.stringify(data,null,2))
}

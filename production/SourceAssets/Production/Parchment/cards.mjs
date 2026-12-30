// Render the shipping game. Only the simulation clock is stepped. Each
// capture is the game's own WebGL canvas, before browser HUD compositing.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Parchment'),file=join(root,'game.html')
const sha=b=>createHash('sha256').update(b).digest('hex')
const game=sha(readFileSync(file))
const folder=resolve(root,'cards',game.slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {tickTo,road,aim,bridge}=await import('../../../Game/Prayer/tests/play.mjs')
const log={sha256:game,script:sha(readFileSync('cards.mjs')),shots:{},frames:{},errors:[],complete:false}
const save=()=>writeFileSync(join(folder,'cards.json'),JSON.stringify(log,null,2))
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
log.browser=b.version()
async function capture(way){
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,150))})
 p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url().slice(0,128))})
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__desk.advance(1)},n)
 const key=async (k,n)=>{await p.keyboard.press(k);await step(n)}
 async function shot(label){
   const {data,...result}=await p.evaluate(()=>{
     const el=document.querySelector('#desk'),{camera,s}=__desk.snapshot()
     return {width:el.width,height:el.height,camera,day:s.on,tick:s.tick,cart:s.cart.phase,child:s.people.child.motion,data:el.toDataURL('image/jpeg',.965)}
   })
   const buf=Buffer.from(data.split(',')[1],'base64')
   assert.ok(result.width>=1280&&result.width*9===result.height*16&&buf.length>45000)
   const name=label+'.jpg'
   writeFileSync(join(folder,name),buf)
   log.shots[name]=sha(buf)
   log.frames[label]=result
   save()
 }
 try{
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
   await p.click(way==='child'?'#begin':'#whole',{timeout:24000})
   await p.mouse.move(80,191)
   if(way==='child'){
     let t=0
     for(let i of [6,16,23,32,43,54,67,85,100,128]){
       await step(i-t);t=i;await shot('child'+t)
     }
   }else if(way==='road'){
     await step(60);await bridge(p);await tickTo(p,2400);await aim(p,road);await tickTo(p,2420)
     await p.click('#pause');await p.click('[data-villager=driver]');await step(25)
     await p.mouse.move(530,335);await p.mouse.wheel(0,-515);await p.waitForTimeout(210)
     await p.mouse.move(81,192);await step(45)
     for(let i of [2580,2844,2941,3020,3076,3116,3179,3205]){
       await tickTo(p,i-12);await step(12);await shot('road'+i)
     }
   }else{
     await step(60)
     await p.mouse.click(846,171);await p.mouse.move(68,190);await step(55)
     await key('v',70);await shot('study')
     await key('m',3)
     for(let i of [5,6,8,3,1,4,7,2]){
       await key(''+i,70);await shot('night'+i);await key('Escape',72)
     }
   }
 }finally{await p.close()}
}
try{
 for(const tag of ['child','road','study'])await capture(tag)
 assert.equal(Object.keys(log.shots).length,27)
 assert.equal(log.errors.length,0)
 log.complete=true
}finally{save();await b.close()}

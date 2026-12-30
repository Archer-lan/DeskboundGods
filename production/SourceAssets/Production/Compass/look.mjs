import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {snap,advance,project,moveto,anchors,pick} from '../../../Game/Prayer/tests/browser.mjs'
import {drag,grab,letGo} from '../../../Game/Prayer/tests/play.mjs'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const dir=new URL('../../../Builds/Production/Compass/',import.meta.url)
const file=new URL('../../神明的桌面-空碟-RC19.html',dir)
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const [w,h]=process.argv.slice(2,4).map(Number)
const mode=process.argv[4]
try{
 const p=await b.newPage({viewport:{width:w||1280,height:h||720},offline:true})
 p.on('pageerror',e=>console.log('Error',e.message,e.stack?.slice(0,340)))
 p.on('console',e=>{if(e.type()==='error')console.log('console',e.text().slice(0,260))})
 p.setDefaultTimeout(8000)
 await p.goto(file.href+'?lab=1&manual=1&shadows&intro')
 await p.waitForSelector('#whole')
 async function stage(name,n){
   if(typeof n==='number')await advance(p,n)
   await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))
   const {s,ui}=await snap(p)
   console.log(name,s.tick,s.prayer,s.life?.remark,Object.values(s.people).map(q=>[q.id,q.x.toFixed(1),q.z.toFixed(1),q.motion,q.doing?'*':''].join(' ')).join(' / '))
   writeFileSync(new URL((w||1280)+'-'+name+'.jpg',dir),await p.screenshot({type:'jpeg',quality:93}))
 }
 await stage('title')
 await p.click('#whole');await p.mouse.move(25,406)
 await stage('morning',247)
 console.log('budget',await p.evaluate(()=>__desk.budget()))
 const at={mill:[-8.17,5.16,1.96],storybook:[-9.66,-5.65,1.64],bell:[13.21,.02,1.71]}
 async function find(id){
   const [x,z,y]=at[id],q=await project(p,{x,z},y)
   console.log(id,q,await pick(p,q.x,q.y))
   return q
 }
 for(const id in at)await find(id)
 if(mode==='brief')process.exitCode=0
 else if(mode==='day'){await stage('work',106)}
 else if(mode==='follow'){
   for(const id of ['braids','artisan','child','farmer','bun','driver']){
     await p.click('#pause');await p.click('[data-villager='+id+']')
     for(let i=0;i<18;i++)await advance(p,2)
     await stage(id,4)
     await p.keyboard.press('Home');for(let i=0;i<8;i++)await advance(p,2)
   }
 }else{
   await stage('work',106)
   for(const id of ['storybook','mill','bell']){
      await moveto(p,await find(id));await p.mouse.down();await p.mouse.up()
      await p.mouse.move(117,391);await stage(id,38)
   }
   await stage('later',172)
   await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
   await stage('delivering',22);await stage('meal',73)
   await stage('request',136)
   await p.keyboard.press('Escape')
   await p.click('#resume')
 }
}finally{await b.close()}

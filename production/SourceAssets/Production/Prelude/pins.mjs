import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Prelude'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'pins',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('pins.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'pins.json'),JSON.stringify(log,null,2))
const targets=[[-4.42,9.697,3.26,'书顶的蓝鸟'],[-14.604,1.633,.50,'画家的脚印'],[-7.167,-9.751,1.04,'最后一班邮车'],[17.234,-2.081,.51,'果酱小偷'],[-12.78,-7.57,1.409,'缝星星的小兔'],[15.678,-10.224,2.395,'盛星星的勺子'],[2.096,10.353,2.169,'乘风去寄信'],[11.247,-9.938,1.18,'小站长']]
const same=(a,b)=>['y','zoom','yaw','pitch','fov'].every(k=>Math.abs(a[k]-b[k])<.002)&&Math.hypot(a.focus.x-b.focus.x,a.focus.z-b.focus.z)<.002
async function walk(w,h,kind){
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
 const camera=()=>p.evaluate(()=>__desk.snapshot().camera)
 p.setDefaultTimeout(5800)
 try{
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(kind==='low'?'&low':''))
   await p.waitForSelector('#whole',{timeout:32000})
   check(!await p.isVisible('#edgeWalk'),'title clear')
   await click('#whole',252)
   if(kind==='night'){
     const {x,y}=await p.evaluate(()=>__desk.anchors().switch)
     await p.mouse.click(x,y);await step(57)
     check(await p.evaluate(()=>!__desk.snapshot().s.on),'dusk')
   }
   const home=r.home=await camera()
   check(!await p.isVisible('#edgeWalk'),'home clear')
   await key('v',62)
   check(await p.isVisible('#edgeWalk'),'survey entry')
   const start=await camera(),map=p.locator('#postmarks'),chips=p.locator('#postmarks button')
   const cmds=()=>p.evaluate(()=>__desk.snapshot().inputs.length)
   const begin=await cmds()
   const path=[0,1,4,2,7,5,3,6]
   async function checkMap(k){
     await p.waitForTimeout(280)
     const v=await p.evaluate(()=>{
      const boxes=x=>[...document.querySelectorAll(x)].filter(n=>n.getClientRects().length).map(n=>{
        const rect=n.getBoundingClientRect(),{x,y,width:w,height:h}=rect
        return {name:n.title||n.id,x,y,w,h,focus:n.contains(document.elementFromPoint(x+w*.5,y+h*.5))}
      })
      const pins=boxes('#postmarks button'),all=pins.concat(boxes('#edgeWalk,#pinKey,#pause,#home,#attention'))
      const bad=[]
      for(let [i,b] of all.entries()){
        if(!b.focus||b.x<0||b.y<0||b.x+b.w>innerWidth||b.y+b.h>innerHeight)bad.push(b)
        for(const c of all.slice(i+1))if(b.x<c.x+c.w&&b.x+b.w>c.x&&b.y<c.y+c.h&&b.y+b.h>c.y)bad.push([b.name,c.name])
      }
      return {bad,pins}
     })
     r[k]=v
     console.log(id,k,v.pins.length,v.bad.map(x=>x.name||x))
     await shot(k)
     check(v.pins.length===8&&!v.bad.length,k+' positions and hit tests')
   }
   check(await p.isVisible('#pinKey')&&!await map.isVisible(),'optional pins')
   check((await p.getAttribute('#edgeWalk','title')).startsWith('桌边八景'),'eight places')
   await click('#pinKey',3);await checkMap('open')
   await key('Escape',4)
   check(!await map.isVisible()&&!await p.locator('#note').evaluate(e=>e.open)&&same(start,await camera()),'escape only dismisses pins')
   await key('m',4)
   check(await map.isVisible(),'map key')
   for(let i=0;i<8;i++){
     await chips.nth(i).click({timeout:1700});await step(64)
     const name=targets[path[i]][3]
     check(await p.innerText('#edgeName')===name&&!await map.isVisible(),'select '+name)
     const dest=await camera()
     if(i===4)await shot('station')
     await key('Escape',66)
     check(await map.isVisible()&&same(start,await camera()),'return '+name)
     await key(String(i+1),66)
     check(same(dest,await camera())&&await p.innerText('#edgeName')===name,'key '+(i+1))
     await click('#edgeBack',63)
   }
   await key('1',15);await key('5',6);await key('3',72)
   check(await p.innerText('#edgeName')===targets[4][3],'change mid flight')
   await key('Escape',68)
   check(await map.isVisible()&&same(start,await camera()),'quick return')
   await p.mouse.move(w*.73,h*.41);await p.mouse.down({button:'right'})
   await p.mouse.move(w*.15,h*.41,{steps:7});await p.mouse.up({button:'right'});await step(12)
   await checkMap('turned')
   await chips.nth(4).click({timeout:1800});await step(71)
   check(await p.innerText('#edgeName')==='小站长','turned station')
   await key('Escape',72)
   await key('m',6)
   check(!await map.isVisible(),'toggle again')
   check(await cmds()===begin,'visits leave simulation commands alone')
   await key('Home',73)
   check(!await map.isVisible()&&!await p.isVisible('#pinKey'),'home hides pins')
   r.pass=true
 }finally{write();await p.close()}
}
const list=[[1280,720,'day'],[1280,720,'night'],[640,360,'low'],[390,740,'calm'],[320,320,'tiny'],[860,510,'middle']]
try{
 for(const q of list)if(!process.argv[2]||q[2]===process.argv[2])await walk(...q)
 log.complete=Object.keys(log.cases).length===list.length&&!log.errors.length&&Object.values(log.cases).every(r=>r.pass)
 assert.deepEqual(log.errors,[])
}finally{write();await b.close()}

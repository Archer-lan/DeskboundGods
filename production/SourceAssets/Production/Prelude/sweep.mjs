import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Prelude'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'sweep',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('sweep.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'sweep.json'),JSON.stringify(log,null,2))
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
   const start=r.start=await camera(),map=p.locator('#postmarks'),chips=p.locator('#postmarks button')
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

   const views=[]
   const spin=async(dx,dy=0)=>{
     await p.mouse.move(w*.71,h*.5)
     await p.mouse.down({button:'right'})
     await p.mouse.move(w*.71+dx,h*.5+dy,{steps:3})
     await p.mouse.up({button:'right'})
     await step(3)
   }
   for(let i=0;i<42;i++){
      await spin(-55,i===23?64:0)
      const v=await p.evaluate(()=>{const c=__desk.snapshot().camera;const shown=[...document.querySelectorAll('#postmarks button')].filter(e=>e.getClientRects().length).map(e=>e.title)
      return [c.yaw,c.pitch,shown.length,document.getElementById('edgeWalk').hidden]})
      if(v[2]!==8&&!v[3]&&views.filter(q=>q[2]!==8).length<2)await shot('miss-'+i)
      views.push(v)
   }
   console.log(id,views.slice(0,2),views.slice(-1),views.filter(t=>t[2]!==8&&!t[3]).length,views.filter(t=>t[3]).length)
   r.angles=views
   check(views.every(v=>v[2]===8&&!v[3]),'eight at all angles')
   const delta=(end,start)=>(end-start+540)%360-180
   const increments=views.map((v,i)=>delta(v[0],i?views[i-1][0]:0))
   check(increments.every(dx=>Math.abs(dx-10.45)<.001),'all 42 drags across the map')
   const hot=chips.nth(4),box=await hot.boundingBox()
   const x=box.x+box.width/2,y=box.y+box.height/2
   await p.mouse.move(x,y);await p.mouse.down({button:'right'})
   const dx=x>w*.5?-52:52
   await p.mouse.move(x+dx,y,{steps:4});await p.mouse.up({button:'right'});await step(8)
   check(Math.abs(delta((await camera()).yaw,views.at(-1)[0])+dx*.19)<.001,'drag from station tag')
   await checkMap('rear')
   const next=await hot.boundingBox()
   await p.mouse.move(next.x+next.width/2,next.y+next.height/2)
   await p.waitForTimeout(310);await shot('focus')
   r.beforeWheel=await camera()
   await p.mouse.wheel(0,-321);await p.waitForTimeout(100);await step(32)
   r.afterWheel=await camera()
   console.log(id,'wheel',r.beforeWheel.zoom,r.afterWheel.zoom,await map.isVisible())
   check(!await map.isVisible()&&r.afterWheel.zoom<r.beforeWheel.zoom,'wheel at station')
   r.pass=true
 }finally{write();await p.close()}
}
try{
 for(let v of [[320,320,'tiny'],[640,360,'low'],[860,510,'middle'],[1280,720,'day'],[390,740,'calm']])await walk(...v)
 log.complete=Object.keys(log.cases).length===5&&!log.errors.length&&Object.values(log.cases).every(r=>r.pass)
 assert.deepEqual(log.errors,[])
}finally{write();await b.close()}
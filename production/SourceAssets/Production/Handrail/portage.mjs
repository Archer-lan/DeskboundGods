import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Handrail'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'portage',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('portage.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.setDefaultTimeout(6200)
const shot=async id=>{const f=id+'.jpg',path=join(folder,f);await p.waitForTimeout(88);await p.screenshot({path,quality:91});log.shots[f]=sha(path)}
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const follow=async id=>{await p.click('#pause');await p.click('[data-villager='+id+']');await step(25)}
const check=(value,text)=>{assert.ok(value,text);(log.checks??=[]).push(text)}
const visible=()=>p.locator('#watching').isVisible()
const press=async key=>{await p.keyboard.press(key);await step(35);return (await snap(p)).camera}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:31000})
 await step(60)
 await bridge(p)
 await tickTo(p,2400);await aim(p,road);await tickTo(p,2420)
 await follow('driver')
 await p.mouse.move(530,335);await p.mouse.wheel(0,-530);await p.waitForTimeout(175)
 await p.mouse.move(155,290);await step(30)
 const rows=log.rows=[]
 await p.evaluate(()=>{
   addEventListener('pointerdown',e=>{window.startClock=e.timeStamp},{capture:true,once:true})
   window.observe=(frame)=>{
      try{
        if(frame)Object.defineProperty(performance,'now',{configurable:true,value:()=>window.startClock+frame*50})
        __desk.advance(1)
      }finally{if(frame)delete performance.now}
      const a=__desk.snapshot(),s=a.s,c=a.camera,pt=__desk.anchors().driver
      const box=document.querySelector('#greeting'),r=box.getBoundingClientRect()
      return {t:s.tick,id:c.follow,zoom:c.zoom,x:pt.x,y:pt.y,h:pt.height,phase:s.cart.phase,motion:s.people.driver.motion,actions:a.inputs.length,
       lift:a.ui.lifted,text:box.hidden?'':box.textContent,
       dx:box.hidden?null:Math.abs(r.left+r.width/2-pt.x),clear:box.hidden?null:Math.max(pt.y-r.bottom,r.top-pt.y)}
   }
 })
 const hold=3058
 for(let t=2476;t<=3350;){
    if(t===hold){
       const at=await p.evaluate(()=>{
          const a=__desk.anchors().driver
          for(let y of [0,8,-8,21,-21,38,-38,61])for(let x of [0,12,-12,24,-24]){
             if(__desk.pick(a.x+x,a.y+y)?.target==='driver')return [a.x+x,a.y+y]
          }
       })
       if(!at){await shot('miss');throw Error('no target')}
       await p.mouse.move(...at);await p.mouse.down()
    }
    if(t===hold+42)await p.mouse.up()
    const n=[2540,2755,hold-1,hold+4,hold+12,hold+27,hold+41,hold+44,3150,3320,3350].find(i=>i>=t)
    const take=Math.min(22,n-t+1)
    rows.push(...await p.evaluate(([start,count,down])=>Array.from({length:count},(_,i)=>{
       const at=start+i
       return observe(at>=down&&at<down+42?at-down+1:0)
    }),[t,take,hold]))
    if(t+take===n+1)await shot('cart-'+n)
    t+=take
 }
 const busy=rows.filter(q=>q.text)
 const bounds=k=>[Math.min(...rows.map(q=>q[k])),Math.max(...rows.map(q=>q[k]))]
 console.log('poses',rows.length,'tick',bounds('t'),'x',bounds('x'),'y',bounds('y'),'height',bounds('h'),'zoom',bounds('zoom'),'phrases',busy.length,Math.max(...busy.map(q=>q.dx)),Math.min(...busy.map(q=>q.clear)))
 check(rows.length===875&&rows.every((v,i)=>v.id==='driver'&&v.t===2476+i&&v.actions===rows[0].actions&&!v.lift),'same driver and story')
 check(rows.every(q=>Math.abs(q.zoom-3.8)<.02&&q.x>200&&q.x<1080&&q.y>130&&q.y<560),'portrait remains in frame')
 check(new Set(rows.map(q=>q.phase)).size===4&&['out','back'].every(k=>rows.some(q=>q.phase===k&&q.h>.66)),'two directions on bridge')
 check(busy.length===35&&busy.every(q=>q.text==='让我先把车推稳。'&&q.dx<.1&&q.clear>70&&q.motion==='push'),'spoken while pushing')
 check(busy.some(q=>q.h>.66)&&busy.some(q=>q.h===.63)&&!rows.at(-1).text,'ground to bridge')
 check(!log.errors.length,'no errors')
 log.complete=true
}finally{
 writeFileSync(join(folder,'portage.json'),JSON.stringify(log))
 await b.close()
}

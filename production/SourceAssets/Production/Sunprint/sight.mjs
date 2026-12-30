import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {snap,advance,anchors,project,moveto,pick} from '../../../Game/Prayer/tests/browser.mjs'
import {bridge,aim,letGo,drag,field,road} from '../../../Game/Prayer/tests/play.mjs'
import {tap,pour,clickGift} from '../../../Game/Prayer/tests/meal.mjs'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='lens'?join(dir,'Production/Sunprint/trial.html'):tag==='stage'?join(dir,'Production/Sunprint/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Sunprint/sight',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(3500)
const log={sha256:id,name,script:hash('sight.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
const save=()=>writeFileSync(join(out,name+'.json'),JSON.stringify(log,null,1))
const check=(ok,msg)=>{assert.ok(ok,msg);log.checks.push(msg)}
p.on('pageerror',e=>{if(log.errors.length<6)log.errors.push(e.stack.slice(0,350))})
p.on('console',m=>{if(m.type()==='error'&&log.errors.length<6)log.errors.push(m.text().slice(0,200))})
const step=async n=>{if(n)assert.ok(await advance(p,n))}
const state=async()=> (await snap(p)).s
const f=small?'small':'main'
log.projections=[]
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:30000});await p.click('#whole');await step(289)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p);await step(435)
 if(farm){
   await pour(p,{x:-12.5,z:.5},54);await step(6)
 }else{
   await bridge(p);await step(113);await aim(p,road);await step(17)
 }
 const travel=async(kind,count,shift)=>{
    await p.click('#sunGo')
    const im=async id=>{
     const filename=name+'-'+kind+'-'+id+'.jpg'
     await p.screenshot({path:join(out,filename),quality:94})
     log.shots[filename]=hash(join(out,filename))
    }
    for(let a=0;a<count;a+=10){
      const rows=await p.evaluate(({kind,shift})=>{
       const rows=[],viz=document.getElementById('sunWalk')
       for(let v=0;v<10;v++){
        if(viz.hidden)break
        __desk.advance(shift)
        if(viz.hidden)break
        const {s,camera:c}=__desk.snapshot()
        const subject=kind==='irrigation'?s.runtime.farm.carrier:kind==='trip'?s.cart.driver:'bun'
        const point=__desk.anchors()[subject]
        const phase=document.getElementById('sunWord').textContent
        const covered=['sunHint','sunKeys','sunSlots','sunTrack','sunPause','sunExit'].filter(id=>{
          const r=document.getElementById(id).getBoundingClientRect()
          return point.x>=r.left-3&&point.x<=r.right+3&&point.y>=r.top-3&&point.y<=r.bottom+3
        })
        const period=kind==='irrigation'?s.runtime.farm.phase!=='idle'&&/取水|端水|舀|浇/.test(phase):kind==='trip'?/过桥|装粮|回村|入篮/.test(phase):s.runtime.relay>0&&s.runtime.relay<600
        rows.push({t:s.tick,name:subject,phase,covered,period,x:point?.x/innerWidth,y:point?.y/innerHeight,zoom:c.zoom,yaw:c.yaw,pitch:c.pitch})
       }
       return rows
      },{kind,shift})
      if(!rows.length)break
      log.samples.push(...rows)
      if(a===0||a===30||a===70||a===120||a===200||a===270)await im(a)
      if(!rows.at(-1).period&&a>35)break
    }
    const useful=log.samples.slice(log.projections.reduce((k,z)=>k+z.rows,0))
    const moving=useful.filter(x=>x.period)
    const bounds=q=>[Math.min(...moving.map(x=>x[q])),Math.max(...moving.map(x=>x[q]))].map(x=>+x.toFixed(4))
    const inside=moving.filter(z=>z.x>.025&&z.x<.975&&z.y>.12&&z.y<.815&&!z.covered.length)
    const res={kind,shift,rows:useful.length,valid:moving.length,x:bounds('x'),y:bounds('y'),inside:inside.length}
    log.projections.push(res);save();console.log(name,res)
    check(moving.length>=60&&inside.length===moving.length,'Active worker in frame during '+kind)
 }
 if(farm)await travel('irrigation',380,1)
 else{
   await travel('trip',410,3)
   for(let i=0;i<140;i++){
    if((await state()).runtime.signal>=0)break
    await step(13)
   }
   for(let i=0;i<16;i++)await step(2)
   await aim(p,field);await step(5)
   await travel('light',320,2)
 }
 check(!log.errors.length,'No page errors')
 log.complete=true
}catch(e){console.log(e.stack,log.errors);log.failure=e.stack;process.exitCode=1}
finally{save();await browser.close()}

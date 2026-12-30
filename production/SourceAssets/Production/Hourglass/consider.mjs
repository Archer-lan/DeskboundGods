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
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='lens'?join(dir,'Production/Hourglass/trial.html'):tag==='stage'?join(dir,'Production/Hourglass/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Hourglass/consider',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const old=tag==="RC74",click=name.includes("click")
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(20000)
const log={sha256:id,name,script:hash('consider.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
const save=()=>writeFileSync(join(out,name+'.json'),JSON.stringify(log,null,1))
const check=(ok,msg)=>{assert.ok(ok,msg);log.checks.push(msg)}
p.on('pageerror',e=>{if(log.errors.length<6)log.errors.push(e.stack.slice(0,350))})
p.on('console',m=>{if(m.type()==='error'&&log.errors.length<6)log.errors.push(m.text().slice(0,200))})
const step=async n=>{if(n)assert.ok(await advance(p,n))}
const state=async()=> (await snap(p)).s
const shot=async k=>{
 const f=name+'-'+k+'.jpg';await p.screenshot({path:join(out,f),quality:94});log.shots[f]=hash(join(out,f))
 const {s,camera:c}=await snap(p)
 const info=await p.evaluate(()=>['#wishPath','#vaneButton','#windShop','#mealLetter','#attention','#home'].map(t=>{const e=document.querySelector(t);return e?.getClientRects().length?e.innerText.replaceAll('\n',' '):''}))
 const row={k,t:s.tick,wish:s.prayer,info,z:c.zoom,building:s.night[key].progress,art:s.night[key].vane}
 log.samples.push(row);save();console.log(k,s.tick,row.wish,info.join('/'),c.zoom,row.building,row.art??'',log.errors[0]||'')
 return s
}
const wait=async(fn,limit=2500,stride=16)=>{
 for(let i=0;i<limit;i+=stride){const s=await state();if(fn(s))return s;await step(stride)}
 throw Error('timeout '+fn)
}
const cursor=async()=>p.evaluate(()=>{
 const svg=document.querySelector('#wishPath'),a=svg.querySelector('.pin ellipse').getBoundingClientRect()
 if(svg.hidden||a.width===0)throw new Error('No visible mark')
 return {x:a.left+a.width/2,y:a.top+a.height/2,label:svg.querySelector('span').textContent}
})
const ring=async(cue)=>{
 await step(30)
 const a=await cursor()
 await moveto(p,a);await p.mouse.down();await step(3)
 check((await cursor()).label!==a.label,'Picking '+cue+' by its star')
}
const land=async(cue)=>{
 const b=await cursor(); await moveto(p,b,14);await step(3)
 const label=(await cursor()).label
 log.positions??=[];log.positions.push({cue,b,label});await shot(cue);return label
}
const trail=async(route)=>{
 await p.click('#mealTrail .news')
 await p.click('[data-choice="'+route+'"]')
 await p.click('#mealLetter .point')
}
const inspect=async label=>{
 const info=await p.evaluate(()=>{
   const path=document.querySelector('#wishPath'),tag=path.querySelector('span'),tip=document.querySelector('#hint')
   const rect=n=>{const r=n.getBoundingClientRect();return [r.x,r.y,r.right,r.bottom].map(d=>Math.round(d))}
   const lit=n=>n.getClientRects().length>0&&getComputedStyle(n).visibility==='visible'
   return {guided:lit(tag),cue:tag.textContent,face:path.dataset.span,point:rect(path.querySelector('.pin ellipse')),box:rect(tag),plain:lit(tip),tip:tip.innerText,win:[innerWidth,innerHeight],stage:path.dataset.phase}
 })
 log.preview??={};log.preview[label]=info
 await shot(label)
 if(!old){
   check(info.guided&&info.stage==='place'&&!info.plain,'One active instruction '+label)
   const [x,y,r,b]=info.box,[w,h]=info.win,[u,v,i,j]=info.point
   check(x>=1&&y>=1&&r<w&&b<h,'On screen '+label)
   check(y>=j+2||b<v-2||r<u-2||x>=i+2,'Landing star remains clear '+label)
 }
 return info
}
const letter=async (kind,limit)=>{
 const start=(await state()).tick
 for(let i=0;i<limit&&!await p.isVisible('#littleLetter[data-kind="'+kind+'"]');i+=2)await step(2)
 const state1=await state()
 const b=p.locator('#littleLetter')
 const note={kind,elapsed:state1.tick-start,visible:await b.isVisible(),actual:await b.getAttribute('data-kind'),speech:await b.innerText(),where:await b.boundingBox(),signal:state1.runtime.signal,unlit:state1.runtime.unlit,cart:state1.bridge.cart}
 log.notes??=[];log.notes.push(note)
 if(name.includes('layout'))await measureCaption(kind)
 await shot('follow-'+kind)
 check(note.visible&&note.actual===kind&&note.elapsed<=limit,'Timely '+kind+' after '+note.elapsed+' steps')
 check(kind==='lamp'?note.unlit&&note.cart:note.signal>=0,'Only when needed '+kind)
 const s0=JSON.stringify(state1)
 if(small){await b.focus();await p.keyboard.press('Enter')}else await b.click()
 check(JSON.stringify(await state())===s0,'Asking does not move a prop '+kind)
 await step(2)
 check(!await b.isVisible()&&await p.isVisible('#wishPath'),'From letter to star '+kind)
}
async function measureCaption(kind){
 for(const [width,height] of [[1280,720],[854,480],[768,432],[640,360],[612,345],[555,335],[515,342],[390,740],[320,640],[1280,720]]){
   await p.setViewportSize({width,height});await advance(p,0)
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   const res=await p.evaluate(()=>{
     const box=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.right,r.bottom]}
     const shown=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible'
     const caption=document.querySelector('#chapterNote')
     const [x,y,w,h]=box(caption),targets=[],bad=[]
     for(const e of document.querySelectorAll('#mealTrail .news,#sundial,#sunGo,#vaneButton,#littleLetter,#attention,#home,#pause,#atlas')){
       if(!shown(e))continue
       const [a,b,c,d]=box(e)
       targets.push([e.id||e.className,a,b,c,d])
       if(Math.min(w,c)>Math.max(x,a)-3&&Math.min(h,d)>Math.max(y,b)-3)bad.push(e.id||e.className)
     }
     return {text:caption.innerText,visible:!!shown(caption),opacity:getComputedStyle(caption).opacity,targets,bad,box:box(caption),inside:x>=0&&y>=0&&w<=innerWidth&&h<=innerHeight,edge:caption.style.getPropertyValue('--line-edge')}
   })
   ;(log.captions??=[]).push({kind,width,height,...res})
   if([640,555,390].includes(width))await shot(kind+'-'+width)
   if(!old)check(res.visible&&res.inside&&!res.bad.length,'Full dialogue at '+width+' '+kind+' '+res.bad)
 }
}
async function examine(){
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:22000})
 await p.click('#whole');await step(260)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
 await wait(s=>s.eaten===6&&s.prayer===2,1600,7)
 await step(48)
 if(farm){
    await trail('field');await ring('cup')
    await step(340)
    await shot('long-cup')
    log.alive=await p.isVisible('#wishPath')
    if(old)return
    check(log.alive,'Slow pour retains guidance')
    await land('cup');await p.keyboard.down('Space');await step(54);await p.keyboard.up('Space')
    await step(7);await shot('water')
    await letGo(p,true);await step(2)
    check(!await p.isVisible('#wishPath')&&(await state()).water.capLeft>0,'Release removes water cue')
    await wait(s=>s.runtime.farm.harvested>0,2200,17)
    await shot('harvest')
    check((await state()).runtime.farm.independent,'Slow pour produces real wheat')
    return
 }
 const pencil=JSON.stringify((await state()).pencil)
 if(!old){
   await trail('road');await step(303)
   check(!await p.isVisible('#wishPath'),'Untouched requests still expire')
   await trail('road');await ring('pencil')
   await p.keyboard.press('e');await step(1)
   await land('cancel');await letGo(p,true);await step(14)
   check(!await p.isVisible('#wishPath')&&JSON.stringify((await state()).pencil)===pencil,'Cancel restores initial pencil')
   await step(54)
   check(!await p.isVisible('#littleLetter[data-kind="lamp"]'),'No lamp request for cancelled bridge')
 }
 await trail('road');await ring('pencil')
 if(click){await p.mouse.up();await step(4)}
 const start=await inspect('start')
 if(!old)check(start.cue.includes('E'),'First turn is clockwise by E')
 await p.keyboard.press('q');await step(4)
 const back=await inspect('wrong-way')
 if(!old)check(back.cue.includes('两次'),'Quarter turn needs two taps')
 await p.keyboard.press('e');await step(3)
 await p.keyboard.press('e');await step(3)
 await inspect('aligned')
 if(!old){
    for(let i=0;i<3;i++)await p.mouse.wheel(0,120)
    await p.waitForFunction(()=>window.__desk.snapshot().trace.filter(e=>e.kind==='wheel').length>=3)
    await step(5)
    const wheel=await inspect('tilted')
    check(wheel.cue.includes('向上'),'Direction compensates for overshoot')
    for(let i=0;i<3;i++)await p.mouse.wheel(0,-120)
    await p.waitForFunction(()=>window.__desk.snapshot().trace.filter(e=>e.kind==='wheel').length>=6)
    await step(5)
 }
 await step(name.includes('layout')?6:338)
 const held=await inspect('thinking')
 log.alive=held.guided
 if(old&&!name.includes('layout'))return
 const b=await cursor()
 await moveto(p,b,14);await step(4)
 const right=await inspect('ready')
 if(!old)check(right.face==='ready'&&right.cue.includes(click?'轻点放下':'松手放下'),'Right wording for '+(click?'click':'drag'))
 await step(110)
 check((await state()).bridge.cart===false,'No automatic placement')
 if(click)await p.mouse.click(b.x,b.y)
 else await letGo(p)
 await step(2)
 check((await state()).bridge.cart&&!await p.isVisible('#wishPath'),'Working bridge after long grip')
 await letter('lamp',64)
 await ring('lamp');await step(341)
 check(await p.isVisible('#wishPath'),'Steady light retains guidance')
 await land('lamp');await letGo(p);await step(92)
 await wait(s=>s.runtime.signal>=0,1800,6)
 await letter('return',66)
 await ring('return');await land('return');await letGo(p);await step(140)
 check((await state()).runtime.relay>0,'Artisan and lamplighter take over')
 await wait(s=>s.night.invited>=0,6000,44)
 await shot('invited')
 await tap(p,'switch');await step(4);await wait(s=>s.night.served>=0,2300,20);await step(60)
 await clickGift(p);await step(510)
 await shot('seated')
 check((await snap(p)).camera.seated,'Seated after slow decisions')
 await p.click('#pause');await p.click('#restart');await p.click('#reset');await step(5)
 check(!await p.isVisible('#littleLetter')&&!await p.isVisible('#wishPath')&&(await state()).prayer===1,'Restart clears the trail')
}
try{
 await examine();check(!log.errors.length,'No errors')
 log.complete=true
}catch(e){log.failure=e.stack.slice(0,560);console.error(log.failure);await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

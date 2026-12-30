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
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='stage'?join(dir,'Production/Kindlewing/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Kindlewing/workshop',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(3500)
const log={sha256:id,name,script:hash('workshop.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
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
const settle=async()=>{for(let i=0;i<34;i++)await step(2)}
const space=async()=>{
 const ok=await p.evaluate(()=>{
    const m=document.querySelector('#windShop'),all=[...m.querySelectorAll('button')]
    return all.every(b=>{
      const {x,y,width:w,height:h}=b.getBoundingClientRect()
      return x>=0&&y>=0&&x+w<=innerWidth&&y+h<=innerHeight&&b.contains(document.elementFromPoint(x+w*.5,y+h*.5))
    })
 })
 check(ok,'All five controls and close button visible and unobstructed')
}
const locate=async(tool,choice)=>{
 await p.click('#mealTrail .news')
 if(choice)await p.click('[data-choice="'+choice+'"]')
 await shot(tool+'-note')
 const before=await state()
 const asked=await p.isVisible('#mealLetter .point')
 check(asked,'Hint offered for '+tool)
 await p.click('#mealLetter .point')
 check(JSON.stringify(before)===JSON.stringify(await state()),'Hint alone leaves the village unchanged')
 await step(31);await shot(tool+'-take')
 const pointer=await p.evaluate(()=>{const root=document.querySelector('#wishPath'),circle=root.querySelector('ellipse').getBoundingClientRect(),label=root.querySelector('span').getBoundingClientRect()
 return [document.elementFromPoint(circle.x+circle.width*.5,circle.y+circle.height*.5)?.id,label.left,label.right,innerWidth]})
 check(pointer[0]==='desk'&&pointer[1]>=0&&pointer[2]<=pointer[3],'Scene still receives clicks at '+tool+' with a visible label '+pointer)
 check(await p.isVisible('#wishPath')&&await p.getAttribute('#wishPath','data-tool')===tool,'Glow points to '+tool)
}
const hold=async(tool,target,level=0)=>{
 await drag(p,tool,target,level);await step(2)
 await shot(tool==='lamp'&&target===field?'shine-field':tool+'-place')
 check(await p.isVisible('#wishPath')&&await p.getAttribute('#wishPath','data-phase')==='place','Hold '+tool+' to see destination')
}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:22000})
 await p.click('#whole');await step(260)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
 await wait(s=>s.eaten===6&&s.prayer===2,1600,7)
 await step(48)
 if(farm){
   await locate('cup','field')
   await hold('cup',{x:-12.5,z:.5})
   check((await p.innerText('#wishPath')).includes('按住空格'),'Tilt only at the cap')
   await p.keyboard.down('Space');await step(12)
   check(!(await p.innerText('#wishPath')).includes('按住空格'),'No conflicting hold command while tilting')
   await step(42)
   const w=(await shot('enough')).water
   check(w.capLeft<80000&&w.capLeft+w.drops.reduce((a,d)=>a+d.amount,0)>=80000,'Level is reached by drops still in flight')
   check((await p.innerText('#wishPath')).includes('松开空格'),'Counts all the drops already in flight')
   await p.keyboard.up('Space');await step(5)
   check((await p.innerText('#wishPath')).includes('收杯'),'Send cup home after filling')
   await letGo(p,true);await step(7)
   check(!await p.isVisible('#wishPath'),'Released cup clears guide')
 }else{
   await drag(p,'pencil',{x:2.42,z:-7.27},.30);await letGo(p);await step(97)
   await locate('pencil','road')
   await hold('pencil',{x:5.06,z:.46},.30)
   await p.keyboard.press('e');await step(1);await shot('placed')
   check((await p.innerText('#wishPath')).includes('搭稳'),'Successful preview no longer asks for rotation')
   await letGo(p);await step(139)
   check((await state()).bridge.cart,'Pencil placed')
   await locate('lamp','road')
   await hold('lamp',road);await letGo(p);await step(85)
   await wait(s=>s.runtime.signal>=0)
   await step(150);await locate('return','road')
   await hold('lamp',field);await letGo(p)
 }
 await wait(s=>s.night[key].progress>=600,5700,35)
 await shot('building')
 await p.click('#vaneButton');await settle();await shot('open');await space()
 const earlier=await state()
 await p.click('[data-art="boat"]');await p.keyboard.press('Escape');await settle()
 const undo=await state()
 check(!undo.night[key].vane&&!await p.isVisible('#windShop')&&undo.night[key].progress===earlier.night[key].progress+68,'Cancel without changing construction')
 await p.click('#vaneButton');await settle()
 await p.click('#pause');check((await snap(p)).paused,'Can pause in the workshop')
 await p.click('#resume');await settle()
 check(!await p.isVisible('#windShop')&&(await snap(p)).camera.zoom===32&&!await p.isVisible('#home')&&await p.isVisible('#vaneButton'),'Pause exits to table')
 await p.click('#vaneButton');await settle()
 const noChoice=await state()
 await p.keyboard.press('ArrowRight')
 check(await p.getAttribute('[data-art="'+(farm?'boat':'moon')+'"]','aria-pressed')==='true','Keyboard changes model')
 check(JSON.stringify(noChoice)===JSON.stringify(await state()),'Preview never changes the simulation')
 
 for(const a of ['bird','boat','moon']){
   await p.click('[data-art="'+a+'"]');await step(5);await shot(a)
 }
 await p.click('.gust');await step(7);await shot('spin');await step(40)
 await p.click('#windShop .finish');await settle();let q=await shot('set')
 check(q.night[key].vane==='moon','Choice stored')
 await p.click('#pause');await p.reload();await p.waitForSelector('#note',{timeout:25000})
 check((await snap(p)).paused,'Reload remains paused')
 await p.click('#resume');await step(4);const resume=await shot('restore')
 check(resume.night[key].vane==='moon'&&resume.night[key].progress===q.night[key].progress+4,'Vane and building persist without extra materials')
 await wait(s=>s.night[key].progress>=1755,1800,7);await shot('roof')
 await wait(s=>s.night.invited>=0,300,6);await step(90);await shot('invited')
 await p.click('#vaneButton');await settle();await shot('mounted');await space()
 const art=farm?'bird':'boat'
 await p.click('[data-art="'+art+'"]');await step(1);await shot('changed')
 await p.click('#windShop .finish');await settle()
 check((await state()).night[key].vane===art,'Select a new crest on the installed roof')
 await locate('switch')
 await tap(p,'switch');await step(130);await shot('night');check(!await p.isVisible('#wishPath'),'Lamp use clears glow')
 await wait(s=>s.night.served>=0,2200,15);await step(60)
 await locate('gift')
 await clickGift(p);await step(450);await shot('seated')
 check((await snap(p)).camera.seated,'Ends in a seat')
 const ending=await state(),events=ending.log.map(e=>e.kind)
 check(ending.night[key].vane===art&&events.filter(v=>v==='materials').length===4&&events.filter(v=>v==='built').length===1,'Four real timber loads, one building, one crest')
 check(events.filter(v=>v==='tray').length===7&&events.filter(v=>v==='take').length===1,'All seven portions and one gift')
 await p.click('#pause');await p.click('#restart');await p.click('#reset');await step(2)
 const fresh=await shot('restart')
 check(!fresh.night[key].vane&&!await p.isVisible('#windShop')&&!await p.isVisible('#wishPath')&&fresh.prayer===1,'Restart wipes optional art and hints')
 check(!log.errors.length,'No browser errors')
 log.complete=true
}catch(err){console.log(err.stack,log.errors);log.failure=err.stack;await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

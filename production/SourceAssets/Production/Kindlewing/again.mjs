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
const id=hash(file),out=join(dir,'Production/Kindlewing/again',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(3500)
const log={sha256:id,name,script:hash('again.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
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
 row.reservoir=s.water.capLeft;row.crops=s.runtime.farm.harvested;row.events=s.log.filter(e=>['irrigate','harvest','farmIndependent','invite'].includes(e.kind));log.samples.push(row);save();console.log(k,s.tick,row.wish,info.join('/'),c.zoom,row.building,row.art??'',log.errors[0]||'')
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
 const intro=await state()
 const item=farm?'cup':'pencil',route=farm?'field':'road'
 await locate(item,route)
 await p.keyboard.press('Escape');await step(1)
 check(!await p.isVisible('#wishPath')&&!(await snap(p)).paused,'One escape closes just the pointer')
 await locate(item,route);await step(286)
 check(!await p.isVisible('#wishPath')&&(await state()).prayer===2,'Let the hint expire and keep the original seed')
 if(farm){
   await drag(p,'cup',{x:-12.5,z:.5})
   await p.keyboard.down('Space');await step(14);await p.keyboard.up('Space')
   await letGo(p,true)
 }else{
   const q=await drag(p,'pencil',{x:2.42,z:-7.27},.30)
   check(q.valid&&!q.bridge.cart,'Set the pencil down far short of the bank')
   await letGo(p)
 }
 await step(103)
 const before=await shot('miss')
 check(farm?before.water.capLeft>0&&before.water.capLeft<2*32000:!before.bridge.cart&&before.prayer===5,'Incomplete action really happened')
 await p.click('#pause');await p.reload();await p.waitForSelector('#note',{timeout:25000})
 check((await snap(p)).paused&&!await p.isVisible('#wishPath'),'No pointer stuck in the pause screen')
 await p.click('#resume');await step(3)
 const back=await shot('reloaded')
 check(before.water.capLeft===back.water.capLeft&&back.prayer===before.prayer&&!back.bridge.cart,'Partial state restored')
 if(farm){
   check(back.runtime.farm.phase==='idle'&&back.water.capLeft===16000,'Keep the first half bowl safe in the cap')
   await step(520)
   const saved=await shot('reserved')
   check(saved.water.capLeft===16000&&saved.runtime.farm.phase==='idle'&&!saved.water.bowl,'Even after waiting, do not waste water on a partial trip')
 }
 await locate(item,route)
 if(farm){
    await hold('cup',{x:-12.5,z:.5})
    await p.keyboard.down('Space')
    await wait(s=>s.water.capLeft+s.water.drops.reduce((a,d)=>a+d.amount,0)>=80000,80,1)
    await shot('filled')
    check((await p.innerText('#wishPath')).includes('松开空格'),'Finishing the partial amount uses its own stop time')
    await p.keyboard.up('Space');await letGo(p,true)
    await wait(s=>s.runtime.farm.harvested>0,4000,21)
    await step(120)
    const crop=await shot('harvest')
    check(crop.runtime.farm.independent&&crop.runtime.farm.harvested===1,'First crop from split pours is independent')
    check(crop.water.capLeft===16000&&crop.log.filter(e=>e.kind==='irrigate').length===2,'Two actual bowls carried and half a bowl left for the next field')
 }else{
   await hold('pencil',{x:5.06,z:.46},.30)
   await p.keyboard.press('e');await step(1);await shot('aligned')
   check((await p.innerText('#wishPath')).includes('搭稳'),'Align after restoring the missed bridge')
   await letGo(p);await step(125);check((await state()).bridge.cart,'Crossable after missed bridge')
   await aim(p,road)
   await wait(s=>s.runtime.signal>=0)
   await step(80);await aim(p,field)
 }
 await wait(s=>s.night.invited>=0,8200,42);await step(85)
 const ready=await shot('ready')
 check(ready.stock>=7&&!ready.night[key].vane,'Invitation without making a weather vane')
 await tap(p,'switch')
 await wait(s=>s.night.served>=0,2200,25);await step(65)
 await clickGift(p);await step(450)
 const final=await shot('seated')
 const count=k=>final.log.filter(e=>e.kind===k).length
 check((await snap(p)).camera.seated&&count('take')===1&&count('plate')===6&&count('tray')===7&&count('invite')===1,'Six plates and one welcome')
 await p.click('#pause');await p.click('#restart');await p.click('#reset');await step(2)
 check((await shot('restart')).prayer===1,'Restart from the first wish')
 check(!log.errors.length,'No browser errors')
 log.complete=true
}catch(err){console.log(err.stack,log.errors);log.failure=err.stack;await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

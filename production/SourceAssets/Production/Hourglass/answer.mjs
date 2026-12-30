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
const id=hash(file),out=join(dir,'Production/Hourglass/answer',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(4000)
const log={sha256:id,name,script:hash('answer.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
const save=()=>writeFileSync(join(out,name+'.json'),JSON.stringify(log,null,1))
const check=(ok,msg)=>{assert.ok(ok,msg);log.checks.push(msg)}
p.on('pageerror',e=>{if(log.errors.length<6)log.errors.push(e.stack.slice(0,350))})
p.on('console',m=>{if(m.type()==='error'&&log.errors.length<6)log.errors.push(m.text().slice(0,200))})
const step=async n=>{if(n)assert.ok(await advance(p,n))}
const state=async()=> (await snap(p)).s
const shot=async k=>{
 const f=name+'-'+k+'.jpg';await p.screenshot({path:join(out,f),quality:94});log.shots[f]=hash(join(out,f))
 const {s,camera:c}=await snap(p)
 const info=await p.evaluate(()=>['#wishPath','#vow','#bowls','#mealLetter','#attention','#home'].map(t=>{const e=document.querySelector(t);return e?.getClientRects().length?e.innerText.replaceAll('\n',' '):''}))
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

const stepView=async ticks=>{for(let t=0;t<ticks;t+=2)await step(Math.min(2,ticks-t))}
const entry=async label=>{
  await p.click('#attention')
  await stepView(label==='kindle'?26:104)
  await shot(label)
  check(await p.isVisible('#vow'),'Villager offers '+label)
  const hit=await p.evaluate(()=>[...document.querySelectorAll('#vow button')].map(b=>{
    const r=b.getBoundingClientRect()
    return r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5))
  }))
  check(hit.length>=2&&hit.every(Boolean),'Every choice in frame and reachable')
}
const accept=async kind=>{
  const btn='#vow [data-kind="'+kind+'"]'
  check(await p.isVisible(btn),'Live reply for '+kind)
  const before=await state()
  if(small){await p.focus(btn);await p.keyboard.press('Enter')}else await p.click(btn)
  check(JSON.stringify(before)===JSON.stringify(await state()),'No free simulation action for '+kind)
  for(let t=0;t<60&&!await p.isVisible('#wishPath');t++)await step(2)
  await shot('answer-'+kind)
  check(await p.isVisible('#wishPath')&&!await p.isVisible('#vow'),'Returned to desk with '+kind)
}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:22000})
 await p.click('#whole');await step(260)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
 await wait(s=>s.eaten===6&&s.prayer===2,1600,7)
 await step(48)

 await entry('seed')
 check(await p.locator('#vow .promises button').count()===2,'Two routes offered after feeding')
 if(farm){
   await accept('cup');await ring('cup')
   check((await land('cup')).includes('按住空格'),'Bottle cap receives water')
   check(await p.isVisible('#bowls'),'Shows two bowls at destination')
   await p.keyboard.down('Space');await step(17);await p.keyboard.up('Space');await step(9)
   await shot('partial')
   check(await p.locator('#bowls .full').count()<2,'Partial pour is not a full refill')
   await letGo(p,true)
   await step(10)
   check(!await p.isVisible('#bowls'),'Letting go removes gauge')
   await drag(p,'cup',{x:-12.5,z:.5})
   await p.keyboard.down('Space');await step(32);await p.keyboard.up('Space');await step(8)
   await shot('enough')
   check(await p.locator('#bowls .full').count()===2,'Two bowls lit')
   await letGo(p,true);await step(8)
 }else{
   if(!name.includes('fork')){
     await p.click('#vow .shelve');await stepView(100)
     check(!(await p.isVisible('#vow'))&&!await p.isVisible('#wishPath'),'Observe without taking a hint')
     await drag(p,'pencil',{x:2.42,z:-7.27},.3);await letGo(p);await step(64)
     await entry('wheel')
   }
   await accept('pencil');await ring('bridge')
   await p.keyboard.press('e');await step(1)
   check((await land('bridge')).includes('搭稳'),'Player laid bridge at visible markers')
   await letGo(p);await step(123)
   check((await state()).bridge.cart,'Cart can roll')
   await entry('dark');await accept('lamp');await ring('lamp');await land('lamp')
   await letGo(p);await step(110)
   await wait(s=>s.runtime.signal>=0,1800);await step(36)
   await entry('kindle');await accept('return');await ring('relay');await land('relay')
   await letGo(p);await step(155)
   check((await state()).runtime.relay>0,'Relay started')
 }
 await wait(s=>s.night.invited>=0,5900,40)
 await shot('invited')
 await tap(p,'switch');await step(5);await wait(s=>s.night.served>=0,2300,20);await step(60)
 await clickGift(p);await step(510)
 await shot('seated')
 check((await snap(p)).camera.seated,'Seated after gift')
 await p.click('#pause');await p.click('#restart');await p.click('#reset');await step(5)
 check(!await p.isVisible('#littleLetter')&&(await state()).prayer===1,'Restart clears local offer')
 check(!log.errors.length,'No errors');log.complete=true
}catch(e){log.failure=e.stack.slice(0,430);console.error(log.failure);await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

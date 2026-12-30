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
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='lens'?join(dir,'Production/Thimble/trial.html'):tag==='stage'?join(dir,'Production/Thimble/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Thimble/shelter',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(20000)
const log={sha256:id,name,script:hash('shelter.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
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
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:22000})
 await p.click('#whole');await step(260)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
 await wait(s=>s.eaten===6&&s.prayer===2,1600,7)
 await step(48)

 const note='#littleLetter'
 if(!farm){await drag(p,'pencil',{x:2.42,z:-7.27},.30);await letGo(p);await step(5)}
 log.track=[];log.under=[];log.period=[]
 for(let j=0;j<134;j++){
  await step(6)
  if(!await p.isVisible(note))continue
  const all=await anchors(p),s=await state()
  if(!log.period.length){console.log(Object.keys(all));await shot('first')}
  const area=await p.locator(note).boundingBox()
  log.track.push({t:s.tick,pos:area,side:await p.getAttribute(note,'data-side'),all})
  log.period.push(s.tick)
  for(const [name,a] of Object.entries(all)){
    const d=Math.hypot(Math.max(0,area.x-a.x,a.x-area.x-area.width),Math.max(0,area.y-a.y,a.y-area.y-area.height))
    if(d<6)log.under.push({name,t:s.tick,d:Math.round(d)})
  }
 }
 console.log('period',log.period[0],log.period.at(-1),log.period.length)
 console.log('hidden',JSON.stringify([...new Set(log.under.map(x=>x.name))]))
 check(log.period.length>39&&log.period.length<57,'Shows once for a limited time')
 check(!await p.isVisible(note),'Closes after one hint')
 check(!log.under.length,'No villager under the note');check(!log.under.some(r=>['altar','cup','pencil','lamp','cap','switch','cookie','ruler','paper','eraser','house0','house1','house2'].includes(r.name)),'Tool and prayer anchors stay clickable')
 check((await state()).prayer===(farm?2:5),'Still waiting for player input')
 check(!log.errors.length,'No errors');log.complete=true
}catch(e){log.failure=e.stack.slice(0,430);console.error(log.failure);await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

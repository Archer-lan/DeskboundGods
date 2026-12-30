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
const id=hash(file),out=join(dir,'Production/Thimble/response',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(20000)
const log={sha256:id,name,script:hash('response.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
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
 const note='#littleLetter'

 if(!await p.isVisible(note)){
   for(let i=0;i<40&&!await p.isVisible(note);i++)await step(10)
 }
 const kind=await p.getAttribute(note,'data-kind',{timeout:600})
 await p.waitForTimeout(340);await shot('offer-'+kind)
 const before=await state()
 if(small){await p.focus(note);await p.keyboard.press('Enter')}else await p.click(note)
 check(JSON.stringify(before)===JSON.stringify(await state()),'Offering help changes no food, action or time')
 await step(1);check(await p.isVisible('#wishPath')&&!await p.isVisible(note),'Player can request '+kind)
}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:22000})
 await p.click('#whole');await step(260)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
 await wait(s=>s.eaten===6&&s.prayer===2,1600,7)
 await step(48)
 await step(294)
 if(farm){
   await trail('field');await ring('cup')
   check((await land('cup')).includes('按住空格'),'Visible ring catches the stream')
   await p.keyboard.down('Space');await step(54);await p.keyboard.up('Space');await letGo(p,true)
   await step(9);check((await state()).water.capLeft>0,'Reservoir ready')
 }else{
   await drag(p,'pencil',{x:2.42,z:-7.27},.3);await letGo(p);await step(234)
   await trail('road');await ring('bridge')
   await p.keyboard.press('e');await step(1)
   check((await land('bridge')).includes('搭稳'),'Can span river by putting grip on the star')
   await letGo(p);await step(245)
   check((await state()).bridge.cart,'Cart can roll')
   await trail('road');await ring('lamp');await land('lamp')
   await letGo(p);await step(135)
   await wait(s=>s.runtime.signal>=0,1800)
   await step(230);await trail('road');await ring('relay');await land('relay')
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

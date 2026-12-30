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
const id=hash(file),out=join(dir,'Production/Thimble/grip',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(20000)
const log={sha256:id,name,script:hash('grip.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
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
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:22000})
 await p.click('#whole');await step(260)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
 await wait(s=>s.eaten===6&&s.prayer===2,1600,7)
 await step(48)

 const offset=async dx=>{
   const a=(await anchors(p)).pencil
   const b={x:a.x+dx*(small?.5:1),y:a.y}
   check((await pick(p,b.x,b.y)).target==='pencil','Real grip '+dx)
   await moveto(p,b);await p.mouse.down();await step(4)
 }
 const clear=async s=>{
   await letGo(p,true);await step(2)
   check(JSON.stringify((await state()).pencil)===s,'Cancelled grip restores pencil')
 }
 const init=JSON.stringify((await state()).pencil)
 for(const [turn,dx] of [['e',96],['wheel',-98],['q',40],['after',-70],['click',88]]){
   await trail('road');await step(28);await offset(dx)
   if(turn==='click'){await p.mouse.up();await step(3)}
   if(turn==='after')await p.mouse.move(small?410:830,small?185:362)
   if(turn==='wheel'){
     for(let i=0;i<9;i++)await p.mouse.wheel(0,120)
     await p.waitForFunction(()=>window.__desk.snapshot().trace.filter(e=>e.kind==='wheel').length>=9)
   }else{
     if(turn==='q'){
       await p.keyboard.press('q');await step(2)
       check((await snap(p)).ui.preview?.pose.angle<0,'Immediate reverse turn')
       await p.keyboard.press('e')
     }
     await p.keyboard.press('e')
   }
   await step(3)
   const mark=await land('grip-'+turn)
   check(mark.includes('搭稳'),'Placement works for '+turn)
   if(turn==='click'){
      await p.mouse.click(...await cursor().then(z=>[z.x,z.y]));await step(3)
      check((await state()).bridge.cart,'Click-to-carry puts down')
   }else await clear(init)
 }
 check(!log.errors.length,'No errors');log.complete=true
}catch(e){log.failure=e.stack.slice(0,430);console.error(log.failure);await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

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
const id=hash(file),out=join(dir,'Production/Hourglass/corners',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(4000)
const log={sha256:id,name,script:hash('corners.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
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
 const sizes=[[1280,720],[1024,576],[768,432],[640,360],[612,345],[555,335],[390,740],[320,640],[1280,720]]
 async function audit(where){
   for(const [width,height] of sizes){
     await p.setViewportSize({width,height});await advance(p,0)
     const result=await p.evaluate(()=>{
       const box=document.querySelector('#vow').getBoundingClientRect()
       const rect=b=>b.getBoundingClientRect()
       const controls=[...document.querySelectorAll('#attention,#home,#pause,#atlas,#vow button,#mealTrail button')].filter(x=>!!x.getClientRects().length)
       const missed=controls.filter(x=>{const r=rect(x);return !x.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5))}).map(x=>x.id||x.innerText)
       return {missed,box:[box.left,box.top,box.right,box.bottom],in:box.width>0&&box.x>=0&&box.y>=0&&box.right<=innerWidth&&box.bottom<=innerHeight}
     })
     ;(log.sizes??=[]).push({...result,where,width,height})
     if([320,390,612,640,1280].includes(width))await shot(where+'-'+width)
     check(result.in&&result.missed.length===0,'All controls '+where+' '+width+' '+result.missed)
   }
 }
 await audit('close')
 await stepView(102)
 check(await p.isVisible('#vow')&&!await p.isVisible('#home'),'Reply remains after the camera returns')
 await p.waitForTimeout(300);await audit('table')
 await p.keyboard.press('g');await step(2)
 check(await p.isVisible('#wishPath'),'Keyboard action starts after return')
 await p.keyboard.press('Escape');await step(1)
 check(!(await p.isVisible('#wishPath'))&&!(await snap(p)).paused,'Escape cancels star')
 await entry('repeat')
 await p.click('#pause');await advance(p,0)
 check(!await p.isVisible('#vow')&&(await snap(p)).paused,'No reply over pause')
 await p.click('#resume');await p.keyboard.press('Home');await stepView(70)
 check(!await p.isVisible('#wishPath')&&!await p.isVisible('#vow'),'Never resume an old hint')
 await entry('fresh')
 await p.click('#vow [data-kind=cup]');await p.keyboard.press('Escape');await stepView(65)
 check(!await p.isVisible('#wishPath')&&!(await snap(p)).paused,'Cancel even during travel')
 await entry('fourth')
 await p.click('#vow [data-kind=cup]');await stepView(40)
 await ring('cup');await land('cup')
 await p.keyboard.down('Space')
 for(let i=0;i<65&&!(await p.innerText('#bowls')).includes('松开');i++)await step(1)
 await shot('release')
 check((await p.innerText('#bowls')).includes('松开')&&(await cursor()).label.includes('松开'),'Star and reserve agree during pour')
 await p.keyboard.up('Space');await step(8)
 const first=await shot('ready')
 check(await p.locator('#bowls .full').count()===2,'Enough after stopping promptly at the first cue')
 check(first.water.capLeft<80000&&first.water.capLeft>=64000,'No need to fill the cap completely')
 await letGo(p,true);await step(10)
 await wait(s=>s.night.invited>=0,5900,40)
 await shot('harvest')
 check((await state()).runtime.farm.independent,'Real harvest follows early release')
 check(!log.errors.length,'No errors');log.complete=true
}catch(e){log.failure=e.stack.slice(0,430);console.error(log.failure);await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

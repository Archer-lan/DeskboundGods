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
const id=hash(file),out=join(dir,'Production/Thimble/halo',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const name=process.argv[3]||'farm',farm=name.startsWith('farm'),small=name.includes('small'),key=farm?'granary':'station'
const p=await browser.newPage({offline:true,reducedMotion:small?'reduce':'no-preference',viewport:small?{width:640,height:360}:{width:1280,height:720}})
p.setDefaultTimeout(20000)
const log={sha256:id,name,script:hash('halo.mjs'),shots:{},samples:[],checks:[],errors:[],complete:false}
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
const follow=async tool=>{
 await step(28);const obj=await cursor()
 await moveto(p,obj);await p.mouse.down();await step(6)
 const dest=await cursor()
 await moveto(p,dest,12);await step(12)
 await shot(tool+'-drop');log.targets??=[];log.targets.push({tool,obj,dest})
 console.log('point',tool,obj,dest)
}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:22000})
 await p.click('#whole');await step(260)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
 await wait(s=>s.eaten===6&&s.prayer===2,1600,7)
 await step(48)
 await aim(p,road);await step(18)
 await pour(p,{x:-12.5,z:.5},55);await step(356)
 await shot('dark')
 check((await state()).runtime.farm.wait==='缺光','Field lacks light')
 await p.click('#mealTrail .news');await p.click('[data-choice="field"]')
 await p.click('.how');await shot('ask')
 check((await p.innerText('#mealLetter')).includes('两块田之间'),'Letter tells player to shine between the fields')
 await p.click('#mealLetter .point');await follow('light')
 await letGo(p);await step(310)
 const a=await shot('after')
 log.atEnd={lamp:a.light,wait:a.runtime.farm.wait,water:a.water.plots.map(x=>x.water),level:a.water.capLeft}
 console.log(log.atEnd)
 check(a.light.x<0&&a.runtime.farm.wait!=='缺光','Following the visible ring relieves the field')
 await wait(s=>s.night.invited>=0,5900,40)
 await shot('invited')
 check(!log.errors.length,'No errors');log.complete=true
}catch(e){log.failure=e.stack.slice(0,430);console.error(log.failure);await shot('failed').catch(()=>{});process.exitCode=1}
finally{save();await browser.close()}

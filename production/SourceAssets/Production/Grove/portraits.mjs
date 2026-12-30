import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Grove'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'portraits',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('portraits.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.setDefaultTimeout(6200)
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const check=(expr,key)=>{assert.ok(expr,key);log.checks.push(key)}
const move=async id=>{
 const b=p.locator('[data-villager="'+id+'"]')
 await b.hover()
 await p.waitForTimeout(202)
}
const frame=async id=>{
 const file=id+'.jpg',path=join(folder,file)
 await p.screenshot({path,quality:93})
 log.shots[file]=sha(path)
}
const pause=async()=>{await p.click('#pause');await p.waitForTimeout(382)}
const look=async label=>{
 const v=await p.evaluate(()=>{
   const q=s=>document.querySelector(s)
   const el=q('#people button[data-open]')
   const portrait=q('#miniScene svg'),title=q('#whoNow'),line=q('#voiceNow')
   const rec=e=>{const {x,y,width:w,height:h}=e.getBoundingClientRect();return {x,y,w,h}}
   return {tick:__desk.snapshot().s.tick,id:el?.dataset.villager,text:title.textContent,line:line.textContent,place:q('#whereNow').textContent,active:document.activeElement.id,
      all:[...q('#people').children].map(rec),image:portrait&&rec(portrait),heading:rec(title),caption:rec(line),
      box:rec(q('#note')),side:rec(q('#leaf')),scroll:q('#note').scrollTop,sw:q('#note').scrollWidth,cw:q('#note').clientWidth,
      job:el&&__desk.snapshot().s.people[el.dataset.villager].motion}
 })
 log.samples[label]=v
 return v
}
const card=async label=>{
 const v=await look(label)
 console.log(label,v.id,v.place,v.text,v.line,v.job,v.heading.h,v.caption.h)
 await frame(label)
 check(v.place&&v.image?.w>90&&v.heading.h>8&&v.caption.h>9,label+' drawn')
 check(v.image.y+v.image.h<=v.heading.y+1&&v.caption.y+v.caption.h<=v.all[0].y-2,label+' separation')
 check(v.sw<=v.cw+1&&v.caption.x>=v.side.x&&v.caption.x+v.caption.w<=v.side.x+v.side.w+1,label+' contained')
 return v
}
log.checks=[];log.samples={}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:35000});await step(268)
 await pause()
 const before=await look('start')
 await frame('start')
 const ids=await p.locator('#people button').evaluateAll(b=>b.map(q=>q.dataset.villager))
 check(ids.length===6,'all six')
 for(const id of ids){
   await move(id)
   const v=await card(id)
   check(v.id===id&&v.tick===before.tick,id+' paused')
   check(v.all.every((r,j)=>Math.abs(r.x-before.all[j].x)<.8&&Math.abs(r.w-before.all[j].w)<.8),id+' stable')
 }
 await p.mouse.move(12,420);await p.waitForTimeout(210)
 check(!(await look('clear')).id&&!await p.isVisible('#miniScene'),'invitation restored')
 await p.keyboard.press('ArrowRight');await p.waitForTimeout(180)
 check((await look('key')).id===ids[0],'first by key')
 await p.keyboard.press('ArrowLeft')
 const last=await look('last')
 check(last.id===ids.at(-1),'wrap')
 await p.keyboard.press('Enter');await step(36)
 check((await snap(p)).camera.follow===last.id,'enter to follow')
 await p.keyboard.press('Home');await step(48)
 await farming(p)
 for(const [t,m] of [[3290,'sow'],[3542,'bowl'],[3590,'scoop'],[3650,'water'],[3738,'pour']]){
   const a=await tickTo(p,t)
   const id=a.runtime.farm.carrier
   await pause();await move(id)
   const v=await card(m)
   check(v.job===m&&v.tick===t,m+' time')
   check(await p.evaluate(()=>document.querySelector('#miniScene').innerHTML.includes('#42b9be'))===(a.water.bowl>0),m+' fill')
   if(m!=='pour'){await p.mouse.move(25,333);await p.click('#resume')}
 }
 for(const [width,height] of [[760,915],[640,360],[390,744],[320,625]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(215)
   await move('braids')
   const v=await card('size'+width)
   check(v.caption.y+v.caption.h<height&&v.image.y>=0,width+' visible')
 }
 await p.setViewportSize({width:1280,height:720})
 await p.mouse.move(45,389)
 await p.click('#turnPages');await p.keyboard.press('End')
 check((await p.innerText('#historyTitle'))==='一本小小的书','history retains keys')
 await p.keyboard.press('Escape');await p.click('#resume')
 await tap(p,'switch');await step(60)
 await pause();await move('bun')
 await card('dusk')
 check(!(await snap(p)).s.on,'dark')
 await p.goto('about:blank')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:35000})
 await bridge(p)
 await tickTo(p,2400);await aim(p,road)
 for(const [tick,tag] of [[2545,'cross'],[2775,'loading'],[3110,'cargo'],[3314,'home']]){
   await tickTo(p,tick)
   await pause();await move('driver')
   const a=await card(tag)
   if(tag==='cross'||tag==='cargo')check(a.place==='铅笔桥上',tag+' on bridge')
   check((await p.locator('#miniScene svg').evaluate(e=>getComputedStyle(e).animationName))==='none',tag+' calm')
   await p.mouse.move(12,304);await p.click('#resume')
 }
 await tickTo(p,4200);await aim(p,field)
 await tickTo(p,7580);await tap(p,'switch');await tickTo(p,8600)
 await pause()
 for(const id of ids){
   await move(id)
   const v=await look('night-'+id)
   if(id==='child')await frame('supper')
   await frame('night-'+id)
   check(v.tick===8600&&v.place&&v.id===id,id+' at night')
 }
 check(new Set(ids.map(id=>log.samples['night-'+id].line)).size===6,'distinct supper')
 check(log.errors.length===0,'clean')
 log.complete=true
}finally{
 writeFileSync(join(folder,'portraits.json'),JSON.stringify(log))
 await b.close()
}
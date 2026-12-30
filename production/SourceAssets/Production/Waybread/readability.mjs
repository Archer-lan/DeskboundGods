import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Waybread')
const file=resolve(root,'../../神明的桌面-空碟-RC61.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=sha(file),folder=join(root,'readability',id.slice(0,10))
mkdirSync(folder,{recursive:true})
const log={sha256:id,script:sha('readability.mjs'),complete:false,cases:{},shots:{},errors:[]}
const save=()=>writeFileSync(join(folder,'readability.json'),JSON.stringify(log,null,1))
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio','--disable-sync','--disable-background-networking']})
for(const [width,height,calm] of [[1280,720,false],[640,360,true],[390,740,true],[320,640,false],[1920,1080,false]]){
 const name=width+'x'+height
 const p=await browser.newPage({offline:true,viewport:{width,height},reducedMotion:calm?'reduce':'no-preference'})
 const row=log.cases[name]={calm,checks:[],complete:false}
 const check=(ok,test)=>{assert.ok(ok,test);row.checks.push(test)}
 const shot=async key=>{const f=join(folder,name+'-'+key+'.jpg');await p.screenshot({path:f,quality:95});log.shots[name+'-'+key+'.jpg']=sha(f)}
 p.on('pageerror',e=>log.errors.push(e.message.slice(0,140)))
 const ad=n=>p.evaluate(n=>__desk.advance(n),n)
 const snap=()=>p.evaluate(()=>__desk.snapshot().s)
 const at=async id=>p.evaluate(id=>{
  const a=__desk.anchors()[id]
  for(let r=0;r<50;r+=2)for(let k=0;k<12;k++){
    const x=a.x+Math.sin(k*Math.PI/6)*r,y=a.y+Math.cos(k*Math.PI/6)*r
    const hit=__desk.pick(x,y)
    if(hit.target===id&&x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&document.elementFromPoint(x,y)?.id==='desk'&&(id!=='cup'||hit.y<3.4))return [x,y]
  }
  throw Error('No pointer target for '+id)
 },id)
 const point=(x,z,h=0)=>p.evaluate(([x,z,h])=>{const a=__desk.screen({x,z},h);return [a.x,a.y]},[x,z,h])
 const key=async k=>{await p.keyboard.press(k);await ad(2)}
 try{
  p.setDefaultTimeout(5000)
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro'+(width===640?'&low':''))
  await p.waitForSelector('#whole',{timeout:30000})
  await p.click('#whole');await ad(410)
  await p.mouse.click(...await at('cookie'));await ad(1)
  const dish=await point(-1.2,-3.05,.55)
  await p.mouse.move(...dish,{steps:6});await ad(2)
  await p.mouse.click(...dish);await ad(600)
  const n=await snap()
  check(n.prayer===2&&n.eaten===6,'Late seed with full first meal')
  await p.click('#mealTrail .news');await p.click('#mealLetter .how')
  const ui=await p.evaluate(()=>['#mealTrail .news','#mealLetter','#mealLetter .roads','#mealLetter .method','#mealLetter .fold'].map(selector=>{
    const e=document.querySelector(selector),{left,right,top,bottom}=e.getBoundingClientRect()
    return {selector,left,right,top,bottom,scroll:e.scrollWidth-e.clientWidth}
  }))
  row.ui=ui
  await shot('seed')
  check(ui.every(z=>z.left>=0&&z.right<=width+.5&&z.top>=0&&z.bottom<=height&&z.scroll<=2),'Letter fully visible without horizontal clipping')
  await p.click('[data-choice=road]');await p.click('#mealLetter .how')
  check((await p.innerText('#mealLetter')).includes('黄铅笔'),'Can ask for an alternative route')
  await shot('wheel')
  check(JSON.stringify(n)===JSON.stringify(await snap()),'Looking at directions cannot complete a request or alter progress')
  await key('Escape');check(!await p.isVisible('#mealLetter')&&!await p.isVisible('#note'),'Esc closes only the letter')
  if(width===1280||width===640){
    await p.mouse.click(...await at('cup'));await ad(2)
    await p.mouse.move(...await point(-12.5,.5),{steps:10});await ad(2)
    check((await snap()).water.held==='cup'&&!await p.isVisible('#mealTrail'),'Cup held, help off the table')
    await p.keyboard.down('Space');await ad(57);await p.keyboard.up('Space');await ad(7)
    await shot('cap')
    check((await snap()).water.capLeft===80000,'Click and Space fill the cap')
    await p.mouse.click(...await point(-12.5,.5),{button:'right'});await ad(12)
    check(!(await snap()).water.held&&await p.isVisible('#mealTrail'),'Right-click releases cup without losing water')
    await ad(5200)
    check((await snap()).night.invited>=0,'One full bottle cap carries village to invitation')
  }
  row.complete=true
 }catch(e){row.failure=e.stack.slice(0,590);await shot('error').catch(()=>{});console.log(name,row.failure)}
 finally{save();console.log(name,row.complete,row.checks.length);await p.close()}
}
await browser.close()
log.complete=!log.errors.length&&Object.values(log.cases).every(row=>row.complete)
save();assert.ok(log.complete)

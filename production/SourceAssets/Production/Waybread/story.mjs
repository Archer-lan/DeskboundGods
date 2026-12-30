import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {snap,advance,anchors,project,moveto} from '../../../Game/Prayer/tests/browser.mjs'
import {bridge,aim,letGo,drag,field,road} from '../../../Game/Prayer/tests/play.mjs'
import {tap,pour,clickGift} from '../../../Game/Prayer/tests/meal.mjs'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const tag=process.argv[2]||'RC59', dir=resolve('../../../Builds'),file=tag==='stage'?join(dir,'Production/Waybread/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Waybread/tests',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
async function test(name){
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
 const log={sha256:id,script:hash('story.mjs'),name,checks:[],samples:[],errors:[],shots:{},complete:false}
 const save=()=>writeFileSync(join(out,name+'.json'),JSON.stringify(log,null,1))
 const check=(ok,msg)=>{assert.ok(ok,msg);log.checks.push(msg)}
 p.on('pageerror',e=>{if(log.errors.length<5)log.errors.push(e.stack.slice(0,470))})
 p.on('console',m=>{if(m.type()==='error'&&log.errors.length<5)log.errors.push(m.text().slice(0,160))})
 const step=async n=>{if(n)assert.ok(await advance(p,n))}
 const shot=async k=>{const n=name+'-'+k+'.jpg';await p.screenshot({path:join(out,n),quality:94});log.shots[n]=hash(join(out,n))}
 const read=async (k,n=0,pic=false)=>{
  await step(n)
  const {s,camera:c}=await snap(p),f=s.runtime.farm,r=s.runtime
  const visible=await p.evaluate(()=>['attention','chapterNote','wishStory','home','fieldNote'].map(id=>{
    const e=document.getElementById(id);return e?.getClientRects().length?e.innerText.trim():''}))
  const q={k,t:s.tick,p:s.prayer,helper:s.life.helper,motion:s.people[s.life.helper]?.motion,seen:visible,zoom:c.zoom,wait:s.wait,food:s.eaten,stock:s.stock,bridge:s.bridge.cart,farm:[f.phase,f.wait,f.stuck,f.independent,f.harvested],water:[s.water.capLeft,s.water.bowl,s.water.cupLeft],plots:s.water.plots.map(v=>[v.water,v.growth,v.planted]),road:[r.phase,s.cart.trip,s.cart.food,s.lamps.length,r.cartIndependent,r.unlit],invited:s.night.invited,taken:s.night.taken}
  if(pic)await shot(k)
  log.samples.push(q);save()
  console.log(name,k,s.tick,'wish',s.prayer,s.life.helper,s.wait,f.wait,'zoom',c.zoom.toFixed(2),visible.slice(0,2).join(' / '),log.errors[0]??'')
  return s
 }
 const wait=async(fn,limit=2000,stride=10)=>{
  for(let i=0;i<limit;i+=stride){const {s}=await snap(p);if(fn(s))return s;await step(stride)}
  await read('timeout',0,true);throw Error('timeout '+fn)
 }
 const listen=async k=>{
  await p.click('#attention',{timeout:2500})
  for(let i=1;i<=95;i++){
   await step(2)
   if([17,49,95].includes(i))await read(k+'-'+i,0,true)
  }
 }
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
  await p.waitForSelector('#begin',{timeout:25000})
  await p.click('#begin');for(let j=0;j<130;j++)await step(2)
  await read('intro')
  const dish={x:-1.2,z:-3.05}
  let preview=await drag(p,'cookie',dish,.427);check(preview.valid,'A piece can land on the dish');await letGo(p)
  await wait(s=>s.eaten===6,800,4)
  await read('fed',1)
  await wait(s=>s.prayer>1,680,2)
  await read('seed',42,true)
  await listen('seed')
  if(name==='story'){
    await read('wait-wheel',236,true)
    await listen('wheel')
    await read('still',1120)
    await bridge(p)
    await read('bridge',130,true)
    await aim(p,road)
    await read('light',120)
    await read('cart',2350,true)
    await read('later',4500,true)
  }else if(name==='garden'){
    await pour(p,{x:-4,z:.5},44)
    await read('wet',90,true)
    await read('sprout',840,true)
    await read('first',1120,true)
    await read('dry',2200)
    await pour(p,{x:-12.5,z:.5},55)
    await read('refill',90,true)
    await read('second',4300,true)
    await read('later',2400)
  }else if(name==='both'){
    await pour(p,{x:-4,z:.5},12)
    await read('little',94,true)
    await bridge(p);await read('bridge',160,true)
    await aim(p,road);await read('light',135,true)
    await read('later',6200,true)
  }
  const {s}=await snap(p);log.events=s.log.map(e=>[e.step,e.kind,e.prayer??''])
  check(!log.errors.length,'No page errors')
  log.complete=true
 }catch(e){log.failure=e.stack.slice(0,780);console.log('FAIL',log.failure,log.errors);await shot('failure').catch(()=>{});process.exitCode=1}
 finally{save();await p.close()}
}
try{for(const k of process.argv.slice(3).length?process.argv.slice(3):['story','garden','both'])await test(k)}finally{await browser.close()}

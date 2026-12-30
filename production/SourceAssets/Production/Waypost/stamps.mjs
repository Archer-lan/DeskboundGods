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
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='lens'?join(dir,'Production/Waypost/trial.html'):tag==='stage'?join(dir,'Production/Waypost/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Waypost/stamps',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
async function test(name){
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
 const log={sha256:id,script:hash('stamps.mjs'),name,checks:[],samples:[],errors:[],shots:{},complete:false}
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
  await p.click('#whole');await step(410)
  const dish={x:-1.2,z:-3.05}
  check((await drag(p,'cookie',dish,.427)).valid,'Place cookie');await letGo(p)
  await wait(s=>s.eaten===6&&s.prayer===2,1400,20)
  await step(90)
  const path=name.startsWith('road')?'road':'field'
  if(path==='road'){
    await bridge(p);await step(120)
    await aim(p,road)
    await wait(s=>s.runtime.signal>=0,2000,10)
    await step(180)
    check(!await p.isVisible('#waypost'),'No timer before lantern handoff')
    await aim(p,field);await step(57)
  }else{
    await pour(p,{x:-12.5,z:.5},55);await step(40)
  }
  const sample=async (label)=>{
    const frame=await p.evaluate(()=>{
      const box=b=>[b.left,b.top,b.right,b.bottom].map(Math.round)
      const a=document.getElementById('waypost'),b=document.getElementById('paceChoice')
      const rect=a.getBoundingClientRect(),target=b.getBoundingClientRect()
      const visible=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'
      const clash=Array.from(document.querySelectorAll('button')).filter(e=>{
        if(!visible(e)||a.contains(e))return false
        const r=e.getBoundingClientRect()
        return Math.min(rect.right,r.right)>Math.max(rect.left,r.left)+1&&Math.min(rect.bottom,r.bottom)>Math.max(rect.top,r.top)+1
      }).map(e=>[e.id||e.className,box(e.getBoundingClientRect())])
      const s=__desk.snapshot().s
      return {view:[innerWidth,innerHeight],label:a.innerText,kind:a.dataset.path,stage:a.dataset.stage,wait:b.innerText,
        tick:s.tick,wet:s.water.plots.map(q=>[q.water,q.growth]),show:visible(a),active:visible(b),block:clash,
        lamps:s.lamps.length,trip:s.cart.trip,local:s.runtime.cartIndependent,station:s.runtime.town.builder,
        unlit:s.runtime.unlit,phase:s.runtime.phase,job:document.querySelector('#sundial span').innerText,
        box:box(rect),hit:!visible(b)||b.contains(document.elementFromPoint(target.x+target.width/2,target.y+target.height/2))}
    })
    log.samples.push({point:label,...frame});save()
    console.log(name,label,frame.tick,frame.job,frame.phase,frame.stage,frame.active,frame.block)
    return frame
  }
  const checkSize=(x)=>check(x.show&&x.hit&&x.box[0]>=0&&x.box[1]>=0&&x.box[2]<=x.view[0]&&x.box[3]<=x.view[1]&&!x.block.length,'fits '+x.view.join('×'))
  await sample('begin')
  if(path==='field')await wait(s=>s.water.plots.some(q=>q.growth>30),1800,10)
  await step(35)
  const start=await sample('approach')
  await shot('first')
  for(const [width,height] of [[1920,1080],[1041,540],[940,760],[900,540],[800,450],[640,360],[580,350],[520,340],[390,740],[320,640],[1280,720]]){
    await p.setViewportSize({width,height})
    await step(3)
    const v=await sample('size')
    if([1920,640,320].includes(width))await shot('size-'+width)
    checkSize(v)
  }
  check(start.active,'Automatic offer follows settled water or the returned lamp')
  await p.locator('#paceChoice').focus()
  await p.keyboard.press('Enter')
  await step(20)
  const keep=await sample('wait')
  check(!keep.active&&keep.show&&await p.locator('#sundial').getAttribute('aria-pressed')==='false','Keyboard decline at normal speed')
  await p.click('#sundial');await step(4)
  check(await p.locator('#sundial').getAttribute('aria-pressed')==='true','Manual speed remains available')
  await p.click('#sundial')
  if(path==='road'){await wait(s=>s.lamps.length===3,1000,10);await step(20)}
  if(path==='field'){
    await wait(s=>s.water.plots.some(q=>q.growth>=1150),2200,10)
    for(let i=0;i<14;i++){
      const v=(await snap(p)).s, label=await p.innerText('#mealTrail .news')
      check(v.prayer!==3&&!/添一点水|一盖水/.test(label)&&!await p.isVisible('#littleLetter'),'No extra bowl while first plot ripens '+i)
      check(await p.isVisible('#waypost'),'Work remains visible '+i)
      if(i===5)await shot('ripe')
      await step(18)
    }
  }
  checkSize(await sample('transport'))
  await shot('transport')
  await wait(s=>s.runtime.town.builder,4400,25)
  await step(37)
  const building=await sample('building')
  await shot('building')
  checkSize(building)
  check(building.stage==='2'&&!building.active,'Keep normal speed through building')
  await wait(s=>s.night.invited>=0,2500,20);await step(6)
  check(!(await sample('invite')).show,'Gone at invitation')
  check(!log.errors.length,'No errors')
  log.complete=true
 }catch(e){log.failure=e.stack.slice(0,780);console.log('FAIL',log.failure,log.errors);await shot('failure').catch(()=>{});process.exitCode=1}
 finally{save();await p.close()}
}
try{for(const k of process.argv.slice(3).length?process.argv.slice(3):['road','field'])await test(k)}finally{await browser.close()}

import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const old=process.argv.includes('--old')
const base=resolve('../../../Builds/Production/FirstBell')
const file=resolve(base,old?'../Graphite/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=sha(file),folder=join(base,'temper',id.slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync','--no-first-run']})
const html=readFileSync(file),prefix=html.indexOf('window.__artReady='),sound=html.indexOf('<script id="cues"'),end=html.lastIndexOf('window.saveFolioPNG=')
const models=[],pattern=Buffer.from('<script type="application/json">')
for(let i=html.indexOf(pattern);i>=0;i=html.indexOf(pattern,i+1))models.push(i)
const cuts={header:html.indexOf('</script>')+34,early:prefix+50000,basket:models[0]+20144,props:models[2]+102400,cues:sound+25600,folio:end+133,webgl:html.length,stuck:prefix+77200,late:sound+255062}
cuts.damaged=html.length;cuts.wounded=html.length;cuts.restart=cuts.stuck;cuts.healthy=html.length
let request=0,hold
const server=createServer((req,res)=>{
 const key=req.url.slice(1)
 if(!Object.hasOwn(cuts,key)){res.writeHead(404).end();return}
 const first=++request===1
 const stall=first&&['stuck','late','restart'].includes(key)
 const cut=first?cuts[key]:html.length
 res.writeHead(200,{'Cache-Control':'no-store','Content-Type':'text/html; charset=utf-8','Content-Length':stall?html.length:cut})
 if(stall){res.write(html.subarray(0,cut));hold=()=>res.end(html.subarray(cut))}
 else if(first&&['damaged','wounded'].includes(key)){
    const bad=Buffer.from(html),pos=(key==='damaged'?sound:models[1])+151113
    bad[pos]=bad[pos]===65?66:65
    res.end(bad)
 }else res.end(html.subarray(0,cut))
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/'
const log={sha256:id,script:sha('temper.mjs'),browser:b.version(),cases:{},shots:{},errors:[],complete:false}
const save=()=>writeFileSync(join(folder,'temper.json'),JSON.stringify(log,null,2))
async function run(key){
 request=0;hold=null
 const r=log.cases[key]={cut:cuts[key],errors:[],checks:[]}
 const p=await b.newPage({viewport:{width:960,height:540},reducedMotion:key==='stuck'?'reduce':'no-preference'})
 p.on('pageerror',e=>r.errors.push(e.message.slice(0,130)))
 p.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('data:')&&!req.url().startsWith('blob:'+url))log.errors.push(req.url().slice(0,120))})
 if(key==='webgl')await p.addInitScript(()=>{if(sessionStorage.getItem('retry'))return;sessionStorage.setItem('retry','yes');const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(id,...a){return id==='webgl2'?null:get.call(this,id,...a)}})
 const photo=async name=>{const jpg=key+'-'+name+'.jpg',dest=join(folder,jpg);const c=await p.context().newCDPSession(p);try{writeFileSync(dest,Buffer.from((await c.send('Page.captureScreenshot',{format:'jpeg',quality:92})).data,'base64'))}finally{await c.detach()};log.shots[jpg]=sha(dest)}
 const state=()=>p.evaluate(()=>{
  const all=q=>[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length)
  return {message:document.querySelector('#boot')?.innerText?.trim().slice(0,178),action:all('#boot button').map(e=>e.id),ready:!!performance.getEntriesByName('desk-ready').length,loading:document.readyState,begin:all('#whole').length,phase:document.querySelector('#boot')?.dataset.phase,stage:document.querySelector('#boot')?.dataset.step,lit:all('#boot .ribbon i.lit').length,started:!!performance.getEntriesByName('desk-start').length,menu:!!document.querySelector('#note')?.open,mute:document.querySelector('#titleAudio')?.getAttribute('aria-pressed'),focus:document.activeElement.id}
 })
 try{
  await p.goto(url+key,{waitUntil:'commit',timeout:12000})
  if(key!=='header'||!old)await p.waitForFunction(()=>!!document.getElementById('boot'))
  const verify=(condition,name)=>{assert.ok(condition,key+' '+name);r.checks.push(name)}
  const until=(fn,time=14000)=>p.waitForFunction(fn,null,{timeout:time,polling:60})
  const frozen=['stuck','late','restart'].includes(key)
  const live=key==='healthy'
  if(!old&&!frozen&&!live)await until(()=>document.getElementById('retry'))
  if(frozen){
    await p.waitForTimeout(970)
    await photo('before')
    for(const k of ['Home','Enter','Space','e','Escape','v'])await p.keyboard.press(k)
    await p.mouse.click(205,398)
    if(!old)await until(()=>!document.getElementById('bellWait')?.hidden)
    else await p.waitForTimeout(4490)
  }else await p.waitForTimeout(old||live?2000:160)
  r.screen=await state()
  console.log(key,r.screen.ready,r.screen.action,r.screen.message?.replaceAll('\n',' ').slice(0,56),r.errors)
  await photo('screen')
  if(old){if(hold)hold();r.pass=true;return}
  if(!live){
    verify(!r.screen.begin&&!r.screen.started&&!r.screen.ready&&!r.screen.menu,'partial page cannot start')
    verify(r.screen.action.join()===(frozen?'bellRetry':'retry'),'single recovery action')
    const expected=key==='webgl'?'WebGL 2':frozen?'自动继续':'不完整'
    verify(r.screen.message.includes(expected),'matching message')
    const windows=key==='restart'||key==='early'||key==='webgl'?[[320,320],[640,360],[390,740],[1280,720]]:[[960,540]]
    for(const [width,height] of windows){
      await p.setViewportSize({width,height})
      await p.waitForTimeout(121)
      const box=await p.evaluate(()=>{
        const b=document.getElementById('boot'),el=[...b.querySelectorAll('button')].find(a=>a.getClientRects().length>0)
        const {x,y,width:w,height:h}=el.getBoundingClientRect()
        return {x,y,w,h,hit:el===document.elementFromPoint(x+w/2,y+h/2)}
      })
      verify(box.hit&&box.y>=0&&box.y+box.h<=height&&box.x>=0&&box.x+box.w<=width,'retry fits '+width)
      if([320,1280,390].includes(width))await photo(width)
    }
    await p.setViewportSize({width:960,height:540})
    if(frozen&&key!=='restart'){
      hold()
    }else{
      const nav=p.waitForEvent('framenavigated',{timeout:12000})
      const btn=await p.evaluate(()=>{const r=document.querySelector('#retry,#bellRetry').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})
      await p.mouse.click(...btn)
      await nav
    }
  }
  await until(()=>!!performance.getEntriesByName('desk-ready').length)
  r.completed=await state()
  verify(!!r.completed.begin&&!r.completed.started&&!r.completed.menu,'title waits for player')
  verify(request===(live||frozen&&key!=='restart'?1:2),'same response resumes or exactly one retry')
  verify(await p.evaluate(()=>!window.__desk&&!window.firstBell&&typeof window.saveFolioPNG==='function'&&Object.keys(JSON.parse(document.getElementById('cues').textContent)).length===15),'complete ordinary entry')
  await p.click('#whole',{timeout:6600})
  await until(()=>!!performance.getEntriesByName('desk-start').length)
  await p.waitForTimeout(191)
  await p.mouse.move(847,125);await p.mouse.down();await p.mouse.move(708,199,{steps:5})
  await until(()=>!!performance.getEntriesByName('cookie-presented').length)
  await p.keyboard.press('Escape');await p.mouse.up()
  verify(await p.evaluate(()=>!document.getElementById('note').open&&!document.getElementById('desk').hasAttribute('data-drag')),'first reach and cancel')
  if(key==='healthy')await photo('desk')
  verify(!r.errors.length,'no page errors')
  r.pass=true
 }finally{await p.close();save()}
}
try{for(const k of Object.keys(cuts)){if(process.argv.includes('--case')&&!process.argv.includes(k))continue;await run(k)}log.complete=Object.keys(log.cases).length===Object.keys(cuts).length&&!log.errors.length&&Object.values(log.cases).every(q=>q.pass);if(!log.complete&&!process.argv.includes('--case'))process.exitCode=1}finally{save();server.close();await b.close()}

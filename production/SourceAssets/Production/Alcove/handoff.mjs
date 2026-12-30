import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Alcove'),file=join(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'handoff',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio']})
const turns=JSON.parse(readFileSync('tour.json','utf8'))
const log={sha256:sha(file),script:sha('handoff.mjs'),complete:false,shots:{},cases:{},errors:[]}
const save=()=>writeFileSync(join(folder,'handoff.json'),JSON.stringify(log,null,2))
process.env.GRAYBOX_RESULTS=folder
const {bridge}=await import('../../../Game/Prayer/tests/play.mjs')
try{
 for(const mode of ['mid','key','wish','calm']){
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:mode==='calm'?'reduce':'no-preference'})
  const r=log.cases[mode]={checks:[]}
  const check=(ok,text)=>{assert.ok(ok,mode+' '+text);r.checks.push(text);console.log(mode,text)}
  p.on('pageerror',e=>log.errors.push(e.message))
  const read=()=>p.evaluate(()=>{let q=__desk.snapshot();return {zoom:q.camera.zoom,yaw:q.camera.yaw,follow:q.camera.follow,tick:q.s.tick,bridge:q.s.bridge.cart,bow:__desk.prayer().bow,inputs:q.inputs.length,focus:document.body.dataset.shelf||null}})
  const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
  const shot=async name=>{let k=mode+'-'+name+'.jpg';await p.screenshot({path:join(folder,k),quality:92});log.shots[k]=sha(join(folder,k))}
  try{
    p.setDefaultTimeout(6000)
    await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
    await p.click('#whole',{timeout:19000});await step(330)
    const orig=await read()
    await p.keyboard.press('v');await step(68)
    await p.click('#shelfWalk');await step(36)
    await p.click('#shelfPrev');await step(43)
    await p.click('#shelfPrev');await step(mode==='mid'?9:44)
    r.start=await read()
    check(r.start.focus===(mode==='mid'?'moving':'view'),'camera engaged')
    check(!r.start.bridge&&r.start.inputs===orig.inputs,'no inputs in tour')
    if(mode==='wish'){
       await p.click('#attention')
       let peak=0
       for(let i=0;i<125;i++){
          await step(2)
          const f=await read()
          if(f.bow>.88&&!r.bow){r.bow=f;await shot('wish')}
          peak=Math.max(f.bow,peak)
       }
       check(peak>.88&&r.bow&&!r.bow.focus,'child bows in own shot')
    }else if(mode==='key')await p.keyboard.press('Home')
    else await p.click('#home')
    await step(80)
    r.home=await read()
    await shot('home')
    check(Math.abs(r.home.yaw)<.01&&Math.abs(r.home.zoom-orig.zoom)<.01&&!r.home.focus&&!await p.isVisible('#shelfNav')&&!await p.isVisible('#shelfWalk'),'returns to exact table framing')
    check(!await p.isVisible('#note[open]')&&!r.home.follow&&!r.home.bridge,'desk controls available')
    const visibility=await p.evaluate(()=>getComputedStyle(document.getElementById('chapterNote')).visibility)
    r.visibility=visibility;check(visibility==='visible','tutorial style visible after leaving')
    await bridge(p)
    await p.mouse.move(77,235);await step(20)
    r.end=await read();await shot('bridge')
    check(r.end.bridge&&r.end.inputs>orig.inputs,'pencil rotated eight wheel steps and placed')
    r.pass=true;save()
  }catch(e){await shot('failed');console.log(await read());throw e}finally{await p.close()}
 }
 assert.deepEqual(log.errors,[]);log.complete=true
}finally{save();await b.close()}
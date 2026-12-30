import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Threshold')
const file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=sha(file).slice(0,10),folder=join(root,'boundary',id)
mkdirSync(folder,{recursive:true})
const log={sha256:sha(file),script:sha("boundary.mjs"),checks:[],shots:{},errors:[],complete:false}
const save=()=>writeFileSync(join(folder,'boundary.json'),JSON.stringify(log,null,2))
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync']})
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.setDefaultTimeout(12000)
p.on('pageerror',e=>log.errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
const shot=async name=>{const path=join(folder,name+'.jpg');await p.screenshot({path,quality:93});log.shots[name+'.jpg']=sha(path)}
const wait=n=>p.waitForTimeout(n)
const space=async()=>p.evaluate(()=>({act:document.body.dataset.shelf||'',name:document.querySelector('#cabinetBack')?.innerText,ready:!!document.getElementById('atlas')?.offsetWidth,nav:!!document.getElementById('shelfNav')?.offsetWidth,home:!!document.getElementById('home')?.offsetWidth,paused:!!document.querySelector('#note[open]'),late:performance.now()-(performance.getEntriesByName('desk-start')[0]?.startTime||0),lab:!!window.__desk,down:window.observed}))
const check=async (key,fn)=>{
 const s=await space(),pass=!!fn(s)
 log.checks.push({key,s,pass})
 console.log(key,pass,s.name,s.act);save()
 assert.ok(pass,key+' '+JSON.stringify(s))
}
const expected=JSON.parse(readFileSync('tour.json'))[1][0]
// Guard only a direct repeat. Persist only the optional tour. No game hooks.
const second=async(dx=0,ms=110)=>{
 await p.waitForSelector('#whole',{timeout:30000})
 await p.locator('#whole').hover({timeout:25000})
 await wait(320)
 const a=await p.locator('#whole').boundingBox()
 const x=a.x+a.width/2,y=a.y+a.height/2
 await p.mouse.move(x,y);await wait(180);await p.mouse.click(x,y);await wait(ms);await p.mouse.click(x+dx,y)
 await wait(250)
}
const fresh=async()=>{await p.evaluate(()=>window.name='fresh');await p.reload()}
const reach=async()=>{
 await p.keyboard.press('Home');await wait(1650)
 await p.keyboard.press('v');await p.waitForSelector('#shelfWalk');await wait(1150)
 await p.click('#shelfWalk');await p.waitForSelector('#shelfNext');await wait(1000)
}
const pause=async()=>{await p.click('#pause');await p.waitForSelector('#note[open]');await wait(300)}
const restore=async()=>{await p.reload();await p.waitForSelector('#resume',{timeout:30000});await p.click('#resume');await wait(1000)}
const data=()=>p.evaluate(()=>Object.entries(sessionStorage).find(([key,value])=>value.includes('"alcove":{')))
const expectPress=async(key,pass,inTime)=>{
 const [a,b]=await p.evaluate(()=>window.presses)
 console.log(key,a,b,await space())
 assert.equal(a[0],'whole');assert.equal(b[0],'desk')
 assert.equal(b[1]-a[1]<=310,inTime)
 await check(key,q=>q.down.some(([id])=>id==='desk')===pass&&!q.lab)
}
try{
 await p.addInitScript(()=>{
    if(window.name==='fresh'){sessionStorage.clear();window.name=''}
    if(window.name.startsWith('case:')){
       const [key,value]=JSON.parse(window.name.slice(5));window.name=''
       sessionStorage.setItem(key,JSON.stringify(value))
    }
    window.observed=[];window.presses=[]
    addEventListener('pointerdown',e=>window.presses.push([e.target.closest('button')?.id||e.target.id,e.timeStamp]),true)
    document.addEventListener('pointerdown',e=>window.observed.push([e.target.closest('button')?.id||e.target.id,e.timeStamp]),true)
 })
 await p.goto(pathToFileURL(file).href)
 await second()
 await expectPress('same spot repeat on Whole suppressed',false,true)
 await fresh()
 await second(-21)
 await expectPress('quick input elsewhere still reaches the scene',true,true)
 await fresh()
 await second(0,435)
 await expectPress('later input at original point still reaches the scene',true,false)
 await reach()
 await p.keyboard.press('ArrowRight');await wait(165)
 await pause()
 const [key,raw]=await data()
 const snapshot=JSON.parse(raw),item=snapshot.alcove.item
 assert.equal(item,1)
 await p.setViewportSize({width:840,height:850})
 await restore()
 await check('reload while approaching in another aspect',q=>q.nav&&q.name===expected&&!q.paused)
 await p.keyboard.press('Escape');await wait(145)
 await pause()
 assert.equal(JSON.parse((await data())[1]).alcove.back,true)
 await restore()
 await check('reload while leaving returns to room',q=>!q.nav&&!q.act&&q.home&&!q.paused)
 await p.setViewportSize({width:1280,height:720})
 for(const [test,delta] of [['legacy',null],['out-of-range',{item:300}],['untrusted pose',{origin:{focus:{x:120,z:0}}}],['bad ratio',{fit:-1}]]){
   const payload=JSON.parse(raw)
   if(delta)Object.assign(payload.alcove,delta);else delete payload.alcove
   await p.evaluate(pair=>window.name='case:'+JSON.stringify(pair),[key,payload])
   await restore()
   await check(test+' preserves main save',q=>!q.nav&&!q.act&&q.home&&!q.paused)
   await p.keyboard.press('Home');await wait(1400)
   await check(test+' can play',q=>!q.nav&&!q.paused&&q.ready)
 }
 assert.deepEqual(log.errors,[]);log.complete=true
}finally{save();await b.close()}

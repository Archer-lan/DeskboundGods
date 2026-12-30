import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Handrail'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'stamps',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('stamps.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'stamps.json'),JSON.stringify(log,null,2))
async function walk(w,h,kind){
 const id=w+'x'+h+'-'+kind,r=log.cases[id]={checks:[],spots:[]}
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:kind==='calm'?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
 p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url().slice(0,100))})
 const check=(v,k)=>{assert.ok(v,id+' '+k);r.checks.push(k)}
 const shot=async label=>{
   const file=id+'-'+label+'.jpg',dest=join(folder,file)
   await p.screenshot({path:dest,quality:94});log.shots[file]=sha(dest)
 }
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const key=async (k,n=1)=>{await p.keyboard.press(k);if(n)await step(n)}
 const click=async (q,n=1)=>{await p.click(q);if(n)await step(n)}
 const testState=()=>p.evaluate(()=>{
   const el=s=>document.querySelector(s),stars=el('#stitches'),keys=[...document.querySelectorAll('#postmarks button')]
   const marked=keys.filter(k=>k.classList.contains('stitched'))
   const seal=el('#postSeal'),box=seal.getBoundingClientRect()
   return {visited:marked.map(k=>Number(k.getAttribute('aria-keyshortcuts'))),labels:marked.map(k=>k.getAttribute('aria-description')),
     stars:+stars.dataset.stars,dots:stars.querySelectorAll('[data-stitched]').length,
     title:el('#edgeName').textContent,seal:!!box.height,
     rect:[box.left,box.top,box.right,box.bottom],style:getComputedStyle(seal).animationName,
     actions:__desk.snapshot().inputs.length,all:el('#pinKey').classList.contains('stitched')}
 })
 const verify=async (count,label)=>{
   const q=await testState()
   check(q.visited.length===count&&q.stars===count&&q.dots===count&&q.labels.every(s=>s.includes('已看过'))&&q.all===(count===8),label)
   r.spots.push(q)
   return q
 }
 const freeze=async label=>{
   await p.mouse.move(w*.32,h*.72)
   await p.waitForTimeout(400)
   await shot(label)
 }
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(kind==='low'?'&low':''))
  await click('#whole',292)
  if(kind==='night'){await p.mouse.click(846,171);await step(52)}
  const inputs=(await testState()).actions
  await key('v',55);await key('m',3)
  await verify(0,'blank')
  if(kind!=='calm'){
    await key('8',4);await verify(0,'travelling')
    await key('Escape',64);await verify(0,'cancel before arrival')
  }
  await p.locator('#postmarks button').nth(4).click()
  await step(67)
  check((await verify(1,'click')).visited[0]===5,'station mark')
  await key('5',62)
  await verify(1,'second look')
  await key('ArrowRight',69)
  check((await verify(2,'forward')).visited.join(',')==='5,6','next mark')
  await key('Escape',67)
  await key('2',65)
  await key('Escape',69)
  await verify(3,'three stops')
  await freeze('three')
  const marker=p.locator('#postmarks button').nth(4)
  await marker.focus()
  await p.keyboard.press('Tab')
  await p.waitForTimeout(285)
  const ring=r.ring=await p.locator('#postmarks button').nth(5).evaluate(el=>{
     const style=getComputedStyle(el,':before')
     return [el.matches(':focus-visible'),style.clipPath,style.borderTopWidth,parseFloat(style.width),style.backgroundColor,el.getAttribute('aria-label'),el.getAttribute('aria-description')]
  })
  check(ring[0]&&ring[1]==='none'&&ring[2]==='3px'&&ring[3]>=17&&ring[4]==='rgba(0, 0, 0, 0)'&&ring[5]==='6 盛星星的勺子'&&ring[6]==='已看过','separate focus ring and seen status')
  await shot('locator')
  if(kind==='day'){
    await p.click('#pause')
    await p.reload()
    await p.waitForSelector('#resume',{timeout:20000})
    await click('#resume',6)
    await verify(3,'restore after reload')
    if(!await p.isVisible('#postmarks'))await key('m',2)
  }
  for(let [i,k] of ['4','1','7','3','8'].entries()){
    await key(k,70)
    const q=await verify(i+4,'visit '+k)
    check(q.seal===(i===4),'only eight visible '+i)
    if(q.seal){
      check(q.rect[0]>=0&&q.rect[1]>=0&&q.rect[2]<=w&&q.rect[3]<h*.45,'letter fits')
      if(kind==='calm')check(q.style==='none','still letter')
    }
  }
  await freeze('letter')
  await key('Escape',65)
  const end=await verify(8,'all eight')
  check(!end.seal&&end.actions===inputs&&await p.isVisible('#postmarks'),'map again, story unchanged')
  await freeze('all')
  if(kind==='day'){
    await click('#pause',0);await click('#restart',0);await click('#reset',6)
    await verify(0,'new run clears marks')
  }
  r.pass=true
 }catch(e){
  r.failure=e.stack.slice(0,480);console.log(id,r.failure);await shot('failed')
 }finally{write();await p.close()}
}
try{
 for(let cfg of [[1280,720,'day'],[1280,720,'night'],[640,360,'low'],[390,740,'calm'],[320,320,'tiny']])await walk(...cfg)
 assert.deepEqual(log.errors,[])
 console.log(Object.values(log.cases).map(c=>[c.pass,c.checks.length]))
 assert.ok(Object.values(log.cases).every(c=>c.pass))
 log.complete=true
}finally{await b.close();write()}

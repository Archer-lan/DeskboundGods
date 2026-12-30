import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Wayfinder'),file=resolve(root,process.argv.includes('--old')?'../Handrail/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'booklet',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap,clickGift}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('booklet.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'booklet.json'),JSON.stringify(log,null,2))
async function run(mode){
 const r=log.cases[mode]={checks:[],index:{},views:{}}
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:mode==='calm'?'reduce':'no-preference'})
 p.setDefaultTimeout(4800)
 p.on('pageerror',e=>{console.error(e.message);log.errors.push(e.message)})
 p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url())})
 const check=(v,k)=>{assert.ok(v,mode+' '+k);r.checks.push(k)}
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:19000})
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const click=async id=>{await p.click('#'+id)}
 const key=k=>p.keyboard.press(k)
 const shot=async id=>{
   await p.mouse.move(35,307)
   await p.waitForTimeout(230)
   const name=mode+'-'+id+'.jpg',dest=join(folder,name)
   await p.screenshot({path:dest,quality:94});log.shots[name]=sha(dest)
 }
 try{
   await step(295)
   const paused=()=>p.evaluate(()=>{const m=__desk.snapshot();return [m.paused,m.s.tick,m.inputs.length,m.camera.zoom,m.camera.follow]})
   const same=async v=>assert.deepEqual(await paused(),v)
   const visible=id=>p.isVisible('#'+id)
   const study=()=>click('tabStudy')
   const active=id=>p.evaluate(id=>document.activeElement?.id===id,id)
   const readStars=()=>p.evaluate(()=>({label:document.querySelector('#starThread strong').innerText,
      on:Array.from(document.querySelectorAll('#starThread i')).flatMap((n,i)=>n.classList.contains('lit')?[i+1]:[]),
      next:document.querySelector('#starThread small').innerText,
      text:[...document.querySelectorAll('#postmarks button')].map(t=>t.getAttribute('aria-label'))}))
   const marks=async (who,n)=>{
     const u=await readStars()
     r.views[who]=u
     check(u.on.length===n&&u.label.endsWith(n+' / 8'),'count '+who)
     const target=u.text.find((s,i)=>!u.on.includes(i+1))
     check(n===8?u.next.includes('八颗星'):u.next.includes(target.slice(2))&&u.next.includes(target[0]),'tip '+who)
   }
   await click('pause');await click('guide')
   const start=r.start=await paused()
   check(start[0]&&await active('tabProps'),'initial focus')
   const sizes=mode==='day'?[[1280,720],[860,510],[820,510],[640,360],[390,740],[320,320],[1024,465],[821,466],[1366,768]]:[[1280,720],[390,740]]
   for(let [width,height] of sizes){
     const id=width+'x'+height
     await p.setViewportSize({width,height})
     await p.waitForTimeout(120)
     const resized=await paused()
     assert.deepEqual(resized.slice(0,3),start.slice(0,3))
     assert.equal(resized[4],start[4])
     const z=r.index[id]=[]
     for(let [num,k] of ['Props','People','Study'].entries()){
        const which='tab'+k
        if(num)await key('ArrowRight')
        check(await active(which)&&await visible('use'+k),'arrow '+k+' '+id)
        const measure=()=>p.evaluate(()=>{
          const q=id=>document.getElementById(id),c=q('mapCopy'),d=q('note'),box=c.getBoundingClientRect(),l=d.getBoundingClientRect()
          const ctrls=Array.from(q('manual').querySelectorAll('button')).filter(b=>b.offsetHeight).map(b=>b.getBoundingClientRect())
          return {body:[c.scrollWidth-c.clientWidth,c.scrollHeight-c.clientHeight,c.scrollTop],
             fit:d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1&&l.top>=0&&l.bottom<=innerHeight,
             safe:ctrls.every(b=>b.top>=l.top-1&&b.bottom<=l.bottom+1&&b.left>=l.left-1&&b.right<=l.right+1&&(b.right<=box.left+1||b.bottom<=box.top+1||b.top>=box.bottom-1)),
             visible:ctrls.length,closer:q('mapGo').hidden,atBottom:!c.classList.contains('more')}
        })
        const m=await measure()
        z.push(m)
        check(m.fit&&m.safe&&!m.body[0]&&!m.body[2]&&m.visible===(num===2?5:4),'fits '+k+' '+id)
        if([1280,640,320,390].includes(width))await shot(id+'-'+k)
        if(m.body[1]>2){
          for(let j=0;j<8;j++)await key('PageDown')
          await p.waitForTimeout(75)
          const end=await measure()
          check(end.body[1]-end.body[2]<2&&end.atBottom&&end.safe,'scroll fully '+k+' '+id)
        }
     }
     await key('Home');check(await active('tabProps'),'Home '+id)
     await same(resized)
   }
   await key('ArrowLeft');await marks('empty',0)
   await key('Escape')
   check(await visible('menu')&&await active('guide'),'Esc returns focus')
   await p.setViewportSize({width:1280,height:720})
   await click('guide');await key('End')
   await click('mapBack')
   check(await active('guide'),'click returns focus')
   await key('Enter');await study()
   await same(start)
   await click('mapGo');await step(65)
   const high=await paused()
   check(!high[0]&&high[3]>70&&high[2]===start[2],'visit the study')
   await shot('survey')
   await click('pause');await click('guide');await study()
   check(!await visible('mapGo'),'no second zoom')
   await key('Escape');await click('resume')
   await key('m');await step(4)
   check(await visible('postmarks'),'map from guide')
   for(const n of [1,4,6]){
     await key(String(n));await step(71)
   }
   const stop=await paused()
   await click('pause');await click('guide');await study()
   await marks('part',3)
   check(r.views.part.on.join(',')==='1,4,6'&&!await visible('mapGo'),'respects desk visit')
   await shot('three')
   await key('Escape');await click('resume')
   await same(stop)
   for(const n of [3,2,5,8,7]){await key(String(n));await step(71)}
   await click('pause');await click('guide');await study()
   await marks('full',8);await shot('eight')
   await key('Escape');await click('restart');await click('reset');await step(20)
   await click('pause');await click('guide');await study();await marks('reset',0)
   await click('mapBack');await p.click('[data-villager=child]');await step(50)
   check((await paused())[4]==='child','child followed')
   await click('pause');await click('guide');await study()
   check(await visible('mapGo'),'jump from villager')
   await click('mapGo');await step(66)
   check((await paused())[3]>70&&!(await paused())[4]&&!(await paused())[2],'portrait to survey')
   r.pass=true
 }catch(e){r.fail=e.stack.slice(0,550);console.log(r.fail);await shot('failed')}
 finally{console.log(mode,r.checks.length,r.pass);write();await p.close()}
}
try{
 await run('day')
 await run('calm')
 assert.deepEqual(log.errors,[])
 assert.ok(Object.values(log.cases).every(t=>t.pass))
 log.complete=true
}finally{write();await b.close()}

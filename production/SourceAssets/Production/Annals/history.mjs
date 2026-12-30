import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Annals'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'history',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap,clickGift}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('history.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'history.json'),JSON.stringify(log,null,2))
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
 const index=async id=>{
   const keys=await p.locator('#historyList button').evaluateAll(els=>els.map(b=>b.dataset.leaf))
   r.index[id]=keys
   const top=await p.evaluate(()=>{
     const el=document.getElementById('historyList'),b=el.firstElementChild,a=b.getBoundingClientRect(),list=el.getBoundingClientRect()
     return el.scrollTop===0&&b.getAttribute('aria-pressed')==='true'&&a.top>=list.top-.5&&a.bottom<=list.bottom+.5
   })
   assert.ok(top,id+' newest page entirely visible')
   check(new Set(keys).size===keys.length&&keys.at(-1)==='book',id+' unique pages')
   return keys
 }
 const select=async id=>p.click('[data-leaf="'+id+'"]')
 const view=async id=>{
   await click('historyLive');await step(60)
   await shot(id)
   const a=await snap(p)
   r.views[id]=a.camera
   check(!a.paused&&a.camera.zoom<29,id+' live')
 }
 const home=async id=>{
   await step(142)
   check((await snap(p)).camera.zoom>30,id+' returned')
 }
 const pause=async()=>{await click('pause');await p.waitForTimeout(230)}
 const pages=async()=>{await pause();await click('turnPages')}
 const done=async()=>{await key('Escape');check(await p.isVisible('#resume'),'menu');await click('resume')}
 const inspect=async()=>{
   const pt=await p.evaluate(()=>__desk.screen({x:13.478,z:-5.85},1.625))
   await p.mouse.move(pt.x,pt.y)
   await step(5);await p.waitForTimeout(181);await step(1)
   check(await p.isVisible('#edgeTip')&&(await p.innerText('#edgeTip'))==='翻开村庄小史','hover over foldout')
   console.log('hit',pt,await p.locator('#edgeTip').innerText())
   await p.mouse.click(pt.x,pt.y)
   check(await p.isVisible('#memories'),'open by miniature')
 }
 if(mode==='book'||mode==='calm'){
    await step(8)
    await key('v');await step(38)
    await shot('whole')
    await inspect()
    assert.deepEqual(await index('start'),['book'])
    await shot('first')
    await view('pop')
    await step(38)
    const d=(await snap(p)).camera
    check((mode==='calm')===(d.yaw===r.views.pop.yaw),'calm or arc')
    if(mode==='calm'){await home('pop')}
    else{
     await p.mouse.wheel(0,128);await p.waitForTimeout(70);await step(170)
     check((await snap(p)).camera.zoom<20,'wheel takeover')
     await key("Home");await step(60)
     await key("v");await step(60)
     await inspect()
     await shot('desk')
     await done()
     const target={x:13.48,z:-5.85}
     const a=await drag(p,'ruler',target,1)
     console.log('ruler preview',a?.valid,a?.pose)
     check(a?.valid,'placement on book')
     await letGo(p);await step(10)
     await pages();await select('book')
     check(await p.isDisabled('#historyLive'),'covered paper scene yields to ruler')
     await done()
     const q=await drag(p,'ruler',{x:9.7,z:-6.2},.018)
     console.log('release preview',q?.valid,q?.pose)
     check(q?.valid,'remove from cover')
     await letGo(p);await step(8)
     await inspect()
     await select('book');check(!await p.isDisabled('#historyLive'),'paper scene returns')
    }
 }else if(mode==='road'){
    await bridge(p);await tickTo(p,2400);await aim(p,road)
    await tickTo(p,4200);await aim(p,field)
    const n=await tickTo(p,7580)
    check(n.night.invited>=0&&n.stock===12&&n.eaten===6,'road invitation')
    await tap(p,'switch');await tickTo(p,8600)
    await clickGift(p)
    await step(350)
    const s=(await snap(p)).s
    check(s.night.review<0&&s.night.taken>=0&&s.night.story==='lamp'&&s.night.plates.every(q=>q.source==='trip'),'supper complete')
    await pages()
    const before=await index('gift')
    check(before[0]==='gift'&&before[1]==='station'&&before.includes('road')&&!before.includes('farm'),'road ending')
    await shot('gift')
    await p.reload()
    await p.waitForSelector('#resume',{timeout:24000})
    await click('turnPages')
    assert.deepEqual(await index('reloaded'),before)
    await select('book')
    await view('dusk')
    await home('dusk')
    await pause()
    await click('restart');await click('reset');await step(4)
    await pages()
    assert.deepEqual(await index('reset'),['book'])
 }else if(mode==='farm'){
    await farming(p);await tickTo(p,3850)
    await pages()
    const ks=await index('water')
    check(ks.includes('water')&&ks.includes('meal')&&!ks.includes('farm'),'first water separate')
    await shot('water')
    await view('field')
    await home('field')
    await tickTo(p,6000);await pages()
    const f=await index('farm')
    check(f[0]==='farm'&&!f.includes('road'),'independent crop')
    await shot('farm')
    await select('book');await view('ears');await home('ears')
    await tickTo(p,7622);await pages();check((await index('built'))[0]==='granary','granary built')
    await view('granary')
 }else if(mode==='mixed'){
    await tickTo(p,1451);await pour(p,{x:-4,z:.5},44)
    await tickTo(p,3300);await bridge(p)
    await tickTo(p,3600);await aim(p,road)
    await tickTo(p,4100);await pour(p,{x:-6.5,z:.5},44)
    const m=await tickTo(p,4660)
    await pause();await shot('pause')
    check(m.prayer===3&&(await p.innerText('#moment')).includes('嫩芽'),'unrelated wish retained')
    await click('turnPages')
    await shot('borrow')
    const ks=await index('borrowed')
    check(ks[0]==='borrowed'&&ks.includes('harvest')&&!ks.includes('learned'),'borrowed light with present wish')
    await key('End');check(await p.locator('[data-leaf=book]').evaluate(n=>n===document.activeElement),'end focus')
    await key('ArrowUp');check(await p.locator('[data-leaf=dish]').evaluate(n=>n===document.activeElement),'previous page')
    await key('Home');check((await snap(p)).s.tick===4660,'no time skipped')
    await done()
    await tickTo(p,4800);await aim(p,field)
    await tickTo(p,5540);await pages();const learn=await index('lamp')
    check(learn[0]==='learned'&&!learn.includes('road'),'route not independent yet')
    await shot('lamp');await view('lanterns');await home('lanterns')
    await tickTo(p,7300);await pages()
    const late=await index('road')
    check(late[0]==='road'&&!late.includes('farm')&&!late.includes('station'),'independent trip before station')
    await shot('trip')
    for(let [width,height] of [[640,360],[390,740]]){
      await p.setViewportSize({width,height});await key('End')
      await shot('last'+width)
      const fit=await p.evaluate(()=>['historyLive','fromHistory','historyTitle','historyPicture','historyText','historyList','note'].map(id=>{
        const a=document.getElementById(id).getBoundingClientRect()
        return [a.x,a.y,innerWidth-a.right,innerHeight-a.bottom,a.height]
      }))
      r['layout'+width]=fit
      check(fit.flat().every(v=>v>0),'layout '+width)
      await key('Home')
    }
    await p.setViewportSize({width:1280,height:720});await select('book')
    await view('foldout');await home('foldout')
    await tickTo(p,8913);await pages();check((await index('built'))[0]==='station','station built')
    await view('station')
 }
 if(mode==='farm'||mode==='mixed'){
    await home('from building')
    await tap(p,'switch')
    await advance(p,1050)
    await clickGift(p);await step(350)
    const s=(await snap(p)).s
    check(s.night.review<0&&s.night.taken>=0,'gift accepted')
    r.origins=[...s.night.plates,s.night.gift].map(t=>t.source)
    await pages()
    const words=await p.innerText('#historyText')
    check((await index('gift'))[0]==='gift'&&(mode==='farm'?r.origins.every(v=>v==='plot')&&words.includes('亲手种'):new Set(r.origins).size===2&&words.includes('从田里来')&&words.includes('从桥那头来')),'actual ingredients')
    await shot('gift')
    await view('supper')
    await home('supper')
 }
 console.log(mode,r.checks.length,r.index)
 await p.close()
}
try{
 for(const mode of process.argv.length>2?process.argv.slice(2):['book','calm','farm','mixed','road'])await run(mode)
 log.complete=!log.errors.length
}finally{write();await b.close()}

import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Lamplight'),old=process.argv.includes('--old'),file=resolve(root,old?'../Prelude/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'beam',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,pick,anchors,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('turn.mjs'),errors:[],complete:false,checks:[],shots:{},browser:b.version()}

async function checkRoom(width,height,mode){
 const mark=width+'x'+height+'-'+mode
 const row=log.cases[mark]={checks:[]}
 const p=await b.newPage({viewport:{width,height},offline:true,reducedMotion:mode==='calm'?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,275))})
 p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url())})
 p.setDefaultTimeout(6600)
 const press=k=>p.keyboard.press(k)
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const check=(v,k)=>{assert.ok(v,mark+' '+k);row.checks.push(k)}
 const shot=async label=>{const id=mark+'-'+label+'.jpg',path=join(folder,id);await p.waitForTimeout(124);await p.screenshot({path,quality:94});log.shots[id]=sha(path)}
 const move=async at=>p.mouse.move(at.x,at.y,{steps:10})
 const click=async ({x,y},button='left')=>p.mouse.click(x,y,{button})
 const same=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<.04
 const at=async id=>(await anchors(p))[id]
 const hint=async()=>p.locator('#hint').innerText()
 const active=()=>p.locator('#desk').evaluate(e=>e.hasAttribute('data-drag'))
 const count=async()=>(await snap(p)).inputs.length
 const aimed=async at=>same((await snap(p)).s.light,at)
 try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(mode==='low'?'&low':''))
 await p.click('#whole',{timeout:35000});await step(268)
 if(mode==='reverse'){
  await p.mouse.move(946,300);await p.mouse.down({button:'right'})
  await p.mouse.move(67,300,{steps:8});await p.mouse.up({button:'right'});await step(45)
  check(Math.abs((await snap(p)).camera.yaw)>160,'turned')
 }
 if(mode==='night'){await tap(p,'switch');await step(47)}
 const on=mode!=='night'
 if(mode==='calm'){await press('v');await step(60)}
 const lamp=row.lamp=await at('lamp')
 const goal=await project(p,road)
 const original=(await snap(p)).s.light
 console.log(mark,lamp,goal,await pick(p,lamp.x,lamp.y))
 check((await pick(p,lamp.x,lamp.y)).target==='lamp','shade handle')
 check(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='desk',lamp),'shade clear of controls')
 check((await snap(p)).s.on===on,'switch state')
 const n=await count()
 await click(lamp);await step(3)
 check(await active()&&await aimed(original)&&await count()===n,'select without moving')
 await move(goal);await step(11)
 const line=await hint()
 console.log(mark,line,await count(),n)
 row.text=line
 check(line.includes(on?'轻点照这里':'灯未点亮'),'caption')
 row.hint=await p.locator('#hint').boundingBox()
 const rect=row.hint
 check(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=width&&rect.y+rect.height<=height,'caption fits')
 check(!(rect.x<=goal.x&&goal.x<=rect.x+rect.width&&rect.y<=goal.y&&goal.y<=rect.y+rect.height),'target visible')
 check(await aimed(original)&&await count()===n,'no preview command')
 await shot('draft')
 await step(64)
 check(await aimed(original)&&await count()===n,'3 second hover unchanged')
 await press('Escape');await step(1)
 check(!await active()&&await aimed(original)&&await count()===n,'cancel clean')
 await click(lamp);await move(goal);await click(goal,'right');await step(2)
 check(!await active()&&await aimed(original)&&await count()===n,'right click clean')
 await click(lamp);await click(lamp);await step(2)
 check(!await active()&&await aimed(original)&&await count()===n,'click again on shade')
 await click(lamp);await move(goal);await step(6);await click(goal);await step(2)
 const state=await snap(p)
 row.set={light:state.s.light,command:state.inputs.at(-1),on:state.s.on}
 console.log('set',mark,row.set)
 check(!await active()&&await aimed(road)&&await count()===n+1&&state.s.on===on,'one command, no switch')
 await shot('placed')
 const head=await at('lamp')
 await move(head);await p.mouse.down()
 await move(await project(p,field));await step(3)
 check(await active()&&await aimed(field),'live drag')
 await shot('drag')
 await press('Escape');await p.mouse.up();await step(2)
 check(!await active()&&await aimed(road),'restore previous direction')
 await click(head);await move(await project(p,field));await step(3)
 await p.click('#pause')
 check(!await active()&&(await snap(p)).paused&&await aimed(road),'paused')
 await p.click('#resume');await step(3)
 check(!await active()&&await aimed(road),'resume')
 await click(head);await move(await project(p,field));await step(3)
 await p.setViewportSize({width:width-28,height});await step(8)
 check(!await active()&&await aimed(road),'resize')
 row.pass=true
 }finally{await p.close()}
}
log.cases={}
try{
 for(const args of [[1280,720,'day'],[1280,720,'night'],[1280,720,'reverse'],[640,360,'low'],[390,740,'calm'],[320,320,'tiny']]){
  if(process.argv.length===2||process.argv.includes(args[2]))await checkRoom(...args)
 }
 assert.equal(log.errors.length,0)
 log.complete=Object.keys(log.cases).length===6
}finally{writeFileSync(join(folder,'turn.json'),JSON.stringify(log));await b.close()}

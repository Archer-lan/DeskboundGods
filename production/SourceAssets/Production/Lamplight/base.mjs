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
const log={sha256:sha(file),script:sha('base.mjs'),errors:[],complete:false,checks:[],shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>{console.log(e.message.slice(0,300));log.errors.push(e.message)})
p.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,300));log.errors.push(e.text().slice(0,550))}})
p.setDefaultTimeout(4600)
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const shot=async name=>{await step(1);await p.waitForTimeout(125);const key=name+'.jpg',path=join(folder,key);await p.screenshot({path,quality:94});log.shots[key]=sha(path)}
const move=async({x,y},n=1)=>p.mouse.move(x,y,{steps:n})
const key=k=>p.keyboard.press(k)
const check=(expr,label)=>{assert.ok(expr,label);log.checks.push(label)}
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:27000});await step(268)
 let a=(await anchors(p)).lamp
 console.log('lamp',a,(await snap(p)).s.light)
 await move(a);await p.waitForTimeout(594);await shot('hover')
 await p.mouse.down()
 for(const [k,target] of [['road',road],['field',field],['house',{x:-4.5,z:6}],['lake',{x:3.6,z:.5}]]){
  await move(await project(p,target),7);await shot(k)
  const {s,ui}=await snap(p);console.log(k,s.light,ui.hover,await p.locator('#hint').textContent())
 }
 await key('Escape');await p.mouse.up();await step(6)
 await tap(p,'switch');await step(40)
 await drag(p,'lamp',road);await shot('off')
 check(!log.errors.length,'clean')
 log.complete=true
} finally{writeFileSync(join(folder,'base.json'),JSON.stringify(log));await b.close()}

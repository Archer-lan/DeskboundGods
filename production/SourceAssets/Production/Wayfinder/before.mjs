import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Wayfinder'),file=resolve(root,process.argv.includes('--old')?'../Handrail/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'before',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap,clickGift}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('before.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'before.json'),JSON.stringify(log,null,2))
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
 const layout=()=>p.evaluate(()=>Object.fromEntries(['note','leaf','menu','manual','guide','people','atlas','turnPages','resume','lost','find'].map(id=>{
  const el=document.getElementById(id),{x,y,width,height}=el.getBoundingClientRect()
  return [id,[x,y,width,height,el.scrollHeight,el.clientHeight,el.scrollTop].map(Math.round)]
 })))
 await step(190);await click('pause')
 const sizes=[[1280,720],[640,360],[390,740],[320,320],[860,510]]
 for(let [w,h] of sizes){
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(200)
   await shot(w+'-menu');r.index[w]=await layout()
   await click('guide');await shot(w+'-guide')
   r.views[w]=await layout()
   await key('Escape');await p.waitForTimeout(180)
 }
 await p.close()
}
try{
 await run('day')
 assert.deepEqual(log.errors,[]);log.complete=true
}finally{write();await b.close()}

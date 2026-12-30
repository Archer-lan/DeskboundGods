// Ordinary build, native keyboard, pointer and compositor. No access to game state.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Alcove'),file=join(root,'../../神明的桌面-空碟-RC54.html')
const h=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'release',h(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const log={sha256:h(file),script:h('release.mjs'),errors:[],complete:false,checks:[],shots:{}}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio','--disable-sync','--disable-background-networking']})
const p=await browser.newPage({viewport:{width:1280,height:720},offline:true})
p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,132))})
p.on('pageerror',e=>log.errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url().slice(0,108))})
const save=()=>writeFileSync(join(folder,'release.json'),JSON.stringify(log,null,2))
const shot=async n=>{const path=join(folder,n+'.jpg');await p.screenshot({path,quality:93});log.shots[n+'.jpg']=h(path)}
const back=p.locator('#cabinetBack')
const press=k=>p.keyboard.press(k)
const close=async()=>{await back.waitFor({state:'hidden',timeout:1900});await p.waitForTimeout(1400)}
const point=async(x,y,title)=>{
 await p.mouse.move(x,y)
 await p.waitForFunction(v=>{let a=document.getElementById('edgeTip');return a&&!a.hidden&&a.textContent.includes(v)&&a.textContent.includes('C 看正面')},title,{timeout:3000})
}
function check(pass,label){assert.ok(pass,label);log.checks.push(label);console.log(label);save()}
try{
 await p.goto(pathToFileURL(file).href)
 await p.click('#whole')
 await p.waitForTimeout(800);await press('v')
 await p.waitForSelector('#pinKey',{timeout:9000})
 await p.waitForTimeout(1700)
 await p.mouse.move(643,584);await press('c');await p.waitForTimeout(1260)
 check(!await back.isVisible(),'no face-on view from blank area')
 await point(124,472,'玫瑰绣绷')
 await press('c');await p.waitForTimeout(410);await press('c');await close()
 await point(378,70,'月相钟')
 check(!await back.isVisible(),'reversal before landing restores overview')
 await press('c');await back.waitFor({state:'visible',timeout:3000})
 await shot('clock')
 await p.mouse.move(651,406);await p.mouse.down({button:'right'})
 await p.mouse.move(500,395,{steps:13});await p.mouse.up({button:'right'})
 check(!await back.isVisible(),'right-button orbit takes control')
 await shot('orbit')
 await p.mouse.wheel(0,1700)
 await p.waitForTimeout(1260)
 await p.waitForSelector('#pinKey',{timeout:4000})
 check(true,'wheel exits to survey after interrupt')
 await press('m');await p.waitForSelector('#postmarks')
 await press('c');await p.waitForTimeout(600)
 check(await p.isVisible('#postmarks')&&!await back.isVisible(),'map keeps focus')
 await press('Escape');await press('Home');await p.waitForTimeout(1400);await press('v')
 await p.waitForSelector('#pinKey',{timeout:5000})
 await p.waitForTimeout(1500);await point(1143,434,'山湖画架')
 await press('c');await back.waitFor({state:'visible',timeout:2700})
 await p.click('#pause');await p.waitForSelector('#note[open]')
 await press('c')
 check(!await back.isVisible()&&await p.isVisible('#note[open]'),'pause takes priority')
 await p.click('#resume');await p.waitForTimeout(650);await press('Home')
 await p.waitForTimeout(1400)
 await shot('home')
 check(!await p.isVisible('#note[open]')&&!await p.isVisible('#pinKey')&&!await back.isVisible(),'home returns from resumed close-up')
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{save();await browser.close()}
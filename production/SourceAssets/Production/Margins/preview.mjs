import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const dir=resolve('../../../Builds/Production/Margins')
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-sync','--disable-background-networking']})
const [width,height]=process.argv[2]?.split('x').map(Number)||[960,540]
const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:process.argv.includes('calm')?'reduce':'no-preference'})
const out=resolve(dir,'preview',width+'x'+height)
mkdirSync(out,{recursive:true})
p.on('pageerror',e=>console.log(e.stack.slice(0,360)))
p.on('console',e=>e.type()==='error'&&console.log(e.text().slice(0,128)))
p.setDefaultTimeout(6000)
const wait=n=>p.waitForTimeout(n)
const take=async key=>{
 console.log(key,(await p.locator('#edgeName').textContent()),await p.isVisible('#edgeWalk'),await p.isVisible('#edgeRibbon'))
 await p.screenshot({path:resolve(out,key+'.jpg'),quality:94})
}
try{
 await p.goto(pathToFileURL(resolve(dir,'game.html')).href)
 await p.waitForSelector('#whole',{timeout:18000})
 await p.click('#whole');await p.mouse.move(45,125)
 await p.keyboard.press('v');await wait(1550)
 await take('map')
 await p.click('#edgeWalk')
 for(let i=0;i<4;i++){
   if(i>0)await p.keyboard.press('ArrowRight')
   await wait(process.argv.includes('calm')?330:i===0?2780:3930);await take('view'+i)
 }
 await p.keyboard.press('Escape');await wait(2200)
 await take('back')
}finally{await browser.close()}

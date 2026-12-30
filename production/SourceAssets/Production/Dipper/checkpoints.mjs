import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const h=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const dir=resolve('../../../Builds/Production/Dipper'),file=join(dir,'checkpoints.html'),id=h(join(dir,'game.html'))
const target=join(dir,'checkpoints',id.slice(0,10));mkdirSync(target,{recursive:true})
const record={player:id,page:h(file),tester:h('checkpoints.mjs'),source:h('checkpoints.py'),complete:false,views:[],errors:[]}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio','--disable-gpu']})
try{
 for(const [width,height] of [[1280,720],[640,360],[390,844]]){
   const p=await browser.newPage({offline:true,viewport:{width,height}})
   p.on('pageerror',e=>record.errors.push(e.message));p.on('requestfailed',r=>record.errors.push(r.url()))
   await p.goto(pathToFileURL(file).href+'#5')
   const buttons=p.locator('nav button')
   assert.equal(await buttons.count(),10)
   assert.match(await p.innerText('[aria-current=true]'),/车轮/)
   for(let i=0;i<10;i++){
     await buttons.nth(i).click()
     await p.waitForFunction(i=>Number(location.hash.slice(1))===i+1,i)
     await p.evaluate(()=>document.querySelector('img').decode())
     assert.equal(await p.getAttribute('#large','href'),await p.getAttribute('img','src'))
     assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.querySelector('img').naturalWidth>500))
     assert.equal(await p.isVisible('#after'),false)
     await p.click('#toggle');assert.ok(await p.isVisible('#after'))
     await p.click('#toggle');assert.ok(!await p.isVisible('#after'))
     record.views.push([width,i,await p.innerText('h2')])
     if(i===4||i===0)await p.screenshot({path:join(target,width+'-'+i+'.jpg'),quality:91,fullPage:true})
   }
   await p.close()
 }
 assert.deepEqual(record.errors,[])
 record.complete=true
}finally{
 await browser.close()
 writeFileSync(join(target,'result.json'),JSON.stringify(record,null,2))
 console.log(record.views.length,record.complete)
}

import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const r=resolve('../../../Builds/Production/Relay')
try{
 const p=await b.newPage({offline:true}),errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 for(const [width,height] of [[1280,800],[365,700]]){
  await p.setViewportSize({width,height})
  await p.goto(pathToFileURL(resolve(r,'guide.html')).href+'#farm')
  for(const mode of ['farm','road','short','shortfield','wary','star','vane','photos','letters']) {
   const total=['farm','road'].includes(mode)?16:mode==='star'?12:8
   await p.locator('#'+mode).click()
   for(let j=0;j<total;j++){
     await p.locator('#img').evaluate(e=>e.decode())
     assert.equal(await p.locator('#pos').innerText(),(j+1)+' / '+total)
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
     if(mode==='letters'&&j===4&&width===1280)await p.screenshot({path:resolve(r,'letters.jpg'),quality:92})
     if(mode==='photos'&&j===3&&width===1280)await p.screenshot({path:resolve(r,'guide-shot.jpg'),quality:92})
     await p.locator('#next').click()
   }
   assert.equal(await p.locator('#pos').innerText(),'1 / '+total)
   await p.locator('#points button').nth(5).click()
   assert.equal(await p.locator('#pos').innerText(),'6 / '+total)
   await p.keyboard.press('ArrowLeft')
   assert.equal(await p.locator('#pos').innerText(),'5 / '+total)
  }
  for(const [key,photo] of [['wheel','road-pencil-take'],['seed','farm-cup-take'],['refill','farm-cup-note'],['supper','place-1']]){
    await p.goto(pathToFileURL(resolve(r,'guide.html')).href+'#'+key)
    await p.waitForFunction(name=>document.getElementById('img').src.endsWith(name+'.jpg'),photo)
    await p.locator('#img').evaluate(e=>e.decode())
  }
  console.log(width,'complete')
 }
 assert.deepEqual(errors,[])
} finally {await b.close()}

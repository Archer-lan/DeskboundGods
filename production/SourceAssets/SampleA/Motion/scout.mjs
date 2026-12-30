import {go} from '../../../Game/tests/browser.mjs'
import {fileURLToPath} from 'node:url'
import {mkdirSync} from 'node:fs'
const root=new URL('../../../Game/test-output/motion/',import.meta.url)
mkdirSync(fileURLToPath(root),{recursive:true})
await go(async(_,browser)=>{
 const p=await browser.newPage({viewport:{width:1280,height:840},deviceScaleFactor:.55})
 p.on('pageerror',e=>console.log(e.message));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,500))})
 await p.goto(new URL('../../../Builds/双辫子取水-A2.html?check',import.meta.url).href)
 await p.waitForFunction(()=>!!window.qa,null,{timeout:6500})
 const canvas=p.locator('#desk')
 for(const cam of ['stage','hand']){
  await p.evaluate(cam=>qa.lens(cam),cam)
  for(const t of [132,153,176,194,196,221,303,315,328,337,360,372,389]){
   await p.evaluate(t=>qa.seek(t),t)
   await canvas.screenshot({path:fileURLToPath(new URL('q'+cam+t+'.png',root))})
  }
 }
})


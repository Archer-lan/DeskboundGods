import {go} from '../../../Game/tests/browser.mjs'
import {fileURLToPath} from 'node:url'
import {mkdirSync} from 'node:fs'
const root=new URL('../../../Game/test-output/motion/',import.meta.url)
mkdirSync(fileURLToPath(root),{recursive:true})
await go(async(_,browser)=>{
 const p=await browser.newPage({viewport:{width:1280,height:840}})
 p.on('pageerror',e=>console.log(e.message));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,500))})
 await p.goto(new URL('../../../Builds/双辫子取水-A2.html?check',import.meta.url).href)
 await p.waitForFunction(()=>!!window.qa,null,{timeout:6500})
 for(const t of [132,155,180,195,210,244,318,337,360,373,381,389]){
   await p.evaluate(t=>qa.seek(t),t)
   await p.screenshot({path:fileURLToPath(new URL('stage-'+t+'.png',root))})
 }
})


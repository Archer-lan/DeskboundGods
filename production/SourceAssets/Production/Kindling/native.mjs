// One default Firefox window, no device emulation, unmodified game, no lab flags.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {game,sha,local} from './Mozilla/firefox.mjs'
import {page} from './Mozilla/page.mjs'
const source=readFileSync('Mozilla/firefox.mjs','utf8')
assert.equal(sha(process.env.DBG_FIREFOX||join(local,'core/firefox.exe')),'7ed19f3f8f3a35b52e849b16db172f15a2bae0b858cff7511db2143b0bf3122e')
const script=source.replace('  await viewport(width,height)','  // Keep the browser’s actual viewport.').replace('const prefs={',"const prefs={\n 'media.volume_scale':'0.0',").replace('platform:capabilities.platformName,headless',"platform:capabilities.platformName,headless,mozHeadless:capabilities['moz:headless']")
assert.ok(!script.includes('await viewport(width,height)'))
writeFileSync('Mozilla/generated-native.mjs',script)
const {firefox}=await import('./Mozilla/generated-native.mjs')
const folder=resolve('../../../Builds/Production/Kindling/Desktop/natural')
mkdirSync(folder,{recursive:true})
const log={complete:false,driver:sha('Mozilla/generated-native.mjs'),adapter:sha('Mozilla/page.mjs'),script:sha('native.mjs'),sha256:sha(game),errors:[],shots:{}}
try{
 await firefox(async c=>{
   const p=page(c,folder)
   log.browser=c.info
   c.listeners.push(e=>{
     if(e.method==='log.entryAdded'&&e.params.level==='error')log.errors.push(e.params.text?.slice(0,160))
     if(e.method==='network.beforeRequestSent'&&/^https?:/.test(e.params.request.url))log.errors.push('external request')
   })
   const frame=async name=>{await p.frame(name);log.shots[name+'.jpg']=sha(join(folder,name+'.jpg'))}
   await p.goto(pathToFileURL(game).href)
   log.boot=await p.ready()
   log.window=await p.evaluate(()=>[outerWidth,outerHeight,devicePixelRatio])
   assert.ok(!log.boot.lab&&log.boot.visible&&log.boot.focused&&c.info.mozHeadless===false)
   const [w,h]=log.boot.size
   console.log('default window',w,h,log.boot.timings)
   assert.ok(w<=log.window[0]&&h<log.window[1])
   await frame('title')
   await p.click('#whole')
   await p.waitForFunction(()=>document.getElementById('atlas').getClientRects().length>0)
   await p.keyboard.press('v')
   await wait(1600)
   await frame('wide')
   for(let i=0;i<2;i++){
     const x=Math.round(w*.85),y=Math.round(h*.44)
     await p.mouse.move(x,y);await p.mouse.down({button:'right'})
     await p.mouse.move(x-Math.min(474,Math.round(w*.69)),y,{steps:18});await p.mouse.up({button:'right'});await wait(650)
     await frame(i?'reverse':'side')
   }
   await p.keyboard.press('Home')
   await wait(2200)
   await p.waitForFunction(()=>document.querySelector('#home').hidden&&document.getElementById('atlas').getClientRects().length>0)
   await frame('back')
   await p.click('#pause')
   await p.send('browsingContext.reload',{context:p.context,wait:'complete'})
   log.reload=await p.ready()
   await p.waitForFunction(()=>document.getElementById('resume').getClientRects().length>0&&document.getElementById('pausedTitle').innerText==='已找回进度')
   await p.click('#resume')
   await p.waitForFunction(()=>document.querySelector('#pause').getClientRects().length>0)
   assert.deepEqual(log.boot.size,log.reload.size)
   assert.deepEqual(log.errors,[])
   assert.equal(new Set(Object.values(log.shots)).size,5)
   log.complete=true
 },{headless:false})
}finally{writeFileSync(join(folder,'report.json'),JSON.stringify(log,null,2))}


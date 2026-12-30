import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const out=resolve('../../../Builds/Production/Kindling')
const old=process.argv.includes('--old')
const file=old?resolve(out,'../Sunrise/game.html'):resolve(out,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const quick=process.argv.includes('--quick'),id=sha(file).slice(0,10)
const d=join(out,'opening',id)
mkdirSync(d,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking']})
const log={sha256:sha(file),script:sha('open.mjs'),browser:browser.version(),windows:{},shots:{},errors:[],complete:false}
async function test(width,height,still=false){
 const k=width+'x'+height+(still?'-calm':''),w=log.windows[k]={}
 const p=await browser.newPage({offline:true,viewport:{width,height},reducedMotion:still?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,350));log.errors.push(m.text().slice(0,340))}})
 await p.addInitScript(()=>{
    window.__THREE_DEVTOOLS__=new EventTarget()
    __THREE_DEVTOOLS__.addEventListener('observe',e=>{if(e.detail.isScene&&!window.scene)window.scene=e.detail})
 })
 const shot=async name=>{
   const filename=k+'-'+name+'.jpg'
   await p.screenshot({path:join(d,filename),quality:94})
   log.shots[filename]=sha(join(d,filename))
 }
 try{
   await p.goto(pathToFileURL(file).href+'?lab=1&intro&manual=1&shadows')
   await p.waitForFunction(()=>window.__desk&&window.scene&&document.getElementById('boot').hidden,null,{timeout:12000})
   await p.waitForTimeout(600)
   w.cover=await p.evaluate(()=>{
     const r=__desk.snapshot()
     const box=id=>document.getElementById(id).getBoundingClientRect().toJSON()
     const hero=scene.getObjectByName('child')
     const plate=scene.getObjectByName('RT01 · in play').parent.position
     return {camera:r.camera,begin:box('begin'),whole:box('whole'),brand:box('storymark'),child:__desk.screen({x:hero.position.x,z:-hero.position.z},.679),plate:__desk.screen({x:plate.x,z:-plate.z},plate.y),tick:r.s.tick}
   })
   await shot('cover')
   assert.equal(w.cover.tick,0)
   for(let btn of [w.cover.begin,w.cover.whole])assert.ok(btn.left>=0&&btn.right<=width+1&&btn.top>=0&&btn.bottom<=height+1)
   await p.click('#begin')
   await p.mouse.move(width*.03,height*.52)
   await p.waitForTimeout(500)
   let ticks=0
   w.frames=[]
   for(const tick of (width===1280&&!still?[...Array.from({length:64},(_,i)=>i),65,74,90,103,139,175,206,218]:[2,65,100,208,218])){
      await p.evaluate(n=>__desk.advance(n),tick-ticks)
      ticks=tick
      const frame=await p.evaluate(()=>{
         const {camera,s}=__desk.snapshot(),q=scene.getObjectByName('RT01 · in play'),hero=scene.getObjectByName('child')
         let items=0;scene.traverse(o=>{if(o.name==='RT01 · in play')items++})
         return {tick:s.tick,camera,items,child:__desk.screen({x:hero.position.x,z:-hero.position.z},.682),altar:__desk.screen({x:-1.2,z:-3.05},.427),pole:q.parent.name,shown:document.getElementById('cover').hidden}
      })
      w.frames.push(frame)
      if(width===1280&&!still?(tick%10===0||tick>=65):[65,208].includes(tick))await shot('t'+tick)
      assert.equal(frame.items,1)
   }
   console.log(k,w.cover.camera.zoom,w.frames[0].camera.zoom,w.frames.at(-1).camera.zoom,log.errors.length)
   assert.ok(w.frames.at(-1).camera.zoom>=30&&w.frames[0].shown)
   if(still)assert.ok(w.frames[0].camera.zoom>=30)
 }finally{await p.close()}
}
try{
 for(let size of quick?[[1280,720]]:[[1280,720],[1920,1080],[1024,768],[1440,900],[1024,970],[1920,816],[760,920],[1280,720,true]])await test(...size)
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 writeFileSync(join(d,quick?'quick.json':'report.json'),JSON.stringify(log,null,2))
 await browser.close()
}

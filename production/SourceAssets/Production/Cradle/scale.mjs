import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const prev=process.argv.includes('--old'),suffix=prev?'RC30':'RC31'
const root=resolve('../../../Builds/Production/Cradle'),file=resolve(root,'../../神明的桌面-空碟-'+suffix+'.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'scale',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('scale.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
try{
 for(const [width,height,deviceScaleFactor] of [[1280,720,1],[854,480,1.5],[640,360,2]]){
   const p=await b.newPage({viewport:{width,height},deviceScaleFactor,offline:true})
   p.on('pageerror',e=>log.errors.push(e.message))
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
   await p.click('#whole',{timeout:24000})
   await advance(p,125)
   await p.click('#pause');await p.click('[data-villager=child]')
   await p.waitForFunction(()=>__desk.snapshot().camera.follow==='child'&&__desk.snapshot().camera.zoom<7.3)
   await p.waitForTimeout(360)
   const row=log.cases[width]={checks:[],deviceScaleFactor}
   const test=(pass,name)=>{assert.ok(pass,name);row.checks.push(name)}
   const a=await p.evaluate(()=>__desk.anchors().child)
   await p.mouse.move(a.x,a.y)
   await p.mouse.down()
   await p.waitForFunction(()=>!document.querySelector('#hold').hidden,null,{polling:16,timeout:2400})
   await p.waitForTimeout(105)
   const metrics=await p.evaluate(()=>{
      const c=document.querySelector('#hold'),q=c.getBoundingClientRect(),d=c.getContext('2d')
      return {cx:q.x+q.width/2,cy:q.y+q.height/2,width:q.width,height:q.height,inner:d.getImageData(42,42,48,48).data.some(x=>x>0),ratio:devicePixelRatio,widthBuffer:c.width}
   })
   row.metrics=metrics
   test(metrics.ratio===deviceScaleFactor&&metrics.width===44&&metrics.height===44&&metrics.widthBuffer===132,'44 CSS px, high-resolution backing canvas')
   test(!metrics.inner&&Math.hypot(a.x-metrics.cx,a.y-metrics.cy)<11,'open center aligned')
   const save=async tag=>{
      const n=width+'-'+tag+'.jpg'
      await p.screenshot({path:join(folder,n),type:'jpeg',quality:94})
      log.shots[n]=sha(join(folder,n))
   }
   await save('arcs')
   await p.waitForFunction(()=>__desk.snapshot().ui.lifted==='child',null,{timeout:2400})
   for(let i=0;i<7;i++)await advance(p,2)
   test(!await p.isVisible('#hold')&&await p.locator('#desk').evaluate(el=>el.hasAttribute('data-lift')),'handoff')
   await save('lift')
   await p.mouse.up()
   for(let i=0;i<6;i++)await advance(p,2)
   const after=await snap(p)
   test(!after.ui.lifted&&after.camera.follow==='child'&&!after.paused,'release and keep framing')
   await p.close()
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 writeFileSync(join(folder,'scale.json'),JSON.stringify(log,null,2))
 await b.close()
}

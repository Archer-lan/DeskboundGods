/* Exercise the visible player on ordinary, narrow and short screens.
   This is a visual/interaction check. firstframe.mjs is the timing probe. */
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Footlight')
const file=join(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'curtain',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const log={sha256:sha(file),script:sha('curtain.mjs'),shots:{},cases:{},errors:[],complete:false}
const save=()=>writeFileSync(join(folder,'curtain.json'),JSON.stringify(log,null,2))
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync']})
const tests=[
 ['pointer',1280,720,'begin','mouse'],
 ['key',1920,1080,'begin','key'],
 ['desk',1280,720,'whole','mouse'],
 ['quiet',1280,720,'begin','mouse',true],
 ['small',854,480,'begin','mouse'],
 ['wide',2560,1080,'whole','key'],
 ['portrait',390,740,'begin','touch'],
 ['thin',320,640,'whole','touch']
]
try{
 for(let [name,width,height,goal,mode,quiet=false] of tests){
   const t=log.cases[name]={width,height,goal,mode,quiet,checks:[]}
   const page=await browser.newPage({viewport:{width,height},offline:true,hasTouch:mode==='touch',reducedMotion:quiet?'reduce':'no-preference'})
   page.on('pageerror',e=>log.errors.push(e.message))
   page.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
   const check=(label,x)=>{t.checks.push({label,pass:!!x});save();assert.ok(x,name+' '+label)}
   const photo=async stage=>{
      const filename=name+'-'+stage+'.jpg',path=join(folder,filename)
      await page.screenshot({path,quality:94})
      log.shots[filename]=sha(path)
   }
   await page.addInitScript(()=>{
      window.clickLog=[]
      addEventListener('click',e=>{if(e.isTrusted)window.clickLog.push(e.target.closest("button")?.id)},true)
      window.film=[]
      const sample=()=>{
        const cover=document.querySelector('#cover')
        if(!cover||cover.hidden)return
        const style=getComputedStyle(cover)
        if(cover.classList.contains('leaving'))window.film.push([performance.now(),Number(style.opacity),cover.inert])
        requestAnimationFrame(sample)
      }
      addEventListener('click',()=>requestAnimationFrame(sample),true)
   })
   await page.goto(pathToFileURL(file).href)
   const target=page.locator('#'+goal)
   await target.waitFor({state:'visible',timeout:20000})
   await page.waitForTimeout(520)
   t.layout=await page.evaluate(()=>['begin','whole','expand','titleAudio'].map(k=>{
       const el=document.getElementById(k), r=el.getBoundingClientRect()
       return [k,r.x,r.y,r.right,r.bottom,r.width,r.height,r.width?document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')?.id:null]
   }))
   check('both paths and any visible tools are inside the screen and have a hit target',t.layout.every(([k,x,y,r,b,w,h,hit],i)=>w===0?i>1:(x>=0&&y>=0&&r<=width&&b<=height&&hit===k)))
   check('separate choices',t.layout[0][4]<=t.layout[1][2])
   const state=()=>target.evaluate(el=>{
     const s=getComputedStyle(el),a=getComputedStyle(el,'::after')
     return {top:el.getBoundingClientRect().top,filter:s.filter,light:Number(a.opacity),focused:el.matches(':focus-visible'),outline:s.outlineStyle}
   })
   t.idle=await state()
   await photo('idle')
   if(mode==='mouse'){
     const box=await target.boundingBox()
     await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
     await page.waitForTimeout(310)
     t.hover=await state()
     check('hover without brightness filter',t.hover.filter==='none'&&t.hover.light>.96)
     await photo('hover')
     await page.mouse.down()
     await page.waitForTimeout(190)
     t.press=await state()
     check('pressed',t.press.filter==='none'&&t.press.light<.01&&(quiet||t.press.top>t.hover.top))
     await photo('press')
     await page.mouse.up()
   }else if(mode==='key'){
     t.tabs=[]
     for(let i=0;i<12;i++){
        await page.keyboard.press('Tab')
        const el=await page.evaluate(()=>document.activeElement.id)
        t.tabs.push(el)
        if(el===goal)break
     }
     await page.waitForTimeout(200)
     t.focus=await state()
     check('keyboard focus',t.tabs.at(-1)===goal&&t.focus.focused&&t.focus.outline!=='none'&&t.focus.light>.96)
     await photo('focus')
     await page.keyboard.press('Enter')
   }else await target.tap()
   await page.waitForFunction(()=>document.querySelector('#cover').hidden,null,{timeout:2000})
   t.after=await page.evaluate(()=>({focus:document.activeElement.id,clicks:window.clickLog,starts:performance.getEntriesByName('desk-start').length,film:window.film,paused:!!document.querySelector('#note[open]'),lab:!!window.__desk}))
   check('one start with canvas focus',t.after.focus==='desk'&&t.after.starts===1&&t.after.clicks.length===1&&t.after.clicks[0]===goal&&!t.after.paused&&!t.after.lab)
   const frames=t.after.film
   check('title leaves on the requested path',goal==='begin'&&!quiet?frames.length>=4&&frames.every(f=>f[2])&&frames.some(f=>f[1]>.1&&f[1]<.9):frames.length===0)
   await photo('arrival')
   t.pass=true;save()
   console.log(name,t.checks.length,'ok',frames.length)
   await page.close()
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{save();await browser.close()}

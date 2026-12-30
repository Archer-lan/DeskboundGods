import {createRequire} from 'node:module'
import {resolve,join,relative} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Kindling')
const path=join(root,'index.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking']})
const report={script:hash(fileURLToPath(import.meta.url)),sha256:hash(path),browser:b.version(),screens:{},errors:[],cases:[],complete:false}
try{
 for(const [width,height] of [[1440,920],[1024,768],[390,844],[320,700]]){
   const p=await b.newPage({offline:true,viewport:{width,height}})
   p.on('pageerror',e=>report.errors.push(e.message))
   p.on('request',r=>{if(!r.url().startsWith('file:'))report.errors.push(r.url())})
   p.setDefaultTimeout(4500)
   await p.goto(pathToFileURL(path).href)
   const buttons=p.locator('#choices button')
   assert.equal(await buttons.count(),9)
   await p.evaluate(()=>Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode()})))
   const info=await p.evaluate(()=>({total:document.documentElement.scrollWidth,links:[...document.links].map(x=>x.href),images:[...document.images].map(x=>x.src),shots:document.querySelectorAll('#films a').length,stats:document.querySelectorAll('#route tbody tr').length}))
   assert.equal(info.shots,3)
   assert.equal(info.stats,6)
   assert.equal(await p.locator('#repeat a').count(),4)
   assert.ok(await p.locator('#whole').innerText().then(str=>str.includes('集显流畅度仍待确认')))
   assert.ok(info.total<=width)
   const targets=new Set([...info.links,...info.images])
   for (const u of targets)assert.ok(u.startsWith('file:')&&existsSync(fileURLToPath(u)),u)
   assert.ok(info.links.find(v=>v.endsWith('RC20b.html')))
   if(width===1440||width===390){
     const file='page-'+width+'.jpg'
     await p.screenshot({path:join(root,file),quality:92,fullPage:width===1440})
     report.screens[file]=hash(join(root,file))
   }
   const label=()=>p.textContent('#label')
   assert.equal(await label(),'托起')
   for(let i=0;i<9;i++){
     await buttons.nth(i).click()
     assert.equal(await label(),await buttons.nth(i).textContent())
     assert.equal(await buttons.nth(i).getAttribute('aria-pressed'),'true')
     assert.ok(await p.evaluate(async()=>{
        const image=document.getElementById('still');await image.decode()
        return [1280,1920].includes(image.naturalWidth)&&image.src===document.getElementById('full').href
     }))
   }
   await p.keyboard.press('ArrowRight');assert.equal(await label(),'托起')
   await p.keyboard.press('ArrowLeft');assert.equal(await label(),'入夜')
   await p.keyboard.press('Home');assert.equal(await label(),'托起')
   await p.keyboard.press('End');assert.equal(await label(),'入夜')
   await p.click('#next');assert.equal(await label(),'托起')
   await p.click('#prev');assert.equal(await label(),'入夜')
   const movie=p.locator('#film')
   await movie.evaluate(v=>{v.muted=true})
   const pieces=p.locator('#chapters button')
   assert.equal(await pieces.count(),5)
   const seek=[]
   for(let i of [0,1,2,3,4]){
      await pieces.nth(i).click()
      await p.waitForFunction(i=>{
        const f=document.querySelector('#film'),b=document.querySelectorAll('#chapters button')[i]
        return !f.paused&&f.readyState>1&&f.videoWidth===1280&&b.getAttribute('aria-current')==='true'
      },i)
      const at=await movie.evaluate(v=>v.currentTime)
      assert.ok(!i||at>seek.at(-1));seek.push(at)
      assert.equal(await label(),'实录')
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
   await buttons.nth(3).click()
   assert.equal(await label(),'桌背')
   assert.ok(await movie.evaluate(v=>v.hidden&&v.paused))
   const files=[...targets].map(u=>relative(resolve(root,'../..'),fileURLToPath(u)).replaceAll('\\','/'))
   report.cases.push({width,height,targets:targets.size,files,actions:21,seek})
   await p.close()
 }
 assert.deepEqual(report.errors,[])
 report.complete=true
}finally{
 writeFileSync(join(root,'page.json'),JSON.stringify(report,null,2))
 console.log(report)
 await b.close()
}

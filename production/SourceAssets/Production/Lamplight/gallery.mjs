import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const box=!!process.argv[2],dir=resolve(process.argv[2]||'../../../Builds/Production/Lamplight')
const file=join(dir,'index.html'),sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const game=resolve(dir,'../../神明的桌面-空碟-RC37.html')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']})
const log={sha256:sha(game),script:sha('gallery.mjs'),page:sha(file),browser:b.version(),checks:[],errors:[],shots:{},complete:false}
const check=(ok,k)=>{assert.ok(ok,k);log.checks.push(k)}
try{
 const p=await b.newPage({viewport:{width:1440,height:900},offline:true})
 p.setDefaultTimeout(11000)
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 await p.goto(pathToFileURL(file).href)
 const ready=()=>p.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0))
 const w=()=>p.evaluate(()=>document.documentElement.scrollWidth)
 await ready()
 const links=await p.locator('a').evaluateAll(list=>list.map(n=>n.href))
 check(links.every(h=>existsSync(fileURLToPath(h))),'local links')
 for(const [width,height] of [[1440,900],[820,820],[390,790],[320,740]]){
  await p.setViewportSize({width,height})
  await p.evaluate(()=>scrollTo(0,0))
  check(await w()<=width,'layout '+width)
  if(!box&&[1440,390].includes(width)){
   const name='gallery-'+width+'.jpg'
   await p.screenshot({path:join(dir,name),type:'jpeg',quality:91})
   log.shots[name]=sha(join(dir,name))
  }
  for(let i=0;i<10;i++){
   const b=p.locator('#albumStrip button').nth(i)
   await b.click()
   await ready()
   const album=await p.locator('#daily').evaluate(im=>[im.alt,im.naturalWidth,im.naturalHeight,im.getBoundingClientRect().right])
   check(album[0]===await b.innerText()&&album[1]===1280&&album[2]===720&&album[3]<=width&&await b.getAttribute('aria-pressed')==='true'&&await w()<=width,'album '+width+' '+i)
  }
  for(let i=0;i<8;i++){
   await p.locator('.pin').nth(i).click()
   for(const d of [1,0]){
    await p.locator('#day button').nth(d).click()
    await ready()
    const name=(d?'night':'day')+'-spot'+[0,1,4,2,7,5,3,6][i]+'.jpg'
    check((await p.locator('#table').getAttribute('src')).endsWith(name)&&await w()<=width,'desk '+width+' '+name)
   }
   await p.locator('#spots button').first().click()
   await ready()
  }
  await p.locator('#day button').last().click()
  await ready()
  check((await p.locator('#table').getAttribute('src')).endsWith('night-map.jpg')&&await p.locator('.pin:visible').count()===8,'night '+width)
  await p.locator('#day button').first().click()
  await ready()
  for(let i=0;i<8;i++){
   await p.locator('#pairtabs button').nth(i).click()
   await ready()
   const s=await p.evaluate(()=>[...document.querySelectorAll('.frame img')].map(n=>[n.naturalWidth,n.naturalHeight,n.width,n.height]))
   check(await w()<=width&&s[0].join()===s[1].join()&&Math.abs(s[0][2]*s[0][1]/s[0][0]-s[0][3])<1.1,'pair '+width+'/'+i)
  }
  for(let [k,v] of [['Home',0],['ArrowRight',1],['End',100]]){
   await p.locator('input').press(k)
   check(await p.evaluate(v=>getComputedStyle(document.querySelector('.frame')).getPropertyValue('--cut').trim()===v+'%'&&getComputedStyle(document.querySelector('#before')).clipPath!=='none',v),'cut '+k+'/'+width)
  }
  await p.locator('#pairtabs button').first().click()
 }
 await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(n=>n.readyState>=1))
 const clip=await p.locator('#arrival').evaluate(v=>[v.currentSrc,v.duration,v.videoWidth,v.videoHeight,v.poster])
 check(clip[0].endsWith('Arrival.mp4')&&Math.abs(clip[1]-17.4)<.01&&clip[2]===1664&&clip[3]===936&&existsSync(fileURLToPath(clip[4])),'station clip')
 for(const t of [7.3,0]){
   await p.click('[data-train="'+t+'"]')
   await p.waitForFunction(t=>{const v=document.getElementById('arrival');return !v.paused&&!v.seeking&&v.currentTime>t+.04&&v.currentTime<t+2},t)
   log.checks.push('station '+t)
 }
 const v=await p.locator('#films video').evaluate(n=>[n.currentSrc,n.duration,n.videoWidth,n.videoHeight,n.poster])
 check(v[0].endsWith('LanternRoute.mp4')&&v[1]>48&&v[1]<98&&v[2]===1280&&v[3]===720&&existsSync(fileURLToPath(v[4])),'movie')
 const chapters=await p.locator('#chapters button').evaluateAll(ls=>ls.map(el=>Number(el.dataset.start)))
 check(chapters.length===10&&chapters.every(t=>Number.isFinite(t)),'chapters')
 for(let [k,t] of chapters.entries()){
   await p.locator('#chapters button').nth(k).click()
   await p.waitForFunction(t=>{const n=document.querySelector('#films video');return document.querySelector('#arrival').paused&&!n.paused&&!n.seeking&&n.currentTime>t+.04&&n.currentTime<t+2},t)
   await p.locator('#films video').evaluate(n=>n.pause())
   log.checks.push('plays '+t)
 }
 await p.waitForFunction(()=>document.getElementById('freight').readyState>=1)
 const f=await p.locator('#freight').evaluate(v=>[v.currentSrc,v.duration,v.videoWidth,v.videoHeight,v.poster])
 check(f[0].endsWith('Freight.mp4')&&Math.abs(f[1]-15.6)<.02&&f[2]===1664&&f[3]===936&&existsSync(fileURLToPath(f[4])),'trip movie')
 for(const t of [7.6,0]){
    await p.click('[data-leg="'+t+'"]')
    await p.waitForFunction(t=>{const n=document.getElementById('freight');return !n.seeking&&!n.paused&&n.currentTime>t+.04&&n.currentTime<t+2},t)
    check(await p.locator('#films video').evaluate(v=>v.paused),'trip playback '+t)
    await p.locator('#freight').evaluate(v=>v.pause())
 }
 await p.setViewportSize({width:1280,height:720})
 await p.click('.play')
 check(fileURLToPath(p.url())===game,'opens packaged HTML')
 await p.click('#whole',{timeout:24000})
 await p.click('#pause')
 await p.click('#turnPages')
 check(await p.locator('[data-leaf=book]').count()===1&&await p.locator('[data-leaf=carving]').count()===0,'new book only')
 check(await p.evaluate(()=>!location.search&&!window.__desk),'normal game')
 assert.deepEqual(log.errors,[])
 log.complete=true
 console.log(box?'Extracted':'Local',log.checks.length,'passed')
}finally{
 await b.close()
 if(!box)writeFileSync(join(dir,'gallery.json'),JSON.stringify(log,null,2))
}

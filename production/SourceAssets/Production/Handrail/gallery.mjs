import {resolve,join} from 'node:path'
import {createRequire} from 'node:module'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Handrail'),load=f=>JSON.parse(readFileSync(join(root,f+'.json'),'utf8'))
const h=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const build=load('build'),id=build.sha256.slice(0,10),prev=build.source.slice(0,10)
const page=join(root,'index.html'),file=resolve(root,'../../神明的桌面-空碟-RC46.html')
const tour=load('orbit/'+id+'/orbit'),old=load('../Laneway/orbit/'+prev+'/orbit')
assert.deepEqual(tour.cases,old.cases)
for(const [dir,r] of [['orbit/'+id,tour],['../Laneway/orbit/'+prev,old]]){
 assert.ok(r.complete&&Object.keys(r.shots).length===144)
 for(let [k,digest] of Object.entries(r.shots))assert.equal(h(join(root,dir,k)),digest)
}
writeFileSync(page,readFileSync('room.html','utf8').replaceAll('__ID__',id).replaceAll('__OLD__',prev))
const log={sha256:h(file),script:h('gallery.mjs'),page:h(page),checks:[],post:[],details:[],live:[],movies:[],errors:[],complete:false}
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--mute-audio']})
try{
 const p=await b.newPage({viewport:{width:1400,height:936},offline:true})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,160))})
 await p.goto(pathToFileURL(page).href)
 const spin=p.locator('#spin')
 for(const width of [1400,860,390,320]){
  await p.setViewportSize({width,height:width>800?936:810})
  await p.evaluate(()=>scrollTo(0,0))
  async function check(k,night=false){
   await p.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth===(i.id==="view"?1664:1280)),null,{timeout:4000})
   const src=id+'/'+(night?'night':'day')+'-'+k+'.jpg'
   assert.ok((await p.locator('#view').getAttribute('src')).endsWith(src),src)
   assert.equal(await spin.getAttribute('aria-valuenow'),String(5*k))
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'fits '+width)
   log.checks.push([width,src])
  }
  await check(0)
  if(width!==860)await p.screenshot({path:join(root,'gallery-'+width+'.jpg'),quality:92})
  for(const angle of [0,9,18,28,36,45,64]){
   await p.click('[data-angle="'+angle+'"]')
   await check(angle)
  }
  await p.click('#moon');await check(64,true)
  await spin.press('Home');await check(0,true)
  await spin.press('ArrowLeft');await check(71,true)
  await p.click('#sun');await check(71)
  await spin.press('ArrowRight');await check(0)
  await spin.scrollIntoViewIfNeeded()
  const box=await spin.boundingBox(),x=box.x+box.width*.69,y=box.y+box.height*.5
  await p.mouse.move(x,y);await p.mouse.down()
  await p.mouse.move(x-Math.max(440,box.width*.95)*.25,y,{steps:6});await p.mouse.up()
  await check(18)
  await p.click('[data-angle="0"]');await check(0)
  await p.click('[href="#post"]')
  const stops=await p.locator('#postal button').all()
  assert.equal(stops.length,8)
  for(const [i,button] of stops.entries()){
    await button.click()
    const f='tour/'+id+'/1280x720-'+(i%2?'night':'day')+'-spot'+[0,1,4,2,7,5,3,6][i]+'.jpg'
    await p.waitForFunction(f=>{
      const img=document.getElementById('paperShot')
      return img.complete&&img.naturalWidth===1280&&img.naturalHeight===720&&img.currentSrc.endsWith(f)
    },f)
    assert.equal(await p.locator('#paperLink').getAttribute('href'),f)
    assert.equal(await button.getAttribute('aria-pressed'),'true')
    assert.ok((await button.innerText()).includes(await p.innerText('#sheetTitle')))
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    log.post.push([width,f])
  }
  await stops[2].click()
  await p.waitForFunction(()=>document.getElementById('paperShot').complete&&document.getElementById('paperShot').currentSrc.endsWith('day-spot4.jpg'))
  if(width===1400||width===390)await p.locator('#post').screenshot({path:join(root,'post-'+width+'.jpg'),quality:94})
  await p.click('[href="#views"]')
  for(let item of await p.locator('#things button').all()){
   const key=await item.getAttribute('data-pick')
   await item.click()
   await p.waitForFunction(()=>[...document.querySelectorAll('#views img')].every(i=>i.complete&&i.naturalWidth===1280&&i.naturalHeight===720))
   for(let [type,link,image]of [['dolly','#lookLink','#near'],['signs','#mapLink','#where']]){
    const a=type+'/'+id+'/1280-day-'+key+'.jpg'
    assert.equal(await p.locator(link).getAttribute('href'),a)
    assert.ok((await p.locator(image).getAttribute('src')).endsWith(a))
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
   assert.equal(await item.getAttribute('aria-pressed'),'true')
   log.details.push([width,key])
  }
 }
 await p.click('[href="#letters"]')
 await p.waitForFunction(()=>location.hash==='#letters')
 await p.click('[href="#paws"]')
 await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.readyState>=1))
 for(const movie of await p.locator('video').all()){
  const result=await movie.evaluate(async v=>{
    const play=v.play()
    await play
    await new Promise(resolve=>v.requestVideoFrameCallback(resolve))
    v.pause()
    return [v.videoWidth,v.videoHeight,v.duration,v.currentSrc.split('/').pop()]
  })
  log.movies.push(result)
  assert.deepEqual(result.slice(0,3),result[3]==="constellation.mp4"?[1280,720,38]:result[3]==="butterfly.mp4"?[1280,720,15.2]:result[3]==="listen.mp4"?[1280,720,12.8]:[1664,936,result[3]==="turn.mp4"?22:3.6])
 }
 assert.ok(log.movies.length===6)
 await p.click('.play')
 assert.equal(fileURLToPath(p.url()),file)
 await p.click('#whole',{timeout:25000})
 await p.waitForTimeout(620)
 await p.keyboard.press('v');await p.waitForSelector('#pinKey',{timeout:8000})
 await p.keyboard.press('m');await p.waitForSelector('#postmarks')
 assert.equal(await p.locator('#postmarks button:visible').count(),8)
 // No debug URL or manual clock. Verify the same physical targets after
 // resizing the already open map from a phone-shaped to a landscape viewport.
 await p.setViewportSize({width:1280,height:720})
 await p.keyboard.press('Escape')
 const marks=p.locator('#postmarks'),tip=p.locator('#edgeTip')
 await marks.waitFor({state:'hidden',timeout:4000})
 await p.waitForTimeout(1400)
 for(const [x,y,name]of [[162,347,'线轴'],[1122,350,'颜料瓶'],[311,449,'橘猫']]){
   await p.mouse.move(x,y)
   await tip.waitFor({state:'visible',timeout:4500})
   const label=await tip.textContent()
   assert.ok(label.includes(name)&&label.includes('滚轮推近'),label)
   await p.keyboard.press('m')
   await marks.waitFor({state:'visible',timeout:4000})
   await tip.waitFor({state:'hidden',timeout:4000})
   await p.keyboard.press('Escape')
   await marks.waitFor({state:'hidden',timeout:4000})
   await tip.waitFor({state:'visible',timeout:4000})
   await p.mouse.move(640,360)
   await tip.waitFor({state:'hidden',timeout:4000})
   log.live.push(label)
 }
 // Follow actual camera settling on the unpacked single player, no test clock.
 await p.keyboard.press('m')
 await marks.waitFor({state:'visible'})
 await p.keyboard.press('1')
 await p.waitForSelector('#stitches[data-stars="1"]',{timeout:5500})
 assert.equal(await p.locator('#postmarks .stitched').count(),1)
 await p.keyboard.press('ArrowRight')
 await p.waitForSelector('#stitches[data-stars="2"]',{timeout:5600})
 await p.keyboard.press('Escape')
 await marks.waitFor({state:'visible',timeout:5300})
 log.trail=await p.locator('#postmarks button.stitched').evaluateAll(bs=>bs.map(b=>b.getAttribute('aria-label')+'，'+b.getAttribute('aria-description')))
 assert.deepEqual(log.trail,['1 书顶的蓝鸟，已看过','2 画家的脚印，已看过'])
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 await b.close();writeFileSync(join(root,'gallery.json'),JSON.stringify(log,null,2))
}
console.log(log.complete,log.checks.length)

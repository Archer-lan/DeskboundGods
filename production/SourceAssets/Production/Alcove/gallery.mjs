import {resolve,join} from 'node:path'
import {createRequire} from 'node:module'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve(process.argv[2]),id=process.argv[3]
const h=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const page=join(root,'index.html'),file=resolve(root,'../../神明的桌面-空碟-RC54.html')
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
  const front=p.locator('#front')
  await front.scrollIntoViewIfNeeded()
  await p.evaluate(()=>scrollTo(0,0))
  await p.waitForFunction(()=>[...document.querySelectorAll('#front img')].length===3&&[...document.querySelectorAll('#front img')].every(img=>img.complete&&img.naturalWidth===1664))
  const group=p.locator('#flip button')
  async function view(n,shot=true){
    const result=await front.evaluate((node,n)=>{
      const frame=node.getBoundingClientRect(),buttons=[...node.querySelectorAll('button,a')]
      const bounds=buttons.every(el=>{
        const r=el.getBoundingClientRect()
        return r.x>=frame.x-1&&r.right<=frame.right+1&&r.top>=frame.top&&r.bottom<=frame.bottom+1&&r.height>=28
      })
      const click=buttons.every(el=>{
        const r=el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      })
      const text=node.querySelector('#verse')
      return {bounds,click,sel:node.dataset.view,active:node.querySelectorAll('button[aria-pressed=true]').length,
        page:document.documentElement.scrollWidth<=innerWidth,text:text.innerText,selected:buttons.filter(el=>el.tagName==='BUTTON')[n].getAttribute('aria-pressed')}
    },n)
    assert.ok(result.bounds&&result.click&&result.page&&result.active===1&&result.selected==='true'&&result.sel===''+n&&result.text.includes(['孩子','黄铅笔','一盏灯'][n]),width+' '+JSON.stringify(result))
    await p.waitForFunction(n=>[...document.querySelectorAll('#front img')].every((el,i)=>+getComputedStyle(el).opacity===(i===n?1:0)),n)
    if(shot)await front.screenshot({path:join(root,'poster-'+width+'-'+n+'.jpg'),quality:96})
    ;(log.covers??=[]).push([width,n,result.text])
  }
  await view(0)
  await group.nth(1).click();await view(1)
  await group.nth(1).press('ArrowRight');await view(2)
  await group.nth(2).press('Home');await view(0,false)
  await p.locator('#front a[href="#stage"]').click()
  assert.ok(p.url().endsWith('#stage'))
  await p.locator('a[href="#arrival"]').first().click()
  const collection=p.locator('#keepsakes')
  await p.locator('#stage a[href="#keepsakes"]').first().click()
  const options=collection.locator('#leaves button')
  const section=collection.locator('.window')
  assert.ok(await p.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(el=>el.id);return ids.length===new Set(ids).size}))
  for(let side of ['day','night']){
    if(side==='night')await p.click('#dusk')
    for(let i=0;i<20;i++){
       if(i%5===0)await collection.locator('#roomShelves button').nth(i/5).click()
       assert.equal(await collection.locator('#leaves button:visible').count(),5)
       if(i%5===0||i%2===0)await options.nth(i).click()
       else await options.nth(i-1).press('ArrowRight')
       const dest='walk/'+log.sha256.slice(0,10)+'/'+side+'-'+i+'-print.jpg'
       await p.waitForFunction(src=>{
         let img=document.querySelector('#kept')
         return img.complete&&img.naturalWidth===1664&&img.currentSrc.endsWith(src)&&img.closest('a').href.endsWith(src)
       },dest)
       const title=await options.nth(i).textContent()
       assert.equal(title,await p.innerText('#mount'))
       assert.equal(await options.nth(i).getAttribute('aria-pressed'),'true')
       assert.equal(await p.locator('#leaves [aria-pressed="true"]').count(),1)
       assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
       if((i===3&&side==='day')||(i===0&&side==='night'))await section.screenshot({path:join(root,'room-'+width+'-'+side+'.jpg'),quality:95})
       ;(log.corners??=[]).push([width,side,title])
    }
  }
  await p.click('#dusk')
  await options.nth(19).press('ArrowRight');await options.nth(0).press('ArrowLeft');await options.nth(19).press('Home');assert.equal(await p.innerText('#mount'),'月相钟')
  await p.locator('#ride summary').click()
  assert.ok(await p.locator('#ride video').isVisible())
  await p.locator('#ride summary').click()
  await p.locator('#front .peek').click()
  const frame=await p.locator('#arrival video').boundingBox()
  assert.ok(frame.width>180&&frame.x>=0&&frame.x+frame.width<=width+1)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.evaluate(()=>scrollTo(0,0))
  async function check(k,night=false){
   await p.waitForFunction(()=>[...document.images].filter(i=>!i.closest('#front,#keepsakes')).every(i=>i.complete&&i.naturalWidth===(i.id==="view"?1664:1280)),null,{timeout:4000})
   const src='orbit/'+log.sha256.slice(0,10)+'/'+(night?'night':'day')+'-'+k+'.jpg'
   assert.ok((await p.locator('#view').getAttribute('src')).endsWith(src),src)
   assert.equal(await spin.getAttribute('aria-valuenow'),String(5*k))
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'fits '+width)
   log.checks.push([width,src])
  }
  await check(0)
  await p.click('#seamGuide summary')
  for(const [n,view] of ['fold','three','fold'].entries()){
    if(n===1)await p.click('#hemButton')
    if(n===2)await p.locator('#hemButton').press('Enter')
    const asset='stamps/'+id+'/1280x720-night-'+view+'.jpg'
    await p.waitForFunction(url=>{
      const img=document.getElementById('hemFrame')
      return img.currentSrc.endsWith(url)&&img.complete&&img.naturalWidth===1280&&img.naturalHeight===720
    },asset)
    assert.ok(await p.evaluate(url=>{
      const large=document.getElementById('hemZoom')
      return large.href.endsWith(url)&&getComputedStyle(document.getElementById('hemDetail')).backgroundImage.includes(url)&&document.documentElement.scrollWidth<=innerWidth
    },asset))
    assert.equal(await p.innerText('#hemButton'),view==='fold'?'展开寻景图':'收起寻景图')
    if(n<2&&(width===1400||width===320))await p.locator('#seamGuide').screenshot({path:join(root,'sample-'+width+'-'+view+'.jpg'),quality:95})
    log.checks.push(['hem',width,view])
  }
  await p.click('#seamGuide summary')
  await p.click('#fieldGuide summary')
  assert.ok(await p.isVisible('#fieldGuide img'))
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.click('#fieldGuide summary')
  await p.evaluate(()=>scrollTo(0,0))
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
 await p.click('[href="#grain"]')
 await p.waitForFunction(()=>location.hash==='#grain')
 assert.ok(await p.locator('#grain video').isVisible())
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 log.checks.push('grain link')
 await p.click('[href="#letters"]')
 await p.waitForFunction(()=>location.hash==='#letters')
 await p.click('[href="#paws"]')
 await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.readyState>=1))
 await p.locator('#ride summary').click()
 for(const movie of await p.locator('video').all()){
  const result=await movie.evaluate(async v=>{
    const play=v.play()
    await play
    await new Promise(resolve=>v.requestVideoFrameCallback(resolve))
    v.pause()
    return [v.videoWidth,v.videoHeight,v.duration,v.currentSrc.split('/').pop()]
  })
  log.movies.push(result)
  assert.deepEqual(result.slice(0,3),["letter.mp4","cabinet.mp4"].includes(result[3])?[1280,720,20]:result[3]==="constellation.mp4"?[1280,720,38]:result[3]==="butterfly.mp4"?[1280,720,15.2]:result[3]==="grain.mp4"?[1280,720,18]:result[3]==="listen.mp4"?[1280,720,12.8]:[1664,936,result[3]==="turn.mp4"?22:3.6])
 }
 assert.ok(log.movies.length===9)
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
   assert.ok(label.includes(name)&&label.includes('C 看正面')&&label.includes(name==='橘猫'?'轻点摸摸':'轻点走近'),label)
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

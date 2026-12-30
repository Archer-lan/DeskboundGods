import {createRequire} from 'node:module'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {drag,letGo} from '../../../Game/Prayer/tests/play.mjs'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const dest=resolve('../../../Builds/Production/Loupe')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={complete:false,script:sha('narrow.mjs'),errors:[],cases:{},pictures:{}}
try{
 for(let [build,width,height] of [['Rim',760,920],['Loupe',760,920],['Loupe',640,800],['Loupe',840,1150]]){
  const id=build+'-'+width
  const file=resolve(dest,'..',build,'game.html')
  const page=await browser.newPage({viewport:{width,height},offline:true})
  const r=log.cases[id]={sha256:sha(file)}
  page.on('pageerror',e=>log.errors.push(e.message))
  const photo=async label=>{
   const name=id+'-'+label+'.jpg',path=join(dest,name)
   await page.screenshot({path,quality:94});log.pictures[name]=sha(path)
  }
  const advance=n=>page.evaluate(n=>{for(let i=0;i<n;i+=4)__desk.advance(Math.min(4,n-i))},n)
  const info=()=>page.evaluate(()=>{
    const d=__desk,s=d.snapshot(),a=d.anchors(),c=a.cookie
    return {w:innerWidth,h:innerHeight,cookie:c,camera:s.camera,active:document.elementFromPoint(c.x,c.y)?.id==='desk',tick:s.s.tick,eaten:s.s.eaten,pieces:s.s.pieces}
  })
  await page.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
  await page.click('#whole');await advance(247)
  r.home=await info()
  console.log(id,r.home.cookie,r.home.active)
  if(width===760)await photo('home')
  if(build==='Loupe'){
    assert.ok(r.home.active&&r.home.cookie.x<width-25)
    const preview=await drag(page,'cookie',{x:-1.2,z:-3.05},.427)
    assert.ok(preview?.valid)
    if(width===760)await photo('dish')
    await letGo(page)
    for(let i=0;i<60;i++){
      await advance(8)
      if((await info()).eaten===6)break
    }
    r.after=await info()
    assert.ok(r.after.eaten===6&&r.after.pieces===1)
    const order=await page.evaluate(()=>__desk.snapshot().s.log.filter(e=>['feed','pickup','collect','eat'].includes(e.kind)).map(e=>e.kind))
    assert.deepEqual(order,['feed','pickup','collect','eat']);r.order=order
    await page.keyboard.press('v');await advance(48)
    r.wide=await info()
    await page.click('#pause');await page.reload();await page.waitForSelector('#resume')
    r.resumed=await info()
    assert.deepEqual(r.wide.camera,r.resumed.camera)
    await page.click('#resume')
    await page.setViewportSize({width:1280,height:720});await page.waitForTimeout(180);await advance(16)
    r.expanded=await info()
    assert.ok(Math.abs(r.expanded.camera.zoom-54.8)<.02)
    await page.keyboard.press('Home');await advance(48)
    r.back=await info()
    assert.equal(r.back.camera.zoom,32)
  }
  await page.close()
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 writeFileSync(join(dest,'narrow.json'),JSON.stringify(log,null,2))
 await browser.close()
}

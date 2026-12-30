import {resolve,join} from 'node:path'
import {createRequire} from 'node:module'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Hearthside'),load=f=>JSON.parse(readFileSync(join(root,f+'.json'),'utf8'))
const h=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const build=load('build'),id=build.sha256.slice(0,10),prev=build.source.slice(0,10)
const page=join(root,'index.html'),file=resolve(root,'../../神明的桌面-空碟-RC39.html')
const tour=load('orbit/'+id+'/orbit'),old=load('../Cartography/orbit/'+prev+'/orbit')
assert.deepEqual(tour.cases,old.cases)
for(const [dir,r] of [['orbit/'+id,tour],['../Cartography/orbit/'+prev,old]]){
 assert.ok(r.complete&&Object.keys(r.shots).length===144)
 for(let [k,digest] of Object.entries(r.shots))assert.equal(h(join(root,dir,k)),digest)
}
writeFileSync(page,readFileSync('room.html','utf8').replaceAll('__ID__',id).replaceAll('__OLD__',prev))
const log={sha256:h(file),script:h('gallery.mjs'),page:h(page),checks:[],errors:[],complete:false}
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
  async function check(k,night=false,past=false){
   await p.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth===1664),null,{timeout:4000})
   const src=(past?prev:id)+'/'+(night?'night':'day')+'-'+k+'.jpg'
   assert.ok((await p.locator('#view').getAttribute('src')).endsWith(src),src)
   assert.equal(await spin.getAttribute('aria-valuenow'),String(5*k))
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'fits '+width)
   log.checks.push([width,src])
  }
  await check(64)
  if(width!==860)await p.screenshot({path:join(root,'gallery-'+width+'.jpg'),quality:92})
  for(const angle of [0,9,18,36,54,64]){
   await p.click('[data-angle="'+angle+'"]')
   await check(angle)
  }
  await p.click('#moon');await check(64,true)
  await p.click('#before');await check(64,true,true)
  await spin.press('Home');await check(0,true,true)
  await spin.press('ArrowLeft');await check(71,true,true)
  await p.click('#sun');await p.click('#before');await check(71)
  await spin.press('ArrowRight');await check(0)
  await spin.scrollIntoViewIfNeeded()
  const box=await spin.boundingBox(),x=box.x+box.width*.69,y=box.y+box.height*.5
  await p.mouse.move(x,y);await p.mouse.down()
  await p.mouse.move(x-Math.max(440,box.width*.95)*.25,y,{steps:6});await p.mouse.up()
  await check(18)
  await p.click('[data-angle="64"]')
 }
 await p.click('.play')
 assert.equal(fileURLToPath(p.url()),file)
 await p.click('#whole',{timeout:25000})
 await p.waitForTimeout(620)
 await p.keyboard.press('v');await p.waitForSelector('#pinKey',{timeout:8000})
 await p.keyboard.press('m');await p.waitForSelector('#postmarks')
 assert.equal(await p.locator('#postmarks button:visible').count(),8)
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 await b.close();writeFileSync(join(root,'gallery.json'),JSON.stringify(log,null,2))
}
console.log(log.complete,log.checks.length)

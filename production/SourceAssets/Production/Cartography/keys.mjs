import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Cartography'),file=resolve(root,process.argv.includes('--trial')?'Testing/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'keys',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('keys.mjs'),errors:[],complete:false,cases:{},turns:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'keys.json'),JSON.stringify(log,null,2))
const page=await b.newPage({viewport:{width:1280,height:720},offline:true})
page.on('pageerror',e=>log.errors.push(e.message))
const key=k=>page.keyboard.press(k)
const cases=[[1280,720],[390,740],[320,320],[740,390],[568,320],[820,410],[1440,450]]
const shot=async name=>{
 const pic=name+'.jpg'
 await page.screenshot({path:join(folder,pic),quality:93})
 log.shots[pic]=sha(join(folder,pic))
}
try{
 await page.goto(pathToFileURL(file).href)
 await page.click('#whole')
 await page.waitForTimeout(530)
 await key('v')
 await page.waitForSelector('#pinKey')
 await page.waitForTimeout(570)
 for(const [width,height] of cases){
  const name=width+'x'+height
  const items=log.cases[name]=[]
  await page.setViewportSize({width,height})
  const calm=width<800
  await page.emulateMedia({reducedMotion:calm?'reduce':'no-preference'})
  await page.mouse.move(1,1)
  await page.waitForTimeout(360)
  await key('m')
  await page.waitForSelector('#postmarks')
  await page.waitForTimeout(360)
  for(let i=0;i<34&&items.length<8;i++){
   await key('Tab')
   const data=await page.evaluate(()=>{
    const a=document.activeElement
    if(!a.matches('#postmarks button'))return null
    const rect=el=>{const r=el.getBoundingClientRect();return [r.left,r.top,r.width,r.height,r.right,r.bottom]}
    const ring=getComputedStyle(a,':before'),text=a.querySelector('span')
    return {index:Number(a.firstChild.innerText),label:a.getAttribute('aria-label'),caption:text.innerText,rect:rect(text),
      key:a.getAttribute('aria-keyshortcuts'),active:a.matches(':focus-visible'),gold:getComputedStyle(a).backgroundColor,
      weight:ring.borderTopWidth,ring:ring.animationName,button:getComputedStyle(a).animationName}
   })
   if(data&&!items.some(q=>q.index===data.index)){
     items.push(data)
     if(data.index===6||(height===390&&data.index===1)){
       await page.waitForTimeout(300)
       await shot(name+'-focus'+data.index)
     }
   }
  }
  console.log(name,items.map(d=>[d.index,d.caption,d.rect[0],d.rect[1],d.gold]))
  if(items.length!==8){
    await shot(name+'-diagnosis')
    console.log(await page.evaluate(()=>[document.activeElement.outerHTML.slice(0,80),document.hasFocus(),document.getElementById('postmarks').hidden,document.querySelectorAll('#postmarks button:not([hidden])').length]))
  }
  assert.deepEqual(items.map(q=>q.index).sort(),[1,2,3,4,5,6,7,8])
  for(const d of items){
   assert.ok(d.active&&d.key===String(d.index)&&d.label.startsWith(d.key+' ')&&d.weight==='3px')
   assert.ok(d.gold==='rgb(255, 223, 144)'&&d.rect[2]>0&&d.caption.length>=2)
   assert.ok(d.rect[0]>=0&&d.rect[1]>=0&&d.rect[4]<=width&&d.rect[5]<=height)
   if(calm)assert.ok(d.ring==='none'&&d.button==='none')
  }
  await key('Enter')
  await page.waitForSelector('#edgeName',{timeout:4000})
  assert.equal(await page.innerText('#edgeName'),items.at(-1).label.slice(2))
  await key('Escape')
  await page.waitForSelector('#postmarks',{timeout:4000})
  await page.waitForTimeout(500)
  const turns=log.turns[name]=[]
  for(let i=0;i<8;i++){
    await page.mouse.move(width*.91,height*.47)
    await page.mouse.down({button:'right'})
    await page.mouse.move(width*.91-45/.19,height*.47,{steps:6})
    await page.mouse.up({button:'right'})
    await page.mouse.move(1,1)
    await page.waitForTimeout(270)
    await key('Shift')
    const data=await page.evaluate(()=>{
      const pins=[...document.querySelectorAll('#postmarks button')]
      const rs=pins.map(p=>p.getBoundingClientRect())
      return pins.map((p,i)=>{
        p.focus({preventScroll:true})
        const r=p.querySelector('span').getBoundingClientRect()
        const conflicts=rs.filter(s=>r.left<s.right&&r.right>s.left&&r.top<s.bottom&&r.bottom>s.top).length
        return [rs[i].x,rs[i].y,r.width,Math.min(r.top,r.left,innerWidth-r.right,innerHeight-r.bottom),conflicts]
      })
    })
    turns.push(data)
    assert.equal(data.length,8)
    assert.ok(data.every(r=>r[2]>0&&r[3]>=0&&(width>=820&&height>=500||!r[4])),name+' rotation '+i+' '+JSON.stringify(data))
  }
  assert.ok(new Set(turns.map(t=>t[0].slice(0,2).join())).size>=7)
  await key('Escape')
  await page.waitForSelector('#postmarks',{state:'hidden',timeout:4000})
  assert.equal(await page.evaluate(()=>document.activeElement.id),'pinKey')
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

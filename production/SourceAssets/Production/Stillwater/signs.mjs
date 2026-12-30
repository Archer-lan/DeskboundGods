import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Stillwater'),file=resolve(root,process.argv.includes('--old')?'../Viewfinder/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'signs',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('signs.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'signs.json'),JSON.stringify(log,null,2))
const run=async(w,h,mode)=>{
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:mode==='calm'?'reduce':'no-preference'})
 p.on('pageerror',e=>{console.log(e.message);log.errors.push(e.message)})
 p.on('console',m=>{if(['error','warning'].includes(m.type())){console.log(m.text().slice(0,460));if(m.type()==='error')log.errors.push(m.text())}})
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 const snap=async label=>{
   await p.waitForTimeout(120)
   let k=w+'-'+mode+'-'+label+'.jpg'
   await p.screenshot({path:join(folder,k),quality:95})
   log.shots[k]=sha(join(folder,k))
 }
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(mode==='low'?'&low':''))
  await p.waitForSelector('#whole',{timeout:16000})
  await p.click('#whole')
  await step(255)
  await p.keyboard.press('v')
  await step(65)
  const camera=()=>p.evaluate(()=>__desk.snapshot().camera)
  const project=([x,z,y])=>p.evaluate(([x,z,y])=>__desk.screen({x,z},y),[x,z,y])
  const start=await camera()
  const count=()=>p.evaluate(()=>__desk.snapshot().inputs.length)
  const n=await count()
  const mouseWheel=async(u,v,d)=>{
    await p.mouse.move(u,v)
    await p.mouse.wheel(0,d)
    await p.waitForTimeout(22)
    await step(10)
  }
  const targets={kitten:[-25.38,-2.09,-9.62],rabbit:[-3,-17.75,-2.1],tea:[10.6,-19.6,-6],stars:[31,24,-3.54],glass:[-31,23,-3.6],basket:[-23.78,-19,-7.87],books:[24.9,-5.5,-6.4],case:[25,-20,-5],village:[-4,1,.1],pigment:[35,1.45,-.6],thread:[-35,2.1,-1.2],roll:[-4,18,-11.6],parcel:[2.3,-29.9,0]}
  const spin=async n=>{
    const x=w*.86,y=h*.46
    for(let i=0;i<n;i++){
      await p.mouse.move(x,y);await p.mouse.down({button:'right'})
      await p.mouse.move(x-45/.19,y,{steps:6});await p.mouse.up({button:'right'})
      await step(5)
    }
  }
  const names={kitten:'橘猫',tea:'柠檬茶',rabbit:'布兔',stars:'星球仪',glass:'望远镜',basket:'毛线篮',books:'书上的灯',case:'旅行箱',roll:'卷图',pigment:'颜料瓶',thread:'线轴',parcel:'待寄的包裹'}
  const tip=p.locator('#edgeTip')
  for(let [name,xyz] of Object.entries(targets)){
    if(name==='village')continue
    if(name==='roll')await spin(4)
    let m=await project(xyz)
    if(m.x<4||m.x>=w-4||m.y<4||m.y>=h-4||!await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='desk',m))continue
    const r=log.cases[mode+'-'+name]={m}
    await p.mouse.move(m.x,m.y);await step(3)
    r.immediate=await tip.isVisible()
    await p.waitForTimeout(380);await step(3)
    r.text=await tip.innerText()
    r.box=await tip.boundingBox()
    if(mode==='day'||['kitten','tea'].includes(name))await snap(name)
    console.log(mode,name,r.immediate,r.text,r.box?.x)
    assert.ok(!r.immediate&&r.box&&r.text.includes(names[name])&&r.text.includes("滚轮推近"))
    const a=r.box
    assert.ok(a.x>=0&&a.y>=0&&a.x+a.width<=w&&a.y+a.height<=h)
    assert.ok(a.y>m.y||a.y+a.height<m.y)
    if(name==='kitten'){
      await p.keyboard.press('m');await step(3)
      assert.ok(await p.isVisible('#postmarks')&&!await tip.isVisible())
      await p.keyboard.press('Escape');await step(3)
      assert.ok(!await p.isVisible('#postmarks'))
      await p.waitForTimeout(380);await step(3)
      assert.ok(await tip.isVisible())
    }
    await p.mouse.move(w*.5,h*.48);await step(3)
    assert.ok(!await tip.isVisible())
    assert.equal(await count(),n)
    assert.equal((await camera()).zoom,start.zoom)
    r.pass=true
  }
 }finally{write();await p.close()}
}
try{
 for(let args of [[1280,720,'day'],[640,360,'low'],[390,740,'calm'],[1720,660,'wide']]){
  if(!process.argv.slice(2).filter(k=>!k.startsWith("--")).length||process.argv.slice(2).includes(args[2]))await run(...args)
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

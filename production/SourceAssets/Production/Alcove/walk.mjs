import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Alcove'),file=join(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'walk',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio']})
const turns=JSON.parse(readFileSync('tour.json','utf8'))
const log={sha256:sha(file),script:sha('walk.mjs'),complete:false,shots:{},cases:{},errors:[]}
const save=()=>writeFileSync(join(folder,'walk.json'),JSON.stringify(log,null,2))
async function test(width,height,mode){
 const p=await b.newPage({viewport:{width,height},offline:true,reducedMotion:mode==='calm'?'reduce':'no-preference'})
 const r=log.cases[mode]={width,height,items:[],checks:[]}
 p.on('pageerror',e=>{console.log(e.message);log.errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,300));log.errors.push(m.text().slice(0,300))}})
 const cam=()=>p.evaluate(()=>__desk.snapshot().camera)
 const count=()=>p.evaluate(()=>__desk.snapshot().inputs.length)
 const step=n=>p.evaluate(n=>{for(let j=0;j<n;j+=2)__desk.advance(Math.min(2,n-j))},n)
 const shot=async s=>{let k=mode+'-'+s+'.jpg',dest=join(folder,k);await p.screenshot({path:dest,quality:93,timeout:5000});log.shots[k]=sha(dest)}
 const press=async k=>{await p.keyboard.press(k);await step(48)}
 const click=async k=>{await p.click('#'+k,{timeout:2200});await step(48)}
 const check=(pass,s)=>{assert.ok(pass,s);r.checks.push(s)}
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(mode==='low'?'&low':''))
  await p.click('#whole',{timeout:16000})
  await step(370)
  if(mode==='night'){const {x,y}=await p.evaluate(()=>__desk.anchors().switch);await p.mouse.click(x,y);await step(57)}
  await press('v');await step(25)
  const origin=await cam(),before=await count()
  await shot('survey')
  await click('shelfWalk')
  for(let [i,[name,x,z,y,d,yaw,pitch]] of turns.entries()){
    if(i>0){if(i%2)await press('ArrowRight');else await click('shelfNext')}
    let [actual,visible,layout,screen]=await p.evaluate(([x,z,y])=>{
        const by=id=>document.getElementById(id),rect=id=>by(id).getBoundingClientRect()
        const a=rect('shelfNav'),home=rect('home')
        const within=a.left>=0&&a.right<=innerWidth&&a.bottom<=innerHeight
        const safe=home.x>=a.right||home.right<=a.left||home.y>=a.bottom||home.bottom<=a.top
        const ok=['shelfNext','shelfPrev','shelfReturn'].every(id=>{let u=rect(id);return by(id).contains(document.elementFromPoint(u.x+u.width/2,u.y+u.height/2))})
        return [by('cabinetBack').textContent,!by('shelfNav').hidden,{within,safe,ok},__desk.screen({x,z},y)]
    },[x,z,y])
    const camera=await cam(),offset=Math.hypot(screen.x-width/2,screen.y-height/2)
    r.items.push({actual,visible,layout,camera,offset})
    await shot(i)
    if(mode==='day'||mode==='night'){
      let k=mode+'-'+i+'-print.jpg',dest=join(folder,k)
      const data=await p.evaluate(()=>{
         __desk.subframe(.5)
         const el=document.getElementById('desk')
         if(el.width!==1664||el.height!==936)throw Error('unexpected render resolution')
         return el.toDataURL('image/jpeg',.955).split(',')[1]
      })
      writeFileSync(dest,Buffer.from(data,'base64'))
      log.shots[k]=sha(dest)
    }
    console.log(mode,name,actual,JSON.stringify(layout),offset.toFixed(2))
    assert.ok(actual===name&&visible&&Math.abs(camera.zoom-d/Math.min(1,width/height))<.001&&Math.abs(camera.yaw-yaw)<.001&&Math.abs(camera.pitch-pitch)<.001&&offset<.1&&Object.values(layout).every(Boolean))
    save()
  }
  const name=()=>p.locator('#cabinetBack').textContent()
  await click('shelfNext');check(await name()===turns[0][0],'forward wrap')
  await press('ArrowLeft');check(await name()===turns.at(-1)[0],'keyboard backwards')
  await click('shelfPrev');check(await name()===turns.at(-2)[0],'button backwards')
  await click('shelfReturn')
  const same=async()=>{const c=await cam();return Math.abs(c.yaw-origin.yaw)+Math.abs(c.zoom-origin.zoom)+Math.abs(c.pitch-origin.pitch)+Math.hypot(c.focus.x-origin.focus.x,c.focus.z-origin.focus.z)<.001&&!await p.isVisible('#shelfNav')}
  check(await same(),'returns to origin')
  await p.focus('#shelfWalk');await press('Enter');check(await p.isVisible('#shelfNav'),'keyboard entry')
  await press('Escape');check(await same()&&!await p.isVisible('#note[open]'),'Escape before pause')
  check((await count())===before,'no play commands')
  r.pass=true
 }catch(e){await shot('problem');throw e}finally{save();await p.close()}
}
try{
 for(const s of [[1280,720,'day'],[1280,720,'night'],[640,360,'low'],[320,640,'thin'],[390,740,'calm'],[1720,660,'wide']])if(process.argv.length<3||process.argv.includes(s[2]))await test(...s)
 assert.deepEqual(log.errors,[]);log.complete=true
}finally{save();await b.close()}
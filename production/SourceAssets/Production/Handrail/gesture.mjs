import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Handrail'),file=resolve(root,process.argv.includes('--old')?'../Laneway/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'gesture',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('gesture.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'gesture.json'),JSON.stringify(log,null,2))
const old=process.argv.includes('--old')
const run=async(person,start,yaw,mode)=>{
 const calm=mode==='calm',low=mode==='low',w=calm?390:low?640:1280,h=calm?740:low?360:720
 const key=[person,start,yaw,mode].join('-')
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:calm?'reduce':'no-preference'})
 const record=log.cases[key]={w,h,person,start,yaw,mode,pass:false}
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=5)__desk.advance(Math.min(5,n-i))},n)
 const shot=async tag=>{
    const file=key+'-'+tag+'.jpg'
    await p.screenshot({path:join(folder,file),quality:94})
    log.shots[file]=sha(join(folder,file))
 }
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro'+(low?'&low':''))
  await p.click('#whole',{timeout:24000});await step(start)
  await p.click('#pause');await p.click('[data-villager='+person+']');await step(30)
  if(yaw){
    const x=w*.84,y=h*.33
    for(let turn=yaw;turn>0;turn-=70){
       await p.mouse.move(x,y);await p.mouse.down({button:'right'});await p.mouse.move(x-Math.min(turn,70)/.19,y,{steps:5});await p.mouse.up({button:'right'})
    }
  }
  await p.mouse.move(w*.45,h*.53);await p.mouse.wheel(0,-525);await p.waitForTimeout(175)
  await p.mouse.move(37,h*.57);await step(40)
  const shotIndex=['day','calm'].includes(mode)&&[0,90].includes(yaw)
  // Same timestamps in each baseline, even under render load. Only clock and
  // pointer inputs are supplied. Simulation and camera advance inside the game.
  const startAt=await p.evaluate(id=>{
    const a=__desk.anchors()[id]
    for(let y of [0,8,-8,21,-21,38,-38])for(let x of [0,12,-12]){
      if(__desk.pick(a.x+x,a.y+y)?.target===id)return [a.x+x,a.y+y]
    }
  },person)
  if(!startAt)throw Error('no target')
  await p.mouse.move(...startAt)
  await p.evaluate(()=>{
    const now=performance.now.bind(performance)
    window.clockStart=now()
    window.frameAt=0
    addEventListener('pointerdown',e=>{window.clockStart=e.timeStamp},{once:true,capture:true})
    window.handFrame=(id,step)=>{
      if(step){
        window.frameAt++
        try{
          Object.defineProperty(performance,'now',{configurable:true,value:()=>window.clockStart+window.frameAt*50})
          __desk.advance(1)
        }finally{delete performance.now}
      }
      const p=__desk.anchors()[id],z=__desk.snapshot(),ring=document.getElementById('hold'),rect=ring.getBoundingClientRect()
      return {tick:z.s.tick,x:p.x,y:p.y,z:z.camera.zoom,motion:z.s.people[id].motion,follow:z.camera.follow,actions:z.inputs.length,lift:z.ui.lifted,
       ring:ring.hidden?null:[rect.left+rect.width*.5,rect.top+rect.height*.5],distance:ring.hidden?null:Math.hypot(rect.left+rect.width*.5-p.x,rect.top+rect.height*.5-p.y)}
    }
  })
  const frame=(step=true)=>p.evaluate(([id,step])=>handFrame(id,step),[person,step])
  const rows=record.rows=[await frame(false)]
  await p.mouse.down()
  for(let i=1;i<=33;i++){
    if(i===20){
      if(yaw===90||mode==='low')await p.mouse.up()
      else await p.keyboard.press('Escape')
    }
    rows.push(await frame())
    if(shotIndex&&[5,18,33].includes(i))await shot('frame'+i)
  }
  if(yaw!==90&&mode!=='low')await p.mouse.up()
  record.held=rows.findIndex(t=>t.lift===person)
  record.errorPx=Math.max(...rows.map(r=>r.distance||0))
  record.returnPx=rows.at(-1).y-rows[0].y
  record.rise=rows[18].y-rows[0].y
  record.impact=rows[8].y-rows[7].y
  record.fall=rows[19].y-rows[20].y
  console.log(key,record.held,record.errorPx.toFixed(2),record.returnPx.toFixed(2),record.rise.toFixed(2),record.impact.toFixed(2),record.fall.toFixed(2))
  assert.equal(record.held,8)
  assert.ok(rows.every((t,i)=>t.follow===person&&t.actions===0&&t.tick===rows[0].tick+i&&!!t.ring===(i>=2&&i<8)&&!!t.lift===(i>=8&&i<20)))
  if(!old){
    assert.ok(record.errorPx<.1&&Math.abs(record.returnPx)<4)
    if(mode==='calm')assert.ok(Math.abs(record.rise)<2)
    else assert.ok(record.rise>h*.08&&Math.abs(record.impact)<h*.038&&Math.abs(record.fall)<h*.038)
  }
  record.pass=true
 }catch(e){record.error=e.stack.slice(0,382);console.log(key,record.error);await shot('failed')}
 finally{write();await p.close()}
}
try{
 for(let yaw of [0,45,90,135,180])await run('child',269,yaw,'day')
 for(let mode of ['low','calm'])await run('child',269,0,mode)
 assert.deepEqual(log.errors,[])
 assert.ok(Object.values(log.cases).every(c=>c.pass))
 log.complete=true
}finally{await b.close();write()}
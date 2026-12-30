import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Yoke'),file=resolve(root,process.argv.includes('--trial')?'trials/a0e507d5cd/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'panelTest',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,project}=await import('../../../Game/Prayer/tests/browser.mjs')
const {farming,pour,tap}=await import('../../../Game/Prayer/tests/meal.mjs')
const {tickTo,road,aim,bridge,field,drag,letGo}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('panelTest.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
p.setDefaultTimeout(6200)
const shot=async id=>{const f=id+'.png',path=join(folder,f);await p.waitForTimeout(88);await p.screenshot({path,type:'png'});log.shots[f]=sha(path)}
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const follow=async id=>{await p.click('#pause');await p.click('[data-villager='+id+']');await step(25)}
const check=(value,text)=>{assert.ok(value,text);(log.checks??=[]).push(text)}
const visible=()=>p.locator('#watching').isVisible()
const press=async key=>{await p.keyboard.press(key);await step(35);return (await snap(p)).camera}
await p.addInitScript(()=>{
   const api=window.__THREE_DEVTOOLS__=new EventTarget()
   api.addEventListener('observe',e=>{
     const o=e.detail
     if(!o.isWebGLRenderer)return
     const render=o.render.bind(o)
     o.render=(scene,camera)=>{
       if(scene.getObjectByName('CH02 live'))window.live={scene,camera,renderer:o}
       return render(scene,camera)
     }
   })
 })
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole',{timeout:31000})
 await step(60)
 await bridge(p)
 await tickTo(p,2400);await aim(p,road);await tickTo(p,2420)
 await follow('driver')
 await p.mouse.move(530,335);await p.mouse.wheel(0,-530);await p.waitForTimeout(175)
 await p.mouse.move(155,290);await step(30)
 await step(466)
 let info=await p.evaluate(()=>{
    const {scene}=live,cart=scene.getObjectByName("Handcart")
    const pose=cart.position.clone()
    let mat=[]
    cart.traverseVisible(o=>{
      if(!o.isMesh)return
      const m=o.material;mat.push([o.name,m.visible,m.transparent,m.opacity,m.depthWrite,m.depthTest,m.alphaTest,m.side,o.renderOrder])
    })
    let panel=[]
    for(let y of [.26,.36,.45])for(let z of [-.21,.21]){
     const w=pose.set(.89,y,z).applyMatrix4(cart.matrixWorld)
     panel.push(__desk.screen({x:w.x,z:-w.z},w.y))
    }
    window.observed=cart
    return {mat,panel,yaw:cart.rotation.y,t:__desk.snapshot().s.tick}
 })
 log.info=info;assert.equal(info.t,2941)
 await shot("filled")
 await p.evaluate(()=>{const m=observed.getObjectByName('Cargo').children[0];m.visible=false})
 await shot("test")
 assert.ok(!log.errors.length)
 log.complete=true
 writeFileSync(join(folder,'panelTest.json'),JSON.stringify(log))
} finally{await b.close()}

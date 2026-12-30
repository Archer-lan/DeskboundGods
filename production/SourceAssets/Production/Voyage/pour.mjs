import {file,identity,out,sha} from './probe.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const wait=(p,n)=>p.waitForTimeout(n)
const pose=(x,z)=>{
 const k=38*Math.PI/180,d=360/Math.tan(Math.PI/12)/(32+(z-.45)*Math.cos(k)+.35*Math.sin(k))
 return [640+(x-.45)*d,360-((z-.45)*Math.sin(k)-.35*Math.cos(k))*d]
}
async function trial(mode){
 const folder=resolve(out,'pour-'+mode)
 mkdirSync(folder,{recursive:true})
 const log={browser:b.version(),identity:{...identity,driver:sha('pour.mjs')},preset:mode,trials:[],errors:[],complete:false}
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 try{
   await p.goto(pathToFileURL(file).href)
   await p.click('#whole')
   await p.click('#pause');await p.click('#settingsButton')
   if(mode==='lite')await p.click('#detail')
   assert.equal(await p.getAttribute('#detail','aria-pressed'),mode==='fine'?'true':'false')
   await p.keyboard.press('Escape');await p.click('#resume')
   log.display=await p.evaluate(()=>{const el=document.querySelector('#desk'),gl=el.getContext('webgl2');return {size:[el.width,el.height],device:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}})
   for(let round=0;round<3;round++){
     const begin=Date.now(),actions=[]
     await wait(p,1400)
     await p.mouse.move(139,183);await p.mouse.down()
     await p.mouse.move(...pose(-12.5,.5),{steps:22})
     const hint=p.locator('#hint')
     await hint.filter({hasText:'倒水'}).waitFor({timeout:2200})
     for(const [x,z] of [[-12.5,.5],[-4,.5],[-6.5,.5],[-4,.5]]){
        await p.mouse.move(...pose(x,z),{steps:40})
        await wait(p,1340)
        await p.keyboard.down('Space')
        await hint.filter({hasText:'停水'}).waitFor({timeout:2000})
        await wait(p,1410)
        actions.push({x,z,pouring:await hint.innerText()})
        await p.keyboard.up('Space')
        await hint.filter({hasText:/倒水|田已浇透|松手收回/}).waitFor({timeout:2000})
        actions.at(-1).released=await hint.innerText()
        await p.waitForFunction(()=>window.__voyage.read().f.at(-1)?.[5]!=='pour')
        await wait(p,780)
     }
     await p.keyboard.press('Escape');await p.mouse.up()
     await wait(p,Math.max(0,31300-(Date.now()-begin)))
     await p.click('#pause')
     const snap=await p.evaluate(()=>{
        const key=Object.keys(sessionStorage).find(k=>k.endsWith('/game'))
        const d=JSON.parse(sessionStorage.getItem(key)),s=d.snapshot,w=s.water
        return {gen:d.generation,tick:s.tick,left:w.cupLeft,drops:w.drops.length,held:w.held,plots:w.plots.map(t=>t.water),cap:w.capLeft,tilting:w.tilting}
     })
     console.log(mode,round,snap)
     assert.ok(snap.tick>=600&&snap.left<110000&&snap.left>0&&!snap.held&&!snap.tilting&&!snap.drops&&snap.plots.some(x=>x>0))
     log.trials.push({snap,actions})
     if(round!==2){await p.click('#restart');await p.click('#reset')}
   }
   assert.deepEqual(log.errors,[])
   log.complete=true
 }finally{
   const t=await p.evaluate(()=>window.__voyage?.read()).catch(()=>null)
   if(t)writeFileSync(resolve(folder,'timeline.json.gz'),gzipSync(JSON.stringify(t),{level:3}))
   if(!log.complete)await p.screenshot({path:resolve(folder,'failure.jpg')})
   writeFileSync(resolve(folder,'complete.json'),JSON.stringify(log,null,2))
   await p.close()
 }
}
try{for(const q of process.argv.slice(2))await trial(q)}finally{await b.close()}

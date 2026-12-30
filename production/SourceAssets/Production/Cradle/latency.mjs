// Continuous normal entry with no lab controls and no capture stream.
// Sample browser animation callbacks across the first hold, in matched pairs.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Cradle')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const launch=()=>chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']})
const compare=process.argv.includes('--try')
const out=compare?resolve('test-output/halo.json'):join(root,'latency.json')
const game=id=>compare?resolve('test-output/'+(id==='RC30'?'initial':'halo')+'.html'):resolve(root,'../../神明的桌面-空碟-'+id+'.html')
const results={script:sha('latency.mjs'),sha256:sha(game('RC31')),prior:sha(game('RC30')),errors:[],complete:false,browser:null,rows:[]}
let b
try{
 for(const name of (compare?['RC31','RC30','RC31','RC30']:['RC30','RC31','RC31','RC30','RC30','RC31'])){
  b=await launch();results.browser=b.version()
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
  p.on('pageerror',e=>results.errors.push(e.message))
  await p.goto(pathToFileURL(game(name)).href)
  await p.click('#whole',{timeout:24500})
  await p.waitForTimeout(4200)
  await p.click('#pause')
  await p.click('[data-villager=child]')
  await p.waitForTimeout(1120)
  await p.mouse.move(634,312)
  await p.mouse.wheel(0,-475)
  await p.waitForTimeout(940)
  await p.evaluate(()=>{
    const el=document.querySelector('#desk')
    const f=window.measureTouch={time:[],events:[]}
    const loop=()=>{f.time.push(performance.now());if(f.time.length<2200)requestAnimationFrame(loop)}
    requestAnimationFrame(loop)
    el.addEventListener('pointerdown',event=>f.down=event.timeStamp,{once:true})
    el.addEventListener('pointerup',event=>f.up=event.timeStamp,{once:true})
    new MutationObserver(()=>f.events.push([performance.now(),el.hasAttribute('data-lift')])).observe(el,{attributes:true,attributeFilter:['data-lift']})
  })
  await p.mouse.move(640,274)
  await p.waitForTimeout(220)
  await p.mouse.down()
  await p.waitForFunction(()=>document.querySelector('#desk').hasAttribute('data-lift'),null,{timeout:1350})
  await p.waitForTimeout(1340)
  await p.mouse.up();await p.waitForTimeout(490)
  const row=await p.evaluate(name=>{
   const {time,down,up,events}=window.measureTouch
   const d=time.slice(1).flatMap((t,i)=>t>=down?[[+(t-down).toFixed(1),+(t-time[i]).toFixed(2)]]:[])
   const sorted=d.map(a=>a[1]).sort((a,b)=>a-b)
   const lift=events.find(v=>v[1])[0]
   const release=events.find(v=>v[0]>lift&&!v[1])[0]
   return {name,samples:d.length,p95:sorted[Math.floor(sorted.length*.95)],max:sorted.at(-1),long:d.filter(v=>v[1]>50),fromDown:lift-down,fromUp:release-up,following:document.querySelector('#watching').innerText,entry:!location.search&&!window.__desk}
  },name)
  assert.ok(row.samples>20&&row.following.includes('黄帽子')&&row.entry)
  results.rows.push(row);console.log(name,row.samples,row.max,row.p95,row.fromDown)
  await p.close();await b.close();b=null
 }
 assert.deepEqual(results.errors,[])
 results.complete=true
}finally{
 writeFileSync(out,JSON.stringify(results,null,2))
 if(b)await b.close()
}

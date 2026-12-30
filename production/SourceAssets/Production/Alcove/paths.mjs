import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Alcove'),file=join(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'paths',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio']})
const turns=JSON.parse(readFileSync('tour.json','utf8'))
const log={sha256:sha(file),script:sha('paths.mjs'),complete:false,shots:{},cases:{},errors:[]}
const save=()=>writeFileSync(join(folder,'paths.json'),JSON.stringify(log,null,2))
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>log.errors.push(e.message))
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
let seq=0
try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
  await p.click('#whole')
  await step(260)
  await p.keyboard.press('v')
  await step(70)
  await p.click('#shelfWalk')
  await step(40)
  for(let i=0;i<turns.length;i++){
    await p.click('#shelfNext')
    const tr=await p.evaluate(()=>{
       const snaps=[],frames=[]
       const c=()=>__desk.snapshot().camera, label=()=>document.getElementById('cabinetBack').innerText
       const el=document.getElementById('desk'),thumb=document.createElement('canvas')
       thumb.width=384;thumb.height=216
       const ctx=thumb.getContext('2d')
       const sample=()=>{
        const q=c()
        const r=document.body.dataset.shelf
        ctx.drawImage(el,0,0,384,216)
        frames.push(thumb.toDataURL('image/jpeg',.9).split(',')[1])
        snaps.push([q.zoom,q.pitch,q.yaw,q.focus.x,q.focus.z,r])
       }
       __desk.subframe(.5);sample()
       for(let k=0;k<48&&document.body.dataset.shelf==='moving';k++){
         __desk.advance(1);__desk.subframe(.5);sample()
       }
       return {frames:[.2,.4,.6,.8].map(t=>frames[Math.round((frames.length-1)*t)]),snaps,label:label()}
    })
    assert.equal(tr.label,turns[(i+1)%turns.length][0]);assert.ok(tr.snaps.length>8)
    for(let img of tr.frames){let k=String(seq++)+'.jpg',f=join(folder,k);writeFileSync(f,Buffer.from(img,'base64'));log.shots[k]=sha(f)}
    const delta=tr.snaps.slice(1).map(([d,t,a,x,z],k)=>{
       const y=tr.snaps[k]
       return [Math.abs(Math.log(d/y[0])),Math.abs(t-y[1]),Math.abs((a-y[2]+540)%360-180),Math.hypot(x-y[3],z-y[4])]
    })
    log.cases[i]={from:turns[i][0],to:tr.label,steps:tr.snaps,max:delta[0].map((v,j)=>Math.max(...delta.map(u=>u[j])))}
    save()
  }
  assert.deepEqual(log.errors,[])
  log.complete=true
}finally{save();await b.close()}
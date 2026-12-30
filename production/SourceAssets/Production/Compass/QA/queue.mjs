// From Atlas: node QA/queue.mjs. Read sampled actor roots and compare with
// game coordinates. Root distance is not a triangle-intersection test.
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../../../../',import.meta.url))
const src=resolve(root,'Builds/神明的桌面-空碟-RC19.html')
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
const id=hash(src)
const folder=resolve(root,'Builds/Production/Compass/QA/'+id.slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {chromium}=createRequire(resolve(root,'Game/Prayer/package.json'))('playwright-core')
const exe=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(e=>e&&existsSync(e))
const {snap,advance}=await import('../../../../Game/Prayer/tests/browser.mjs')
const {drag,letGo,tickTo}=await import('../../../../Game/Prayer/tests/play.mjs')
const {pour,tap}=await import('../../../../Game/Prayer/tests/meal.mjs')
const b=await chromium.launch({headless:true,executablePath:exe,args:['--no-first-run','--disable-background-networking','--disable-sync']})
const report={sha256:id,script:hash(fileURLToPath(import.meta.url)),browser:b.version(),scope:'Sampled world and screen positions, no mesh intersection or user testing',points:[],shots:[]}
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
async function capture(label){
 const path=resolve(folder,'queue-'+label+'.jpg')
 await p.screenshot({path,quality:94})
 report.shots.push([label,hash(path)])
}
try{
 await p.goto(pathToFileURL(src).href+'?lab=1&manual=1&intro&shadows')
 await p.click('#whole')
 await tickTo(p,257)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
 await tickTo(p,2292)
 await pour(p,{x:-12.5,z:.5},54);await pour(p,{x:-4,z:.5},44)
 let s=await tickTo(p,7501)
 for(let k=0;k<90&&s.night.invited<0;k++){
    await advance(p,30)
    s=(await snap(p)).s
 }
 assert.ok(s.night.invited>=0)
 await tap(p,'switch')
 const start=s.tick
 const at=async delta=>{
   const t=start+delta
   const {q,a}=await p.evaluate(t=>{
     const d=window.__desk
     if(!d.advance(t-d.snapshot().s.tick))throw Error('Cannot advance')
     const s=d.snapshot().s
     return {q:{people:s.people,served:s.night.served,couriers:s.night.couriers.map(c=>c.id)},a:d.anchors()}
   },t)
   const adults=['braids','farmer','bun','artisan','child','driver']
   const row={tick:t,offset:delta,people:{},distances:[],couriers:q.couriers,serving:q.served}
   for(const id of adults){
      const o=q.people[id]
      row.people[id]={state:[o.x,o.z],motion:o.motion,anchor:a[id]}
      for(const b of adults.filter(x=>x<id))row.distances.push([b,id,Math.hypot(o.x-q.people[b].x,o.z-q.people[b].z),Math.hypot(a[id].x-a[b].x,a[id].y-a[b].y)])
   }
   report.points.push(row)
   return row
 }
 for(let d=1;d<155;d+=4)await at(d)
 for(let d=155;d<=215;d+=5)await at(d)
 await capture('whole')
 await p.click('#pause')
 await p.click('[data-villager="braids"]')
 await p.waitForTimeout(1450)
 await p.mouse.move(80,70)
 await capture('close')
 for(let d=216;d<=313;d+=1){
   const r=await at(d)
   if(d%20===16)await capture(d)
 }
 for(let d=314;d<1150;d+=3){
   const r=await at(d)
   if([407,446,500,539,635,755].includes(d))await capture(d)
   if(r.serving>=0)break
 }
 const danger=new Map()
 const near=(key,r,distance)=>{
   if(distance>=(danger.get(key)?.distance??Infinity))return
   danger.set(key,{key,tick:r.tick,offset:r.offset,distance})
 }
 for(const r of report.points){
   for(const [a,b,d] of r.distances){
     if(r.couriers.includes(a)||r.couriers.includes(b))near(a+' '+b,r,d)
   }
   for(const id of r.couriers){
     const [x,z]=r.people[id].state
     near(id+' public',r,Math.hypot(Math.max(0,Math.abs(x+2.27)-.47),Math.max(0,Math.abs(z+2.22)-.325)))
     near(id+' relief',r,Math.hypot(x+2.68,z+3.47)-.4)
     near(id+' lantern',r,Math.hypot(x+3.18,z+2.62)-.11)
   }
 }
 report.closest=[...danger.values()]
 console.table(report.closest.map(v=>({...v,distance:v.distance.toFixed(3)})))
 report.shared=report.points.filter(x=>x.distances.some(q=>q[2]<.01)).length
 report.projected=report.points.filter(x=>x.distances.some(q=>q[3]<1)).length
 console.log('shared',report.shared,'projected',report.projected)
 report.inputs=(await snap(p)).inputs
 report.unchanged=hash(src)===id
}finally{
 await b.close()
 writeFileSync(resolve(folder,'queue.json'),JSON.stringify(report,(_,x)=>typeof x==='number'?+x.toFixed(5):x)+'\n')
}


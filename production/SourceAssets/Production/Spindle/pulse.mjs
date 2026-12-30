// Ordinary offline HTML and real input events. No lab clock or streaming capture.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Spindle')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const game=resolve(root,'../../神明的桌面-空碟-RC32.html')
const report={sha256:sha(game),script:sha('pulse.mjs'),rows:[],errors:[],complete:false}
const out=join(root,'pulse.json')
const save=()=>writeFileSync(out,JSON.stringify(report,null,2))
const titles=['书顶的蓝鸟','画家的脚印','缝星星的小兔','最后一班邮车','盛星星的勺子','果酱小偷','乘风去寄信']
for(let run=0;run<3;run++){
 const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']})
 try{
   const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
   p.on('pageerror',e=>report.errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
   await p.goto(pathToFileURL(game).href)
   await p.click('#whole',{timeout:26000})
   await p.waitForTimeout(2480)
   if(run!==1){await p.click('#pause');await p.waitForTimeout(1270);await p.click('#resume')}
   await p.mouse.move(53,418)
   await p.waitForTimeout(530)
   await p.keyboard.press('v')
   await p.waitForSelector('#edgeWalk',{timeout:7500})
   await p.waitForTimeout(1270)
   await p.evaluate(()=>{
     const clock=window.walkClock={time:[],triggers:[],marks:[]}
     function sample(t){clock.time.push([t,performance.now()]);requestAnimationFrame(sample)}
     requestAnimationFrame(sample)
     document.getElementById('edgeWalk').addEventListener('pointerdown',e=>clock.triggers.push(e.timeStamp))
     window.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='Escape')clock.triggers.push(e.timeStamp)},true)
     new MutationObserver(()=>clock.marks.push([performance.now(),document.getElementById('edgeRibbon').hidden?'back':document.getElementById('edgeName').innerText])).observe(document.getElementById('edgeRibbon'),{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']})
   })
   await p.waitForTimeout(200)
   const itinerary=run===0?titles:titles.slice(0,2)
   for(let [j,place] of itinerary.entries()){
     if(j===0)await p.click('#edgeWalk')
     else await p.keyboard.press('ArrowRight')
     await p.mouse.move(53,418)
     await p.waitForTimeout(j===0?2810:3100)
     assert.ok(await p.isVisible('#edgeRibbon')&&await p.innerText('#edgeName')===place)
   }
   await p.keyboard.press('Escape')
   await p.waitForSelector('#edgeWalk',{timeout:6500})
   await p.waitForTimeout(420)
   const row=await p.evaluate(()=>{
     const {time,triggers,marks}=window.walkClock
     const trim=n=>+n.toFixed(2)
     const ranges=triggers.map((t,j)=>{
       const end=triggers[j+1]??Infinity
       const gaps=time.slice(1).flatMap(([frame,arrived],i)=>arrived>=t&&arrived<end?[[trim(arrived-t),trim(arrived-time[i][1]),trim(frame-time[i][0])]]:[])
       const a=gaps.map(q=>q[1]).sort((a,b)=>a-b)
       const first=marks.find(q=>q[0]>=t&&q[0]<end)
       return {label:first?.[1],response:first?trim(first[0]-t):null,samples:a.length,median:a[Math.floor(a.length*.5)],p95:a[Math.floor(a.length*.95)],max:a.at(-1),long:gaps.filter(v=>v[1]>50)}
     })
     return {entry:!location.search&&!window.__desk,ranges}
   })
   row.browser=b.version();row.menu=run!==1
   report.rows.push(row)
   console.log(run,JSON.stringify(row.ranges))
   assert.ok(row.entry&&row.ranges.every(q=>q.samples>30))
   assert.deepEqual(row.ranges.map(q=>q.label),[...itinerary,'back'])
 }finally{await b.close();save()}
}
assert.deepEqual(report.errors,[])
report.complete=true
save()

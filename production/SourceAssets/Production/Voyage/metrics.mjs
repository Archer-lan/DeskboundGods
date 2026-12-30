import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const dir='../../../Builds/Production/Voyage'
const hash=b=>createHash('sha256').update(b).digest('hex')
const round=x=>Math.round(x*100)/100
export function stats(list){
 if(!list.length)return {n:0}
 const a=list.slice().sort((x,y)=>x-y),n=list.length
 return {n,p50:a[Math.ceil(n/2)-1],p95:a[Math.ceil(n*.95)-1],p99:a[Math.ceil(n*.99)-1],max:a.at(-1),over50:a.filter(x=>x>50).length,atLeast100:a.filter(x=>x>=100).length}
}
for(const mode of process.argv.slice(2)){
 const root=join(dir,mode)
 const meta=JSON.parse(readFileSync(join(root,'complete.json')))
 const bytes=readFileSync(join(root,'timeline.json.gz'))
 const raw=JSON.parse(gunzipSync(bytes))
 const {f,ticks,saves,skips,pauses,tasks,inputs}=raw
 const active=f.filter(r=>!r[4])
 const summary=set=>({frame:stats(set.map(v=>v[1])),gameToRender:stats(set.map(v=>v[2])),ms:round(set.reduce((a,r)=>a+r[1],0))})
 const groups={},spikes=[]
 for(const row of active){
   const [end,dt,run,tick,,part,trip]=row
   ;(groups[part]??=[]).push(row)
   if(part==='loaded')(groups['trip-'+trip]??=[]).push(row)
   if(dt>50)spikes.push({end,dt,run,tick,part,priorInputs:inputs.filter(x=>x[0]>=end-dt-500&&x[0]<=end),stalls:tasks.filter(t=>t[0]<=end&&t[0]+t[1]>=end-dt),saves:saves.filter(s=>s[0]===tick)})
 }
 const blocks=[]
 let batch=[],time=0
 for(const v of f){
    if(v[4]){batch=[];time=0;continue}
    batch.push(v);time+=v[1]
    if(time>=30000){blocks.push({first:batch[0][3],last:v[3],...summary(batch)});batch=[];time=0}
 }
 const r={file:mode,source:meta.identity,timeline:hash(bytes),browser:meta.browser,display:meta.display,report:hash(readFileSync(join(root,'complete.json'))),
  active:summary(active),stages:Object.fromEntries(Object.entries(groups).map(([k,s])=>[k,summary(s)])),blocks,
  simulation:stats(ticks.map(v=>v[1])),saving:stats(saves.map(v=>round(v[2]+v[3]))),
  skipped:skips,resumes:stats(f.filter(r=>r[4]).map(v=>v[1])),spikes,pauses,longTasks:tasks,complete:false}
 console.log(mode,r.active,r.simulation,r.saving,'skips',r.skipped,'blocks',blocks.length,'spikes',r.spikes.length,'stages',Object.keys(groups))
 assert.ok(meta.complete&&!meta.errors.length&&r.saving.n>=1&&r.simulation.n>=600&&blocks.length>=1)
 if(mode.startsWith('road')){
    assert.ok(groups['trip-1'].length>300&&groups['trip-2'].length>300&&groups.gift.length>100&&groups.relay.length>50)
    assert.ok(meta.steps.some(z=>z.event==='reply')&&meta.steps.at(-1).event==='restart')
 }else if(mode.startsWith('loaded')){
    assert.ok(groups.loaded?.length>300&&meta.end.events.find(z=>z[0]==='deliver'))
 }else if(mode.startsWith('gift')){
    assert.ok(groups.gift?.length>300&&groups.seat?.length>300&&meta.title.first.length===1)
    const t=meta.end.events.find(e=>e[0]==='reviewEnd')[1]+87
    r.epilogue={firstTick:t,firstFrameMs:meta.title.first[0],localFrames:summary(active.filter(a=>a[3]>=t-6&&a[3]<t+9))}
 }else assert.ok(groups.pour.length>300&&meta.trials.length===3)
 assert.ok(f.every(v=>v[1]>=0&&v[2]>=0))
 r.complete=true
 writeFileSync(join(root,'metrics.json'),JSON.stringify(r,null,2)+'\n')
}

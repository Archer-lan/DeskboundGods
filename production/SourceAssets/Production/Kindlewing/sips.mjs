import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {snap,advance,anchors,project,moveto,pick} from '../../../Game/Prayer/tests/browser.mjs'
import {bridge,aim,letGo,drag,field,road} from '../../../Game/Prayer/tests/play.mjs'
import {tap,pour,clickGift} from '../../../Game/Prayer/tests/meal.mjs'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='stage'?join(dir,'Production/Kindlewing/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Kindlewing/again',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
// Exercise the same split-pour boundary with many timings. The player
// starts from the first bite in every case and only receives pointer,
// button and keyboard input. The manual clock only changes waiting time.
const report={sha256:id,script:hash('sips.mjs'),rows:[],errors:[],complete:false}
const save=()=>writeFileSync(join(out,'sips.json'),JSON.stringify(report,null,1))
const U=32000,cap={x:-12.5,z:.5}
try{
 for(const run of [[1,44],[12,36],[14,14,14,14],[24,24],[43,5],[44],[54],['soil',12,44,36]]){
  const p=await browser.newPage({offline:true,viewport:{width:1024,height:576}})
  p.on('pageerror',err=>report.errors.push(String(err)))
  const s=async()=> (await snap(p)).s
  const step=async n=>assert.ok(await advance(p,n))
  const row={run,portions:[]};report.rows.push(row)
  const soil=run[0]==='soil'
  try{
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
   await p.waitForSelector('#whole',{timeout:30000});await p.click('#whole');await step(260)
   await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
   await step(360)
   assert.equal((await s()).eaten,6)
   let count=0
   for(const n of run.slice(soil?1:0)){
    const direct=soil&&count===0
    const state=await s()
    await drag(p,'cup',direct?{x:-4,z:.5}:cap)
    await p.keyboard.down('Space');await step(n);await p.keyboard.up('Space')
    await letGo(p,true);await step(425)
    const now=await s(),q=now.water,r=now.runtime.farm
    const added=n<8?100*n*n:1600*n-6400
    row.portions.push({n,added,before:state.water.capLeft,cap:q.capLeft,trip:r.trip,bowl:q.bowl,wet:q.plots.map(x=>x.water)})
    if(!soil&&++count<run.length){
     assert.ok(q.capLeft<2*U&&r.phase==='idle'&&q.bowl===0&&r.trip===0)
     assert.equal(q.capLeft,state.water.capLeft+added)
    }else if(soil){
     ++count
     if(count===2){
      await step(2250)
      const a=await s()
      row.first=a.log.find(e=>e.kind==='harvest')
      assert.ok(row.first&&!row.first.independent&&a.water.capLeft===12800)
     }
    }
   }
   await step(5680)
   const end=await s()
   row.crops=end.log.filter(e=>e.kind==='harvest')
   row.invitations=end.log.filter(e=>e.kind==='invite').length
   row.stock=end.stock
   const last=row.crops.at(-1)
   assert.ok(last?.independent&&last.delivered===2*U&&!last.assisted)
   assert.equal(row.crops.length,soil?2:1)
   assert.equal(row.invitations,1)
   assert.equal(end.stock,soil?14:7)
   row.pass=true;console.log('ok',run,row.stock)
  }finally{save();await p.close()}
 }
 assert.deepEqual(report.errors,[]);report.complete=true
}finally{save();await browser.close()}

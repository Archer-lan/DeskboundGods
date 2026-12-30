// Exercise the streamed render path and compare it to the unmodified file entry.
// All three players receive their original bytes. Only delivery is paused.
import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Wellspring')
const h=b=>createHash('sha256').update(b).digest('hex')
const meta=JSON.parse(readFileSync(join(root,'build.json')))
const folder=join(root,'passage',meta.sha256.slice(0,10))
mkdirSync(folder,{recursive:true})
let request
const srv=createServer((req,res)=>{
 if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return}
 if(!req.url.startsWith('/study?')||request.response){res.writeHead(404);res.end();return}
 const {body,start}=request
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':body.length,'Cache-Control':'no-store'})
 request.response=res
 res.write(body.subarray(0,start))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+srv.address().port
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:meta.sha256,script:h(readFileSync('passage.mjs')),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const save=()=>writeFileSync(join(folder,'passage.json'),JSON.stringify(log,null,2))
async function session(route,mode){
 const file=join(root,route==='old'?'../Footlight/game.html':'game.html')
 const body=readFileSync(file),id=route+'-'+mode
 const item=log.cases[id]={game:h(body),poses:[],complete:false}
 assert.equal(item.game,route==='old'?meta.source:meta.sha256)
 const p=await b.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>log.errors.push([id,e.message]))
 p.on('console',m=>{if(m.type()==='error')log.errors.push([id,m.text().slice(0,200)])})
 p.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(base+'/'))log.errors.push([id,'external'])})
 const query='?lab=1&manual=1&shadows&intro'
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
 try{
  if(route==='file')await p.goto(pathToFileURL(file).href+query)
  else{
   const start=body.indexOf('<script type="application/octet-stream">',body.indexOf('window.firstBell.book.boot('))
   const tail=body.indexOf('<script id="cues"')
   assert.ok(start>0&&start<tail&&tail>body.length*.75)
   request={body,start,tail}
   await p.goto(base+'/study'+query,{waitUntil:'commit'})
   await p.waitForFunction(()=>window.firstBell?.stage==='model')
   const check=async()=>p.evaluate(()=>({
     inert:document.querySelector('#cover').inert,
     busy:!document.querySelector('#boot').hidden,
     step:document.querySelector('#boot').dataset.step,
     marks:['desk-presented','desk-ready','desk-start'].map(k=>performance.getEntriesByName(k).length),
     phase:firstBell.stage,
     playing:!!window.__desk
   }))
   item.early=await check()
   request.response.write(body.subarray(start,tail))
   await p.waitForFunction(()=>document.querySelector('#worklight')?.textContent==='收拢村里的声音')
   await p.keyboard.press('v')
   await p.mouse.click(660,351)
   item.held=await check()
   for(const t of [item.early,item.held])assert.ok(t.busy&&t.inert&&!t.playing&&t.marks.every(n=>!n))
   assert.equal(item.held.step,'4')
   assert.equal(item.held.phase,'render')
   request.response.end(body.subarray(tail))
  }
  await p.waitForFunction(()=>window.__desk&&document.querySelector('#boot').hidden)
  await p.click('#whole')
  await step(252)
  if(mode==='night'){
   const {x,y}=await p.evaluate(()=>__desk.anchors().switch)
   await p.mouse.click(x,y);await step(57)
  }
  await p.keyboard.press('v')
  await step(64)
  await p.waitForSelector('#edgeWalk')
  for(const [yaw,pitch] of [[45,36],[135,38],[-135,36],[-45,42]]){
   const initial=await p.evaluate(()=>__desk.snapshot().camera)
   const dx=(yaw-initial.yaw+540)%360-180,dy=pitch-initial.pitch
   const n=Math.ceil(Math.max(1,Math.abs(dx)/72,Math.abs(dy)/38))
   for(let k=0;k<n;k++){
    await p.mouse.move(602,340);await p.mouse.down({button:'right'})
    await p.mouse.move(602-dx/n/.19,340+dy/n/.16,{steps:4});await p.mouse.up({button:'right'})
    await step(3)
   }
   await step(18)
   const {pixels,pose}=await p.evaluate(()=>{
    __desk.subframe(.5)
    const d=__desk.snapshot(),c=d.camera
    return {pixels:document.querySelector('canvas#desk').toDataURL().split(',')[1],
     pose:{yaw:c.yaw,pitch:c.pitch,zoom:c.zoom,on:d.s.on,tick:d.s.tick,commands:d.inputs.length}}
   })
   assert.ok(Math.abs((pose.yaw-yaw+540)%360-180)<.02&&Math.abs(pose.pitch-pitch)<.02&&!!pose.on===(mode==='day'))
   const dest=id+'-'+item.poses.length+'.png',data=Buffer.from(pixels,'base64')
   writeFileSync(join(folder,dest),data)
   log.shots[dest]=h(data)
   item.poses.push(pose)
  }
  if(route!=='file')assert.deepEqual(item.poses,log.cases['file-'+mode].poses)
  assert.deepEqual(log.errors,[])
  item.complete=true
  console.log(id,'checked',item.poses.length)
 }finally{save();await p.close();request?.response?.destroy()}
}
try{
 for(const mode of ['day','night'])for(const route of ['file','old','stream'])await session(route,mode)
 assert.equal(Object.keys(log.shots).length,24)
 log.complete=true
}finally{save();await b.close();srv.close()}

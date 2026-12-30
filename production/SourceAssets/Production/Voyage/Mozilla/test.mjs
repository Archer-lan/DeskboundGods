import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createServer} from 'node:http'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {firefox,sha,game,evidence} from './firefox.mjs'
import {page} from './page.mjs'
const [, ,file,mode='normal']=process.argv
assert.ok(['normal','mixed','cold','field','road','lantern','orbit'].includes(mode))
assert.equal(sha(file),sha(game))
const stamp=new Date().toISOString().replace(/[-:.]/g,'')
const id=mode+'-'+stamp
const folder=join(evidence,id)
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,anchors}=await import('../../../../Game/Prayer/tests/browser.mjs')
const {drag,letGo,tickTo,grab,aim,field,road,bridge}=await import('../../../../Game/Prayer/tests/play.mjs')
const {pour,tap,clickGift}=await import('../../../../Game/Prayer/tests/meal.mjs')
const row={sha256:sha(file),mode,started:new Date().toISOString(),source:'extracted/index.html',test:sha('test.mjs'),driver:sha('firefox.mjs'),adapter:sha('page.mjs'),checks:[],screens:[],errors:[],warnings:[],requests:[],complete:false}
const store=()=>writeFileSync(join(folder,'report.json'),JSON.stringify(row,null,1)+'\n')
const mark=(name,pass=true)=>{assert.ok(pass,name);row.checks.push(name);store()}
const server=createServer((req,res)=>{
 if(new URL(req.url,'http://127.0.0.1').pathname!=='/game/index.html'){res.writeHead(404);res.end();return}
 const data=readFileSync(file)
 res.writeHead(200,{'Cache-Control':'no-store','Content-Type':'text/html; charset=utf-8','Content-Length':data.length})
 res.end(data)
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const url='http://127.0.0.1:'+server.address().port+'/game/index.html'
console.log(id)
try{
 await firefox(async c=>{
   const p=page(c,folder)
   row.browser=p.info
   c.listeners.push(e=>{
    const {params:r}=e
    if(e.method==='log.entryAdded'&&['warn','error'].includes(r.level)){
     const list=r.level==='error'?row.errors:row.warnings
     if(list.length<10)list.push(r.text?.slice(0,300))
    }
    if(e.method==='network.beforeRequestSent'&&/^(https?|file):/.test(r.request.url)){
      const u=r.request.url
      if(u.split('?')[0]===url||u.startsWith(pathToFileURL(file).href))row.requests.push('index.html')
      else row.errors.push('unexpected network '+new URL(u).origin)
    }
    if(e.method==='network.fetchError')row.errors.push('network failure')
   })
   const frame=async name=>{await p.frame(name);row.screens.push(name);store()}
   const base=mode==='normal'?pathToFileURL(file).href:url
   await p.goto(base+(['normal','cold'].includes(mode)?'' :'?lab=1&manual=1&intro&shadows'))
   row.boot=await p.ready()
   console.log('ready',row.boot.timings)
   mark('focused visible tab',row.boot.visible&&row.boot.focused)
   mark('full-hd',row.boot.size.join()==='1920,1080'&&row.boot.buffer.join()==='1920,1080')
   if(mode==='normal'||mode==='cold'){
     mark('ordinary entry',!row.boot.lab)
     await frame('cover')
     if(mode==='normal'){
       await p.click('#begin')
       await wait(2950);await frame('taps')
       await p.click('#home')
       await p.waitForFunction(()=>document.querySelector('#home').hidden&&document.querySelector('#atlas').getClientRects().length>0)
       mark('prayer and return')
     }else await p.click('#whole')
     await p.waitForFunction(()=>document.getElementById('atlas').getClientRects().length>0)
     await wait(260)
     await p.mouse.move(1694,249);await p.mouse.down();await p.mouse.move(1550,410,{steps:3})
     await p.waitForFunction(()=>performance.getEntriesByName('cookie-presented').length>0)
     mark('cookie drag')
     row.actions=await p.evaluate(()=>performance.getEntriesByType('mark').map(e=>[e.name,Math.round(e.startTime)]))
     await frame('cookie')
     await p.keyboard.press('Escape');await p.mouse.up()
     await p.click('#pause')
     await p.click('#settingsButton')
     await p.click('#detail')
     const count=()=>p.evaluate(()=>document.querySelector('#desk').width)
     mark('lite',await count()===1280)
     await p.click('#detail')
     mark('fine',await count()===1920)
     await p.keyboard.press('Escape')
     await p.click('#audio')
     await p.click('#snap')
     await p.waitForFunction(()=>!document.querySelector('#print').hidden)
     mark('postcard',await p.evaluate(()=>document.querySelector('#print').width>=1000))
     await frame('postcard')
     await p.keyboard.press('Escape');await p.click('#resume')
     await p.send('browsingContext.reload',{context:p.context,wait:'complete'})
     row.reload=await p.ready()
     await p.waitForFunction(()=>document.querySelector('#resume').getClientRects().length>0)
     mark('saved pause and mute',await p.evaluate(()=>document.querySelector('#audio').getAttribute('aria-pressed')==='false'&&document.querySelector('#pausedTitle').innerText==='已找回进度'))
     await p.click('#resume')
     await p.click('#pause')
     await p.click('#restart')
     await p.click('#reset')
     mark('restart',await p.evaluate(()=>!document.querySelector('#note').open))
   }else{
     const {route}=await import(mode==='lantern'?'./night.mjs':mode==='orbit'?'./orbit.mjs':'./route.mjs')
     await route({mode,p,row,frame,mark,snap,advance,anchors,drag,letGo,tickTo,grab,aim,field,road,bridge,pour,tap,clickGift})
   }
   mark('no page errors or unexpected network',row.errors.length===0)
 })
 row.complete=true
}catch(e){
 row.failure=e.message.slice(0,420)
 console.error(row.errors,row.warnings)
 throw e
}finally{
 server.closeAllConnections();server.close()
 row.finished=new Date().toISOString();store()
 console.log(mode,row.checks.join(' '),row.complete)
}

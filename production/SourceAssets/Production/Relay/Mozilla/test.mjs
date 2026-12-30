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
   row.initialDetail=await p.evaluate(()=>document.getElementById('detail').getAttribute('aria-pressed'))
   const autoLight=['normal','cold'].includes(mode)&&row.initialDetail==='false'
   mark('full-hd',row.boot.size.join()==='1920,1080'&&row.boot.buffer.join()===(autoLight?'1280,720':'1920,1080'))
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
     await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
     await p.mouse.move(1694,249);await p.mouse.down();await p.mouse.up();await wait(300)
     await p.waitForFunction(()=>{const h=document.getElementById('hint');return !h.hidden&&h.innerText.includes('已拿起')},null,{timeout:2700})
     mark('held between clicks',await p.evaluate(()=>document.getElementById('hint').innerText.includes('已拿起')))
     await p.mouse.move(846,684,{steps:9});await wait(300)
     // A direct start can reach the plate before the child has set it down.
     row.earlyLabel=await p.evaluate(()=>document.getElementById('hint').innerText)
     await p.waitForFunction(()=>document.getElementById('hint').innerText.includes('放到碟里'),null,{timeout:9500})
     mark('drop label',await p.evaluate(()=>document.getElementById('hint').innerText.includes('轻点放下')))
     await frame('tap')
     if(mode==='normal'){
       await p.keyboard.press('Escape')
       await wait(430)
       const word=async t=>await p.waitForFunction(t=>{
          const el=document.getElementById('hint')
          return !el.hidden&&el.innerText.includes(t)
       },t,{timeout:4500})
       await p.mouse.move(227,199)
       await word('涟漪');await p.mouse.click(227,199);await wait(160)
       mark('touch cup rim',await p.evaluate(()=>document.getElementById('atlas').getClientRects().length>0))
       await p.mouse.click(226,360)
       await word('端稳了');mark('lift by body')
       await p.mouse.move(682,555,{steps:10})
       await word('田畦');mark('aim plot')
       await p.keyboard.down('Space')
       await word('停水');await wait(630)
       await frame('jet');mark('pour held')
       await p.keyboard.up('Space')
       await word('收回');mark('stopped')
     }
     await p.keyboard.press('Escape')
     await p.click('#pause')
     if(mode==='normal'){
       await p.keyboard.press('ArrowRight')
       await wait(320)
       mark('child cameo',await p.evaluate(()=>document.querySelector('#whoNow').innerText.includes('黄帽子')&&!!document.querySelector('#miniScene svg')))
       await p.keyboard.press('ArrowLeft')
       await wait(330)
       mark('lamp keeper cameo',await p.evaluate(()=>document.querySelector('#whoNow').innerText.includes('高发髻')&&!!document.querySelector('#whereNow').innerText))
       await frame('faces')
       await p.click('#turnPages')
       mark('annals opened',await p.evaluate(()=>!document.querySelector('#memories').hidden&&!!document.querySelector('[data-leaf=book]')))
       await p.click('[data-leaf=book]')
       mark('paper village',await p.evaluate(()=>document.querySelector('#historyTitle').innerText==='一本小小的书'&&!!document.querySelector('#historyPicture svg')))
       await frame('annals')
       await p.keyboard.press('Escape')
       mark('annals return',await p.evaluate(()=>document.querySelector('#note').open&&document.querySelector('#memories').hidden&&!document.querySelector('#menu').hidden))
       await wait(250)
     }
     await p.click('#settingsButton')
     const quality=()=>p.evaluate(()=>{
       const width=document.getElementById('desk').width
       const pressed=id=>document.getElementById(id).getAttribute('aria-pressed')==='true'
       return {width,high:pressed('detail'),automatic:pressed('autoDetail')}
     })
     row.quality=await quality()
     mark('current quality',row.quality.automatic&&row.quality.width===(row.quality.high?1920:1280))
     if(!row.quality.high){
       await p.click('#detail')
       const start=await quality()
       mark('return to high',start.width===1920&&start.high&&!start.automatic)
     }
     await p.click('#detail')
     const count=()=>p.evaluate(()=>document.querySelector('#desk').width)
     mark('lite',await count()===1280&&!(await quality()).high&&!(await quality()).automatic)
     await p.click('#detail')
     mark('fine',await count()===1920&&(await quality()).high&&!(await quality()).automatic)
     await p.keyboard.press('Escape')
     await p.click('#audio')
     await p.click('#snap')
     await p.waitForFunction(()=>!document.querySelector('#print').hidden)
     mark('postcard',await p.evaluate(()=>document.querySelector('#print').width>=1000))
     await frame('postcard')
     await p.keyboard.press('Escape');await p.click('#resume')
     await p.send('browsingContext.reload',{context:p.context,wait:'complete'})
     row.reload=await p.ready()
     mark('saved fine',row.reload.buffer.join()==='1920,1080'&&(await quality()).high&&!(await quality()).automatic)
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

import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createServer} from 'node:http'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {firefox,sha,game,evidence} from './firefox.mjs'
import {page} from './page.mjs'
const [, ,file,mode='seedreply']=process.argv
assert.ok(['seedreply','cartreply'].includes(mode))
assert.equal(sha(file),sha(game))
const stamp=new Date().toISOString().replace(/[-:.]/g,'')
const id=mode+'-'+stamp
const folder=join(evidence,id)
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,anchors}=await import('../../../../Game/Prayer/tests/browser.mjs')
const {drag,letGo,tickTo,grab,aim,field,road,bridge}=await import('../../../../Game/Prayer/tests/play.mjs')
const {pour,tap,clickGift}=await import('../../../../Game/Prayer/tests/meal.mjs')
const row={sha256:sha(file),mode,started:new Date().toISOString(),source:'extracted/index.html',test:sha('ask.mjs'),driver:sha('firefox.mjs'),adapter:sha('page.mjs'),checks:[],screens:[],errors:[],warnings:[],requests:[],complete:false}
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
   row.clock='Manual time, Chromium-independent input through Firefox WebDriver BiDi'
   await p.click('#whole');await tickTo(p,313)
   await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
   await advance(p,413)
   mark('seed appears',(await snap(p)).s.prayer===2)
   const state=async()=> (await snap(p)).s
   const step=async n=>{assert.ok(await advance(p,n))}
   const marker=async()=>p.evaluate(()=>{
      const b=document.querySelector('#wishPath')
      const r=b.querySelector('.pin ellipse').getBoundingClientRect()
      if(b.hidden||r.width===0)return null
      return {x:r.left+r.width/2,y:r.top+r.height/2,text:b.querySelector('span').textContent}
   })
   const request=async(kind)=>{

      await p.click('#attention')
      const frames=kind==='return'?14:52
      for(let i=0;i<frames;i++)await step(2)
      const option='#vow button[data-kind="'+kind+'"]'
      const text=await p.evaluate(()=>document.getElementById('vow').innerText)
      await frame(kind+'-ask')
      mark('prayer reply '+kind, !!text&&await p.evaluate(opt=>!!document.querySelector(opt)?.getClientRects().length,option))
      const before=await state()
      await p.click(option)
      mark('read only '+kind,JSON.stringify(before)===JSON.stringify(await state()))
      for(let i=0;i<25&&!await marker();i++)await step(2)
      mark('moved back '+kind,!!(await marker()))
      await step(32)
      const obj=await marker()
      await p.mouse.move(obj.x,obj.y);await p.mouse.down()
      if(kind==='pencil')await p.keyboard.press('e')
      await step(6)
      const dest=await marker()
      await p.mouse.move(dest.x,dest.y,{steps:6});await step(5)
      const cue=await marker()
      await frame(kind.toLowerCase()+'-point')
      row.signs.push({kind,obj,dest,cue})
      return cue.text
   }
   row.signs=[]
   await step(26)
   if(mode==='seedreply'){

     mark('refill instruction',(await request('cup')).includes('空格'))
     await p.keyboard.down('Space');await step(21)
     await frame('partial')
     mark('first pour partial',await p.evaluate(()=>document.querySelectorAll('#bowls svg.full').length<2))
     await step(23);await p.keyboard.up('Space');await step(8)
     mark('two real bowls',await p.evaluate(()=>document.querySelectorAll('#bowls svg.full').length===2))
     await frame('full');await letGo(p,true);await step(12)
   }else{
     await drag(p,'pencil',{x:2.42,z:-7.27},.3);await letGo(p);await step(150)
     mark('wheel waits',(await state()).prayer===5)
     mark('turn before drag',(await request('pencil')).includes('搭稳'))
     await letGo(p);await step(206)
     mark('span',(await state()).bridge.cart)
     mark('bridge light',(await request('lamp')).includes('对岸'))
     await letGo(p);await step(763)
     for(let j=0;j<41&&(await state()).runtime.signal<0;j++)await step(28)
     mark('artisans turn',(await state()).runtime.signal>=0)
     mark('handoff',(await request('return')).includes('田间'))
     await letGo(p);await step(465)
     mark('lamp chain',(await state()).runtime.relay>0)
   }
   for(let j=0;j<24&&(await state()).night.invited<0;j++)await step(260)
   mark('invitation',(await state()).night.invited>=0)
   await frame('invitation')
   await tap(p,'switch');await step(1160)
   mark('six plates',(await state()).night.plates.every(Boolean))
   await clickGift(p);await step(515)
   mark('seated',(await snap(p)).camera.seated)
   await frame('seated')
   await p.click('#pause');await p.click('#restart');await p.click('#reset');await step(2)
   mark('fresh run',(await state()).prayer===1)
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

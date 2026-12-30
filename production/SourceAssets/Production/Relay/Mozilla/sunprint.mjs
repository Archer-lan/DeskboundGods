import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createServer} from 'node:http'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {firefox,sha,game,evidence} from './firefox.mjs'
import {page} from './page.mjs'
const [, ,file,mode='sunprint']=process.argv
assert.equal(mode,'sunprint')
assert.equal(sha(file),sha(game))
const stamp=new Date().toISOString().replace(/[-:.]/g,'')
const id=mode+'-'+stamp
const folder=join(evidence,id)
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {snap,advance,anchors}=await import('../../../../Game/Prayer/tests/browser.mjs')
const {drag,letGo,tickTo,grab,aim,field,road,bridge}=await import('../../../../Game/Prayer/tests/play.mjs')
const {pour,tap,clickGift}=await import('../../../../Game/Prayer/tests/meal.mjs')
const row={sha256:sha(file),mode,started:new Date().toISOString(),source:'extracted/index.html',test:sha('sunprint.mjs'),driver:sha('firefox.mjs'),adapter:sha('page.mjs'),checks:[],screens:[],errors:[],warnings:[],requests:[],complete:false}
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
   await pour(p,{x:-12.5,z:.5},54)
   await advance(p,9)
   await p.click('#sunGo')
   await wait(1280)
   const photo=async(i,name)=>{
      const before=(await snap(p)).s.tick
      await p.click('#sunShutter')
      await advance(p,0)
      await p.waitForFunction(n=>document.querySelectorAll('#sunSlots img:not([hidden])').length===n,i)
      mark(name+' keeps time',(await snap(p)).s.tick===before)
      await frame(name)
   }
   await advance(p,91);await wait(250);await photo(1,'at-the-cap')
   await advance(p,1440);await wait(1300);await photo(2,'wheat')
   await advance(p,2090);await wait(1300);await photo(3,'house')
   await p.click('#sunRoll')
   await p.waitForFunction(()=>!document.getElementById('sunSave').disabled)
   mark('album pauses',(await snap(p)).paused)
   row.sheet=await p.evaluate(()=>{
     const c=document.getElementById('sunSheet')
     return [c.width,c.height]
   })
   mark('complete print',row.sheet[0]===1140&&row.sheet[1]>2100)
   row.exposures=[]
   for(let i=1;i<4;i++){
     await p.click('#sunSelect button:nth-child('+i+')')
     const stats=await p.evaluate(async()=>{
       const img=document.getElementById('sunFocus')
       await img.decode()
       const canvas=document.createElement('canvas')
       canvas.width=96;canvas.height=54
       const t=canvas.getContext('2d')
       t.drawImage(img,0,0,96,54)
       const pixels=t.getImageData(0,0,96,54).data
       let x=0,y=0,z=0
       for(let k=0;k<pixels.length;k+=4){
         const v=.21*pixels[k]+.72*pixels[k+1]+.07*pixels[k+2]
         x+=v;y+=v*v;z++
       }
       return {width:img.naturalWidth,height:img.naturalHeight,label:img.alt,mean:x/z,sd:Math.sqrt(y/z-(x/z)**2)}
     })
     row.exposures.push(stats)
     mark('full color '+i,stats.mean>25&&stats.mean<236&&stats.sd>14&&stats.width===1200&&stats.height===675)
   }
   mark('three scenes',new Set(row.exposures.map(a=>a.label)).size===3)
   await frame('printed')
   await p.click('#sunBook [data-return]');await p.click('#resume')
   await advance(p,1160)
   mark('invitation after photos',(await snap(p)).s.night.invited>=0)
   await frame('return')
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

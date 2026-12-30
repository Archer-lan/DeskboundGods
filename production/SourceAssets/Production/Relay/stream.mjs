// Real HTTP entry. Hold exactly before the sound block, then continue,
// re-request or stop sending. No lab APIs and no substitutes in a good run.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const out=resolve('../../../Builds/Production/Relay')
const h=b=>createHash('sha256').update(b).digest('hex')
const meta=JSON.parse(readFileSync(join(out,'web.json'),'utf8'))
const body=readFileSync(join(out,'../../神明的桌面-空碟-RC75.html'))
assert.equal(h(body),meta.game)
const folder=join(out,'arrival',meta.game.slice(0,10))
mkdirSync(folder,{recursive:true})
const offset=body.indexOf('<script id="cues"')
assert.ok(offset>0&&body.indexOf('window.__artReady[2].give')<offset&&offset>body.length*.75)
const log={sha256:h(body),script:h(readFileSync('stream.mjs')),offset,complete:false,cases:{},shots:{},errors:[]}
const save=()=>writeFileSync(join(folder,'stream.json'),JSON.stringify(log,null,2))
const active=new Map
const srv=createServer((req,res)=>{
 if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return}
 const c=active.get(req.url)
 if(!c){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 if(++c.report.requests>1){res.end(body);return}
 c.response=res
 res.write(body.subarray(0,offset))
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const origin='http://127.0.0.1:'+srv.address().port
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
log.browser=browser.version()
async function run(name,calm,width=1280,height=720){
 const r=log.cases[name]={requests:0,checks:[],layouts:[],complete:false}
 const check=(ok,label)=>{assert.ok(ok,name+' '+label);r.checks.push(label)}
 const key='/'+name+'/index.html'
 const c={report:r}
 active.set(key,c)
 const p=await browser.newPage({viewport:{width,height},reducedMotion:calm?'reduce':'no-preference'})
 p.setDefaultTimeout(15500)
 p.on('pageerror',e=>log.errors.push([name,e.message]))
 p.on('console',m=>{if(m.type()==='error')log.errors.push([name,m.text().slice(0,160)])})
 p.on('request',q=>{if(!q.url().startsWith(origin+'/')&&!q.url().startsWith("blob:"+new URL(origin+'/').origin+"/"))log.errors.push([name,q.url().slice(0,108)])})
 const cd=await p.context().newCDPSession(p)
 const shot=async s=>{
   const file=name+'-'+s+'.jpg',buf=Buffer.from((await cd.send('Page.captureScreenshot',{format:'jpeg',quality:94})).data,'base64')
   writeFileSync(join(folder,file),buf)
   log.shots[file]=h(buf)
 }
 const layout=async (w,h,waiting)=>{
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(145)
   const state=await p.evaluate(()=>{
    const $=s=>document.querySelector(s)
    const rect=s=>{const {x,y,right,bottom,width,height}=$(s).getBoundingClientRect();return {x,y,right,bottom,width,height}}
    const lit=$('#boot').querySelectorAll('.ribbon .lit').length
    return {lit,ready:performance.getEntriesByName('desk-ready').length,cover:$('#cover').inert,
      title:rect('.daybreak h1'),label:rect('#worklight'),action:rect('#bellRetry'),note:rect('#bellWait span'),
      left:rect('.west .post-sail'),right:rect('.east'),motion:getComputedStyle($('.post-sail')).animationName,
      step:$('#boot').dataset.step,wait:!$('#bellWait').hidden}
   })
   r.layouts.push({w,h,...state})
   const inside=q=>q.x>=-1&&q.y>=-1&&q.right<=w+1&&q.bottom<=h+1&&q.width>1&&q.height>1
   const apart=(a,b)=>a.right<=b.x||b.right<=a.x||a.bottom<=b.y||b.bottom<=a.y
   const id=w+'x'+h+'-'+(waiting?'wait':'sky')
   await shot(id)
   check(state.lit===4&&state.step==='4'&&state.cover&&!state.ready&&state.wait===waiting,id+' not ready')
   check(state.motion===(calm?'none':'postSail'),id+' motion preference')
   check(inside(state.title)&&inside(state.label)&&state.title.bottom<state.label.y&&apart(state.title,state.left)&&apart(state.title,state.right),id+' title clear')
   if(waiting)check(inside(state.action)&&inside(state.note)&&apart(state.action,state.note)&&state.note.y>state.label.bottom-1,id+' retry clear')
 }
 try{
   await p.goto(origin+key,{waitUntil:'commit'})
   await p.waitForFunction(()=>document.querySelector('#worklight')?.textContent==='收拢村里的声音')
   await p.waitForTimeout(496)
   await layout(width,height,false)
   for(const k of ['v','Enter','Space','Escape','ArrowRight'])await p.keyboard.press(k)
   await p.mouse.click(width/2,height/2)
   check(await p.evaluate(()=>!document.querySelector('#boot').hidden&&document.querySelector('#cover').inert&&!performance.getEntriesByName('desk-presented').length&&!document.querySelector('#note')?.open),'keys and click stay behind gate')
   if(name==='wait'||name==='reload'){
     if(name==='wait')for(const [w,h] of [[360,640],[320,320],[800,450],[1024,768]])await layout(w,h,false)
     await p.waitForSelector('#bellRetry')
     if(name==='wait'){
       for(const [w,h] of [[320,320],[360,640],[1024,320],[800,450],[1280,720]])await layout(w,h,true)
       await p.locator('#bellRetry').focus()
     }else{
       await layout(width,height,true)
       await p.locator('#bellRetry').focus()
       await p.keyboard.press('Enter')
       await p.waitForFunction(()=>document.querySelector('#boot')?.hidden)
     }
   }
   if(name==='bad'||name==='short'){
     const tail=Buffer.from(body.subarray(offset))
     tail[1482]=tail[1482]===65?66:65
     c.response.end(name==='short'?tail.subarray(0,410):tail)
     await p.waitForSelector('#retry')
     r.error=await p.innerText('#boot')
     await shot('damaged')
     check(r.error.includes('游戏文件不完整')&&await p.evaluate(()=>document.querySelector('#cover').inert&&!performance.getEntriesByName('desk-ready').length),'incomplete transfer rejected')
     await p.click('#retry')
   }else if(name!=='reload')c.response.end(body.subarray(offset))
   await p.waitForFunction(()=>document.querySelector('#boot')?.hidden&&performance.getEntriesByName('desk-ready').length===1)
   check(r.requests===(['bad','short','reload'].includes(name)?2:1),'document requests')
   check(await p.evaluate(()=>!document.querySelector('#cover').inert&&!performance.getEntriesByName('desk-start').length&&document.querySelector('#bellWait').hidden&&!document.querySelector('#boot').contains(document.activeElement)),'fresh title, no stuck focus')
   await p.click('#whole')
   await p.waitForSelector('#atlas')
   await p.keyboard.press('v')
   await p.waitForSelector('#pinKey')
   await p.waitForTimeout(calm?270:1250)
   await shot('table')
   check(await p.isVisible('#pinKey')&&await p.evaluate(()=>performance.getEntriesByName('desk-start').length===1),'first visit to overview')
   check(log.errors.length===0,'no browser errors')
   r.complete=true
 }finally{
   save();console.log(name,r.checks.length,r.complete,log.errors)
   await p.close();c.response?.destroy()
 }
}
try{
 await run('wait',false)
 await run('reload',true,320,320)
 await run('short',true)
 await run('bad',false)
 log.complete=true
}finally{save();await browser.close();srv.close();for(const c of active.values())c.response?.destroy()}

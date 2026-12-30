// Exercise early reader/late script ordering and failure recovery against the
// bytes extracted from the actual Web archive. All requests stay on loopback.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Parchment'),load=k=>JSON.parse(readFileSync(join(root,k+'.json'),'utf8'))
const meta=load('build'),web=load('web')
const page=readFileSync(resolve(process.argv[2]))
const h=v=>createHash('sha256').update(v).digest('hex')
assert.equal(h(page),web.game)
assert.equal(meta.sha256,h(page))
const path=join(root,'integrity',meta.sha256.slice(0,10))
mkdirSync(path,{recursive:true})
const txt=page.toString('utf8')
const engine=txt.indexOf('<script id="engine"'),head=txt.indexOf('>',engine)+1,tail=txt.indexOf('</script>',head)
const data=txt.indexOf('<script type="application/octet-stream">',tail)
assert.equal(h(txt.slice(head,tail)),meta.engine.digest)
assert.ok(engine>0&&head>engine&&tail>head&&data>tail)
const modes=['normal','bad-program','short-program','damaged-index','no-compression','behind','compat']
const urls=new Map()
const log={sha256:h(page),source:'extracted/index.html',script:h(readFileSync('integrity.mjs')),cases:{},errors:[],complete:false}
const save=()=>writeFileSync(join(path,'integrity.json'),JSON.stringify(log,null,2))
const srv=createServer((req,res)=>{
 const c=urls.get(req.url)
 if(!c){res.writeHead(204);res.end();return}
 const {mode,row}=c
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 if(++row.requests>1){res.end(page);return}
 if(mode==='behind'){
    c.response=res
    res.write(txt.slice(0,data))
 }else if(mode==='bad-program'){
    const index=head+4131
    res.end(txt.slice(0,index)+(txt[index]==='i'?'j':'i')+txt.slice(index+1))
 }else if(mode==='short-program'){
    res.end(txt.slice(0,tail-37))
 }else if(mode==='damaged-index'){
    const offset=txt.indexOf(meta.engine.source)
    assert.ok(offset>tail)
    res.end(txt.slice(0,offset)+(txt[offset]==='0'?'1':'0')+txt.slice(offset+1))
 }else res.end(page)
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+srv.address().port
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
log.browser=browser.version()
async function test(mode){
 const row=log.cases[mode]={pass:false,checks:[],requests:0}
 const c={mode,row},key='/'+mode+'/index.html'
 urls.set(key,c)
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const check=(v,t)=>{assert.ok(v,mode+' '+t);row.checks.push(t)}
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>log.errors.push([mode,e.message.slice(0,185)]))
 p.on('console',m=>{if(m.type()==='error')log.errors.push([mode,m.text().slice(0,185)])})
 p.on('request',r=>{let u=r.url();if(u!==base+key&&!u.startsWith('blob:'+base+'/'))log.errors.push([mode,u.slice(0,128)])})
 try{
   await p.addInitScript(mode=>{
     const history=window.enteredPrograms=[]
     new MutationObserver(mutations=>{
       for(const m of mutations)for(const e of m.addedNodes)if(e.tagName==='SCRIPT'&&e.textContent.length>1000000&&e.type==='')history.push(e.textContent)
     }).observe(document,{childList:true,subtree:true})
     if(mode==='no-compression'&&sessionStorage.getItem('once')!=='yes'){
       sessionStorage.setItem('once','yes')
       Object.defineProperty(window,'DecompressionStream',{value:undefined})
     }
     if(mode==='compat'){
       Object.defineProperty(Uint8Array.prototype,'toBase64',{value:undefined})
       Object.defineProperty(Uint8Array,'fromBase64',{value:undefined})
     }
   },mode)
   await p.goto(base+key,{waitUntil:'commit'})
   const retry=['short-program','bad-program','damaged-index','no-compression'].includes(mode)
   if(retry){
     await p.waitForSelector('#retry')
     row.failureScreen=await p.evaluate(()=>({
      label:document.querySelector('#boot h1').textContent,
      scripts:enteredPrograms.length,mask:document.querySelector('#cover')?.inert,
      started:performance.getEntriesByName('desk-start').length,
      ready:performance.getEntriesByName('desk-ready').length,
      stop:window.firstBell?.stopped
     }))
     const q=row.failureScreen
     check(q.label===(mode==='no-compression'?'浏览器需要更新':'游戏文件不完整'),'reported correct error')
     check(q.mask&&q.stop&&!q.ready&&!q.started&&!q.scripts,'no game started on incomplete program')
     await p.screenshot({path:join(path,mode+'.jpg'),quality:91})
     await p.focus('#retry')
     await p.keyboard.press('Enter')
   }else if(mode==='behind'){
     await p.waitForSelector('#bellRetry')
     const q=await p.evaluate(()=>[document.querySelector('#boot').dataset.step,enteredPrograms.length,document.querySelector('#cover').inert])
     check(q[0]==='1'&&q[1]===1&&q[2],'wait for first art block')
     for(const key of ['Enter','Space','v','Escape'])await p.keyboard.press(key)
     check(await p.evaluate(()=>!performance.getEntriesByName('desk-start').length),'no queued start')
     c.response.end(txt.slice(data))
   }
   await p.waitForFunction(()=>document.getElementById('boot')?.hidden&&performance.getEntriesByName('desk-ready').length===1)
   const runtime=await p.evaluate(()=>enteredPrograms)
   check(runtime.length===1,'program executed once')
   row.engine=h(runtime[0])
   check(row.engine===meta.engine.source,'browser engine matches expected bytes')
   check(row.requests===(retry?2:1),'expected requests')
   check(await p.evaluate(()=>!document.querySelector('#cover').inert&&!window.__artReady&&!window.firstBell&&!window.__desk&&performance.getEntriesByName('desk-start').length===0),'normal title and released loading state')
   await p.click('#whole')
   await p.mouse.move(1129,166)
   await p.mouse.down()
   await p.mouse.move(1101,166,{steps:3})
   await p.waitForFunction(()=>performance.getEntriesByName('cookie-presented').length===1)
   await p.mouse.up()
   await p.click('#pause')
   await p.waitForSelector('#note[open]')
   check(await p.evaluate(()=>performance.getEntriesByName('desk-start').length===1),'drag cookie then pause')
   check(!log.errors.length,'no errors or external requests')
   row.pass=true
 }finally{console.log(mode,row.pass,row.checks.length,log.errors);save();c.response?.destroy();await p.close()}
}
try{
 for(const name of modes)await test(name)
 log.complete=true
}finally{save();await browser.close();srv.close()}

// From Offering: node QA/embedded.mjs [directory containing index.html]
// Different loopback ports give a real cross-origin frame. A second sandbox
// has a browser-assigned opaque origin. No gameplay query or state writes.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
import {existsSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=fileURLToPath(new URL('.',import.meta.url)),root=resolve(here,'../../../..')
const {chromium}=createRequire(resolve(root,'Game/Prayer/package.json'))('playwright-core')
const exe=[process.env.RC19_BROWSER,process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(x=>x&&existsSync(x))
assert.ok(exe,'Set CHROME to your local Chromium executable')
assert.ok(process.argv.length<4,'node QA/embedded.mjs [extracted directory]')
const arg=process.argv[2]
const file=arg?resolve(arg,'index.html'):resolve(root,'Builds/神明的桌面-空碟-RC19.html')
const hash=b=>createHash('sha256').update(b).digest('hex'),data=readFileSync(file),sha=hash(data)
const stamp=new Date().toISOString().replace(/[-:.]/g,'')
const out=resolve(here,'embedded-'+sha.slice(0,10),stamp)
mkdirSync(out,{recursive:true})
const report={
  source:arg?'extracted/index.html':relative(root,file).replaceAll('\\','/'),sha256:sha,bytes:data.length,
  scriptSha256:hash(readFileSync(fileURLToPath(import.meta.url))),started:new Date().toISOString(),
  setup:{entry:'/',game:'real time, unchanged single page, no query, no lab; automatic save inspected read-only',
    parent:'scrollable HTTP host, separate port on 127.0.0.1, CSS-size iframe, trusted browser keyboard and mouse',
    isolation:'sandbox=allow-scripts without allow-same-origin for the storage test; WebGL denial on first navigation only in a separate test',
    scope:'Chromium headless with actual browser storage and focus. Loopback origins are cross-origin but same-site. No external platform, CPU throttling, human, or native device test.'},
  requests:[],cases:{}
}
const save=()=>writeFileSync(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n')
const serve=async fn=>{
  const server=createServer((req,res)=>{
    if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return}
    const body=fn(req.url)
    if(body==null){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':Buffer.byteLength(body),
      'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(body)
  })
  await new Promise((ok,bad)=>server.once('error',bad).listen(0,'127.0.0.1',ok))
  return {url:'http://127.0.0.1:'+server.address().port,close:()=>server.close()}
}
const player=await serve(url=>{
  report.requests.push(url)
  return url==='/'||url==='/index.html'?data:null
})
const host=await serve(url=>{
  if(!['/embed/','/isolated/'].includes(url))return null
  const isolated=url==='/isolated/'
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>嵌入验证</title><style>'+
    '*{box-sizing:border-box}body{margin:0;background:#edf0f2;color:#253e44;font:16px system-ui;min-height:2400px}'+
    'header{padding-top:66px;text-align:center;height:170px}iframe{display:block;margin:auto;border:0;width:min(1024px,calc(100vw - 224px));aspect-ratio:16/9;box-shadow:0 3px 22px #10304132}'+
    'button{position:fixed;top:12px;left:12px;padding:10px}footer{text-align:center;padding:40px}</style></head>'+
    '<body><header>本地嵌入检查</header><button id="outside" type="button">回到外页</button><iframe id="game" title="空碟" '+
    (isolated?'sandbox="allow-scripts" ':'')+'src="'+player.url+'/"></iframe><footer>外页滚动区</footer></body></html>'
})
let browser
console.log('Output',relative(here,out),sha)
async function one(name,scenario){
  const row=report.cases[name]={observations:[],screens:{},errors:[],console:[],checks:[]}
  const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1})
  const wait=n=>page.waitForTimeout(n)
  const frame=()=>page.frames().find(f=>f.url()===player.url+'/')
  const elem=sel=>page.frameLocator('#game').locator(sel)
  const hostY=()=>page.evaluate(()=>scrollY)
  const box=()=>page.locator('#game').boundingBox()
  const check=(label,ok,info)=>{row.checks.push({label,pass:!!ok,info});assert.ok(ok,label+' '+JSON.stringify(info??''))}
  const note=(what,details)=>row.observations.push({what,details})
  const shot=async tag=>{
    const file=name+'-'+tag+'.jpg'
    await wait(350)
    const bytes=await page.screenshot({path:resolve(out,file),quality:91})
    row.screens[file]=hash(bytes)
  }
  const cursor=async(x,y,n=1)=>{
    const b=await box()
    await page.mouse.move(b.x+b.width*x/1280,b.y+b.height*y/720,{steps:n})
  }
  // Cross-process frame locators can scroll both the child and the parent
  // into view when clicking an animated dialog. Use the currently visible
  // button centre just as with a physical pointer. Do not ask Playwright to
  // centre or focus it on our behalf.
  const click=async sel=>{
    await elem(sel).waitFor({state:'visible'})
    await wait(310)
    const b=await box()
    const target=await frame().evaluate(sel=>{
      const el=document.querySelector(sel),r=el.getBoundingClientRect()
      const x=r.x+r.width/2,y=r.y+r.height/2
      return {x,y,hit:el.contains(document.elementFromPoint(x,y))}
    },sel)
    check(sel+' has an exposed hit area',target.hit&&target.y+b.y>0&&target.y+b.y<page.viewportSize().height,target)
    await page.mouse.click(b.x+target.x,b.y+target.y)
  }
  const view=async()=>{
    await elem('#boot').waitFor({state:'attached'})
    await elem('#boot').waitFor({state:'hidden',timeout:30000})
    const v=await frame().evaluate(()=>({origin:self.origin,href:location.pathname,query:location.search,
      lab:!!window.__desk,focus:document.hasFocus(),width:innerWidth,height:innerHeight,
      nav:performance.getEntriesByType('navigation')[0]?.type,buffer:[document.querySelector('#desk').width,document.querySelector('#desk').height]}))
    note('loaded',v)
    check('normal root entry',v.href==='/'&&!v.query&&!v.lab,v)
    return v
  }
  const start=async()=>{
    await view()
    await elem('#whole').waitFor({state:'visible'})
    await click('#whole')
    await elem('#cover').waitFor({state:'hidden'})
    await wait(200)
    check('table owns keyboard',await frame().evaluate(()=>document.hasFocus()&&document.activeElement===document.getElementById('desk')))
    check('no game dialog on entry',!await elem('dialog[open]').count())
  }
  const session=()=>frame().evaluate(()=>{
    const key=Object.keys(sessionStorage).find(k=>k.startsWith('DeskboundGods:')&&k.endsWith('/game'))
    if(!key)return null
    const d=JSON.parse(sessionStorage.getItem(key)),s=d.snapshot
    return {generation:d.generation,action:d.action,serial:d.serial,tick:s.tick,zoom:d.camera.frame.zoom,
      pieces:s.pieces,held:s.water.held,tilting:s.water.tilting,cup:s.water.cupLeft,cap:s.water.capLeft,eaten:s.eaten,
      feed:s.log.filter(x=>x.kind==='feed').length,collect:s.log.filter(x=>x.kind==='collect').length}
  })
  const biscuit=async()=>{
    await cursor(1129,166)
    await page.mouse.down()
    await cursor(1106,166)
    await elem('#desk[data-drag]').waitFor({state:'visible',timeout:4000})
    await frame().waitForFunction(()=>performance.getEntriesByName('cookie-presented').length>0)
    check('biscuit preview submitted',true)
  }
  const assertPaused=async()=>{
    await elem('dialog[open] #resume').waitFor({state:'visible',timeout:4800})
    check('paused, no drag',!await elem('#desk[data-drag]').count())
  }
  const resume=async()=>{
    await click('#resume')
    await elem('dialog[open]').waitFor({state:'hidden'})
    await wait(210)
    check('keyboard focus restored',await frame().evaluate(()=>document.hasFocus()&&document.activeElement===document.getElementById('desk')))
  }
  const go=async()=>page.goto(host.url+(name==='noStorage'?'/isolated/':'/embed/'),{waitUntil:'domcontentloaded'})
  const external=[]
  page.setDefaultTimeout(9000)
  page.on('pageerror',e=>row.errors.push(e.message.slice(0,200)))
  page.on('console',m=>{if(m.type()==='error')row.console.push(m.text().slice(0,200))})
  page.on('request',r=>{if(/^https?:/.test(r.url())&&![host.url,player.url].includes(new URL(r.url()).origin))external.push(r.url().slice(0,100))})
  try{
    await scenario({row,go,frame,elem,session,box,hostY,page,cursor,check,note,wait,shot,start,view,assertPaused,resume,biscuit})
    check('no external fetches',!external.length,external)
    check('no script exceptions',!row.errors.length,row.errors)
    const unexpected=row.console.filter(s=>!(name==='noGL'&&/webgl|context/i.test(s)))
    check('no unexpected console errors',unexpected.length===0,unexpected)
    row.pass=true
  }catch(e){
    row.pass=false
    row.failure=String(e.stack??e).slice(0,1500)
    await shot('failure').catch(()=>{})
  }finally{
    console.log(name,row.pass?'OK':'FAIL',row.checks.length,row.failure||'')
    await page.close()
    save()
  }
}
async function normal({go,frame,elem,session,box,hostY,page,cursor,check,note,wait,shot,start,view,assertPaused,resume,biscuit}){
  await go()
  await elem('#whole').waitFor({state:'visible',timeout:30000})
  await page.locator('#outside').click()
  await page.mouse.move(60,380);await page.mouse.wheel(0,110)
  await page.waitForFunction(()=>scrollY>35)
  await wait(240)
  const y0=await hostY()
  check('scrollable host before play',y0>0,y0)
  await start()
  await shot('entry')
  await cursor(643,385)
  await page.mouse.wheel(0,-120)
  await elem('#home').waitFor({state:'visible'})
  await wait(420)
  check('wheel zoom stays in frame',Math.abs(await hostY()-y0)<1,{before:y0,after:await hostY()})
  await page.keyboard.press('Home')
  await wait(1050)
  check('Home key remains local',Math.abs(await hostY()-y0)<1&&!await elem('#home').isVisible())
  await biscuit()
  await cursor(529,563,10);await page.mouse.up()
  await frame().waitForFunction(()=>Object.keys(sessionStorage).some(k=>k.startsWith('DeskboundGods:')&&k.endsWith('/game')&&JSON.parse(sessionStorage.getItem(k))?.snapshot?.eaten===6),null,{timeout:14000})
  await cursor(141,185);await page.mouse.down();await cursor(95,368,5)
  await page.keyboard.down('Space')
  await elem('#hint').filter({hasText:'停水'}).waitFor({state:'visible',timeout:3500})
  await wait(520);await shot('pour')
  await page.keyboard.press('Escape');await page.keyboard.up('Space');await page.mouse.up()
  check('Esc stops pour before pause',!await elem('dialog[open]').count()&&!await elem('#desk[data-drag]').count())
  check('Space did not scroll host',Math.abs(await hostY()-y0)<1,await hostY())
  await biscuit()
  const b=await box()
  await page.mouse.move(b.x-24,b.y+b.height*.56,{steps:9});await page.mouse.up()
  check('crossing frame border releases drag without pausing',!await elem('#desk[data-drag]').count()&&!await elem('dialog[open]').count())
  await page.locator('#outside').click()
  await assertPaused()
  const before=await session()
  check('one delivery, water already poured kept',before?.eaten===6&&before.pieces===1&&before.feed===1&&before.collect===1&&before.cup<256000&&before.cap>0&&!before.tilting&&!before.held,before)
  await shot('unfocused')
  await page.keyboard.press('Escape')
  await page.mouse.move(40,400);await page.mouse.wheel(0,108)
  await page.waitForFunction(y=>scrollY>y+25,y0)
  await assertPaused()
  check('host retains keyboard when clicked',await page.evaluate(()=>document.activeElement.id==='outside'))
  const next=page.waitForEvent('framenavigated',f=>f.parentFrame()===page.mainFrame())
  await frame().evaluate(()=>location.reload())
  await next
  await view();await assertPaused()
  check('iframe-only reload preserves progress',(await session())?.tick===before.tick)
  await resume()
  await wait(480)
  await page.keyboard.press('Escape');await assertPaused()
  const after=await session()
  check('simulation continues only after resume',after.tick>before.tick&&after.eaten===6&&after.pieces===1,after)
  await page.reload({waitUntil:'domcontentloaded'})
  const nav=await view()
  const restored=await session()
  note('outer reload',{nav,before:after,restored})
  check('host refresh keeps automatic save',restored?.tick===after.tick&&restored.pieces===after.pieces&&restored.cup===after.cup&&restored.generation===after.generation,restored)
  await assertPaused()
  await shot('restored')
  await resume()
}
async function narrow({go,frame,elem,page,cursor,check,note,wait,shot,start,assertPaused,resume,biscuit,hostY}){
  await page.setViewportSize({width:1024,height:800})
  await go();await start()
  for(const w of [800,640]){
    await page.setViewportSize({width:w+224,height:800})
    await frame().waitForFunction(width=>innerWidth===width,w)
    await wait(380)
    const dims=await frame().evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight])
    note('resize',dims)
    check('frame fits width '+w,dims[2]===w&&dims[3]===dims[1],dims)
    await biscuit()
    await cursor(631,501,5);await wait(160);await shot('drag-'+w)
    check('hint fits width '+w,await elem('#hint').evaluate(el=>{const b=el.getBoundingClientRect();return b.width>0&&b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight}))
    await page.keyboard.press('Escape');await page.mouse.up()
    await elem('#pause').click();await assertPaused()
    await elem('#guide').click()
    await elem('#manual').waitFor({state:'visible'})
    await shot('help-'+w)
    const y=await hostY()
    const scroll=()=>elem('dialog[open]').evaluate(el=>({top:el.scrollTop,max:el.scrollHeight-el.clientHeight}))
    const first=await scroll()
    if(first.max>1){
      await cursor(620,387)
      await page.mouse.wheel(0,first.max+100)
      await wait(440)
      const last=await scroll()
      check('help can scroll to the end '+w,last.max-last.top<2,{first,last})
      await page.mouse.wheel(0,180)
      await wait(260)
      check('help wheel does not scroll host '+w,Math.abs(await hostY()-y)<1)
      await shot('end-'+w)
    }
    await page.keyboard.press('Escape');await assertPaused()
    await resume()
  }
}
async function noStorage({go,frame,elem,page,cursor,check,wait,shot,start,assertPaused,resume,biscuit,note,hostY}){
  await go();await start()
  const privacy=await frame().evaluate(()=>{
    try{return {origin:self.origin,storage:!!sessionStorage}}catch(e){return {origin:self.origin,blocked:e.name}}
  })
  check('opaque origin blocks session storage',privacy.origin==='null'&&privacy.blocked==='SecurityError',privacy)
  await biscuit();await cursor(529,563,8);await page.mouse.up()
  await wait(740)
  note('after delivery',{y:await hostY(),focus:await frame().evaluate(()=>document.hasFocus()),dialog:await elem('dialog[open]').count()})
  await page.keyboard.press('Escape');await assertPaused()
  await shot('warning')
  check('storage limitation disclosed',await elem('#storageHint').isVisible(),await elem('#storageHint').innerText())
  await resume()
  note('resumed',{y:await hostY(),focus:await frame().evaluate(()=>document.hasFocus()),dialog:await elem('dialog[open]').count()})
  await biscuit();await page.keyboard.press('Escape');await page.mouse.up()
  check('still interactive',!await elem('dialog[open]').count())
}
async function noGL({go,frame,elem,page,check,shot,start,biscuit}){
  await page.addInitScript(()=>{
    if(window===top||performance.getEntriesByType('navigation')[0]?.type==='reload')return
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...opts){return type==='webgl2'?null:get.call(this,type,...opts)}
  })
  await go()
  await elem('#retry').waitFor({state:'visible',timeout:26000})
  check('fallback explicitly identifies WebGL 2',/WebGL\s*2/i.test(await elem('#boot').innerText()))
  await shot('fallback')
  await elem('#retry').click()
  await elem('#whole').waitFor({state:'visible',timeout:30000})
  await start();await biscuit();await page.mouse.up()
  check('normal retry without flags',await frame().evaluate(()=>!location.search&&!!document.querySelector('canvas').getContext('webgl2')))
}
try{
  browser=await chromium.launch({executablePath:exe,headless:true,args:['--no-first-run','--disable-sync','--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--enable-unsafe-swiftshader']})
  report.browser=browser.version()
  for(const scenario of [noStorage,normal,narrow,noGL])await one(scenario.name,scenario)
  report.unchangedSource=hash(readFileSync(file))===sha
  report.finished=new Date().toISOString()
  report.complete=Object.values(report.cases).every(s=>s.pass)&&report.unchangedSource&&report.requests.every(x=>x==='/')
  if(!report.complete)process.exitCode=1
}finally{
  save()
  await browser?.close()
  host.close();player.close()
}

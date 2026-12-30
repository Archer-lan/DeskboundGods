import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const sha=b=>createHash('sha256').update(b).digest('hex')
const bytes=readFileSync(process.argv[2]),test=process.argv[3]==='Folio'
const out=resolve('../../../Builds/Production/Folio/host',sha(bytes).slice(0,10))
mkdirSync(out,{recursive:true})
const serve=async f=>{
 const s=createServer((req,res)=>{
  const doc=f(req.url)
  res.writeHead(doc?200:204,{'Content-Type':'text/html;charset=UTF-8','Cache-Control':'no-store'})
  res.end(doc||'')
 })
 await new Promise(ok=>s.listen(0,'127.0.0.1',ok))
 return {url:'http://127.0.0.1:'+s.address().port,close:()=>s.close()}
}
const player=await serve(u=>u==='/index.html'?bytes:null)
const host=await serve(u=>{
 if(!['/normal','/limited'].includes(u))return null
 const flags=u==='/normal'?'allow="fullscreen" sandbox="allow-scripts allow-same-origin allow-downloads"':'sandbox="allow-scripts"'
 return '<!doctype html><html lang="zh-CN"><style>body{background:#122b34;color:#ffe7b3;font-family:system-ui;text-align:center;padding-top:56px}iframe{display:block;margin:22px auto;border:none}button{padding:6px}</style><button id="host">外页</button><iframe title="空碟" '+flags+' width="640" height="360" src="'+player.url+'/index.html"></iframe></html>'
})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const r={sha256:sha(bytes),script:sha(readFileSync('host.mjs')),archiveCheck:sha(readFileSync('host.py')),browser:b.version(),complete:false,cases:{},files:{}}
async function go(mode){
 const open=mode==='normal',q=r.cases[mode]={errors:[],steps:{},checks:[],policy:[],downloads:[]}
 const p=await b.newPage({viewport:{width:1440,height:900},screen:{width:1440,height:900},acceptDownloads:true})
 p.setDefaultTimeout(6000)
 p.on('request',a=>{if(a.url().startsWith('http')&&![player.url,host.url].includes(new URL(a.url()).origin))q.errors.push('external request')})
 p.on('pageerror',e=>q.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/disallow|sandbox|fullscreen|download/i.test(m.text()))q.policy.push(m.text().replace(/data:image\/png;.*/,'PNG').slice(0,174))})
 p.on('download',d=>q.downloads.push(d.suggestedFilename()))
 const wait=t=>p.waitForTimeout(t),check=(ok,name)=>{assert.ok(ok,mode+' '+name);q.checks.push(name)}
 try{
  await p.goto(host.url+'/'+mode)
  const f=p.frames().find(a=>a.url()===player.url+'/index.html')
  await f.waitForSelector('#whole',{timeout:33000})
  const click=async s=>{await f.locator(s).click();await wait(340)}
  const shot=async key=>{
   const name=mode+'-'+key+'.jpg',path=join(out,name)
   if(await f.evaluate(()=>!!document.fullscreenElement))await p.screenshot({path,quality:92})
   else await p.locator('iframe').screenshot({path,quality:94})
   r.files[name]=sha(readFileSync(path))
  }
  const info=async key=>{
    const z=await f.evaluate(()=>{
      let saved=null
      try{const k=Object.keys(sessionStorage).find(a=>a.startsWith('DeskboundGods:')&&a.endsWith('/game'))
      const a=k&&JSON.parse(sessionStorage.getItem(k));if(a)saved={tick:a.snapshot.tick,generation:a.generation,pieces:a.snapshot.pieces,zoom:a.camera.frame.zoom}}catch{}
      const $=id=>document.getElementById(id),visible=id=>!!$(id)?.getClientRects().length
      return {lab:!!window.__desk,visible:document.visibilityState,focus:document.hasFocus(),active:document.activeElement?.id,paused:!!$('note').open,size:[innerWidth,innerHeight],buffer:[$('desk').width,$('desk').height],enabled:document.fullscreenEnabled,full:!!document.fullscreenElement,titleButton:visible('expand'),save:visible('saveCard'),card:visible('print'),message:$('cardMessage').innerText,tip:$('displayTip').innerText,scale:$('print').getBoundingClientRect().width/$('print').width,saved}
    })
    z.parentFull=await p.evaluate(()=>document.fullscreenElement?.tagName==='IFRAME')
    q.steps[key]=z
    console.log(mode,key,z.full,z.size,z.active,z.saved?.tick,z.message.slice(0,45))
    return z
  }
  const title=await info('title')
  check(!title.lab&&title.enabled===open&&title.titleButton===open,'ordinary title respects frame permissions')
  if(open){
   await click('#expand')
   const full=await info('titleFull')
   check(full.full&&full.parentFull&&full.size[0]>640,'title enters fullscreen')
   await shot('cover')
  }
  await click('#whole')
  await f.waitForSelector('#cover',{state:'hidden'})
  if(open){
   await p.keyboard.press('f');await wait(600)
   let back=await info('back')
   check(!back.full&&!back.parentFull&&back.size[0]===640,'F exits fullscreen')
   if(back.paused)await click('#resume')
   await p.keyboard.press('f');await wait(500)
   let again=await info('again')
   check(again.full&&again.parentFull,'second F restores fullscreen')
   if(again.paused)await click('#resume')
   await p.keyboard.press('f');await wait(450)
   if(await f.isVisible('#resume'))await click('#resume')
  }
  await click('#pause')
  await click('#settingsButton')
  const settings=await info('settings')
  check(await f.isDisabled('#screenSize')===!open,'settings policy')
  await shot('settings')
  if(open){
    await click('#screenSize');const inside=await info('settingsFull')
    check(inside.full&&inside.paused&&inside.saved.tick===settings.saved.tick,'settings enters fullscreen paused')
    await click('#screenSize');const left=await info('settingsBack')
    check(!left.full&&left.paused&&left.saved.tick===settings.saved.tick,'settings exit still paused')
  }
  await p.keyboard.press('Escape');await wait(320)
  await click('#snap')
  const card=await info('card')
  await shot('card')
  check(card.card&&card.save&&card.paused,'postcard controls visible')
  const download=p.waitForEvent('download',{timeout:open?6500:1550}).catch(()=>null)
  await click('#saveCard')
  const d=await download
  if(d){
    const path=join(out,mode+'-save.png')
    await d.saveAs(path)
    const a=readFileSync(path)
    r.files[mode+'-save.png']=sha(a)
    const raw=await f.evaluate(()=>document.querySelector('#print').toDataURL().split(',')[1])
    check(sha(Buffer.from(raw,'base64'))===sha(a),'saved PNG equals the visible canvas')
    q.size=[a.readUInt32BE(16),a.readUInt32BE(20)]
  }
  check(!!d===open,'browser policy respected')
  const after=await info('after');await shot('after')
  if(test){
    check(after.message.includes('请求保存')&&!after.message.includes('已保存'),'request acknowledged without claiming delivery')
    const measure=()=>f.evaluate(()=>{
      const $=id=>document.getElementById(id),el=$('folioPage'),box=el.getBoundingClientRect(),tray=$('tray').getBoundingClientRect()
      return {open:$('folio').open,side:el.getAttribute('aria-label'),raw:el.width,visible:box.width,top:box.top,left:box.left,bottom:box.bottom,ratio:box.width/el.width,width:tray.width,height:tray.height,tools:$('tools').scrollWidth,hasNote:$('note').open}
    })
    const key=async k=>{await p.keyboard.press(k);await wait(125);return measure()}
    const a=q.reader={}
    await click('#readCard')
    a.start=await measure()
    check(a.start.open&&a.start.hasNote&&a.start.raw>1200&&a.start.ratio>card.scale&&a.start.side.includes('第一只空碟'),'reader shows front title and native pixels')
    await shot('reading')
    const t=await f.locator('#tray').boundingBox()
    await p.mouse.move(t.x+t.width*.58,t.y+t.height*.54)
    await p.mouse.wheel(0,-180);await wait(280)
    a.wheel=await measure()
    const at=(v)=>(v.width*.58-v.left)/v.visible
    check(a.wheel.ratio>a.start.ratio&&Math.abs(at(a.wheel)-at(a.start))<.002,'wheel keeps pointer on ink')
    await p.mouse.down()
    await p.mouse.move(t.x+t.width*.48,t.y+10,{steps:4});await p.mouse.up()
    a.drag=await measure()
    check(a.drag.top<a.wheel.top-40&&a.drag.left<a.wheel.left-20,'both axes pan')
    a.one=await key('1')
    check(Math.abs(a.one.ratio-1)<.001,'native pixel size')
    for(let i=0;i<15;i++)await p.keyboard.press('ArrowDown')
    a.low=await measure()
    check(Math.abs(a.low.bottom-a.low.height)<1,'pan stops at lower edge')
    for(let i=0;i<12;i++)await p.keyboard.press('ArrowLeft')
    await shot('close')
    await click('#readInk')
    check(await f.isVisible('#typed')&&(await f.innerText('#words')).includes('黄帽子'),'caption text matches scene')
    await shot('words')
    await key('t')
    check(!await f.isVisible('#typed')&&Math.abs((await measure()).ratio-1)<.001,'T returns to previous picture zoom')
    a.fit=await key('0')
    check(a.fit.left>=7&&a.fit.top>=7&&a.fit.bottom<a.fit.height-7,'fit shows entire sheet')
    await click('#moreInk');const up=await measure()
    await click('#lessInk');const down=await measure()
    check(up.ratio>down.ratio&&Math.abs(down.ratio-a.fit.ratio)<.001,'plus and minus')
    await f.locator('#putAway').focus()
    await key('Escape')
    const back=await info('returned')
    check(!(await measure()).open&&back.active==='readCard'&&back.paused&&back.card&&back.saved?.tick===card.saved?.tick,'Escape one layer only and still paused')
    await click('#print')
    await click('#trueInk')
    check((await measure()).ratio===1,'click picture then actual size')
    await click('#fitInk')
    if(open){
     await key('f');await wait(580);a.full=await measure()
     check(a.full.open&&a.full.width>640&&a.full.top>=0&&a.full.left>=0,'frame fullscreen keeps fit')
     await key('f');await wait(580);a.back=await measure()
     check(a.back.open&&a.back.width===640&&a.back.left>=0,'frame shrink keeps fit')
    }
    await click('#putAway')
    check((await measure()).raw===1&&await f.isVisible('#print'),'close frees copy and retains source')
  }
  await p.keyboard.press('Escape');await wait(260)
  const menu=await info('menu')
  check(menu.paused&&!menu.card,'Escape returns to paused menu')
  await click('#resume')
  await wait(400)
  const live=await info('live')
  check(!live.paused&&live.active==='desk'&&live.focus,'play resumes with game focus')
  check(!q.errors.length,'no script errors or external requests')
  q.pass=true
 }catch(e){q.failure=e.message.slice(0,420);console.log('FAIL',mode,q.failure)}
 finally{await p.close()}
}
try{
 await go('normal');await go('limited')
 r.complete=Object.values(r.cases).every(q=>q.pass)
 if(!r.complete)process.exitCode=1
}finally{writeFileSync(join(out,'host.json'),JSON.stringify(r,null,2));await b.close();host.close();player.close()}


// Local-only WebDriver BiDi fixture for an official unmodified Firefox binary.
// Only controls the temporary profile it creates. The game stays unmodified.
import {spawn} from 'node:child_process'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync,realpathSync} from 'node:fs'
import {join,resolve,dirname,basename} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {setTimeout as delay} from 'node:timers/promises'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../../../../',import.meta.url))
export const local=join(root,'SourceAssets/Production/Voyage/test-output/moz')
export const builds=join(root,'Builds'),evidence=join(builds,'Production/Voyage/Firefox')
export const game=join(builds,'神明的桌面-空碟-RC19.html'),sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const exe=process.env.DBG_FIREFOX||join(local,'core/firefox.exe')
const prefs={
 'app.update.auto':false,'browser.shell.checkDefaultBrowser':false,'browser.startup.page':0,
 'browser.startup.homepage_override.mstone':'ignore','browser.startup.homepage':'about:blank',
 'browser.aboutwelcome.enabled':false,'browser.startup.firstrunSkipsHomepage':true,
 'datareporting.healthreport.uploadEnabled':false,'datareporting.policy.dataSubmissionEnabled':false,
 'toolkit.telemetry.enabled':false,'network.captive-portal-service.enabled':false,
 'network.connectivity-service.enabled':false,'browser.newtabpage.enabled':false,
 'browser.sessionstore.resume_from_crash':false,'browser.tabs.warnOnClose':false,
 'browser.tabs.warnOnCloseOtherTabs':false,'browser.warnOnQuitShortcut':false,
 'browser.tabs.allowTabDetach':false,'extensions.update.enabled':false,
 'network.proxy.type':1,'network.proxy.http':'127.0.0.1','network.proxy.http_port':1,
 'network.proxy.ssl':'127.0.0.1','network.proxy.ssl_port':1,'network.proxy.no_proxies_on':'localhost,127.0.0.1'
}
export async function firefox(fn,{headless=true,width=1920,height=1080}={}){
 const profile=mkdtempSync(join(local,'profile-'))
 writeFileSync(join(profile,'user.js'),Object.entries(prefs).map(([k,v])=>'user_pref('+JSON.stringify(k)+', '+JSON.stringify(v)+');').join('\n'))
 const args=['-no-remote','-profile',profile,'--remote-debugging-port','0',...(headless?['-headless']:[]),'about:blank']
 const child=spawn(exe,args,{windowsHide:true,stdio:['ignore','pipe','pipe']})
 let notes='',ws,seq=0,send
 const out=x=>notes=(notes+x.toString()).slice(-4000)
 child.stderr.on('data',out);child.stdout.on('data',out)
 const active=new Map(),events=[],listeners=[]
 try{
  let address
  for(let i=0;i<450;i++){
    const match=notes.match(/WebDriver BiDi listening on (ws:\/\/127\.0\.0\.1:\d+)/i)
    if(match){address=match[1];break}
    const port=join(profile,'WebDriverBiDiServer.json')
    if(existsSync(port))try{const info=JSON.parse(readFileSync(port));if(info.ws_port){address='ws://127.0.0.1:'+info.ws_port;break}}catch{}
    if(child.exitCode!==null)break
    await delay(100)
  }
  if(!address){
   for(const file of ['WebDriverBiDiServer.json','DevToolsActivePort','MarionetteActivePort'])if(existsSync(join(profile,file)))console.log(file,readFileSync(join(profile,file),'utf8').slice(0,110))
   throw Error('Firefox unavailable '+child.exitCode+' '+notes.slice(-550))
  }
  ws=new WebSocket(address+'/session')
  await once(ws,'open')
  ws.addEventListener('message',e=>{
    const msg=JSON.parse(e.data)
    if(msg.type==='event'){
      if(events.length<300)events.push(msg)
      for(const f of listeners)f(msg)
      return
    }
    const p=active.get(msg.id)
    if(!p)return
    clearTimeout(p.alarm);active.delete(msg.id)
    if(msg.type==='error')p.reject(Error(p.method+' '+msg.error+' '+msg.message.slice(0,250)))
    else p.resolve(msg.result)
  })
  send=(method,params={},ms=30000)=>new Promise((resolve,reject)=>{
    const id=++seq,alarm=setTimeout(()=>{active.delete(id);reject(Error(method+' timed out'))},ms)
    active.set(id,{resolve,reject,alarm,method})
    ws.send(JSON.stringify({id,method,params}))
  })
  const {capabilities}=await send('session.new',{capabilities:{alwaysMatch:{browserName:'firefox'}}})
  const {contexts}=await send('browsingContext.getTree')
  assert.equal(contexts.length,1)
  // With a temporary headless Windows profile, the initial about:blank is
  // visible but can lack document focus. Open a real tab and verify focus.
  const {context}=await send('browsingContext.create',{type:'tab',background:false})
  await send('browsingContext.activate',{context})
  const viewport=(width,height)=>send('browsingContext.setViewport',{context,viewport:{width,height},devicePixelRatio:1})
  await viewport(width,height)
  const info={browser:capabilities.browserName,version:capabilities.browserVersion,platform:capabilities.platformName,headless,sha256:sha(exe)}
  await send('session.subscribe',{events:['log.entryAdded','network.beforeRequestSent','network.fetchError'],contexts:[context]})
  async function evaluate(f,arg){
    const expr='JSON.stringify({value:await ('+f.toString()+')('+JSON.stringify(arg)+')})'
    const r=await send('script.evaluate',{expression:'(async()=>'+expr+')()',target:{context},awaitPromise:true})
    if(r.type==='exception')throw Error(r.exceptionDetails.text.slice(0,240))
    return JSON.parse(r.result.value).value
  }
  for(let i=0;i<25&&!await evaluate(()=>document.hasFocus());i++)await delay(80)
  info.focusedTab=await evaluate(()=>document.hasFocus()&&!document.hidden)
  assert.equal(info.focusedTab,true)
  const goto=url=>{if(!/^(file:\/\/\/|http:\/\/127\.0\.0\.1:|about:blank)/.test(url))throw Error('Local tests only')
    return send('browsingContext.navigate',{context,url,wait:'complete'})}
  return await fn({info,send,events,listeners,context,evaluate,goto,viewport})
 }finally{
  if(send&&ws.readyState===1)await send('browser.close',{},2400).catch(()=>{})
  if(ws)ws.close()
  for(const t of active.values())clearTimeout(t.alarm)
  for(let i=0;i<35&&child.exitCode===null;i++)await delay(90)
  if(child.exitCode===null)child.kill()
  if(existsSync(profile)&&dirname(realpathSync(profile))===realpathSync(local)&&basename(profile).startsWith('profile-'))
   rmSync(profile,{force:true,recursive:true,maxRetries:4,retryDelay:250})
 }
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)await firefox(async p=>{
 console.log(p.info)
 await p.goto(pathToFileURL(game).href)
 for(let i=0;i<50;i++){
   await delay(500)
   if(await p.evaluate(()=>document.querySelector('#boot').hidden||!!document.querySelector('#retry')))break
 }
 console.log(await p.evaluate(()=>{
   const d=document.getElementById('desk'),gl=d.getContext('webgl2')
   return {marks:performance.getEntriesByType('mark').map(e=>[e.name,Math.round(e.startTime)]),text:document.querySelector('#boot').innerText.trim().slice(-40),size:[innerWidth,innerHeight],boot:document.getElementById('boot').hidden,open:!!document.getElementById('retry'),renderer:gl?.getParameter(gl.RENDERER),ua:navigator.userAgent}
 }))
 console.log(p.events.filter(e=>e.method==='log.entryAdded').map(x=>x.params.text?.slice(0,150)).slice(0,8))
},{headless:!process.argv.includes('--desktop')})

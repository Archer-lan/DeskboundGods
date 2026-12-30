import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const h=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const root=resolve('../../../Builds/Production/FirstSnow'),file=join(root,'game.html')
const id=h(file),dir=resolve(root,id.slice(0,10),'controls')
assert.equal(id,JSON.parse(readFileSync(join(root,'build.json'))).sha256)
mkdirSync(dir,{recursive:true})
const exe='C:/Program Files/Google/Chrome/Application/chrome.exe'
const adapters=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'}))
for(const [name,vendor,width,height,reduce] of [['apu',4098,1280,720,false],['rtx',4318,1920,1080,false],['narrow',4318,640,360,true],['tall',4318,390,740,true]]){
 const gpu=adapters.find(a=>a.vendor===vendor)
 const b=await chromium.launch({executablePath:exe,headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio',...(vendor===4098?['--use-adapter-luid='+gpu.luid]:[])]})
 const p=await b.newPage({offline:true,viewport:{width,height},reducedMotion:reduce?'reduce':'no-preference'})
 const log={name,sha256:id,gpu:gpu.name,script:h('preferences.mjs'),browser:b.version(),width,height,events:{},images:{},errors:[],complete:false}
 const shot=async key=>{
   const f=name+'-'+key+'.jpg'
   await p.screenshot({path:join(dir,f),quality:94})
   log.images[f]=h(join(dir,f))
 }
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,150))})
 p.setDefaultTimeout(9500)
 const wait=ms=>p.waitForTimeout(ms)
 const menu=async()=>{await p.click('#settingsButton');await p.waitForSelector('#settings')}
 const sample=async (label,automatic,high,calm=reduce)=>{
    const row=await p.evaluate(()=>{
      const el=id=>document.getElementById(id),v=id=>el(id).getAttribute('aria-pressed')==='true'
      const c=el('desk'),g=c.getContext('webgl2')
      const k=Object.keys(sessionStorage).find(k=>k.endsWith('/game'))
      return {gpu:g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
        auto:v('autoDetail'),high:v('detail'),calm:v('calm'),css:[c.clientWidth,c.clientHeight],resolution:[c.width,c.height],note:el('displayTip').textContent,
        tick:JSON.parse(sessionStorage.getItem(k)).snapshot.tick,scroll:el('note').scrollWidth-el('note').clientWidth,real:!window.__desk&&!location.search}
    })
    log.events[label]=row
    assert.ok(row.gpu.includes(gpu.name)&&row.real)
    assert.equal(row.auto,automatic,label)
    assert.equal(row.high,high,label)
    assert.equal(row.calm,calm,label)
    assert.equal(row.scroll,0)
    assert.deepEqual(row.css,[width,height])
    const factor=Math.min(high?1.3:1,Math.sqrt((high?2073600:921600)/(width*height)))
    assert.deepEqual(row.resolution,[Math.floor(width*factor),Math.floor(height*factor)])
    return row
 }
 try{
   await p.goto(pathToFileURL(file).href)
   await p.waitForSelector('#whole',{timeout:30000})
   await p.click('#whole');await wait(3800)
   await p.click('#pause');await menu()
   const high=vendor!==4098
   const first=await sample('opening',true,high);await shot('opening')
   await p.locator('#autoDetail').focus();await p.keyboard.press('Enter')
   await sample('lock',false,high)
   await p.click('#detail');await sample('switch',false,!high)
   await p.click('#calm')
   const last=await sample('motion',false,!high,!reduce)
   assert.equal(first.tick,last.tick)
   await p.reload()
   await p.waitForSelector('#note[open]',{timeout:25000});await menu()
   const back=await sample('restored',false,!high,!reduce)
   assert.equal(first.tick,back.tick)
   await shot('restored')
   await p.click('#settings [data-return]');await p.click('#resume')
   await wait(3600);await p.click('#pause');await menu()
   const held=await sample('kept',false,!high,!reduce)
   assert.ok(held.tick>first.tick)
   await p.click('#autoDetail');await sample('unlocked',true,true,!reduce)
   await p.click('#settings [data-return]');await p.click('#resume')
   await wait(3900);await p.click('#pause');await menu()
   await sample('automatic',true,high,!reduce)
   await p.click('#settings [data-return]');await p.click('#restart');await p.click('#reset')
   await wait(920);await p.click('#pause');await menu()
   const fresh=await sample('new-run',true,high,!reduce)
   assert.ok(fresh.tick<55)
   assert.deepEqual(log.errors,[])
   log.complete=true
   console.log(name,'passed',first.resolution,back.resolution)
 }catch(e){
   log.failure=e.stack
   console.error(name,e.message)
   await shot('failure').catch(()=>{})
   process.exitCode=1
 }finally{
   writeFileSync(join(dir,name+'.json'),JSON.stringify(log,null,2));await b.close()
 }
}

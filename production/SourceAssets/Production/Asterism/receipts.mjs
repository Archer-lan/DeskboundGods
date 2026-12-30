// Instrument only browser decoders; load the unmodified local playable file.
// The GLB parser tests the "glTF" four-byte prefix before reading any chunks.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,unlinkSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Asterism'),file=resolve(root,'../../神明的桌面-空碟-RC50.html')
const meta=JSON.parse(readFileSync(join(root,'build.json'),'utf8'))
const h=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const stock=JSON.parse(readFileSync(join(root,'../Spool/build.json'),'utf8'))
assert.deepEqual(stock.embedded,meta.embedded)
const expected=Object.values(stock.models).map(v=>v.source).sort()
const folder=join(root,'receipts',h(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:h(file),script:h('receipts.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
let created=false
const scratch=join(folder,'incomplete-'+process.pid+'.html')
const save=()=>writeFileSync(join(folder,'receipts.json'),JSON.stringify(log,null,2))
try{
 assert.equal(meta.sha256,h(file))
 for(const mode of ['normal','fallback','incomplete','retry']){
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
  p.setDefaultTimeout(17500)
  p.on('request',m=>{if(/^https?:/.test(m.url()))log.errors.push(m.url())})
  p.on('pageerror',m=>log.errors.push(m.message))
  const shot=async k=>{
    const name=k+'.jpg'
    await p.screenshot({path:join(folder,name),quality:92})
    log.shots[name]=h(join(folder,name))
  }
  const c=log.cases[mode]={pass:false}
  await p.addInitScript(kind=>{
    if(kind==='fallback')Object.defineProperty(Uint8Array,'fromBase64',{value:undefined})
    if(kind==='retry'&&sessionStorage.getItem('compression')!=='failed'){
       sessionStorage.setItem('compression','failed')
       Object.defineProperty(window,'DecompressionStream',{value:undefined})
    }
    const current=TextDecoder.prototype.decode
    const buffers=new WeakSet()
    window.received=[];window.prefixOnly=0
    TextDecoder.prototype.decode=function(data,...params){
       const text=current.call(this,data,...params)
       if(text==='glTF'&&data?.byteOffset===0&&data.byteLength===4&&!buffers.has(data.buffer)){
          buffers.add(data.buffer)
          if(data.buffer.byteLength===4){window.prefixOnly++;return text}
          if(data.buffer.byteLength!==new DataView(data.buffer).getUint32(8,true))throw Error('Truncated GLB')
          received.push(crypto.subtle.digest('SHA-256',data.buffer).then(v=>[...new Uint8Array(v)].map(t=>t.toString(16).padStart(2,'0')).join('')))
       }
       return text
    }
  },mode)
  if(mode==='incomplete'){
    const game=readFileSync(file,'utf8')
    const i=game.indexOf('<script type="application/json">')
    assert.ok(i>0)
    const pos=i+354
    writeFileSync(scratch,game.slice(0,pos)+(game[pos]==='b'?'a':'b')+game.slice(pos+1),{flag:'wx'})
    created=true
  }
  await p.goto(pathToFileURL(mode==='incomplete'?scratch:file).href)
  if(['retry','incomplete'].includes(mode)){
     await p.waitForSelector('#retry',{timeout:6500}).catch(async e=>{console.log(await p.evaluate(()=>[document.getElementById('boot')?.innerText?.slice(0,180),document.getElementById('retry')?.getBoundingClientRect(),window.firstBell?.stopped,document.querySelector('#cover')?.hidden]));throw e})
     c.message=await p.innerText('#boot');await shot(mode)
     assert.ok(c.message.includes(mode==='retry'?'浏览器需要更新':'游戏文件不完整'))
     assert.ok(await p.isHidden('#cover')||await p.evaluate(()=>document.getElementById('cover').inert))
     if(mode==='incomplete'){
       c.pass=true;await p.close();save();continue
     }
     await p.click('#retry')
  }
  await p.waitForSelector('#whole')
  await p.waitForSelector('#boot',{state:'hidden'})
  c.digests=(await p.evaluate(()=>Promise.all(received))).sort()
  console.log(mode,c.digests.length,c.message||'')
  c.prefixOnly=await p.evaluate(()=>prefixOnly)
  assert.equal(c.prefixOnly,48)
  assert.deepEqual(c.digests,expected)
  await p.click('#whole');await p.waitForSelector('#atlas');await p.keyboard.press('v')
  await p.waitForSelector('#pinKey');await p.waitForTimeout(580)
  await shot(mode+'-survey')
  c.pass=true
  await p.close();save()
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{save();await b.close();if(created)unlinkSync(scratch)}

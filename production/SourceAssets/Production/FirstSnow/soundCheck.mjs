// Ordinary entry. Observe every mixer, including replacements after a device
// timeout. Store scalar peaks, start counts and clock progress only.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const root=resolve('../../../Builds/Production/FirstSnow'),file=join(root,'game.html')
const id=hash(file),dir=join(root,id.slice(0,10),'mixers')
assert.equal(id,JSON.parse(readFileSync(join(root,'build.json'))).sha256)
mkdirSync(dir,{recursive:true})
for(const test of ['ordinary','timeout']){
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-sync','--disable-background-networking']})
 const ctx=await b.newContext({offline:true,viewport:{width:1280,height:720}})
 const p=await ctx.newPage()
 const v={game:id,script:hash('soundCheck.mjs'),test,version:b.version(),events:[],errors:[],complete:false}
 p.on('pageerror',e=>v.errors.push(e.message))
 p.setDefaultTimeout(12000)
 try{
   await p.addInitScript(stall=>{
     const proto=AudioContext.prototype
     const levels=window.taps=[]
     const mixers=new WeakMap()
     if(stall)proto.setSinkId=function(){ window.forced=true;return new Promise(()=>{}) }
     const connect=AudioNode.prototype.connect
     AudioNode.prototype.connect=function(...args){
       const result=connect.apply(this,args)
       const c=this.context
       if(args[0]===c.destination&&!mixers.has(c)){
         const meter=c.createAnalyser();meter.fftSize=4096
         connect.call(this,meter)
         const bytes=new Float32Array(meter.fftSize)
         const m={time:0,state:c.state,signal:0,peak:0,starts:0,born:performance.now(),last:0}
         levels.push(m);mixers.set(c,m)
         const t=setInterval(()=>{
           m.state=c.state;m.time=c.currentTime
           if(m.state==='closed'){clearInterval(t);return}
           meter.getFloatTimeDomainData(bytes)
           let peak=0
           for(const s of bytes)peak=Math.max(peak,Math.abs(s))
           if(peak>0.0001){m.signal++;m.last=performance.now()}
           m.peak=Math.max(peak,m.peak)
         },50)
       }
       return result
     }
     const start=AudioBufferSourceNode.prototype.start
     AudioBufferSourceNode.prototype.start=function(...args){
       const x=mixers.get(this.context)
       if(x)x.starts++
       return start.apply(this,args)
     }
   },test==='timeout')
   const event=async label=>{
     const x=await p.evaluate(()=>({t:performance.now(),taps:window.taps,forced:!!window.forced,
       menu:document.getElementById('note').open,enabled:document.getElementById('audio').getAttribute('aria-pressed'),
       clean:!location.search&&!window.__desk,visible:!document.hidden,focused:document.hasFocus()}))
     assert.ok(x.clean&&x.visible&&x.focused)
     v.events.push({label,...x});return x.taps.at(-1)
   }
   const playing=async(label,base=0)=>{
     await p.waitForFunction(k=>window.taps.at(-1)?.signal>k+14,base)
     const x=await event(label)
     assert.equal(x.state,'running');assert.ok(x.starts>0&&x.peak<1)
     return x
   }
   const silent=async label=>{
     await p.waitForTimeout(550)
     const a=await event(label)
     await p.waitForTimeout(520)
     const b=await event(label+' end')
     assert.equal(a.signal,b.signal)
     return b.signal
   }
   await p.goto(pathToFileURL(file).href)
   await p.click('#whole')
   if(test==='timeout')await p.waitForFunction(()=>window.taps.length>1)
   await playing('start')
   if(test==='timeout'){
     const {taps,forced}=v.events[0]
     assert.ok(forced&&taps.length===2&&taps[0].state==='closed'&&taps[1].born-taps[0].born>=1750)
   }
   const second=await p.context().newPage()
   await second.bringToFront()
   await second.waitForTimeout(370);await p.bringToFront()
   if(!await p.locator('#note').isVisible()){
     v.blur='synthetic'
     await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
   }else v.blur='tab switch'
   await p.waitForSelector('#note[open]')
   const baseline=await silent('auto-pause')
   await p.click('#resume');await playing('returned',baseline)
   await p.click('#pause');await p.click('#audio');await p.click('#resume')
   const muted=await silent('muted')
   assert.equal(v.events.at(-1).enabled,'false')
   await p.click('#pause');await p.click('#audio');await p.click('#resume')
   await playing('unmuted',muted)
   assert.equal(v.events.at(-1).enabled,'true')
   assert.deepEqual(v.errors,[])
   v.complete=true
   console.log(test,v.blur,v.events.at(-1).taps.map(t=>[t.state,t.time,t.signal,t.peak]))
 }catch(e){v.failure=e.stack;process.exitCode=1;console.error(e.message)}
 finally{writeFileSync(join(dir,test+'.json'),JSON.stringify(v,null,2));await b.close()}
}

// Check replay variation on the right edge in the fine preset. No scene writes.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {near,drag} from '../../../Game/Prayer/tests/play.mjs'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const dir=resolve('../../../Builds/Production/Kindling')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking']})
const log={complete:false,script:hash('edge.mjs'),browser:browser.version(),runs:[],errors:[]}
try{
 for(const id of ['Sunrise','Kindling','Kindling','Sunrise']){
   const p=await browser.newPage({viewport:{width:1280,height:720},offline:true})
   p.on('pageerror',e=>log.errors.push(e.message))
   const file=resolve(dir,'..',id,'game.html')
   const epoch=Date.parse('2026-12-20T00:00:00Z')
   await p.clock.install({time:new Date(epoch)})
   await p.addInitScript(()=>{let seed=2498;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows')
   await p.waitForFunction(()=>window.__desk&&document.getElementById('boot').hidden)
   await p.clock.pauseAt(new Date(epoch+15000))
   const frames=await p.evaluate(()=>[1,36,71,167].map(n=>__desk.advance(n)))
   await drag(p,'cookie',near)
   await p.clock.runFor(128)
   const result=await p.evaluate(()=>{
     const gl=document.querySelector('#desk').getContext('webgl2')
     const x=gl.drawingBufferWidth,y=gl.drawingBufferHeight
     const count=24
     const capture=n=>{
       __desk.advance(n)
       let bytes=new Uint8Array(y*count*4)
       gl.readPixels(x-count,0,count,y,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
       return bytes
     }
     const base=capture(2),out=[]
     for(let z=0;z<40;z++){
       const a=capture(0)
       let max=0,over2=0,first=x
       for(let i=0;i<a.length;i+=4){
         let d=Math.max(Math.abs(base[i]-a[i]),Math.abs(base[i+1]-a[i+1]),Math.abs(base[i+2]-a[i+2]))
         if(d>2){over2++;first=Math.min(first,x-count+(i>>2)%count)}
         max=Math.max(d,max)
       }
       out.push({max,over2,first})
     }
     const s=__desk.snapshot()
     return {size:[x,y],tick:s.s.tick,preview:s.ui.preview.id,code:gl.getError(),out}
   })
   assert.ok(frames.every(Boolean)&&result.code===0&&result.tick===277&&result.preview==='cookie')
   log.runs.push({id,hash:hash(file),...result})
   console.log(id,result.out.filter(x=>x.over2>0).length,Math.max(...result.out.map(x=>x.max)),Math.min(...result.out.map(x=>x.first)))
   await p.close()
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 writeFileSync(join(dir,'edge.json'),JSON.stringify(log,null,2))
 await browser.close()
}

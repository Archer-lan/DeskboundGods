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
const log={complete:false,script:hash('stages.mjs'),browser:browser.version(),runs:[],errors:[]}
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
// Observe the final columns at the two render targets and at the canvas.
// No shader or gameplay changes. GPU readbacks are synchronous, not a benchmark.
const trace=(gl,x,y,count)=>{
 const bind=gl.bindFramebuffer
 let samples=[]
 gl.bindFramebuffer=function(target,next){
   if(target===gl.FRAMEBUFFER&&gl.getParameter(gl.FRAMEBUFFER_BINDING)){
     const [, ,w,h]=gl.getParameter(gl.VIEWPORT)
     if((w===x&&h===y)||(w*2===x&&h*2===y)){
        const a=new Uint8Array(count*h*4)
        gl.readPixels(w-count,0,count,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
        samples.push({w,h,a})
     }
   }
   return bind.call(this,target,next)
 }
 return n=>{
    samples=[]
    __desk.advance(n)
    const a=new Uint8Array(count*y*4)
    gl.readPixels(x-count,0,count,y,gl.RGBA,gl.UNSIGNED_BYTE,a)
    samples.push({w:x,h:y,a})
    return samples
 }
}
const capture=trace(gl,x,y,count),base=capture(2)
const out=[]
for(let z=0;z<40;z++){
  const layers=capture(0)
  if(layers.length!==base.length)throw Error('layer count '+layers.length+' vs '+base.length)
  out.push(layers.map(({w,h,a},k)=>{
    let rgb=0,alpha=0,ac=0,rc=0,first=w
    const b=base[k].a
    for(let i=0;i<a.length;i+=4){
      const d=Math.max(...[0,1,2].map(j=>Math.abs(b[i+j]-a[i+j])))
      const m=Math.abs(b[i+3]-a[i+3])
      if(d||m)first=Math.min(first,w-count+(i>>2)%count)
      if(m)ac++
      if(d)rc++
      rgb=Math.max(rgb,d);alpha=Math.max(alpha,m)
    }
    return {w,h,rgb,alpha,ac,rc,first}
  }))
}
     const s=__desk.snapshot()
     return {size:[x,y],tick:s.s.tick,preview:s.ui.preview.id,code:gl.getError(),out}
   })
   assert.ok(frames.every(Boolean)&&result.code===0&&result.tick===277&&result.preview==='cookie')
   log.runs.push({id,hash:hash(file),...result})
   console.log(id,result.out[0].map((_,i)=>result.out.filter(r=>r[i].ac||r[i].rc).length),result.out.find(r=>r.at(-1).rc))
   await p.close()
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{
 writeFileSync(join(dir,'stages.json'),JSON.stringify(log,null,2))
 await browser.close()
}

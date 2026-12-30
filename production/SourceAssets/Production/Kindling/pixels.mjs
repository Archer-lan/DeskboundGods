// Frame equivalence on the real game's fixed-step clock. Draw into the game
// framebuffer, read its PNG synchronously, and compare decoded RGBA channels.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {near,road,letGo,drag,bridge} from '../../../Game/Prayer/tests/play.mjs'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const dir=resolve('../../../Builds/Production/Kindling')
const id=process.argv[2]||'game',fast=process.argv.includes('--quick')
const src=resolve(dir,'../Sunrise/game.html'),dst=resolve(dir,id+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(dir,'frames',hash(dst).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync']})
const r={source:hash(src),target:hash(dst),script:hash('pixels.mjs'),browser:b.version(),cases:{},errors:[],complete:false}
assert.equal(r.source,'a50c5aaf6cbe6dc7cb69fa2f9c83a306c9a478c5f762a5ce6e6a9dc6af4eaf60')
async function run(file,preset,side,w){
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:'no-preference'})
 p.on('pageerror',e=>r.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_'))r.errors.push(m.text().slice(0,490))})
 await p.addInitScript(()=>{
   // Reproducible cosmetic effects, independent of how long compilation takes.
   let seed=2498
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const proto=WebGL2RenderingContext.prototype,link=proto.linkProgram
   window.count=0
   proto.linkProgram=function(...args){window.count++;return link.apply(this,args)}
 })
 const epoch=Date.parse('2026-12-20T00:00:00Z')
 await p.clock.install({time:new Date(epoch)})
 const step=n=>p.evaluate(n=>__desk.advance(n),n)
 const shot=async(name,n=0)=>{
    const data=await p.evaluate(n=>{
       __desk.advance(n)
       const {s,camera,ui}=__desk.snapshot()
       const canvas=document.querySelector('#desk'),gl=canvas.getContext('webgl2')
       return {tick:s.tick,light:s.on,eaten:s.eaten,preview:ui.preview?.id,camera,programs:window.count,code:gl.getError(),size:[canvas.width,canvas.height],frame:canvas.toDataURL()}
    },n)
    assert.equal(data.code,0)
    const f=side+'-'+preset+'-'+name+'.png',q=join(folder,f)
    writeFileSync(q,Buffer.from(data.frame.split(',')[1],'base64'));delete data.frame
    ;(w[name]??={})[side]={...data,file:f,hash:hash(q)}
 }
 try{
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows'+(preset==='lite'?'&low':''))
   await p.waitForFunction(()=>window.__desk&&document.getElementById('boot').hidden)
   await p.clock.pauseAt(new Date(epoch+15000))
   await shot('arrival',1)
   await shot('walk',36)
   await shot('bowl',71)
   await shot('village',167)
   for(const id of ['cookie','pencil','eraser','ruler','cap','cup','lamp']){
     await drag(p,id,near)
     await p.clock.runFor(128)
     await shot(id,2)
     await letGo(p,true);await step(2)
   }
   await drag(p,'cookie',{x:-1.2,z:-3.05},.427)
   await letGo(p)
   await shot('eat',42)
   await shot('thanks',115)
   await bridge(p);await shot('bridge',25)
   await p.keyboard.press('v')
   await p.evaluate(()=>{for(let i=0;i<38;i++)__desk.advance(1)})
   await shot('wide',1)
   await p.mouse.move(1110,355);await p.mouse.down({button:'right'})
   await p.mouse.move(177,355,{steps:21});await p.mouse.up({button:'right'})
   await shot('rear',10)
   await p.keyboard.press('Home')
   await p.evaluate(()=>{for(let i=0;i<50;i++)__desk.advance(1)})
   await p.waitForFunction(()=>Math.abs(__desk.snapshot().camera.yaw)<.001)
   let toggle=await p.evaluate(()=>__desk.anchors().switch)
   await p.mouse.click(toggle.x,toggle.y)
   await shot('dusk',19)
   await shot('night',103)
   assert.ok(!w.night[side].light&&w.night[side].eaten===6)
   console.log(preset,side,w.arrival[side].size,w.arrival[side].programs,w.night[side].programs)
 }finally{await p.close()}
}
try{
 for(let preset of (fast?['fine']:['fine','lite'])){
   const w=r.cases[preset]={}
   await run(src,preset,'before',w);await run(dst,preset,'after',w)
   const p=await b.newPage({offline:true})
   for(const [k,row] of Object.entries(w)){
      const a=row.before,z=row.after
      assert.equal(a.tick,z.tick);assert.deepEqual(a.camera,z.camera);assert.equal(a.preview,z.preview)
      let diff={max:0,mean:0,changed:0,over2:0}
      if(a.hash!==z.hash){
         diff=await p.evaluate(async pair=>{
           let [a,b]=await Promise.all(pair.map(async data=>{
             const im=new Image;im.src='data:image/png;base64,'+data;await im.decode()
             const c=document.createElement('canvas')
             c.width=im.width;c.height=im.height
             const g=c.getContext('2d')
             g.drawImage(im,0,0);return g.getImageData(0,0,c.width,c.height).data
           }))
           let max=0,changed=0,sum=0,over2=0;let tiles={}
           for(let i=0;i<a.length;i+=4){
             let d=0
             for(let ch=0;ch<4;ch++){let x=Math.abs(a[i+ch]-b[i+ch]);sum+=x;d=Math.max(d,x)}
             if(d>2){let w=a.length===1664*936*4?1664:1280;let tile=[Math.floor(i/4%w/64),Math.floor(i/4/w/64)].join(',');tiles[tile]=(tiles[tile]??0)+1}
             changed+=+(d>0);over2+=+(d>2);max=Math.max(max,d)
           }
           return {max,mean:sum/a.length,changed,over2,tiles}
         },[a,z].map(f=>readFileSync(join(folder,f.file)).toString('base64')))
         console.log(k,diff.max,diff.changed,diff.over2,diff.mean.toFixed(5))
      }
      row.diff=diff
   }
   await p.close()
 }
 assert.deepEqual(r.errors,[])
 r.complete=true
}finally{
 writeFileSync(join(folder,fast?'quick.json':'report.json'),JSON.stringify(r,null,2))
 await b.close()
}

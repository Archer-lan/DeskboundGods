import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const root=resolve('../../../Builds/Production/Waypost')
const [target='baseline',group='apu',count='2',motion='both',size='720']=process.argv.slice(2)
const file=target==='baseline'?join(root,'../FirstSnow/game.html'):join(root,target+'.html')
const id=hash(file),out=resolve(root,id.slice(0,10),'ease')
mkdirSync(out,{recursive:true})
const all=JSON.parse(execFileSync('python',['../Canopy/adapters.py'],{encoding:'utf8'}))
const exe='C:/Program Files/Google/Chrome/Application/chrome.exe'
const list=group==='all'?['apu','rtx']:group.split(',')
const sizes=size.split(',').map(Number)
for(let index=1;index<=Number(count);index++)for(const reduced of motion==='both'?[false,true]:[motion==='reduce'])for(const hd of sizes)for(const profile of list){
 const name=[profile,hd,reduced?'still':'movie',index].join('-')
 const record=resolve(out,name+'.json')
 assert.ok(!existsSync(record),record)
 const gpu=all.find(a=>a.vendor===(profile==='apu'?4098:4318))
 const browser=await chromium.launch({executablePath:exe,headless:true,args:['--disable-background-networking','--mute-audio','--disable-sync','--no-first-run',...(profile==='apu'?['--use-adapter-luid='+gpu.luid]:[])]})
 const log={script:hash('warm.mjs'),sha256:id,index,name,gpu:gpu.name,reduced,profile,version:browser.version(),start:new Date().toISOString(),errors:[],complete:false}
 const page=await browser.newPage({offline:true,viewport:{width:Math.round(hd*16/9),height:hd},reducedMotion:reduced?'reduce':'no-preference'})
 page.setDefaultTimeout(17000)
 page.on('pageerror',e=>log.errors.push(e.message))
 page.on('request',req=>{if(/^https?:/.test(req.url()))log.errors.push('external network')})
 page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,255))})
 try{
  assert.equal(hash(file),id)
  await page.addInitScript(()=>{
    const a=window.openTrace={frames:[],marks:[],queue:[],resets:[],hidden:[],errors:[]}
    let running=null,step=-1
    const push=(label,...other)=>a.queue.push([label,step,performance.now(),...other])
    const V=WebGL2RenderingContext.prototype,syncs=new Map
    const initial=V.clear
    V.clear=function(mask){
      if(this.canvas.id==='desk'){
        if(running){running[3]++;running[4]=this.canvas.width;running[5]=this.canvas.height}
        else if(!a.first)a.first=performance.now()
      }
      return initial.call(this,mask)
    }
    for(const key of ['fenceSync','clientWaitSync','deleteSync']){
       const fn=V[key]
       V[key]=function(...args){
         const answer=fn.apply(this,args)
         if(this.canvas.id==='desk'){
           if(key==='fenceSync')syncs.set(answer,syncs.size)
           push(key,syncs.get(key==='fenceSync'?answer:args[0]),key==='clientWaitSync'?answer:0)
         }
         return answer
       }
    }
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=callback=>raf(t=>{
      const frame=[t,performance.now(),0,0,0,0,document.getElementById('boot')?.hidden===true]
      running=frame;step++
      try{return callback(t)}finally{
        frame[2]=performance.now()
        if(a.first&&a.frames.length<1800)a.frames.push(frame)
        running=null
      }
    })
    document.addEventListener('visibilitychange',()=>a.hidden.push([performance.now(),document.visibilityState]))
    const listen=new PerformanceObserver(l=>{for(const m of l.getEntries())a.marks.push([m.name,m.startTime])})
    listen.observe({type:'mark',buffered:true})
  })
  await page.goto(pathToFileURL(file).href)
  await page.waitForSelector('#whole')
  await page.click('#whole')
  await page.waitForTimeout(2350)
  const info=await page.evaluate(()=>{
    const canvas=document.getElementById('desk'),ctx=canvas.getContext('webgl2')
    return {...window.openTrace,renderer:ctx.getParameter(ctx.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
      clean:!window.__desk&&!location.search,visible:document.hasFocus()&&!document.hidden,res:[canvas.width,canvas.height],css:[canvas.clientWidth,canvas.clientHeight],
      option:document.getElementById('detail').getAttribute('aria-pressed'),choice:document.getElementById('autoDetail').getAttribute('aria-pressed')}
  })
  log.info=info
  assert.ok(info.renderer.includes(log.gpu)&&info.visible&&info.clean&&!info.hidden.length)
  const ready=info.marks.find(([k])=>k==='desk-ready')[1]
  const rows=info.frames.filter(f=>f[3]&&f[2]>=ready)
  assert.ok(rows.length>=18)
  const gaps=rows.slice(1).map((r,j)=>r[0]-rows[j][0]).sort((a,b)=>a-b)
  const fmt=v=>+v.toFixed(2)
  log.opening={initial:rows[0].slice(4,6),last:rows.at(-1).slice(4,6),frames:rows.length,median:fmt(gaps[Math.ceil(gaps.length*.5)-1]),p95:fmt(gaps[Math.ceil(gaps.length*.95)-1]),max:fmt(gaps.at(-1)),over50:gaps.filter(v=>v>50).length,ready:fmt(ready)}
  const still=join(out,name+'.jpg')
  await page.screenshot({path:still,quality:95})
  log.image=hash(still)
  assert.deepEqual(log.errors,[]);log.complete=true
  console.log(name,log.opening)
 }catch(e){log.failure=e.stack.slice(0,870);console.error(log.failure);process.exitCode=1}
 finally{log.end=new Date().toISOString();writeFileSync(record,JSON.stringify(log,null,1));await browser.close()}
}

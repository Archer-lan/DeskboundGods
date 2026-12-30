import { chromium } from 'playwright-core'
import { serve } from '../tools/serve.mjs'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
export const output = path.resolve(process.env.GRAYBOX_RESULTS || 'test-output/r4b')
mkdirSync(output,{recursive:true})
export const save=(name,thing)=>writeFileSync(path.join(output,name),JSON.stringify(thing,null,2))
export const snap=p=>p.evaluate(()=>window.__desk.snapshot())
export const anchors=p=>p.evaluate(()=>window.__desk.anchors())
export const project=(p,{x,z},h=0)=>p.evaluate(([x,z,h])=>window.__desk.screen({x,z},h),[x,z,h])
export const advance=(p,n)=>p.evaluate(n=>window.__desk.advance(n),n)
export const shot=(p,file)=>p.screenshot({path:path.join(output,file+'.png'),animations:'disabled'})
export const debug=(p,on)=>p.evaluate(on=>window.__desk.debug(on),on)
export const pick=(p,x,y)=>p.evaluate(([x,y])=>window.__desk.pick(x,y),[x,y])
export const moveto=(p,a,steps=1)=>p.mouse.move(a.x,a.y,{steps})
export async function go(fn){
 const {server,url}=await serve(process.env.DESK_TEST?path.resolve(process.env.DESK_TEST):undefined)
 let browser
 try{
  const exe=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(a=>a&&existsSync(a))
  browser=await chromium.launch({headless:true,executablePath:exe,args:['--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--disable-sync','--disable-background-timer-throttling']})
  const open=async (width=1280,height=720,query='manual=1')=>{
   const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1})
   const p=await ctx.newPage()
   const errors=[]
   p.on('console',m=>{if(['warning','error'].includes(m.type())){console.log(m.type(),m.text().slice(0,950));if(m.type()==='error')errors.push(m.text())}})
   p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
   p.on('requestfailed',r=>errors.push(r.url()))
   const start=performance.now()
   await p.goto(url+'?lab=1&'+query)
   await p.waitForFunction(()=>!!window.__desk,null,{timeout:20000})
   const info=await p.evaluate(()=>window.__desk.info())
   p.bootInfo={...info,errors,ms:Math.round(performance.now()-start)}
   return p
  }
  await fn(open,browser)
 }finally{if(browser)await browser.close();server.close()}
}

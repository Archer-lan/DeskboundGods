// Capture the actual unmodified browser window via CDP timestamps.
// No lab clock, screen animation reconstruction, interpolation or audio track.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Relay')
const h=buf=>createHash('sha256').update(buf).digest('hex')
const body=readFileSync(join(root,'game.html')),id=h(body).slice(0,10),folder=join(root,'opening',id)
mkdirSync(folder,{recursive:true})
const srv=createServer((req,res)=>{
 if(req.url!=='/entry/'){res.writeHead(204);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':body.length})
 res.end(body)
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+srv.address().port+'/entry/'
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']})
const log={game:h(body),script:h(readFileSync('opening.mjs')),complete:false,frames:[],shots:{},errors:[],browser:b.version(),duration:20,fps:30,capture:'Chrome compositor, HTTP identity 20 Mbit/s, latency 80 ms. Time relative to first contentful paint. Last frame held until a new timestamp. No audio.'}
const save=()=>writeFileSync(join(folder,'opening.json'),JSON.stringify(log))
const p=await b.newPage({viewport:{width:1280,height:720}})
const cd=await p.context().newCDPSession(p)
p.on('pageerror',e=>log.errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,200))})
p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith("blob:"+new URL(url).origin+"/"))log.errors.push(r.url().slice(0,140))})
const cast=[]
cd.on('Page.screencastFrame',m=>{
  cd.send('Page.screencastFrameAck',{sessionId:m.sessionId}).catch(()=>{})
  const t=m.metadata.timestamp*1000
  if(!cast.length||t-cast.at(-1).t>12)cast.push({t,data:m.data})
})
try{
 await cd.send('Network.enable')
 await cd.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:2500000,uploadThroughput:-1})
 await cd.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1280,maxHeight:720,everyNthFrame:1})
 await p.goto(url)
 await p.waitForSelector('#begin')
 await p.waitForTimeout(1350)
 await p.click('#begin')
 await p.mouse.move(80,174)
 await p.waitForSelector('#atlas')
 await p.waitForFunction(()=>performance.now()>=15200)
 await p.keyboard.press('v')
 await p.waitForSelector('#pinKey',{timeout:3800})
 await p.waitForFunction(()=>performance.now()>=21580)
 await cd.send('Page.stopScreencast')
 Object.assign(log,await p.evaluate(()=>({
  origin:performance.timeOrigin,paint:performance.getEntriesByName('first-contentful-paint')[0].startTime,
  marks:Object.fromEntries(performance.getEntriesByType('mark').map(m=>[m.name,m.startTime])),
  size:performance.getEntriesByType('navigation')[0].encodedBodySize
 })))
 assert.ok(log.size===body.length&&log.marks['desk-start']>log.marks['desk-ready']&&!log.errors.length)
 const begin=log.origin+log.paint
 let i=cast.findIndex(q=>q.t>=begin)
 assert.ok(i>=0&&cast.at(-1).t>begin+log.duration*1000)
 const frames=[],selected=new Map(Object.entries({postal:78,title:168,child:274,table:419,room:557}).map(([s,k])=>[k,s]))
 for(let k=0;k<log.fps*log.duration;k++){
   const at=begin+1000*k/log.fps
   while(i+1<cast.length&&cast[i+1].t<=at)i++
   const buf=Buffer.from(cast[i].data,'base64')
   log.frames.push([i,+(cast[i].t-log.origin).toFixed(2)])
   frames.push(buf)
   if(selected.has(k)){
    let label=selected.get(k)+'.jpg'
    writeFileSync(join(folder,label),buf);log.shots[label]=h(buf)
   }
 }
 log.observed=cast.length
 log.unique=new Set(log.frames.map(q=>q[0])).size
 const gaps=log.frames.slice(1).map((q,i)=>q[1]-log.frames[i][1])
 log.maxAfterStart=Math.max(...gaps.slice(Math.ceil((log.marks['desk-start']-log.paint)*.03)))
 console.log(log.marks,'frames',cast.length,log.unique,'gap',log.maxAfterStart,log.errors)
 const file=join(folder,'letter.mp4')
 const ff=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',file],{input:Buffer.concat(frames),windowsHide:true})
 assert.equal(ff.status,0,ff.stderr?.toString())
 log.movie=h(readFileSync(file))
 log.complete=true
}finally{save();await b.close();srv.close()}

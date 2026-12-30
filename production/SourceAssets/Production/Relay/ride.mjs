import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {snap,advance,anchors,project,moveto,pick} from '../../../Game/Prayer/tests/browser.mjs'
import {bridge,aim,letGo,drag,field,road} from '../../../Game/Prayer/tests/play.mjs'
import {tap,pour,clickGift} from '../../../Game/Prayer/tests/meal.mjs'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='lens'?join(dir,'Production/Relay/trial.html'):tag==='stage'?join(dir,'Production/Relay/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Relay/film',id.slice(0,10));mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-sync','--disable-background-networking','--mute-audio']})
const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
p.setDefaultTimeout(9000)
let total=0
const clips=[],errors=[]
const frames=async (label,n)=>{
 clips.push({label,frame:total,tick:(await snap(p)).s.tick})
 console.log(label,total)
 for(let i=0;i<n;i++){
  await step(1)
  const v=await p.screenshot({quality:94,type:"jpeg"})
  writeFileSync(join(out,String(total++).padStart(4,'0')+'.jpg'),v)
 }
}
const step=async n=>assert.ok(await advance(p,n))
const wait=async fn=>{
 for(let i=0;i<200;i++){const s=(await snap(p)).s;if(fn(s))return;await step(30)}
 throw Error('timeout')
}
p.on('pageerror',e=>{if(errors.length<4)errors.push(e.stack)})
try{
 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForSelector('#whole',{timeout:40000});await p.click('#whole');await step(260)
 await drag(p,'cookie',{x:-1.2,z:-3.05},.427);await letGo(p)
 await wait(s=>s.eaten===6&&s.prayer===2);await step(48)
 await bridge(p);await step(88)
 await aim(p,road);await step(6)
 await frames('road',16)
 await p.click('#sunGo')
 await frames('heading-out',84)
 await p.keyboard.press('Space')
 await frames('pencil',94)
 await p.waitForFunction(()=>!document.getElementById('sunWalk').hasAttribute('aria-busy'),undefined,{timeout:4000})
 await wait(s=>s.runtime.signal>=0)
 for(let i=0;i<17;i++)await step(2)
 assert.ok(!await p.isVisible('#sunWalk'))
 await aim(p,field)
 await step(108)
 await p.click('#sunGo')
 await frames('lighting',94)
 await p.click('#sunShutter')
 await frames('carry',54)
 await p.waitForFunction(()=>!document.getElementById('sunWalk').hasAttribute('aria-busy'),undefined,{timeout:4000})
 await wait(s=>s.night.station.progress>=1570)
 for(let i=0;i<18;i++)await step(1)
 await frames('building',105)
 await p.keyboard.press('Space')
 await frames('roof',41)
 await p.waitForFunction(()=>!document.getElementById('sunWalk').hasAttribute('aria-busy'),undefined,{timeout:4000})
 assert.equal(await p.locator('#sunSlots img:visible').count(),3)
 await p.click('#sunRoll')
 await p.waitForFunction(()=>!document.getElementById('sunSave').disabled)
 for(let i=0;i<3;i++){
   const index=[1,3,2][i]
   await p.click('#sunSelect button:nth-child('+index+')')
   await p.locator('#sunFocus').evaluate(e=>e.decode())
   await p.waitForTimeout(285)
   clips.push({label:'photo-'+index,frame:total,tick:(await snap(p)).s.tick})
   const held=await p.screenshot({quality:96,type:'jpeg'})
   for(let j=0;j<(i===2?53:29);j++)writeFileSync(join(out,String(total++).padStart(4,'0')+'.jpg'),held)
 }
 assert.ok(!errors.length)
 const {execFileSync}=await import('node:child_process')
 const movie=join(out,'Across_the_pencil.mp4')
 execFileSync('ffmpeg',['-y','-hide_banner','-loglevel','error','-framerate','20','-i',join(out,'%04d.jpg'),'-frames:v',String(total),'-pix_fmt','yuv420p','-c:v','libx264','-crf','17','-threads','3','-movflags','+faststart',movie])
 const data=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=width,height,nb_frames,codec_name,duration','-of','json',movie]))
 assert.equal(Number(data.streams[0].nb_frames),total)
 writeFileSync(join(out,'film.json'),JSON.stringify({sha256:id,script:hash('ride.mjs'),total,clips,movie:hash(movie),errors,info:data.streams,complete:true},null,2))
 console.log(total,data.streams)
}finally{await browser.close()}

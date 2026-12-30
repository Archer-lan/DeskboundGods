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
const tag=process.argv[2]||'stage', dir=resolve('../../../Builds'),file=tag==='stage'?join(dir,'Production/Kindlewing/game.html'):join(dir,'神明的桌面-空碟-'+tag+'.html')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const id=hash(file),out=join(dir,'Production/Kindlewing/film',id.slice(0,10));mkdirSync(out,{recursive:true})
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
 await p.click('#mealTrail .news')
 await frames('letter',28)
 await p.click('#mealLetter .point')
 await frames('star',41)
 const a=await anchors(p)
 await p.mouse.click(a.cup.x,a.cup.y)
 const d=await project(p,{x:-12.5,z:.5})
 for(let j=0;j<=20;j++){
   const u=(1-Math.cos(Math.PI*j/20))/2
   await p.mouse.move(a.cup.x*(1-u)+d.x*u,a.cup.y*(1-u)+d.y*u)
   await frames(j?'move':'lift',1)
 }
 await p.keyboard.down('Space');await frames('water',55);await p.keyboard.up('Space')
 await p.mouse.click(d.x,d.y,{button:'right'});await p.mouse.move(30,200)
 await frames('leave-cup',28)
 await wait(s=>s.night.granary.progress>=610)
 await frames('work',22)
 await p.click('#vaneButton')
 await frames('bird',62)
 await p.click('[data-art="boat"]');await frames('sail',33)
 await p.click('[data-art="moon"]');await frames('moon',33)
 await p.click('#windShop .gust');await frames('turn',41)
 await p.click('#windShop .finish');await frames('close',40)
 await wait(s=>s.night.granary.progress>=1680)
 assert.equal((await snap(p)).s.night.granary.vane,'moon')
 await frames('roof',79)
 await p.click('#vaneButton');await frames('near',69)
 assert.ok(await p.isVisible('#windShop')&&!errors.length)
 const {execFileSync}=await import('node:child_process')
 const movie=join(out,'workshop.mp4')
 execFileSync('ffmpeg',['-y','-hide_banner','-loglevel','error','-framerate','20','-i',join(out,'%04d.jpg'),'-frames:v',String(total),'-pix_fmt','yuv420p','-c:v','libx264','-crf','17','-threads','3','-movflags','+faststart',movie])
 const data=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=width,height,nb_frames,codec_name,duration','-of','json',movie]))
 assert.equal(Number(data.streams[0].nb_frames),total)
 writeFileSync(join(out,'film.json'),JSON.stringify({sha256:id,script:hash('cinema.mjs'),total,clips,movie:hash(movie),errors,info:data.streams,complete:true},null,2))
 console.log(total,data.streams)
}finally{await browser.close()}

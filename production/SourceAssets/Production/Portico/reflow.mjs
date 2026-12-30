import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Portico'),file=process.argv.includes('--original')?join(root,'../Threshold/game.html'):join(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=join(root,'reflow',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio']})
const turns=JSON.parse(readFileSync(process.argv.includes('--original')?'../Threshold/tour.json':'tour.json','utf8'))
const log={sha256:sha(file),script:sha('reflow.mjs'),complete:false,shots:{},cases:{},errors:[]}
const save=()=>writeFileSync(join(folder,'reflow.json'),JSON.stringify(log,null,2))
const original=process.argv.includes('--original')
const presets=[[1280,720],[320,640],[390,740],[660,335],[1720,660],[1280,720]]
let passes=0
try{
 for(const mode of ['default','calm']){
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:mode==='calm'?'reduce':'no-preference'})
  const r=log.cases[mode]={checks:[],scenes:[]}
  p.on('pageerror',e=>log.errors.push(e.message))
  const check=(ok,label)=>{r.checks.push({pass:!!ok,label});if(!ok)console.log(mode,'FAIL',label);else passes++}
  const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
  const shot=async k=>{const f=mode+'-'+k+'.jpg',path=join(folder,f);await p.screenshot({path,quality:94});log.shots[f]=sha(path)}
  const key=async(k,n=50)=>{await p.keyboard.press(k);await step(n)}
  async function resize([width,height]){
   await p.setViewportSize({width,height})
   await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height])
   await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
   await step(3)
  }
  async function snap(){
    return p.evaluate(()=>{
      const s=__desk.snapshot(),{zoom,pitch,yaw,focus}=s.camera
      const by=id=>document.getElementById(id)
      const rect=k=>{let a=by(k).getBoundingClientRect();return [a.x,a.y,a.width,a.height]}
      return {width:innerWidth,height:innerHeight,mode:document.body.dataset.shelf,name:by("cabinetBack").textContent,visible:!by("shelfNav").hidden,buttons:['shelfPrev','shelfNext','shelfReturn'].map(rect),inputs:s.inputs.length,zoom,pitch,yaw,focus}
    })
  }
  async function place(n,label){
   const s=await snap()
   r.scenes.push({...s,label})
   const [name,,,,distance,yaw,pitch]=turns[n]
   check(s.name===name&&s.mode==='view'&&s.visible,label+' view')
   check(Math.abs(s.zoom-distance/Math.min(1,s.width/s.height))<.001&&Math.abs(s.yaw-yaw)<.001&&Math.abs(s.pitch-pitch)<.001,label+' frame')
   check(s.buttons.every(([x,y,w,h])=>x>=0&&y>=0&&x+w<=s.width&&y+h<=s.height&&w>=35&&h>=35),label+' buttons')
   return s
  }
  try{
   await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
   await p.click("#whole",{timeout:21000});await step(335)
   await key('v',72);const origin=await snap()
   await p.click("#shelfWalk");await step(50)
   const first=await place(0,'clock')
   await key('ArrowRight');await key('ArrowRight')
   const scroll=await place(2,'scroll')
   await shot('roll')
   for(let k of ['ArrowUp','9','ArrowDown','End','q','e','r','t','0','3']){
     await key(k,4)
     let now=await snap()
     check(now.mode==='view'&&now.name===scroll.name&&now.visible&&Math.abs(now.zoom-scroll.zoom)<.001&&now.inputs===origin.inputs,'retain '+k)
   }
   await key('ArrowRight')
   await place(3,'hourglass')
   if(original){await shot('after-keys');continue}
   await key('ArrowLeft')
   for(const [i,box] of presets.entries()){
     await resize(box)
     await place(2,'resized-'+i)
     if(i===1||i===2)await shot('portrait'+i)
   }
   await key('ArrowRight',4);await resize(presets[1]);await step(45)
   await place(3,'midflight')
   await key('ArrowLeft',3);await resize(presets[0]);await step(45)
   await place(2,'back landscape')
   for(let i=3;i<=13;i++)await key('ArrowRight')
   await key('ArrowLeft')
   const parcel=await place(12,'parcel')
   check(JSON.stringify(first.buttons)===JSON.stringify(parcel.buttons),'stable button bounds')
   await key('Escape',3);await resize(presets[2]);await step(52)
   const out=await snap()
   check(!out.mode&&!out.visible&&out.zoom>origin.zoom&&Math.abs(out.pitch-origin.pitch)<.001,'return into portrait')
   await resize(presets[0]);await step(26)
   const home=await snap()
   check(Math.abs(home.zoom-origin.zoom)<.001&&Math.abs(home.yaw-origin.yaw)<.001&&Math.hypot(home.focus.x-origin.focus.x,home.focus.z-origin.focus.z)<.001,'original position after resizing')
   check(home.inputs===origin.inputs,'no new play commands')
  }finally{r.pass=r.checks.every(x=>x.pass);save();await p.close()}
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
 console.log(passes,'passed',log.sha256)
 if(!original)assert.ok(Object.values(log.cases).every(r=>r.pass))
}finally{save();await b.close()}
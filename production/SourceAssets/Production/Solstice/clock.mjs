// Usage: node turning.mjs [path/to/player.html] [--all|--atlas] [--night] [--tag=name]
// Exercise actual inputs. Read projection and step via the existing manual lab interface.
import {createRequire} from 'node:module'
import {resolve,join,basename} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('.',import.meta.url))
const {chromium}=createRequire(resolve(here,'../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve(here,'../../../Builds/Production/Solstice'),args=process.argv.slice(2)

const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const file=resolve(root,'game.html'),folder=join(root,'clock',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const width=1280,height=720
const log={sha256:sha(file),script:sha('clock.mjs'),shots:{},errors:[],complete:false,cases:{}}
const write=()=>writeFileSync(join(folder,'clock.json'),JSON.stringify(log,null,2))
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
try{
 for(const calm of [false,true]){
 const p=await b.newPage({viewport:{width,height},offline:true,reducedMotion:calm?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i+=2)__desk.advance(Math.min(2,n-i))},n)
const camera=()=>p.evaluate(()=>__desk.snapshot().camera)
const project=([x,z,y])=>p.evaluate(([x,z,y])=>__desk.screen({x,z},y),[x,z,y])
const inputCount=()=>p.evaluate(()=>__desk.snapshot().inputs.length)
const norm=n=>(n%360+540)%360-180
const rotate=async(deg,dy=0)=>{
  for(let n=Math.max(1,Math.ceil(Math.abs(deg)/90),Math.ceil(Math.abs(dy)/260)),i=0;i<n;i++){
   await p.mouse.move(width/2,height/2);await p.mouse.down({button:'right'})
   await p.mouse.move(width/2-deg/n/.19,height/2+dy/n,{steps:7});await p.mouse.up({button:'right'})
   await step(4)
  }
}
const subjects=JSON.parse(readFileSync(resolve(here,'../Cabinet/subjects.json'),'utf8'))

 await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&shadows&intro')
 await p.click('#whole');await step(255)
 const before=await inputCount()
 const i=0
  const [name,...xyz]=subjects[i],face=[0,0,0,-90,-90,90,90,180][i]
  const r=log.cases[calm?'calm':'turn']={name,face,frames:[]}
  await p.keyboard.press('Home');await step(40)
  await p.keyboard.press('v');await step(65)
  await rotate(norm(face-(await camera()).yaw))
  let tip=p.locator('#edgeTip')
  for(const delta of [0,30,-30,60,-60]){
   if(delta!==0)await rotate(norm(face+delta-(await camera()).yaw))
   const pt=await project(xyz)
   if(!await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id==='desk',pt))continue
   await p.mouse.move(pt.x,pt.y);await step(4);await p.waitForTimeout(400);await step(4)
   if(await tip.isVisible()&&(await tip.innerText()).includes(name)){r.tip=await tip.innerText();r.entry=pt;break}
  }
  assert.ok(r.tip,'No hover for '+name)
  await p.keyboard.press('c');await step(42)
  // The camera looks at the back at the lowest pitch. Check both rotating gears
  // independently, plus a fixed region of the rear service hatch.
  await rotate(90,-260);await rotate(90)
  await step(24)
  const base=await camera()
  assert.ok(Math.abs(base.pitch-28)<.01&&Math.abs(Math.abs(base.yaw)-180)<.01)
  for(let j=0;j<4;j++){
    if(j)await step(10)
    const {w,h,diff,data,tick}=await p.evaluate(()=>{
      __desk.subframe(.5)
      const desk=document.getElementById('desk'),c=document.createElement('canvas')
      c.width=desk.width;c.height=desk.height
      const ctx=c.getContext('2d',{willReadFrequently:true})
      ctx.drawImage(desk,0,0)
      const sample=(u,v,w,h)=>ctx.getImageData(Math.round(c.width*u/1664),Math.round(c.height*v/936),Math.round(w*c.width/1664),Math.round(h*c.height/936)).data
      const patches=[sample(678,506,112,91),sample(830,495,170,104),sample(690,701,276,40)]
      const diff=patches.map((patch,k)=>{
        let changed=0,peak=0
        if(window.lastSamples){
          const old=window.lastSamples[k]
          for(let n=0;n<old.length;n+=4){
            let shift=Math.max(Math.abs(old[n]-patch[n]),Math.abs(old[n+1]-patch[n+1]),Math.abs(old[n+2]-patch[n+2]))
            if(shift>=12)changed++
            peak=Math.max(peak,shift)
          }
        }
        return {changed,peak}
      })
      window.lastSamples=patches
      return {w:c.width,h:c.height,diff,data:c.toDataURL('image/png').split(',')[1],tick:__desk.snapshot().s.tick}
    })
    const shot=(calm?'calm-':'turn-')+j+'.png',dst=join(folder,shot)
    writeFileSync(dst,Buffer.from(data,'base64'))
    log.shots[shot]=sha(dst)
    r.frames.push({tick,shot,w,h,diff})
    console.log(shot,tick,diff.map(row=>row.changed))
    if(j){
      assert.ok(Math.abs(tick-r.frames[0].tick-j*10)<=1)
      assert.ok(diff.slice(0,2).every(d=>calm?d.changed<=8:d.changed>=220))
      assert.ok(diff[2].changed<=8)
    }
  }
  assert.equal(await inputCount(),before)
  const end=await camera()
  assert.equal(base.pitch,end.pitch);assert.equal(base.yaw,end.yaw);assert.equal(base.zoom,end.zoom)
  await p.close()
 }
 assert.deepEqual(log.errors,[])
 log.complete=true
} finally{write();await b.close()}

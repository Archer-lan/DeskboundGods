import {go,snap,advance,anchors,pick} from '../../../Game/Prayer/tests/browser.mjs'
import {drag,letGo} from '../../../Game/Prayer/tests/play.mjs'
import {createHash} from 'node:crypto'
import {writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
const file=new URL('../../../Builds/双辫子试玩-A5.html',import.meta.url)
const out=fileURLToPath(new URL('../../../Builds/SampleA_Evidence/Polish/',import.meta.url))
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const sha256=hash(file)
const init=JSON.parse(readFileSync(resolve(out,'build.json')))
assert.equal(sha256,init.sha256)
const film=process.argv.includes('--film')
const video=resolve(out,'meal.mp4')
const scenes={0:'desk',24:'front pair',52:'pair',92:'day',126:'pair',153:'pair front',180:'day',182:'fixed',184:'fixed',194:'fixed',204:'day',212:'fixed side',213:'front side day',216:'front fixed',218:'side fixed',222:'close fixed',231:'day',235:'front',236:'day',245:'close',271:'close day',319:'desk'}
Object.assign(scenes,{52:'pair front',75:'close pair',245:'side close day',255:'day',271:'close day',279:'close day front'})
const errors=[],shots=[],inputs=[],samples=[]
const write=(name,bytes)=>{const dest=resolve(out,name);writeFileSync(dest,bytes);return hash(dest)}
await go(async(_,browser)=>{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',e=>{if(e.type()==='error'){errors.push(e.text().slice(0,180));console.error(errors.at(-1))}})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.goto(file.href+'?lab=1&manual=1&shadows')
 await p.waitForFunction(()=>!!window.__desk,null,{timeout:8000})
 const initial=await p.evaluate(()=>window.__desk.live())
 const ff=film?spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-framerate','40','-f','image2pipe','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-preset','fast','-crf','15','-movflags','+faststart',video],{stdio:['pipe','ignore','inherit'],windowsHide:true}):null
 const end=film&&once(ff,'close')
 try{
   for(let i=0;i<640;i+=film?1:2){
     const t=i>>1
     if(t===180&&!(i%2)){
       await advance(p,1)
       const drop=await drag(p,'cookie',{x:-3.75,z:-5.18})
       assert.ok(drop.valid)
       await letGo(p)
       await p.mouse.move(65,81)
     }
     const x=await p.evaluate(({i,keys,film})=>{
       const api=window.__desk,c=document.getElementById('desk')
       if(i!==0&&i%2===0&&i!==360)api.advance(1)
       const shots=[]
       for(const key of keys){
          api.portrait(key,0)
          shots.push([key,c.toDataURL().split(',')[1]])
       }
       const v=film?api.portrait('day',i%2*.5):api.live()
       const {rig,names,...meta}=v
       const finite=rig.flat().every(Number.isFinite)
       return {meta,finite,shots,jpg:film?c.toDataURL('image/jpeg',.972).split(',')[1]:null}
     },{i,keys:i%2===0&&scenes[t]?scenes[t].split(' '):[],film})
     const {meta,finite}=x
     assert.ok(finite&&meta.model===initial.model&&meta.meshCount===2&&meta.fit&&!meta.gray)
     assert.ok(Math.abs(meta.time-i/40)<1e-6)
     if(t===126||t===153)assert.equal(meta.eyes,t===126?1:0)
     if(t>=213&&t<236){
       assert.equal(meta.portion,1)
       assert.deepEqual(meta.biscuitScale,[1,1,1])
     }
     if(t<236)assert.deepEqual([meta.expression.joy,meta.shares.length],[0,0])
     if(t>=236&&t<260)assert.deepEqual(meta.shares,['0','1','2','3','4','5'])
     if(t===52)assert.equal(meta.expression.worry,1)
     if(t===75)assert.equal(meta.expression.plate,1)
     if(t===271)assert.deepEqual([meta.shares.length,meta.expression.joy],[0,1])
     samples.push(meta)
     for(const [key,data] of x.shots){
       const name=key+'-'+t+'.png'
       shots.push({name,hash:write(name,Buffer.from(data,'base64')),time:t/20})
     }
     if(film&&!ff.stdin.write(Buffer.from(x.jpg,'base64')))await once(ff.stdin,'drain')
   }
 }finally{if(film){ff.stdin.end();assert.equal((await end)[0],0)}}
 const v=await snap(p)
 inputs.push(...v.inputs)
 const events=v.s.log.filter(e=>['emptyDish','feed','pickup','collect','eat','thanks'].includes(e.kind)).map(({kind,step})=>[kind,step])
 assert.deepEqual(events,[['emptyDish',93],['feed',180],['pickup',213],['collect',236],['eat',236],['thanks',237]])
 assert.deepEqual([inputs.length,v.s.eaten,v.s.aid,errors.length],[1,6,0,0])
 assert.equal(hash(file),sha256)
 let stream=null
 if(film){
    stream=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-count_frames','-show_entries','stream=height,width,codec_name,nb_read_frames,avg_frame_rate,duration','-of','json',video],{windowsHide:true})).streams[0]
    assert.deepEqual([stream.width,stream.height,+stream.nb_read_frames,+stream.duration],[1280,720,640,16])
 }
 const record={sha256,script:hash(fileURLToPath(import.meta.url)),events,inputs,shots,errors,stream,video:film?hash(video):null,samples}
 write(film?'film.json':'frames.json',JSON.stringify(record,null,2))
 console.log({events,shots:shots.length,total:samples.length,stream})
})

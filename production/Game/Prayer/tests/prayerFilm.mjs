import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {go,output,save,snap} from './browser.mjs'
import {drag,letGo} from './play.mjs'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const fps=40,frames=640,file=resolve(output,'wish.mp4')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const source=resolve('../../Builds/试玩-R4b.html')
const sha=hash(source)
const moments=[]
await go(async open=>{
 const p=await open(1280,720,'manual=1&shadows')
 const errors=p.bootInfo.errors
 const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-f','image2pipe','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-preset','fast','-movflags','+faststart',file],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const done=once(ff,'close')
 try{
  for(let i=0;i<frames;i++){
    if(i===360){
      await p.evaluate(()=>window.__desk.advance(1))
      const v=await drag(p,'cookie',{x:-3.75,z:-5.18})
      assert.equal(v.valid,true)
      await letGo(p)
    }
    const {jpg,meta,png}=await p.evaluate(i=>{
      const g=window.__desk
      if(i&&i%2===0&&i!==360)g.advance(1)
      const info=g.study('stage',(i%2)/2)
      const c=document.getElementById('desk')
      const jpg=c.toDataURL('image/jpeg',.97).split(',')[1]
      const png=[0,48,100,130,149,186,216,252,300,360,389,425,468,486,543,577,624].includes(i)?c.toDataURL().split(',')[1]:null
      return {jpg,meta:png?info:null,png}
    },i)
    if(png){
      const image='film-'+i+'.png'
      writeFileSync(resolve(output,image),Buffer.from(png,'base64'))
      assert.ok(Math.abs(meta.cues.time-i/fps)<1e-6)
      moments.push({i,seconds:i/fps,image,hash:hash(resolve(output,image)),...meta})
    }
    if(!ff.stdin.write(Buffer.from(jpg,'base64')))await once(ff.stdin,'drain')
  }
 }finally{ff.stdin.end();assert.equal((await done)[0],0)}
 const v=await snap(p)
 const events=v.s.log.filter(({kind})=>['emptyDish','feed','pickup','collect','eat','thanks'].includes(kind))
 assert.equal(v.inputs.length,1)
 assert.equal(v.inputs[0].tick,180)
 assert.equal(v.inputs[0].intent.type,'feed')
 for(const kind of ['emptyDish','feed','pickup','collect','eat','thanks'])assert.equal(events.filter(e=>e.kind===kind).length,1)
 assert.deepEqual([v.s.eaten,v.s.aid],[6,0])
 assert.deepEqual(errors,[])
 const [stream]=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=height,width,codec_name,nb_read_frames,avg_frame_rate,duration','-of','json',file],{windowsHide:true})).streams
 assert.deepEqual([stream.width,stream.height,+stream.nb_read_frames,+stream.duration],[1280,720,frames,16])
 assert.equal(hash(source),sha)
 save('film.json',{pageHash:sha,videoHash:hash(file),stream,inputs:v.inputs,events,moments,environment:p.bootInfo})
 console.log(events.map(e=>[e.kind,e.step]),stream)
})

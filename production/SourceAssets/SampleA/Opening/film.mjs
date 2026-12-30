// Render the actual WebGL canvas. No interpolation in the encoder.
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {go} from '../../../Game/tests/browser.mjs'
const base=fileURLToPath(new URL('../../../Builds/SampleA_Evidence/Opening/',import.meta.url))
const src=new URL('../../../Builds/空篮祈愿-A2.html',import.meta.url)
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const pageHash=sha(src)
assert.equal(JSON.parse(fs.readFileSync(resolve(base,'web.json'))).sha256,pageHash)
const fps=40, start=0, end=200, frames=(end-start)*fps/20
const video=resolve(base,'opening.mp4')
await go(async(_,browser)=>{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 await p.goto(src.href+'?check')
 await p.waitForFunction(()=>!!window.qa)
 await p.addStyleTag({content:'body,main,header{width:100% !important}#desk{height:720px !important}'})
 await p.evaluate(()=>{window.onresize();qa.lens('stage')})
 const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-f','image2pipe','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-preset','fast','-movflags','+faststart',video],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const closed=once(ff,'close')
 try{
  for(let i=0;i<frames;i++){
   const jpg=await p.evaluate(t=>{
    if(t===100)qa.branch(true)
    qa.seek(t%100)
    return qa.renderer.domElement.toDataURL('image/jpeg',.966).split(',')[1]
   },start+i*20/fps)
   if(!ff.stdin.write(Buffer.from(jpg,'base64')))await once(ff.stdin,'drain')
  }
 }finally{ff.stdin.end();assert.equal((await closed)[0],0)}
 assert.deepEqual(issues,[])
})
const [stream]=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-count_frames','-show_entries','stream=height,width,codec_name,nb_read_frames,avg_frame_rate,duration','-of','json',video],{windowsHide:true})).streams
assert.deepEqual([stream.width,stream.height,+stream.nb_read_frames,+stream.duration],[1280,720,frames,10])
const report={pageHash,videoHash:sha(video),stream,start,endExclusive:end,simHz:20,frameStep:20/fps,scenes:[0,9,27,53,70,100,140,141,164,193].map(t=>({tick:t%100,branch:t<100?'idle':'fed',seconds:t/20}))}
assert.equal(sha(src),pageHash)
fs.writeFileSync(resolve(base,'film.json'),JSON.stringify(report,null,2)+'\n')
console.log(report)




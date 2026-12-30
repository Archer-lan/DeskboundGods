// Inspect the delivered AAC channels after decoding, not the captured PCM.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const dir=new URL('../../../Builds/Production/Compass/',import.meta.url)
const movie=new URL('VillageDay.mp4',dir)
const film=JSON.parse(readFileSync(new URL('reel.json',dir)))
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const file=sha(movie)
assert.equal(file,film.video)
const samples=execFileSync('ffmpeg',['-v','error','-xerror','-i',fileURLToPath(movie),'-map','0:a:0','-ac','2','-ar','48000','-f','f32le','-'],{maxBuffer:96*1024*1024,windowsHide:true})
assert.equal(samples.length%8,0)
const pcm=new Float32Array(samples.buffer,samples.byteOffset,samples.byteLength/4)
const report={script:sha(new URL(import.meta.url)),video:file,sha256:film.sha256,rate:48000,seconds:pcm.length/96000,channels:[],notes:[]}
assert.ok(Math.abs(report.seconds-Number(film.streams[0].duration))<.080)
const ms=i=>Math.round(i/48)
for(let ch=0;ch<2;ch++){
 let peak=0,sum=0,quiet=-1,full=0
 const gaps=[]
 for(let i=ch;i<pcm.length;i+=2){
    const v=Math.abs(pcm[i]),at=(i-ch)/2
    assert.ok(Number.isFinite(v))
    peak=Math.max(peak,v)
    sum+=v*v
    full+=Number(v>=1)
    if(v<.0001){if(quiet<0)quiet=at}
    else{
      if(quiet>=0&&at-quiet>=.2*48000)gaps.push([ms(quiet),ms(at)])
      quiet=-1
    }
 }
 if(quiet>=0&&pcm.length/2-quiet>=9600)gaps.push([ms(quiet),ms(pcm.length/2)])
 report.channels.push({peak,full,rms:Math.sqrt(sum*2/pcm.length),belowMinus80dBFor200ms:gaps})
 assert.ok(peak<1&&peak>.01)
}
for(const name of ['overhead','reverse','rail','mill','book','first grab','place on dish','meal','mill again','bell','dusk','sunrise','workshop']){
   const at=film.timeline.find(t=>t.name===name).ms
   const a=Math.floor(at*48)*2
   let energy=0
   for(const v of pcm.subarray(a,a+96000))energy+=v*v
   report.notes.push({name,at,rms1s:Math.sqrt(energy/96000)})
   assert.ok(energy>0)
}
report.complete=true
writeFileSync(new URL('mix-audit.json',dir),JSON.stringify(report,null,2))
console.log(JSON.stringify(report.channels))

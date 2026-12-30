import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const code=readFileSync('../FirstSnow/opening.inc','utf8')
async function probe({busy=0,manual=false,lost=false,small=false,cpu=0,abort='',delay=0,cover=false,missing=false}={}){
 let time=0,created=0,callbacks=0,chosen=0,draw=0,resize=0,submitted=0
 const open=new Set(),document={hidden:cover},marks=[]
 const gl={isContextLost:()=>lost,drawingBufferWidth:small?1280:1920,drawingBufferHeight:small?720:1080,
   TIMEOUT_EXPIRED:1,WAIT_FAILED:2,SYNC_GPU_COMMANDS_COMPLETE:3,
   fenceSync(kind,n){
     assert.equal(kind,3);assert.equal(n,0)
     if(missing)return null
     const ref={id:++created,end:time+[delay,busy,4][created-1]}
     open.add(ref)
     return ref
   },
   clientWaitSync(f,flags,ns){
     assert.equal(flags+ns,0);assert.ok(open.has(f))
     return abort==='failed'&&f.id===2?2:time<f.end?1:4
   },
   flush(){},
   deleteSync(f){assert.ok(open.delete(f))}
 }
 const clock={now:()=>time,mark:s=>marks.push(s)}
 const game={manual:()=>manual,lower:fn=>{chosen++;fn()}}
 const timer=(fn,ms)=>{
    assert.equal(ms,4);assert.ok(++callbacks<=170)
    if(created===2){
      if(abort==='lost')lost=true
      if(abort==='manual')manual=true
      if(abort==='cover')document.hidden=true
      if(abort==='rotate')[gl.drawingBufferWidth,gl.drawingBufferHeight]=[1080,1920]
      if(abort==='late')time+=200
    }
    time+=ms;fn()
 }
 const fit=runInNewContext(code+'\nopeningBudget',{performance:clock,document,deskResolution:game,setTimeout:timer})
 await fit(gl,()=>{draw++;time+=cpu;submitted=time},()=>{assert.equal(draw,3);resize++})
 assert.equal(0,open.size);assert.equal(chosen,resize)
 assert.equal(chosen,Number(marks.includes('desk-fit-light')))
 if(chosen){assert.equal(created,3);assert.ok(submitted>=47)}
 return [draw,chosen]
}
for(const params of [{manual:true},{lost:true},{small:true},{cover:true},{missing:true},{delay:500}])
 assert.deepEqual(await probe(params),[0,0])
for(const abort of ['lost','cover','rotate','manual','failed','late'])
 assert.deepEqual(await probe({busy:130,abort}),[3,0])
for(const params of [{busy:4},{busy:43},{busy:20,cpu:14},{busy:8,delay:185}])
 assert.deepEqual(await probe(params),[3,0])
for(const params of [{busy:64},{busy:60,delay:144},{busy:200}])
 assert.deepEqual(await probe(params),[4,1])
console.log('19 opening checks passed')

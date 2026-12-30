import {firefox,sha} from './Mozilla/firefox.mjs'
import {page} from './Mozilla/page.mjs'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const dest=resolve('../../../Builds/Production/Kindling')
const orig=resolve(dest,'../Sunrise/game.html')
assert.equal(sha(orig),'a50c5aaf6cbe6dc7cb69fa2f9c83a306c9a478c5f762a5ce6e6a9dc6af4eaf60')
assert.equal(sha(process.env.DBG_FIREFOX||'../Voyage/test-output/moz/core/firefox.exe'),'7ed19f3f8f3a35b52e849b16db172f15a2bae0b858cff7511db2143b0bf3122e')
const edit=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,()=>b)}
mkdirSync('test-output',{recursive:true})
for(const mode of process.argv.slice(2)){
 const [name,trial,flag]=mode.split('-')
 const folder=join(dest,'flight',mode)
 mkdirSync(folder,{recursive:true})
 const file=resolve('test-output','flight-'+mode+'.html')
 const source=name==='original'?orig:join(dest,name+'.html')
 let html=readFileSync(source,'utf8')
 html=edit(html,'<title>','<script>'+readFileSync('profile.js','utf8')+'</script><title>')
 writeFileSync(file,html)
 await firefox(async client=>{
   const p=page(client,folder)
   const errors=[]
   client.listeners.push(e=>{if(e.method==='log.entryAdded'&&e.params.level==='error')errors.push(e.params.text?.slice(0,200))})
   await p.goto(pathToFileURL(file).href+'?lab=1&intro&score')
   const boot=await p.ready()
   await p.evaluate(()=>{
     const frames=window.samples=[]
     let prev=performance.now()
     requestAnimationFrame(function f(){
       let t=performance.now()
       frames.push([t,t-prev])
       prev=t;requestAnimationFrame(f)
     })
   })
   let complete=false
   try{
     if(flag==='hold'||flag==='start')await p.waitForTimeout(2100)
     if(flag==='mute'||flag==='skipmute')await p.click('#titleAudio')
     await p.evaluate(()=>performance.mark('test-press'))
     await p.click(flag?.startsWith('skip')?'#whole':'#begin')
     if(flag==='start'){await p.waitForTimeout(1450); return}
     await p.waitForFunction(()=>document.querySelector('#atlas').getClientRects().length>0)
     if(flag?.startsWith('skip'))await p.waitForTimeout(5750)
     const {drag,letGo,near}=await import('../../../Game/Prayer/tests/play.mjs')
     await p.evaluate(()=>performance.mark('test-drag'))
     await drag(p,'cookie',{x:-1.2,z:-3.05},.427)
     await letGo(p)
     await p.waitForFunction(()=>__desk.snapshot().s.eaten===6,null,{timeout:17000})
     await p.evaluate(()=>performance.mark('test-ate'))
     await p.click('#atlas');await p.waitForTimeout(1300)
     await p.click('#home');await p.waitForTimeout(1300)
     const s=await p.evaluate(()=>__desk.snapshot().s)
     assert.ok(s.eaten===6)
     assert.deepEqual(errors,[])
     complete=true
   }finally{
     const log=await p.evaluate(()=>({...snapshotProfile(),frames:samples,events:__desk.snapshot().s.log.map(v=>[v.kind,v.step]),marks:performance.getEntriesByType('mark').map(v=>[v.name,v.startTime])}))
     const report={mode,complete,sha:sha(source),probe:sha(file),script:sha('flight.mjs'),instrument:sha('profile.js'),browser:p.info,boot,...log,errors}
     writeFileSync(join(folder,'report.json'),JSON.stringify(report,null,2))
     console.log(mode,boot.timings,log.programs.length,log.frames.filter(x=>x[1]>=65).slice(0,10),errors)
   }
 })
}

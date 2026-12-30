import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Handrail'),file=resolve(root,process.argv.includes('--old')?'../Laneway/game.html':'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=resolve(root,'beat',sha(file).slice(0,10))
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('beat.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'beat.json'),JSON.stringify(log,null,2))
const old=process.argv.includes('--old')
const run=async(w,h,mode,start)=>{
 const name=w+'-'+mode+'-'+start
 const p=await b.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:mode==='calm'?'reduce':'no-preference'})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 const z=log.cases[name]={w,h,mode,start,pass:false}
 try{
  await p.goto(pathToFileURL(file).href+'?lab=1&manual=1&intro&shadows'+(mode==='low'?'&low':''))
  await p.click('#whole',{timeout:24000})
  await p.mouse.move(w*.75,h*.18)
  await p.evaluate(n=>{for(let i=0;i<n;i+=10)__desk.advance(Math.min(10,n-i))},start)
  await p.click('#attention')
  await p.mouse.move(w*.12,h*.28)
  const result=await p.evaluate(()=>{
   const A=__desk,rows=[],photos=[]
   const text=document.getElementById('chapterNote')
   for(let i=1;i<=165;i++){
    A.advance(1)
    const {s,camera,inputs}=A.snapshot(),child=s.people.child
    const c=A.prayer(),x=A.screen(child,.73),d=A.screen({x:-1.2,z:-3.05},.52)
    const alpha=text.hidden?0:+text.style.opacity||0
    let y=alpha>0?text.getBoundingClientRect().y:innerHeight
    const r={i,t:s.tick,rep:s.replay,act:child.motion,x:child.x,z:child.z,
     bow:c.bow,hands:c.palms,look:c.gaze,light:c.glow,
     alpha,line:alpha>.05?text.innerText:'',ink:y,face:[x.x,x.y],dish:[d.x,d.y],zoom:camera.zoom,
     count:inputs.length,food:s.eaten}
    rows.push(r)
    for(let [key,match]of [['walk',i===27],['palms',c.bow>.89],['gaze',c.gaze>.87],['back',i===153]]){
     if(!match||photos.some(a=>a[0]===key))continue
     photos.push([key,i,document.getElementById('desk').toDataURL('image/jpeg',.92).split(',')[1]])
    }
   }
   return {rows,photos}
  })
  const rows=z.rows=result.rows
  const tagged=t=>t.line.includes('一口')&&t.alpha>.75
  const at=fn=>rows.find(fn)?.i??-1
  const a=z.arrive=at(t=>t.act==='dish'&&Math.hypot(t.x+1.2,t.z+2.245)<.05)
  z.text=at(tagged);z.finish=rows.findLast(tagged)?.i
  z.bow=at(t=>t.bow>.8);z.look=at(t=>t.look>.85)
  z.shared=rows.filter(t=>t.act==='dish'&&tagged(t)&&t.hands>.67).length
  z.tense=rows.filter(t=>t.act==='walk'&&tagged(t)).length
  z.speaking=rows.filter(tagged).length
  z.motion=Math.max(...rows.slice(1,110).map((t,i)=>Math.hypot(t.x-rows[i].x,t.z-rows[i].z)))
  z.off=rows.filter(t=>t.i>=25&&t.i<=110&&[t.face,t.dish].some(pt=>pt[0]<0||pt[0]>w||pt[1]<0||pt[1]>h)).length
  z.occluded=rows.filter(t=>tagged(t)&&t.hands>.67&&Math.max(t.dish[1],t.face[1])>t.ink).length
  for(let [key,i,photo] of result.photos){
    const file=name+'-'+key+'.jpg'
    writeFileSync(join(folder,file),Buffer.from(photo,'base64'));log.shots[file]=sha(join(folder,file))
  }
  console.log(name,a,z.text,z.finish,z.bow,z.look,z.shared,z.tense,z.off,z.occluded)
  assert.ok(z.bow>0&&z.look>z.bow&&a>0)
  assert.ok(rows.every(t=>t.food===0&&t.count===1&&t.t===start+t.i&&t.rep===start))
  if(!old){
    z.pass=z.tense===0&&z.off===0&&z.occluded===0&&z.text>=a&&z.text<=a+14&&z.shared>=23&&z.speaking>=50&&z.motion<.101
       &&rows.every(t=>t.act!=='walk'||(!t.bow&&!t.hands))&&rows[155].zoom>26
  }else z.pass=true
 }finally{write();await p.close()}
}
try{
 const cases=[[1280,720,'day',387],[1280,720,'day',462],[1280,720,'day',537],[1280,720,'day',631],[1280,720,'day',730],[1280,720,'day',1000],[1280,720,'day',1250],[640,360,'low',1000],[390,740,'calm',1000],[320,320,'tiny',1000],[1720,660,'wide',1000],[1024,640,'day',1757]]
 for(let x of cases)await run(...x)
 assert.deepEqual(log.errors,[])
 assert.ok(Object.values(log.cases).every(k=>k.pass))
 log.complete=true
}finally{await b.close();write()}
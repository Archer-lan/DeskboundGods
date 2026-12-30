import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Graphite'),file=resolve(root,'game.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const folder=root
mkdirSync(folder,{recursive:true})
const {aim:lightRoad}=await import('../../../Game/Prayer/tests/play.mjs')
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
const log={sha256:sha(file),script:sha('tide.mjs'),errors:[],complete:false,cases:{},shots:{},browser:b.version()}
const write=()=>writeFileSync(join(folder,'tide.json'),JSON.stringify(log,null,2))
import {mkdtempSync} from 'node:fs'
import {drag,letGo,tickTo} from '../../../Game/Prayer/tests/play.mjs'
const source=readFileSync(file,'utf8')
const mark='bindTableVisits(Nt,w,fr,_);'
const probe=mark+`window.readWake=()=>{
 const m=n.getObjectByName("yellow pencil"),foam=n.getObjectByName("PR03 · Waterline")
 const theta=m.rotation.z,x=foam.position.clone()
 x.y-=.016
 x.applyMatrix4(m.matrixWorld.clone().invert())
 return {y:xf(qe),top:x.y,waterline:foam.position.y-.016,local:x.x,wet:foam.visible,angle:theta,
   drops:n.children.filter(m=>m.name.startsWith('PR03 · Splash')&&m.visible).length,
   visible:n.children.filter(m=>m.name.startsWith('PR03 · Bearing')&&m.visible).map(m=>m.name)}
};`
const html=source.replace(mark,probe)
assert.ok(source.split(mark).length===2&&html.replace(probe,mark)===source)
mkdirSync('test-output',{recursive:true})
const diagnostic=join(mkdtempSync(resolve('test-output/wake-')),'index.html')
writeFileSync(diagnostic,html)
log.method='Read-only geometry observer inserted in a separate copy. Unchanged browser input and simulation. Heights are in village units.'
log.diagnostic=sha(diagnostic)
const a=Math.atan2(11.9,13.5),inlet={x:4.5*Math.cos(a),z:4.5*Math.sin(a)-4}
async function pour(kind,from,to,calm=false){
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true,reducedMotion:calm?'reduce':'no-preference'})
 const record=log.cases[kind]={trace:[],checks:[]}
 const check=(ok,name)=>{assert.ok(ok,name);record.checks.push(name)}
 p.on('pageerror',e=>log.errors.push(e.message))
 try{
   await p.goto(pathToFileURL(diagnostic).href+'?lab=1&manual=1&intro&shadows')
   await p.waitForSelector('#whole',{timeout:28000})
   await p.click('#whole');await tickTo(p,435)
   const sample=async n=>{
     const q=await p.evaluate(n=>{
        __desk.advance(n)
        const {s}=__desk.snapshot()
        return {...readWake(),tick:s.tick,food:s.eaten,shift:s.water.flood,cart:s.bridge.cart}
     },n)
     record.trace.push(q)
     return q
   }
   await drag(p,'pencil',{x:from,z:to},.3)
   await p.keyboard.press('e');await letGo(p)
   for(let i=0;i<20;i++)await sample(1)
   const start=await sample(18)
   console.log(kind,start)
   check(start.wet&&!start.cart&&Math.abs(start.y+.32)<1e-5,'rest waterline')
   check(record.trace.some(t=>t.drops>0)===!calm,'splash respects motion preference')
   await drag(p,'cup',inlet)
   await p.keyboard.down('Space')
   for(let i=0;i<95;i++)await sample(1)
   await p.keyboard.up('Space');await letGo(p,true)
   for(let i=0;i<8;i++)await sample(1)
   const high=record.trace.reduce((q,v)=>v.y>q.y?v:q,start)
   const wet=record.trace.filter(q=>q.wet)
   record.levels=new Set(wet.map(q=>q.y)).size
   record.high=high.y
   console.log(kind,record.levels,record.high,wet.length)
   check(record.levels>1,'tracks advancing tide')
   check(wet.every(q=>Math.abs(q.y-q.waterline)<.0001&&Math.abs(q.top-.16)<.0001),'touches both lacquer and water')
   check(!high.wet&&high.y>-.1,'full submersion hides surface foam')
   check(record.trace.every(q=>!q.cart),'no truck on submerged bridge')
   record.pass=true
 }finally{write();await p.close()}
}
try{
 await pour('near',4.45,-.14)
 await pour('reversed',5.93,1.34)
 await pour('calm',4.45,-.14,true)
 assert.deepEqual(log.errors,[])
 log.complete=true
}finally{write();await b.close()}

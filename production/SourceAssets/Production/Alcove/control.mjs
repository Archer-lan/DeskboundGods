// Read the actual WebGL frame of the two HTTP builds at equal simulation steps.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const out=resolve('../../../Builds/Production/Alcove'),v=JSON.parse(readFileSync(join(out,'build.json')))
const folder=join(out,'control',v.sha256.slice(0,10))
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {tickTo,road,aim,bridge}=await import('../../../Game/Prayer/tests/play.mjs')
const h=data=>createHash('sha256').update(data).digest('hex')
const games=[53,53].map(n=>readFileSync(join(out,'../../神明的桌面-空碟-RC'+n+'.html')))
assert.deepEqual(games.map(h),[v.source,v.source])
const log={source:v.source,game:v.source,script:h(readFileSync('control.mjs')),shots:{},errors:[],pairs:[],complete:false}
const save=()=>writeFileSync(join(folder,'compare.json'),JSON.stringify(log,null,2))
const srv=createServer((req,res)=>{
 const g=games[+req.url[1]]
 if(!g){res.writeHead(204);res.end();return}
 const off=g.indexOf('<script id="cues"')
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':g.length,'Cache-Control':'no-store'})
 res.write(g.subarray(0,off))
 setTimeout(()=>{if(!res.destroyed)res.end(g.subarray(off))},2100)
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const host='http://127.0.0.1:'+srv.address().port
const b=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--disable-sync']})
log.browser=b.version()
async function walk(i,light,old){
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const mode=light?'low':'high',frames={}
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,200))})
 p.on('request',r=>{if(!r.url().startsWith(host+'/')&&!r.url().startsWith("blob:"+new URL(host+'/').origin+"/"))log.errors.push(r.url().slice(0,118))})
 const advance=n=>p.evaluate(n=>{for(let k=0;k<n;k++){if(window.clock!=null)window.clock+=50;__desk.advance(1)}},n)
 const key=async (k,n)=>{await p.keyboard.press(k);await advance(n)}
 const sample=async name=>{
    const result=await p.evaluate(()=>{
      // Sample both versions at the same point within the simulation step.
      __desk.subframe(.5)
      const el=document.querySelector('#desk'),gl=el.getContext('webgl2')
      const {s,camera}=__desk.snapshot()
      return {light:s.light,png:el.toDataURL(),camera:JSON.stringify(camera),tick:s.tick,on:s.on,gl:gl.getError()}
    })
    assert.equal(result.gl,0)
    assert.ok(result.png.startsWith('data:image/png;base64,'))
    const buf=Buffer.from(result.png.split(',')[1],'base64')
    assert.ok(buf.length>100000)
    const file=mode+'-'+(i?'53B':'53')+'-'+name+'.png'
    writeFileSync(join(folder,file),buf)
    log.shots[file]=h(buf)
    const row={mode,name,light:result.light,tick:result.tick,camera:result.camera,on:result.on,digest:h(buf)}
    if(!i)frames[name]=row
    else{
       const src=old[name]
       assert.equal(row.tick,src.tick)
       assert.equal(row.on,src.on)
       const eq=row.camera===src.camera
       let diff=null
       if(src.digest!==row.digest){
          const source='data:image/png;base64,'+readFileSync(join(folder,mode+'-53-'+name+'.png')).toString('base64')
          diff=await p.evaluate(async ([a,z])=>{
            async function getPixels(uri){
              const img=new Image;img.src=uri;await img.decode()
              const c=document.createElement('canvas');c.width=img.width;c.height=img.height
              const ctx=c.getContext('2d');ctx.drawImage(img,0,0);return ctx.getImageData(0,0,c.width,c.height).data
            }
            const [x,y]=await Promise.all([getPixels(a),getPixels(z)])
            let sum=0,peak=0,large=0,centre=0,pixels=0,centreLarge=0,centrePeak=0;const width=(await (async()=>{let im=new Image();im.src=a;await im.decode();return im.width})())
            for(let k=0;k<x.length;k+=4){
              let m=0
              for(let d=0;d<3;d++){const j=Math.abs(x[k+d]-y[k+d]);sum+=j;m=Math.max(m,j)}
              peak=Math.max(peak,m)
              if(m>8)large++
              const u=(k/4%width)/width,v=(Math.floor(k/4/width)+.5)/(x.length/4/width)
              if(u>.38&&u<.62&&v>.4&&v<.6){
                pixels++;centre+=Math.abs(x[k]-y[k])+Math.abs(x[k+1]-y[k+1])+Math.abs(x[k+2]-y[k+2])
                if(m>8)centreLarge++
                centrePeak=Math.max(centrePeak,m)
              }
            }
            return {mean:sum/(x.length*.75),peak,large,area:large/(x.length/4),centre:{mean:centre/(3*pixels),peak:centrePeak,area:centreLarge/pixels,pixels}}
          },[source,result.png])
       }
       log.pairs.push({...row,lightWas:src.light,previous:src.digest,equalCamera:eq,diff})
       console.log(mode,name,eq,diff||'identical')
       save()
    }
 }
 try{
   await p.addInitScript(()=>{
      const raf=window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame=fn=>raf(t=>fn(window.clock??t))
   })
   await p.goto(host+'/'+i+'/?lab=1&manual=1&shadows&intro'+(light?'&low':''))
   await p.click('#whole')
   await p.mouse.move(100,240)
   await advance(60)
   await sample('village')
   await bridge(p);await tickTo(p,2400)
   // The lamp uses performance.now as well as the simulation tick.
   // Use the same time for RAF and JS from before the final lamp drag.
   await p.evaluate(()=>{window.clock=120000;Object.defineProperty(performance,"now",{value:()=>window.clock})})
   await aim(p,road);await advance(36)
   await p.mouse.move(100,240)
   await advance(0);await sample('bridge')
   await key('v',62);await sample('study')
   await key('m',3);await key('5',69);await sample('train')
   await key('Escape',72);await key('Escape',3);await key('Home',63)
   await p.mouse.click(846,171);await p.mouse.move(100,240);await advance(60)
   await sample('evening')
   await key('v',65);await sample('night')
   return frames
 }finally{await p.close()}
}
try{
 for(let light of [false,true])await walk(1,light,await walk(0,light))
 assert.ok(!log.errors.length)
 assert.ok(log.pairs.length===12&&log.pairs.every(r=>r.equalCamera&&(!r.diff||r.diff.centre.area<.0005&&r.diff.centre.mean<.01)))
 assert.ok(log.pairs.every(q=>q.on===!['evening','night'].includes(q.name)))
 log.complete=true
}finally{save();await b.close();srv.close()}

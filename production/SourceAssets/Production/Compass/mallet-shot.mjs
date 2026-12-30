import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {snap,advance} from '../../../Game/Prayer/tests/browser.mjs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--disable-sync']})
const out=f=>new URL('test-output/'+f,import.meta.url)
const versions=process.argv.slice(2)
try{
for(const id of versions.length?versions:['18','19']){
 const file=new URL('../../../Builds/神明的桌面-空碟-RC'+id+'.html',import.meta.url)
 const evidence={sha256:createHash('sha256').update(readFileSync(file)).digest('hex'),samples:[],errors:[]}
 const p=await browser.newPage({viewport:{width:1184,height:640},offline:true})
 p.on('pageerror',e=>evidence.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')evidence.errors.push(m.text().slice(0,240))})
 await p.addInitScript(()=>{
   const api=window.__THREE_DEVTOOLS__=new EventTarget()
   api.addEventListener('observe',e=>{
     if(!e.detail.isWebGLRenderer)return
     const renderer=e.detail, render=renderer.render.bind(renderer)
     renderer.render=(scene,camera)=>{
        if(scene.getObjectByName('Trade · artisan'))window.work={scene,camera}
        return render(scene,camera)
     }
   })
 })
 await p.goto(file.href+'?lab=1&manual=1&shadows&intro')
 await p.waitForSelector('#whole')
 await p.click('#whole')
 await p.mouse.move(25,406)
 await advance(p,247)
 await p.click('#pause')
 await p.click('[data-villager=artisan]')
 for(let i=0;i<18;i++)await advance(p,2)
 let now=283
 for(const t of [296,300,302,305,314,321,327,333,335,337,339,341,343,345,347,364,380,399,421,426,431,437,444,450]){
   await advance(p,t-now);now=t
   const dat=await p.evaluate(()=>{
     const {scene,camera}=window.work,r=window.__desk.snapshot(),actor=r.s.people.artisan
     const craft=scene.getObjectByName('Trade · artisan')
     const grip=scene.getObjectByName('artisan').getObjectByName('Grip_R')
     return {tick:r.s.tick,action:actor.motion,slot:actor.slot,since:actor.since,doing:actor.doing,
       visible:craft.visible,gripGap:craft.visible?grip.getWorldPosition(craft.position.clone()).distanceTo(craft.position):null,
       camera:r.camera,eye:camera.position.toArray(),heading:actor.angle}
   })
   if(dat.visible)assert.ok(dat.action==='idle'&&dat.doing&&dat.gripGap<1e-6)
   evidence.samples.push(dat)
   if(dat.visible&&[300,302,305,314,321,327,333,335,337,339,341,343,345,347,421,426,431,437,444,450].includes(t)){
     const jpg=await p.screenshot({type:'jpeg',quality:94})
     writeFileSync(out('RC'+id+'-'+t+'.jpg'),jpg)
   }
 }
 console.log(id,evidence.sha256,evidence.errors,evidence.samples.map(q=>[q.tick,q.visible?('on'+q.slot):'off',q.since]),evidence.samples.find(q=>q.tick===343))
 writeFileSync(out('RC'+id+'.json'),JSON.stringify(evidence,null,2)+'\n')
 assert.deepEqual(evidence.errors,[])
 await p.close()
}
}finally{await browser.close()}

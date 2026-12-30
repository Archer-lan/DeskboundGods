import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const dir=resolve('../../../Builds/Production/Playback'),json=n=>JSON.parse(fs.readFileSync(resolve(dir,n)))
const meta=json('guide.json'),file=resolve(dir,'../..',meta.file)
assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'),meta.sha256)
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 const errors=[],tested=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 p.setDefaultTimeout(4500)
 await p.goto(pathToFileURL(file).href)
 const go=async(id,query)=>{
    if(query)await p.click(query)
    await p.waitForFunction(v=>document.querySelector('#path [aria-current=step]')?.dataset.id===v,id)
    const state=await p.evaluate(async()=>{
      const pic=document.getElementById('picture');await pic.decode()
      const r=document.querySelector('.photo').getBoundingClientRect()
      const shown=[...document.querySelectorAll('.dot b')].every(el=>{const a=el.getBoundingClientRect();return a.left>=r.x&&a.top>=r.y&&a.right<=r.right&&a.bottom<=r.bottom})
      return [pic.naturalWidth,pic.naturalHeight,document.documentElement.scrollWidth<=innerWidth,shown,document.getElementById('path').innerText.includes('undefined')]
    })
    assert.deepEqual(state,[1280,720,true,true,false],id)
    tested.push([p.viewportSize().width,id])
 }
 const shot=async key=>p.screenshot({path:resolve(dir,'read-'+key+'.jpg'),quality:90,fullPage:true})
 for(const size of [[1280,720],[375,740],[1024,658]]){
    await p.setViewportSize({width:size[0],height:size[1]})
    await go('start',size[0]===1280?null:'nav [data-id=start]')
    if(size[0]===1280)await shot('start')
    await go('first','#path [data-id=first]')
    await go('start','#controls .go')
    await go('water','#controls [data-id=water]')
    await p.click('#toggle');assert.equal(await p.isVisible('#marks .dot'),false);await p.click('#toggle')
    for(const k of ['field','farmwait','farmletter','farmplate','farmend','wheel','light','back','roadwait','roadletter','roadplate','roadend','water']){
       await go(k,'#controls .go')
       if(size[0]===375&&k==='wheel'||size[0]===1280&&k==='light')await shot(k)
    }
    await go('wheel','nav [data-id=wheel]');await go('start','#controls button:first-child')
    await go('water','#marks span:first-child b');await go('start','nav [data-id=start]')
    await go('wheel','#marks span:nth-child(2) b');await go('start','nav [data-id=start]')
 }
 assert.deepEqual(errors,[])
 fs.writeFileSync(resolve(dir,'guide-tested.json'),JSON.stringify({build:meta.sha256,browser:b.version(),tested,errors},null,2))
 console.log('guide passes',tested.length)
}finally{await b.close()}

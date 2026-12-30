import {go,save,shot} from './browser.mjs'
import {resolve} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const path=resolve('../../Builds/Graybox_R4b_Evidence')
const report={errors:[],layouts:[],frames:[],thumbs:[],links:[]}
const release=JSON.parse(readFileSync(resolve(path,'release.json')))
for(const [file,hash] of Object.entries(release.evidence))assert.equal(createHash('sha256').update(readFileSync(resolve(path,file))).digest('hex'),hash,file)
await go(async(_,browser)=>{
 const p=await browser.newPage()
 p.on('pageerror',e=>report.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
 await p.goto(pathToFileURL(resolve(path,'index.html')).href)
 await p.waitForFunction(()=>document.querySelector('video').readyState>=1)
 assert.equal(await p.locator('video').evaluate(m=>m.duration),16)
 await p.locator('details summary').click()
 const links=await p.locator('a').evaluateAll(els=>els.map(a=>a.href))
 for(const url of links){
    assert.ok(existsSync(fileURLToPath(url)),url)
    report.links.push(decodeURIComponent(url.split('/').pop()))
 }
 for(const [width,height] of [[1440,940],[1024,768],[390,844],[360,740]]){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>window.scrollTo(0,0))
    const dims=await p.evaluate(()=>{
      const root=document.documentElement,vid=document.querySelector('video').getBoundingClientRect()
      return {width:root.clientWidth,scrollWidth:root.scrollWidth,videoW:vid.width,videoH:vid.height}
    })
    assert.equal(dims.scrollWidth,width)
    assert.ok(Math.abs(dims.videoW/dims.videoH-16/9)<.01)
    report.layouts.push(dims)
    if([1440,390].includes(width))await shot(p,'review-'+width)
 }
 await p.setViewportSize({width:1280,height:820})
 for(const b of await p.locator('[data-t]').all()){
    const t=Number(await b.getAttribute('data-t'))
    await b.click()
    await p.waitForFunction(t=>{
       const v=document.querySelector('video')
       return v.paused && !v.seeking && v.readyState>=2 && Math.abs(v.currentTime-t)<.01
    },t,{timeout:5000})
    assert.equal(await b.getAttribute('aria-pressed'),'true')
    report.frames.push(t)
 }
 await p.locator('video').evaluate(v=>v.play())
 await p.waitForFunction(()=>document.querySelector('video').currentTime>14)
 await p.locator('video').evaluate(v=>v.pause())
 for(const b of await p.locator('[data-n]').all()){
    const n=Number(await b.getAttribute('data-n'))
    await b.click()
    const ims=await p.locator('#compare .compare img').evaluateAll(async imgs=>{
      await Promise.all(imgs.map(im=>im.decode()))
      return imgs.map(im=>[im.src.split('/').pop(),im.naturalWidth,im.naturalHeight,im.src===im.parentNode.href])
    })
    assert.deepEqual(ims,['R4a','R4b'].map(k=>[k+'-'+n+'.png',1280,720,true]))
    report.thumbs.push(ims)
 }
 await p.locator('header a[href*="A3"]').click()
 await p.waitForSelector('#loading',{state:'hidden'})
 await p.locator('#marks button').nth(4).click()
 assert.equal(await p.locator('#now').textContent(),'06.30')
 await p.locator('nav a').first().click()
 await p.locator('header .cta').click()
 await p.waitForSelector('#boot',{state:'hidden'})
 await p.click('#pause')
 assert.ok(await p.isVisible('#resume'))
 await p.click('#resume')
 assert.deepEqual(report.errors,[])
 report.playable=true
 await p.close()
})
save('review.json',report)
writeFileSync(resolve(path,'review.json'),JSON.stringify(report,null,2))
console.log(report.layouts,report.frames,report.errors)

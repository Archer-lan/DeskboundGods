import {go} from '../../../Game/Prayer/tests/browser.mjs'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,existsSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const out=new URL('../../../Builds/SampleA_Evidence/Polish/',import.meta.url)
const page=new URL('index.html',out)
copyFileSync(new URL('review.html',import.meta.url),page)
const data={sha256:createHash('sha256').update(readFileSync(page)).digest('hex'),screens:[],times:[],links:[],errors:[]}
await go(async(_,browser)=>{
 const p=await browser.newPage()
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>data.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))data.errors.push(r.url())})
 await p.goto(page.href)
 await p.waitForFunction(()=>document.querySelector('video').readyState>=2)
 await p.click('summary')
 await p.locator('img').evaluateAll(els=>Promise.all(els.map(el=>el.decode())))
 for(const [width,height] of [[1440,920],[1024,768],[390,844],[360,740]]){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>window.scrollTo(0,0))
    const info=await p.evaluate(()=>({size:document.documentElement.scrollWidth,shots:document.querySelectorAll('img').length}))
    assert.equal(info.size,width);assert.equal(info.shots,9)
    if(width===1440||width===390)await p.screenshot({path:fileURLToPath(new URL('page-'+width+'.png',out))})
    data.screens.push(info)
 }
 await p.setViewportSize({width:1280,height:800})
 for(const [index,duration] of [16,12].entries()){
    await p.locator('.nav button').nth(index).click()
    await p.waitForFunction(t=>document.querySelector('video').duration===t,duration)
    for(const el of await p.locator('.scenes button').all()){
       const t=Number(await el.locator('span').textContent())
       await el.click()
       await p.waitForFunction(t=>{const v=document.querySelector('video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.abs(t-v.currentTime)<.01},t)
       assert.equal(await el.getAttribute('aria-pressed'),'true')
       data.times.push([index,t])
    }
    await p.locator('video').evaluate(v=>v.play())
    await p.waitForFunction(()=>{const v=document.querySelector('video');return v.currentTime>v.duration-1.5})
    await p.locator('video').evaluate(v=>v.pause())
    for(const link of await p.locator('a').evaluateAll(els=>els.map(el=>el.href))){
       assert.ok(existsSync(fileURLToPath(link)),link)
       const name=decodeURIComponent(link.split('/').pop())
       if(!data.links.includes(name))data.links.push(name)
    }
 }
 await p.click('.play')
 await p.waitForSelector('#boot',{state:'hidden'})
 await p.click('#pause')
 assert.ok((await p.innerText('#build')).startsWith('A5'))
 await p.click('#resume')
 data.playable=true
 assert.deepEqual(data.errors,[])
 await p.close()
})
writeFileSync(new URL('review.json',out),JSON.stringify(data,null,2))
console.log(data)

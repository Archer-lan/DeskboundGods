import {go,save,shot,snap,advance} from './browser.mjs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const results={}
await go(async (_,browser)=>{
  for(const tag of ['R4a','R4b']){
    const page=resolve('../../Builds/试玩-'+tag+'.html')
    const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('requestfailed',r=>errors.push(r.url().slice(0,60)))
    await p.goto(pathToFileURL(page).href+'?lab=1&manual=1&shadows')
    await p.waitForFunction(()=>!!window.__desk)
    let tick=0
    const frames=[]
    for(const n of [38,93,150]){
      await advance(p,n-tick)
      const v=await snap(p)
      assert.equal(v.s.tick,n)
      assert.equal(v.inputs.length,0)
      const file=tag+'-'+n
      await shot(p,file)
      frames.push({file:file+'.png',tick:n,time:n/20})
      tick=n
    }
    assert.deepEqual(errors,[])
    results[tag]={sha256:createHash('sha256').update(readFileSync(page)).digest('hex'),frames}
    await p.close()
  }
})
save('compare.json',results)
console.log(results)

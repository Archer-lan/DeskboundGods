import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const dir=resolve('../../../Builds/Production/Iris'),file=join(dir,'cadence.html')
const h=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const player=h(join(dir,'game.html')),base=join(dir,player.slice(0,10)),proof=join(base,'contrast.json')
const data=JSON.parse(readFileSync(proof))
assert.equal(player,data.player)
const log={player,test:h('cadence.mjs'),view:h(file),proof:h(proof),builder:h('cadence.py'),template:h('cadence.html'),images:{},cases:[],errors:[],complete:false}
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-sync','--disable-background-networking']})
try{
 for(const [width,height] of [[1280,900],[360,820]]){
  const p=await browser.newPage({viewport:{width,height},offline:true})
  p.on('pageerror',e=>log.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
  p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,128))})
  p.setDefaultTimeout(7000)
  await p.goto(pathToFileURL(file).href)
  assert.equal(await p.locator('#starts tr').count(),4)
  for(const id of ['apu-service','rtx-service','apu-hands']){
   await p.click('[data-id="'+id+'"]')
   for(let k=0;k<3;k++){
    await p.selectOption('#sample',String(k))
    await p.locator('#still').evaluate(e=>e.decode())
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    for(const [v,el] of [['RC70-','left'],['RC71-','right']]){
      const x=data.timings[v+id].interval[id.endsWith('service')?'maximum':'median']
      assert.equal(await p.innerText('#'+el),x.toFixed(1))
    }
    const files=await p.evaluate(()=>['raw0','raw1','before','large'].map(k=>document.getElementById(k).href))
    for(const url of files)assert.ok(existsSync(fileURLToPath(url)),url)
    const raw=JSON.parse(readFileSync(fileURLToPath(files[1])))
    assert.equal(raw.sha256,player)
    assert.equal(raw.index,String(k+1))
    const before=await p.innerText('#detail')
    await p.focus('#cursor');await p.keyboard.press('Home');await p.keyboard.press('ArrowRight')
    assert.ok((await p.innerText('#detail')).startsWith('0.1–0.2'))
    log.cases.push([width,id,k,before])
    if(k===0&&id===(width<500?'apu-hands':'rtx-service')){
      await p.click('[data-id="'+id+'"]')
      await p.evaluate(()=>window.scrollTo(0,0))
      const name='view-'+width+'.jpg'
      await p.screenshot({path:join(base,name),quality:92,fullPage:true})
      log.images[name]=h(join(base,name))
    }
   }
  }
  await p.close()
 }
 assert.equal(log.cases.length,18);assert.deepEqual(log.errors,[]);log.complete=true
 console.log('Comparison views',log.cases.length)
}finally{await browser.close();writeFileSync(join(base,'view.json'),JSON.stringify(log,null,2))}

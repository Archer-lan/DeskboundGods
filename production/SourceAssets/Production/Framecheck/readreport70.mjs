import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const dir=resolve('../../../Builds/Production/Framecheck/3345b434a1'),file=join(dir,'report.html')
const h=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const data=JSON.parse(readFileSync(join(dir,'report.json')))
const log={sha256:data.build,tool:h('readreport70.mjs'),html:h(file),evidence:h(join(dir,'report.json')),cases:[],images:{},errors:[],complete:false}
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-sync','--disable-background-networking']})
try{
for(const [width,height] of [[1280,900],[360,820]]){
 const p=await browser.newPage({viewport:{width,height},offline:true})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,155))})
 p.setDefaultTimeout(5500)
 await p.goto(pathToFileURL(file).href)
 for(const g of ['apu','rtx']){
  await p.click('[data-gpu="'+g+'"]')
  for(const id of ['service','cart','hands','water','supper']){
   await p.click('[data-scene="'+id+'"]')
   for(let k=0;k<3;k++){
    await p.selectOption('#sample',String(k))
    const run=data.runs[g+'-'+id].series[k]
    await p.locator('#still').evaluate(e=>e.decode())
    const dims=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
    assert.equal(dims[0],dims[1])
    assert.equal(await p.locator('#still').getAttribute('src'),run.shot)
    assert.equal(await p.locator('#peak').innerText(),run.raf.maximum.toFixed(1))
    await p.click('#worst');const a=await p.innerText('#detail')
    assert.ok(a.includes(run.raf.maximum.toFixed(1)+' ms'))
    await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowUp')
    assert.equal(await p.innerText('#detail'),a)
    log.cases.push([width,g,id,k,a])
    if(k===0&&id==='service'){
      await p.evaluate(()=>window.scrollTo(0,0))
      const name=g+'-'+width+'.jpg'
      await p.screenshot({path:join(dir,name),quality:93,fullPage:true})
      log.images[name]=h(join(dir,name))
    }
   }
  }
 }
 await p.close()
}
assert.equal(log.cases.length,60);assert.deepEqual(log.errors,[]);log.complete=true
console.log('Report views',log.cases.length)
} finally {await browser.close();writeFileSync(join(dir,'checked.json'),JSON.stringify(log,null,2))}

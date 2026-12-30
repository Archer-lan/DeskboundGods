import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const root=resolve('../../../Builds/Production/Lacquer'),file=join(root,'review.html')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const json=path=>JSON.parse(readFileSync(path,'utf8'))
const versions=['Alcove','Lacquer'].map(k=>json(resolve(root,'..',k,'build.json')))
const keys=versions.map(v=>v.sha256.slice(0,10))
const log={sha256:versions[1].sha256,script:sha('check-review.mjs'),page:sha(file),complete:false,shots:{},cases:{},errors:[]}
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
for(let [width,height] of [[1410,1080],[810,930],[390,844],[320,640]]){
 const p=await b.newPage({viewport:{width,height},offline:true})
 const r=log.cases[width]={checks:[]}
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))log.errors.push(r.url())})
 p.setDefaultTimeout(2400)
 await p.goto(pathToFileURL(file).href)
 await p.waitForSelector('#route button')
 const shot=async part=>{
   const k='chart-'+width+'-'+part+'.jpg',path=join(root,k)
   await p.screenshot({path,quality:93,fullPage:true});log.shots[k]=sha(path)
 }
 await shot('intro')
 const check=async (i,recs,lap)=>{
   const state=await p.evaluate(async i=>{
     await Promise.all([...document.images].map(k=>k.decode()))
     return {label:document.getElementById('scene').textContent,vals:['old','new'].map(q=>Number(document.getElementById(q).textContent)),
       pressed:Array.from(document.querySelectorAll('#route button')).map(z=>z.getAttribute('aria-pressed')==='true'),
       images:['s0','s1'].map(q=>document.getElementById(q).getAttribute('src')),bounds:document.documentElement.scrollWidth<=innerWidth,
       bars:Array.from(document.querySelectorAll('#route button'))[i].querySelector('i.new').getBoundingClientRect().height}
   },i)
   assert.ok(state.bounds&&state.bars>=2)
   assert.equal(state.pressed.filter(Boolean).length,1);assert.equal(state.pressed[i],true)
   for(let j=0;j<2;j++){
     const row=recs[j].sets[lap].rows[i]
     assert.ok(state.label.endsWith(row.label))
     assert.equal(state.vals[j],Number(row.summary.max.toFixed(1)))
     assert.ok(state.images[j].endsWith('walk/'+keys[j]+'/night-'+(i===20?'survey':i)+'.jpg'))
   }
   r.checks.push(true)
 }
 for(let gpu=0;gpu<2;gpu++){
   const recs=keys.map((key,j)=>json(resolve(root,j?'.':'../Alcove','repeat-'+key+(gpu?'-amd':'')+'.json')))
   await p.click('#gpu'+gpu)
   for(let lap=0;lap<2;lap++){
     await p.click('#lap'+lap)
     await p.click('#route button >> nth=0')
     for(let i=0;i<21;i++){
        if(i)await p.keyboard.press('ArrowRight')
        await check(i,recs,lap)
     }
     await p.keyboard.press('ArrowRight');await check(0,recs,lap)
     await p.keyboard.press('ArrowLeft');await check(20,recs,lap)
     await p.keyboard.press('Home');await check(0,recs,lap)
     await p.keyboard.press('End');await check(20,recs,lap)
     await p.click('#next');await check(0,recs,lap)
     await p.click('#prev');await check(20,recs,lap)
   }
 }
 const refs=await p.locator('a').evaluateAll(els=>els.map(a=>a.href))
 for(const f of refs){const u=new URL(f);assert.equal(u.protocol,'file:');if(!u.pathname.endsWith('verified.json'))assert.ok(existsSync(u),u.href)}
 assert.equal(r.checks.length,108)
 r.pass=true;await p.close();console.log(width,r.checks.length)
}
assert.deepEqual(log.errors,[])
log.complete=true
}finally{
 writeFileSync(join(root,'review.json'),JSON.stringify(log,null,2))
 await b.close()
}
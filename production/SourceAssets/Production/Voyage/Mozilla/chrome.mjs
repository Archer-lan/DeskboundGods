// Cross-engine control. Same 1920x1080 CSS pixels, 1x scale and integer pointer targets as BiDi.
import {createRequire} from 'node:module'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {game,sha,evidence} from './firefox.mjs'
import {route} from './route.mjs'
const mode=process.argv[2]||'mixed'
assert.ok(['mixed','field','road'].includes(mode))
const id='chrome-'+mode+'-'+new Date().toISOString().replace(/[-:.]/g,'')
const folder=join(evidence,id)
mkdirSync(folder,{recursive:true})
process.env.GRAYBOX_RESULTS=folder
const {chromium}=createRequire(new URL('../../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-first-run','--disable-background-networking','--disable-sync']})
const row={sha256:sha(game),source:'RC19 local identical entry',browser:{browser:'chromium',version:browser.version()},mode,checks:[],screens:[],errors:[],complete:false,driver:sha('chrome.mjs')}
try{
 const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080},deviceScaleFactor:1})
 p.on('pageerror',e=>row.errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')row.errors.push(e.text().slice(0,210))})
 await p.goto(pathToFileURL(game).href+'?lab=1&manual=1&intro&shadows')
 await p.waitForFunction(()=>document.querySelector('#boot').hidden)
 row.boot=await p.evaluate(()=>({lab:!!window.__desk,size:[innerWidth,innerHeight]}))
 const move=p.mouse.move.bind(p.mouse)
 let x=0,y=0
 p.mouse.move=async(a,b,{steps=1}={})=>{
   for(let i=1;i<=steps;i++)await move(Math.round(x+(a-x)*i/steps),Math.round(y+(b-y)*i/steps))
   x=Math.round(a);y=Math.round(b)
 }
 const mark=(n,v)=>{assert.ok(v,n);row.checks.push(n)}
 const frame=async name=>{await p.waitForTimeout(130);await p.screenshot({path:join(folder,name+'.jpg'),quality:94});row.screens.push(name)}
 await route({...await import('../../../../Game/Prayer/tests/browser.mjs'),...await import('../../../../Game/Prayer/tests/play.mjs'),...await import('../../../../Game/Prayer/tests/meal.mjs'),mode,p,row,mark,frame})
 assert.deepEqual(row.errors,[])
 row.complete=true
}finally{writeFileSync(join(folder,'report.json'),JSON.stringify(row,null,1)+'\n');console.log(id,row.complete,row.comparison);await browser.close()}


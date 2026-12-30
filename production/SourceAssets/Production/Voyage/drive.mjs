// Same gestures as the qualified RC19 route. Remove screenshot fences and
// the separate audio analyser: no resizing, tracing, lab clock or fixture.
import {file,identity,out,sha} from './probe.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const path='../Compass/playthrough.mjs'
const src=readFileSync(path,'utf8')
const mode=process.argv[2]||'fine'
assert.ok(['fine','lite'].includes(mode))
const head=src.slice(0,src.indexOf('const out=resolve'))
const main=src.slice(src.indexOf('const log='),src.indexOf('const shot=async'))
const body=src.slice(src.indexOf('const rec='),src.indexOf('   // A passive tap'))
let tail=src.slice(src.indexOf('   const old=AudioBufferSourceNode'))
tail=tail.replace(" log.mix=await p.evaluate(()=>window.mixLevels)","").replace(" assert.ok(log.mix?.signal>50&&Number.isFinite(log.mix.peak))","")
tail=tail.replace(" log.description='Ordinary real-time clock and scripted gestures. Audio source starts plus Web Audio analyser windows after the compressor. No operating-system audio or speaker measurements.'"," log.description='Timed RC19 gestures, diagnostic observers, no screenshots or audio analyser.'")
tail=tail.replace(" if(!log.complete)await shot('error').catch(()=>{})",`
 const raw=await p.evaluate(()=>window.__voyage?.read()).catch(()=>null)
 if(raw)writeFileSync(resolve(folder,'timeline.json.gz'),gzipSync(JSON.stringify(raw),{level:3}))
 log.identity=identity;log.preset=mode
 log.display=await p.evaluate(()=>{const gl=document.querySelector('#desk').getContext('webgl2');return {size:[gl.drawingBufferWidth,gl.drawingBufferHeight],device:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}}).catch(()=>null)`)
if(mode==='lite')tail=tail.replace(" await p.mouse.move(98,209)",` await p.click('#pause');await p.click('#settingsButton');await p.click('#detail')
 assert.equal(await p.getAttribute('#detail','aria-pressed'),'false')
 await p.keyboard.press('Escape');await p.click('#resume')
 await p.mouse.move(98,209)`)
const folder=resolve(out,'road-'+mode)
const code=head+"import {gzipSync} from 'node:zlib'\n"+'const preflight=false,input='+JSON.stringify(file)+',hash='+JSON.stringify(sha(file))+',folder='+JSON.stringify(folder)+',mode='+JSON.stringify(mode)+',identity='+JSON.stringify({...identity,gestures:sha(path),driver:sha('drive.mjs')})+';mkdirSync(folder,{recursive:true})\n'+main+"const shot=async name=>{log.shots[name]={sec:elapsed()}}\n"+body+tail
const fn=resolve('generated-'+mode+'.mjs')
writeFileSync(fn,code)
await import(pathToFileURL(fn))


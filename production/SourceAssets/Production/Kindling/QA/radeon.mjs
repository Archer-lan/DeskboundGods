// Use an AMD adapter only for this Playwright process. The game, user profile
// and Windows graphics preferences stay untouched. Verify WebGL before testing.
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const req=createRequire(new URL('../../../../Game/Prayer/package.json',import.meta.url))
const {chromium}=req('playwright-core')
const adapters=JSON.parse(execFileSync('python',[fileURLToPath(new URL('./adapters.py',import.meta.url))],{encoding:'utf8'}))
const device=adapters.find(x=>x.vendor===0x1002&&/AMD Radeon\(TM\) Graphics/.test(x.name))
assert.ok(device&&/^[-]?\d+,\d+$/.test(device.luid),'Expected a local Radeon integrated adapter')
const launch=chromium.launch.bind(chromium)
chromium.launch=async function(options){
 const flag='--use-adapter-luid='+device.luid
 options.args.push(flag)
 const b=await launch(options)
 try{
   const p=await b.newPage({offline:true})
   const renderer=await p.evaluate(()=>{
    const gl=document.createElement('canvas').getContext('webgl2')
    return gl&&gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
   })
   await p.close()
   console.log('WebGL 2',renderer)
   const matched=!!renderer&&renderer.includes(device.name)&&renderer.toLowerCase().includes('0x'+device.device.toString(16).padStart(8,'0'))
   writeFileSync(new URL('../../../../Builds/Production/Kindling/radeon.json',import.meta.url),JSON.stringify({device,flag,renderer,matched,browser:b.version()},null,2))
   assert.ok(matched,'GPU selection did not take effect. Do not label this as an integrated run.')
   return b
 }catch(e){await b.close();throw e}
}
if(process.argv.includes('--probe')){
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND']})
 await b.close()
}else {process.argv[2]='lite';await import('../drive.mjs')}


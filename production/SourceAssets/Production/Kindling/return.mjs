// Reproduce the first Home after the dark crossing. Keep the identical gesture
// and clock code from the full traversal, stopping before the lamp is moved.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const rd=f=>readFileSync(f,'utf8')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const root=resolve('../../../Builds/Production/Kindling')
const device=JSON.parse(execFileSync('python',['QA/adapters.py'],{encoding:'utf8'})).find(x=>x.vendor===0x1002&&x.name==='AMD Radeon(TM) Graphics')
assert.ok(device&&/^[-]?\d+,\d+$/.test(device.luid))
const pattern=rd('generated-lite.mjs')
assert.ok(pattern.includes(sha('drive.mjs'))&&pattern.includes(sha('playthrough.mjs')))
const probeScript=rd('probe.mjs')
const old=resolve(root,'../Sunrise/game.html'),fresh=resolve(root,'game.html')
assert.equal(sha(old),'a50c5aaf6cbe6dc7cb69fa2f9c83a306c9a478c5f762a5ce6e6a9dc6af4eaf60')
const from=pattern.indexOf(" await light(6.75,1.95,'light to bridge')")
const end=pattern.indexOf('}catch(e){\n log.failure',from)
assert.ok(from>0&&end>from)
const code=pattern.slice(0,from)+`
 assert.ok(log.steps.some(e=>e.event==='看不清的路'))
 assert.deepEqual(log.errors,[])
 log.complete=true
 log.description='First meal, place pencil, inspect the dark crossing, pause, resume, Home. Ordinary game speed.'
`+pattern.slice(end)
for (const key of process.argv.slice(2)){
 assert.match(key,/^(old|new)-[0-9]+$/)
 const prior=key.startsWith('old'),source=prior?old:fresh
 const entry=join(root,'return',key)
 mkdirSync(entry,{recursive:true})
 const program='generated-probe-'+key+'.mjs'
 const shim=probeScript.replaceAll(sha(fresh),sha(source)).replace("resolve(base,'game.html')",'resolve('+JSON.stringify(source)+')').replace("assert.equal(h,sha(resolve(base,'../../神明的桌面-空碟-RC20b.html')))","assert.equal(h,sha(game))").replace("test-output/diagnostic.html",'test-output/'+key+'.html')
 writeFileSync(program,shim)
 const {file,identity}=await import(pathToFileURL(resolve(program)))
 Object.assign(identity,{wrapper:sha(program),driver:sha('return.mjs'),gestures:sha('playthrough.mjs'),fullDriver:sha('drive.mjs')})
 const body=code.slice(0,code.indexOf('const preflight='))+'const preflight=false,input='+JSON.stringify(file)+',hash='+JSON.stringify(sha(file))+',folder='+JSON.stringify(entry)+',mode="lite",identity='+JSON.stringify(identity)+';\n'+code.slice(code.indexOf('const log='))
 const driver='generated-return-'+key+'.mjs'
 writeFileSync(driver,body.replace("build:preflight?'RC18':'RC20b'","build:'"+(prior?'RC20':'RC20b')+"'").replace("args:['--disable-sync'","args:['--use-adapter-luid="+device.luid+"','--disable-sync'"))
 await import(pathToFileURL(resolve(driver)))
 const data=JSON.parse(rd(join(entry,'complete.json')))
 assert.ok(data.complete&&data.display.device.includes(device.name))
}


import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const out=resolve('../../../Builds/SampleA_Evidence/Live')
const source=JSON.parse(fs.readFileSync(resolve(out,'build.json')))
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
const compare=()=>{
 for(const [path,sha] of Object.entries(source.files))assert.equal(hash(resolve('../../..',path)),sha,path)
 assert.equal(hash('../../../Builds/双辫子试玩-A4.html'),source.sha256)
}
compare()
const run=(...args)=>execFileSync(process.execPath,args,{windowsHide:true,encoding:'utf8',maxBuffer:5e6})
const body=run('bodyTest.mjs','near')
const bowl=run('waterProbe.mjs','.20','.42').trim().split(/\r?\n/).map(line=>JSON.parse(line))
compare()
assert.deepEqual(bowl.map(b=>b.spread),[.2,.42,.235])
fs.writeFileSync(resolve(out,'grip.log'),body)
const files=['geometry.mjs','waterProbe.mjs','bodyTest.mjs','body.js','water.js','crumb.js']
const record={sha256:source.sha256,files:Object.fromEntries(files.map(f=>[f,hash(f)])),
    coverage:'Synthetic flat-ground motion probes. Food proxy checks sample vertices against two cylinders, not chocolate chips or arbitrary world triangles. Water samples check the ceramic against the posed actor. No continuous-collision claim.',bowl,bodyLog:hash(resolve(out,'grip.log'))}
fs.writeFileSync(resolve(out,'geometry.json'),JSON.stringify(record,null,2))
console.log(body.slice(0,375),bowl.map(b=>b.stats))

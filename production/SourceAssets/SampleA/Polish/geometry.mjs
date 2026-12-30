import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const out=resolve('../../../Builds/SampleA_Evidence/Polish')
const source=JSON.parse(fs.readFileSync(resolve(out,'build.json')))
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
const compare=()=>{
 for(const [path,sha] of Object.entries(source.files))assert.equal(hash(resolve('../../..',path)),sha,path)
 assert.equal(hash('../../../Builds/双辫子试玩-A5.html'),source.sha256)
}
compare()
const run=(...args)=>execFileSync(process.execPath,args,{windowsHide:true,encoding:'utf8',maxBuffer:5e6})
const body=run('bodyTest.mjs','near')
const bowl=run('waterProbe.mjs','.20','.42').trim().split(/\r?\n/).map(line=>JSON.parse(line))
const water=JSON.parse(run('liquidTest.mjs').trim().split(/\r?\n/).at(-1))
assert.ok(water.pass)
compare()
assert.deepEqual(bowl.slice(0,2).map(b=>b.spread),[.2,.42])
assert.equal(bowl.at(-1).baseline.spread,.235)
assert.ok(bowl.at(-1).stats.bothPass>bowl.at(-1).baseline.stats.bothPass)
fs.writeFileSync(resolve(out,'grip.log'),body)
const files=['geometry.mjs','waterProbe.mjs','bodyTest.mjs','body.js','water.js','crumb.js','liquidTest.mjs','liquid.js','face.js','share.js']
const record={sha256:source.sha256,files:Object.fromEntries(files.map(f=>[f,hash(f)])),
    coverage:'Flat-ground motion probes. Pickup and carry compare selected vertices with envelopes of the biscuit, chips and baskets. Eating portions are checked for source and timing only. Water samples compare ceramic and posed character, free surface and bowl interior. No continuous-collision claim.',water,bowl,bodyLog:hash(resolve(out,'grip.log'))}
fs.writeFileSync(resolve(out,'geometry.json'),JSON.stringify(record,null,2))
console.log(body.slice(0,375),bowl.map(b=>b.stats))

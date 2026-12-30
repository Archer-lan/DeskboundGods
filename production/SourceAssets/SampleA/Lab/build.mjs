import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const game=resolve('../../../Game')
const {buildSync}=createRequire(resolve(game,'package.json'))('esbuild')
const origins=JSON.parse(fs.readFileSync('../Origins.json','utf8'))
const models={}
for(const record of origins.items){
  const id=record.id
  for(const stage of ['raw','fit']){
    const data=fs.readFileSync('../'+id+'/'+id+'-'+stage+'.glb')
    assert.equal(data.toString('utf8',0,4),'glTF')
    assert.equal(data.readUInt32LE(8),data.length)
    if(stage==='raw')assert.equal(createHash('sha256').update(data).digest('hex').toUpperCase(),record.rawMetadata.sha256.toUpperCase())
    models[id+'-'+stage]=data.toString('base64')
  }
}
const lean=fs.readFileSync('../Lean/CH05-lean.glb')
const leanMeta=JSON.parse(fs.readFileSync('../Lean/CH05-lean.json','utf8'))
assert.equal(leanMeta.target.sha256,createHash('sha256').update(lean).digest('hex'))
assert.equal(leanMeta.source.sha256,createHash('sha256').update(Buffer.from(models['CH05-fit'],'base64')).digest('hex'))
models['CH05-lean']=lean.toString('base64')
const contact=JSON.parse(fs.readFileSync('../../../Builds/SampleA_Evidence/Actor/results-final.json','utf8'))
assert.equal(contact.sourceSHA256,leanMeta.source.sha256)
assert.equal(contact.check.crossingPairs,0)
const correctedCentre=contact.correction.centre
const poses=JSON.parse(fs.readFileSync('../CH05/CH05-fit.json','utf8')).poses
const js=buildSync({entryPoints:['app.js'],format:'iife',minify:true,target:'es2022',platform:'browser',bundle:true,write:false,nodePaths:[resolve(game,'node_modules')]}).outputFiles[0].text
const html=fs.readFileSync('shell.html','utf8').replace('__DATA__',()=>JSON.stringify({models,poses,correctedCentre})).replace('__JS__',()=>js.replaceAll('</script','<\\/script'))
fs.writeFileSync('../../../Builds/首件试装-A.html',html)
console.log('Bundled bytes',Buffer.byteLength(html),poses.map(p=>p.name))

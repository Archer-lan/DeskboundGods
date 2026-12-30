import {createRequire} from 'node:module'
import {resolve,relative} from 'node:path'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=p=>fs.readFileSync(p)
const hash=b=>createHash('sha256').update(b).digest('hex')
const game=resolve('../../../Game'),build=resolve('../../../Builds')
const {buildSync}=createRequire(resolve(game,'package.json'))('esbuild')
const files={body:'../Lean/CH05-lean.glb',pencil:'../PR03/PR03-fit.glb',stack:resolve(game,'public/assets/offcuts.glb')}
const data={}
for(const [k,p] of Object.entries(files))data[k]=read(p).toString('base64')
assert.equal(hash(read(files.body)),JSON.parse(read('../Lean/CH05-lean.json')).target.sha256)
assert.equal(hash(read(files.pencil)),JSON.parse(read(resolve(build,'SampleA_Evidence/Bridge/results.json'))).source.sourceSHA256)
const output=buildSync({entryPoints:['player.js'],format:'iife',minify:true,target:'es2022',platform:'browser',bundle:true,write:false,nodePaths:[resolve(game,'node_modules')],metafile:true})
const css=read('../Motion/screen.html').toString().match(/<style>([\s\S]+?)<\/style>/)[1]
const html=read('screen.html').toString().replace('__STYLE__',()=>css).replace('__DATA__',()=>JSON.stringify(data)).replace('__JS__',()=>output.outputFiles[0].text.replaceAll('</script','<\\/script'))
const file=resolve(build,'空篮祈愿-A2.html')
fs.writeFileSync(file,html)
const sources=Object.keys(output.metafile.inputs).filter(p=>!p.includes('node_modules')).concat(['screen.html','build.mjs',...Object.values(files),'../Motion/screen.html'])
const record={version:'A2',title:'篮子里还剩什么？',base:'R4a · 0.4.1',renderer:'Three.js 0.184.0',sha256:hash(read(file)),bytes:read(file).length,sources:Object.fromEntries(sources.map(p=>[relative(resolve('../../..'),resolve(p)).replaceAll('\\','/'),hash(read(p))]))}
fs.mkdirSync(resolve(build,'SampleA_Evidence/Opening'),{recursive:true})
fs.writeFileSync(resolve(build,'SampleA_Evidence/Opening/build.json'),JSON.stringify(record,null,2)+'\n')
console.log('A2',record.bytes,record.sha256)




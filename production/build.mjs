// Standalone public build. All inputs live in this repository. No service calls,
// private generation metadata, historical binary archives or credentials.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {gzipSync,gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {revise} from './SourceAssets/Production/Hourglass/changes.mjs'
import {alphabet,pack} from './SourceAssets/Production/Parchment/book.mjs'
import {wrap} from './SourceAssets/Production/Spool/weave.mjs'
import decode from './source/unwind.mjs'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const hash=data=>createHash('sha256').update(data).digest('hex')
const read=f=>readFileSync(f,'utf8')
const assets='SourceAssets/Production/'
const hour=f=>read(assets+'Hourglass/'+f)
const parts=JSON.parse(read('source/parts.json'))
const verify=process.argv.includes('--check')
const tables=[],payloads=[],sums=[]
for(const [i,row] of parts.blocks.entries()){
  const table=[],data=[]
  for(const [key,path] of Object.entries(row)){
    const raw=readFileSync(path)
    let encoded=raw
    if(i<3){
      const json=raw.subarray(20,20+raw.readUInt32LE(12)).toString()
      assert.doesNotMatch(json,/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i)
      encoded=Buffer.from(wrap(gzipSync(raw,{level:9}),decode).body,'base64')
      assert.ok(raw.equals(Buffer.from(decode(Uint8Array.from(gunzipSync(encoded)).buffer))))
    }
    table.push([key,encoded.length])
    data.push(encoded)
  }
  const block=JSON.stringify(Object.fromEntries(table.map(([name],j)=>[name,data[j].toString('base64')])))
  let value=0
  for(let j=0;j<block.length;j++)value=(Math.imul(value,31)+block.charCodeAt(j))>>>0
  sums.push([block.length,value])
  tables.push(table)
  payloads.push(pack(Buffer.concat(data)))
}
assert.deepEqual(tables.map(a=>a.length),[6,5,37,15])
function once(s,before,after){
  assert.equal(s.split(before).length,2,'Expected one occurrence of '+before.slice(0,60))
  return s.replace(before,()=>after)
}
for(const version of [75,76]){
  let shell=read('source/shell.html'),engine=read('source/engine-75.js')
  if(version===76){
    revise((a,b)=>{engine=once(engine,a,b)},hour)
    const style=read(assets+'Relay/relay.css')
    shell=once(shell,style,style.replaceAll('#paceChoice',':is(#paceChoice,#paceResume)')+hour('turn.css'))
  }
  if(verify)assert.equal(hash(engine),parts['engine'+version])
  const code=Buffer.from(engine),compressed=gzipSync(code,{level:9})
  shell=once(shell,'@@ENGINE@@',[compressed.length,code.length,JSON.stringify(hash(code))].join(','))
  shell=once(shell,'@@SUMS@@',JSON.stringify(sums))
  shell=once(shell,'@@TABLE@@','api.book=openBook('+JSON.stringify(alphabet)+','+JSON.stringify(tables)+')')
  const blocks=[pack(compressed),...payloads]
  blocks.forEach((v,i)=>{shell=once(shell,'@@BLOB'+i+'@@',v)})
  const dest=version===75?'showcase/Play.html':'../public/play.html'
  const bytes=Buffer.byteLength(shell)
  assert.ok(bytes<8*1024*1024&&shell.includes('Copyright 2010-2026 Three.js Authors'))
  if(verify)assert.equal(hash(shell),hash(readFileSync(dest)),'Rebuild differs from '+dest)
  else {mkdirSync(version===75?'showcase':'../public',{recursive:true});writeFileSync(dest,shell)}
  console.log('RC'+version,dest,bytes,hash(shell))
}

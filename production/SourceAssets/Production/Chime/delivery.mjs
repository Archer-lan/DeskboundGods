import {gzipSync,gunzipSync} from 'node:zlib'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const hash=b=>createHash('sha256').update(b).digest('hex')
const root='../../../Builds/Production/Chime/'
const bytes=readFileSync(root+'game.html'),v=JSON.parse(readFileSync(root+'web.json'))
const gz=gzipSync(bytes,{level:9})
assert.equal(hash(bytes),v.game)
writeFileSync(root+'index.html.gz',gz)
assert.deepEqual(gunzipSync(readFileSync(root+'index.html.gz')),bytes)
writeFileSync(root+'http.json',JSON.stringify({sha256:hash(gz),bytes:gz.length,source:v.game,accept:'gzip',headers:{'Content-Type':'text/html; charset=utf-8','Content-Encoding':'gzip','Vary':'Accept-Encoding'},fallback:'Uncompressed HTML without Content-Encoding. Both representations map to /index.html. Do not serve the .gz file as text or compress it twice.'},null,2))
const base=readFileSync('startup-bench.mjs','utf8')
const stress=base.replace("if(gap)assert.ok(!compressed&&!quick)","assert.ok(gap&&compressed&&!quick&&!b1)").replace("if(isolated)assert.ok(!compressed&&!quick)","assert.ok(isolated)").replace("const body=compressed?gzipSync(data,{level:9}):data","const body=readFileSync('../../../Builds/Production/Chime/index.html.gz')").replace("gap?'gap.json'","gap?'gap-gzip.json'")
assert.ok(stress.includes('gap-gzip.json')&&stress.includes('assert.ok(gap&&compressed')&&stress.includes('Chime/index.html.gz'))
writeFileSync('compressed.mjs',stress)
console.log(gz.length)

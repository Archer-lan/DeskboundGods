import {gzipSync,gunzipSync} from 'node:zlib'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const hash=b=>createHash('sha256').update(b).digest('hex')
const root='../../../Builds/Production/Hourglass/'
const bytes=readFileSync(root+'game.html'),v=JSON.parse(readFileSync(root+'web.json'))
const gz=gzipSync(bytes,{level:9})
assert.equal(hash(bytes),v.game)
writeFileSync(root+'index.html.gz',gz)
assert.deepEqual(gunzipSync(readFileSync(root+'index.html.gz')),bytes)
writeFileSync(root+'http.json',JSON.stringify({sha256:hash(gz),bytes:gz.length,source:v.game,accept:'gzip',headers:{'Content-Type':'text/html; charset=utf-8','Content-Encoding':'gzip','Vary':'Accept-Encoding'},fallback:'Uncompressed HTML without Content-Encoding. Both representations map to /index.html. Do not serve the .gz file as text or compress it twice.'},null,2))

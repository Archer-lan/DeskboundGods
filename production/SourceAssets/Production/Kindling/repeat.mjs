// Estimate comparison noise with exactly the same capture and RC20 on both sides.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const s=readFileSync('pixels.mjs','utf8')
  .replace("dst=resolve(dir,id+'.html')","dst=src")
  .replace("join(dir,'frames',","join(dir,'control',")
  .replace("hash('pixels.mjs')","hash('repeat.mjs')")
assert.ok(s.includes("dst=src")&&s.includes("join(dir,'control',"))
writeFileSync('generated-control.mjs',s)
await import('./generated-control.mjs')

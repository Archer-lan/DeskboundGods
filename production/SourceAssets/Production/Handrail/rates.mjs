// Deterministic response for the shipped hand compensation function.
// Compare equal elapsed durations, including an interrupted press.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
const root=resolve('../../../Builds/Production/Handrail')
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const build=JSON.parse(readFileSync(join(root,'build.json'),'utf8'))
assert.equal(build.parts['lift.inc'],sha('lift.inc'))
const lift=Function('return ('+readFileSync('lift.inc','utf8')+')')()
const log={sha256:sha(join(root,'game.html')),script:sha('rates.mjs'),complete:false,cases:{},errors:[]}
assert.equal(log.sha256,build.sha256)
const speeds=[20,30,60,120,144,240,'uneven']
const step=(s,rate,goal,seconds)=>{
  let n=0,elapsed=0
  while(elapsed<seconds){
    const dt=Math.min(seconds-elapsed,rate==='uneven'?[.012,.1,.02,.008,.037][n++%5]:1/rate)
    lift(s,goal,dt)
    elapsed+=dt
    assert.ok(s.nearHands>=0&&s.nearHands<=.248)
  }
  return [s.nearHands,s.handRate]
}
let maxError=0
for(const rate of speeds){
  const cam={nearHands:0,sync(){this.painted=this.nearHands}}
  const series=[]
  for(const [goal,seconds] of [[.248,.064],[0,.033],[.248,.160],[.248,.105],[0,.100],[0,.150],[0,.55]]){
    const pt=step(cam,rate,goal,seconds)
    assert.equal(cam.painted,pt[0])
    if(rate!==20){
      const match=log.cases[20][series.length]
      maxError=Math.max(maxError,Math.abs(pt[0]-match[0]),Math.abs(pt[1]-match[1]))
    }
    series.push(pt)
  }
  assert.deepEqual(series.at(-1),[0,0])
  step(cam,rate,.248,.21)
  const saved=cam.nearHands
  lift(cam,0,0)
  assert.equal(saved,cam.nearHands)
  cam.calm=true
  lift(cam,.248,.016)
  assert.deepEqual([cam.painted,cam.nearHands,cam.handRate],[0,0,0])
  log.cases[rate]=series
}
assert.ok(maxError<1e-10)
log.maxError=maxError
log.complete=true
writeFileSync(join(root,'rates.json'),JSON.stringify(log,null,2))
console.log('elapsed-time response checked',speeds.length,maxError)

import {shelf} from './surface.js'
// Track the first accepted placement until its own pickup, never an unrelated
// household delivery. A player can move it away before hands take ownership.
export function offering(s){
  if(s.night.invited>=0||s.eaten>=6)return
  if(s.runtime.giftInHand){
    const m=s.runtime.offering
    if(m?.pick>=0&&m.piece===s.runtime.giftInHand)return m
    return
  }
  if(!s.gifts.length)return
  const i=s.gifts.findIndex(q=>shelf(q))
  if(i<0)return
  return {at:s.gifts[i],piece:s.runtime.giftIds[i],pick:-1}
}
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// The child sees the wafer before the collector does. Look from the rim
// to her hands, then up. Smiling belongs to the actual handover.
export function look(k){
  const s=k.s,m=offering(s)
  if(!m||k.urgent||k.lift||!k.cue.seated||k.motion!=='dish'||k.now<5.04)return
  let t=-1
  for(let i=s.log.length-1;i>=0;i--){
    const e=s.log[i]
    if((e.kind==='feed'||e.kind==='refeed')&&e.piece===m.piece){t=e.step*.05;break}
  }
  if(t<0)return
  const w=ease((k.now-Math.max(t,5.04))/.42)
  const taking=m.pick<0?0:ease((k.now*20-m.pick)/9)
  const beside=shelf(m.at).key==='basket'
  return {w,pitch:.30-.16*taking,turn:beside?-.72:-.43*taking,smile:taking*.65}
}

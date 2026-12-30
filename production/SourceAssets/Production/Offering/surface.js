// Physical supports for the first biscuit. The placement itself stays in
// world coordinates, so a saved gift and the original input replay agree.
const plate={key:'plate',x:-1.2,z:-3.05,top:.427,r:.43,stop:{x:-1.86,z:-3.58}}
const basket={key:'basket',x:-2.68,z:-3.47,top:.304,lip:.398,r:.396,stop:{x:-2.88,z:-2.80}}
const shelves=[plate,basket]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const open=s=>s.prayer===1&&s.eaten<6&&s.runtime.ritual.placed&&s.night.setup===0
export const shelf=q=>shelves.find(v=>distance(v,q)<=.109)
export const height=(q,s)=>{
  const v=shelf(q)
  return v===plate&&s&&!open(s)?.333:v?.top
}
export function placement(s,view,x,y,index){
  const ground=view.ground(x,y)
  // Check the plane of the support at the cursor, never a nearest target
  // around it. A foreground character or prop can obscure the dish.
  for(const v of shelves){
    const q=view.ground(x,y,v.lip??v.top)
    if(distance(v,q)>v.r||v===plate&&!open(s))continue
    const hit=view.hit(x,y)
    if(hit.target&&hit.target!=='altar'&&hit.target!=='cookie'&&hit.y>v.top+.06)continue
    const busy=s.gifts.some((g,i)=>index!==i&&shelf(g)===v)
    // The wafer spans most of the dish. Retain a little freedom within
    // its lip while keeping all of the base supported.
    const f=v===plate?.155:.102
    return {at:{x:v.x+(q.x-v.x)*f,z:v.z+(q.z-v.z)*f},v,reason:busy?'已经放了一块':''}
  }
  // Keep the base, the walls of the two baskets and the granary clear.
  // Only protect the occupied footprint. Leave the ground route unchanged.
  const blocked=distance(ground,plate)<.77||distance(ground,basket)<.425||
    (Math.abs(ground.x+2.27)<.59&&Math.abs(ground.z+2.22)<.55)
  return {at:ground,reason:blocked?'这里放不下':''}
}
export const reachSteps=9,liftSteps=8,turnSteps=12
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t))
export function handoff(k){
  const m=k.s.runtime.offering
  if(!m||k.lift||k.urgent)return
  const id=m.piece
  if(m.pick<0){
    const q=k.s.gifts[k.s.runtime.giftIds.indexOf(id)]
    if(!q||q.x!==m.at.x||q.z!==m.at.z||k.motion!=='walk')return
  }else if(k.s.runtime.giftInHand!==id||k.motion!=='carry')return
  const v=shelf(m.at)
  if(!v)return
  const now=k.now*20,arrival=now-m.begin
  const reach=ease(arrival/reachSteps)
  const age=m.pick<0?0:now-m.pick
  const lift=ease(age/liftSteps),twist=ease((age-liftSteps)/turnSteps)
  const angle=m.yaw+wrap(m.leave-m.yaw)*twist
  // Elbows are solved in actor space. Only the presentation pivots, the
  // feet stay planted on the safe side of the support for the pickup.
  const visual=m.face+wrap(angle-m.face)*ease(arrival/5)
  const yaw=k.root.rotation.y+k.figure.rotation.y
  const d=distance(v.stop,m.at)
  return {delta:wrap(visual-yaw),angle:visual,reach,grasp:reach*(1-lift),
          lift,d,h:height(m.at,k.s)+.078-k.root.position.y,twist,age}
}

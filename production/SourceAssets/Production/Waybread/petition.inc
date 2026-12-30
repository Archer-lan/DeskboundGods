// Choose the outstanding request from work in the world. The time since
// the last cutaway must never turn a seed into a wheel by itself.
function TR(n) {
  const r=n.runtime, f=r.farm, w=n.water, h=n.hazard, current=n.prayer
  const moving=(!r.unlit&&!r.obstructed)||!!n.pending||(r.relay>0&&r.relay<600&&n.bridge.foot)
  if(moving||r.meal===n.tick) r.blocked=0
  else r.blocked++
  const wheel=n.cart.trip>0||r.emergency.aidPen>=0||n.bridge.foot||n.bridge.stable
  const roadInUse=n.bridge.foot||n.cart.trip>0
  const roadWait=!moving&&r.blocked>=80
  let next=0
  if($r(n)) next=0
  else if(n.eaten<6) next=1
  else if(n.night.served>=0||n.night.invited>=0) next=0
  else if(h.joint&&!h.mural) next=h.fieldResolved?5:h.roadResolved?3:8
  else if(r.town.builder&&r.town.sites[r.town.builder].stopped>=80) next=7
  else if(f.active&&f.stuck>=80&&w.flooded&&r.blocked>=80&&n.cart.food>0&&f.wait==="缺水"&&!h.joint){
    n_(n); next=8
  } else if(n.independent&&n.stock>=7) next=0
  else if(!r.cartIndependent&&roadInUse&&roadWait) next=r.unlit?6:5
  else if(!r.cartIndependent&&roadInUse&&(r.signal>=0||n.cart.trip>0)) next=0
  else if(f.active&&f.stuck>=80) {
    if(f.wait==="取水路断了"||f.wait==="瓶盖未放稳")next=4
    else if(f.wait==="缺光"||f.wait==="缺水")next=3
  } else if(!f.active&&roadWait) {
    if(r.unlit)next=6
    else if(wheel)next=5
    else if(!n.cart.trip&&!f.harvested)next=2
  }
  if(next!==current) {
    n.prayer=next
    c3(n)
    n.replay=-100
    r.lastPrayer=n.tick
    r.prompt=n.tick+(next===8?360:320)
    r.guide=0
    if(next)Ae(n,"prayer",["","第一只空碟","宽檐帽指向田垄","举碗示干土与光","满瓶盖，空水碗","比照车轮","举起熄灯","试门受阻","田畦与粮路一同求助"][next],{prayer:next})
  }
  if(n.prayer&&n.tick>=r.prompt&&r.guide<2&&!moving){r.prompt=n.tick+540;r.guide++}
}

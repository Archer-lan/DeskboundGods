// Match the dish and basket hold points used by Xv and v4. Keep the item
// in the world until contact so a moved piece can never be taken twice.
function SR(state){
  const r=state.runtime,who="braids",p=state.people[who],tick=state.tick
  if(Vn(state,who)&&r.town.working.braids!=="aid")return
  const held=r.offering
  if(r.giftInHand){
    if(held?.piece===r.giftInHand&&held.pick>=0&&tick-held.pick<=Bv+IE){
      Ce(state,who,"carry",held.yaw)
      return
    }
    delete r.offering
    const next=a_(state,o_)
    if(Vt(state,who,next,"carry",.06)&&o_.includes(next)){
      id(state,6,"gift",r.giftInHand)
      r.giftInHand=0
      Ce(state,who,state.aid?"point":"eat",-Math.PI/2)
    }
    return
  }
  const index=state.gifts.findIndex(at=>zs(state,at))
  const at=state.gifts[index],piece=r.giftIds[index]
  const shelf=at&&Is(at)
  if(held&&(!shelf||piece!==held.piece||at.x!==held.at.x||at.z!==held.at.z||
    Qe(p,shelf.stop)>ct||held.pick>=0))delete r.offering
  if(!at)return
  if(shelf){
    if(Qe(p,shelf.stop)>ct){
      Vt(state,who,a_(state,[shelf.stop]))
      return
    }
    const yaw=Ge(p,at)
    const mark=r.offering??={piece,begin:tick,pick:-1,at:{...at},face:p.angle,yaw,leave:yaw}
    Ce(state,who,"walk",yaw)
    if(tick-mark.begin<RE)return
    const next=a_(state,o_)
    mark.pick=tick
    mark.leave=Qe(next,p)<ct?yaw:Ge(p,next)
  }else if(Qe(p,at)>.44){
    Vt(state,who,a_(state,[at]))
    return
  }
  r.giftInHand=r.giftIds.splice(index,1)[0]
  state.gifts.splice(index,1)
  Ce(state,who,"carry",r.offering?.yaw??Ge(p,sc.braids))
  Ae(state,"pickup","双辫子接过饼干",{piece:r.giftInHand})
}

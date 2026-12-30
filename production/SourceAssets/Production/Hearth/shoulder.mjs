// A village route starts at the centre of the parked cart. End the
// lantern keeper's return on the safe approach side of the cart instead.
// Use the actual road (including rotated pencil crossings); both helpers
// still walk the same path at 0.075 H per step and give way at the bank.
export function shoulder(s){
 s=wall(s,'p')
 const needle='  if(walk(s,id,routePoint(r.route,t.bunReturn))) {'
 if(s.split(needle).length!==2)throw Error('returnHelper does not match')
 return s.replace(needle,`  const stop=1.05
  if(walk(s,id,routePoint(r.route,Math.max(stop,t.bunReturn)))) {
    if(t.bunReturn<=stop){
      t.bunReturn=0
      act(s,id,'idle',heading(s.people[id],LAND.village))
      return
    }`)
}

export function wall(s,key){
 const old=key+'.x+.42,z:'+key+'.z+1.42'
 if(s.split(old).length!==2)throw Error('Missing work mark '+key)
 return s.replace(old,key+'.x+.69,z:'+key+'.z+1.73')
}

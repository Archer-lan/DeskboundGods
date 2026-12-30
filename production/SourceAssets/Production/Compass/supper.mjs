// Applied to the original feast.ts by the Atlas build only.
// The public inventory stays at STORE. Each carrier approaches a free edge.
// The original measured travel budgets and 30-tick pickup lock stay in force.
export function supper(src,edit){
  const put=(a,b)=>{src=edit(src,a,b)}
  put('function station(s:State,c:Courier) {',`function station(s:State,c:Courier) {
  // Place the tray beside the seated guest, facing the original plate.
  if(c.target===0)return {x:-4.11,z:-5.38}
  if(c.target===1)return {x:-3.44,z:-5.52}
  if(c.target===4)return {x:-.44,z:-7.53}
  if(c.target===5)return {x:-3.06,z:-8.23}`)
  put('function route(s:State,c:Courier) {',`
// The waiting positions point inward along the three open sides. The side
// towards the audience is occupied by the relief basket and altar.
const kitchen=(x:number,z:number)=>({x,z})
const servingEdges=[kitchen(-2.27,-1.51),kitchen(-3.035,-2.04),kitchen(-1.52,-1.91)]
function trayPath(s:State,c:Courier,start:Point,end:Point){
  const out=c.phase==='out', edge=c.edge
  const lane=out?start:end
  let pts:Point[]
  if(edge===2){
    // Go to the right of the altar and outside the lantern at the corner.
    pts=[servingEdges[2],kitchen(.19,-1.86),kitchen(.36,-2.28),kitchen(.36,-3.94)]
    if(lane.z<-6){
      pts.push(kitchen(.46,-6.62),kitchen(.42,-7.37))
      if(lane.z<-7.9)pts.push(kitchen(.03,-8.51))
    }else pts.push(kitchen(-.32,-4.5))
  }else{
    // Two separate tracks pass the round basket to the west. One turns
    // before the lamp. The outer one goes around the first worker.
    pts=edge===0?
      [servingEdges[0],kitchen(-2.88,-1.29),kitchen(-3.92,-1.31),kitchen(-4.32,-1.8),kitchen(-4.32,-4.38)]:
      [servingEdges[1],kitchen(-3.52,-2.0),kitchen(-3.68,-2.45),kitchen(-3.68,-4.02)]
    if(lane.x<-4.7||lane.z<-7.9){
      pts.push(kitchen(-4.46,-4.87),kitchen(-5.52,-4.99),kitchen(-5.58,-5.61))
      if(lane.z<-7.9)pts.push(kitchen(-5.58,-8.87),kitchen(-3.86,-9.17),kitchen(-2.37,-8.96))
    }else if(lane.x>-1&&lane.z<-6){
      pts.push(kitchen(-3.36,-4.55),kitchen(-1.59,-4.5),kitchen(.42,-4.7),kitchen(.56,-6.9),kitchen(.27,-7.54))
    }else if(lane.x>-2)pts.push(kitchen(-3.48,-4.1),kitchen(-2.1,-4.36))
  }
  // A rare reassignment can start away from the usual table position.
  // Keep the same table detour for those legs and for the wary handover.
  if(!out&&c.target===6&&s.night.wary)pts=[servingEdges[edge],kitchen(-3.81,-1.62),kitchen(-3.85,-4.29),kitchen(-2.0,-4.33)]
  pts.push(...around(pts[pts.length-1],lane).slice(1))
  return out?pts.reverse():pts
}
function route(s:State,c:Courier) {`)
  put('  const points=around(start,end)',`  if(c.phase==='out'){
    const occupied=s.night.couriers.filter(q=>q!==c).map(q=>q.edge)
    c.edge=[c.target%3,0,1,2].find(i=>!occupied.includes(i))??0
  }
  const points=trayPath(s,c,start,end)
  // A route still pays for a complete visit to the store and the original
  // plate station. The walked path itself is saved for pause and reload.
  const budget=around(c.phase==='out'?start:STORE,c.phase==='out'?STORE:c.target===6?end:stations[c.target])`)
  put('town.servingDistance??points.slice(1).reduce((d,p,i)=>d+distance(points[i],p),0)',
    'town.servingDistance??budget.slice(1).reduce((d,p,i)=>d+distance(budget[i],p),0)')
  put("      act(s,c.id,'serve',heading(a,station(s,c)))",
    "      act(s,c.id,'serve',heading(a,t.paths[c.id]![1]))")
  return src
}


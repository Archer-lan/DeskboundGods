// Started only from the player's request to come closer. Use live actors,
 // never a playback or a second clock. Regular camera input ends the visit.
let moment=null
function beginPassage(kind,state){
  if(kind==="serving"){
    const offer=S1(state)
    if(!offer)return false
    moment={piece:offer.piece,at:{...offer.at},meal:true}
  }else if(kind==="wish"&&state.prayer>1){
    moment={id:state.prayer,asked:state.runtime.lastPrayer,
      sack:state.runtime.closed||state.hazard.joint&&!state.hazard.roadResolved}
  }else return false
  e.stamp=null
  p="passage"
  return true
}
function nextView(state,id,scale){
  const field=wr(-5.87,.11,.30,10.85*scale,14,33)
  const road=wr(4.45,-.46,.36,17.36*scale,-9,35)
  switch(id){
    case 2:
      return [field,"宽檐帽在田埂上，等着第一茬麦子。"]
    case 3:
      return [field,state.runtime.farm.wait==="缺光"?"浇过水的地，还在等一束光。":"这点水，还没能把土浇透。"]
    case 4:{
      const cap=state.water.cap
      const dx=cap.x+5.4,dz=cap.z-.5
      const mark="碗还空着。再看看取水的路。"
      if(Math.abs(dx)>7.4||Math.abs(dz)>3.7){
        const source=wr(cap.x-.065*dx,cap.z-.065*dz,.35,11.6*scale,-9,45)
        return [field,mark,source]
      }
      return [wr(cap.x-.48*dx,cap.z-.5*dz,.36,14.7*scale,4,38),mark]
    }
    case 5:
      return [road,moment.sack?"粮袋底下，还在往外滴水。":"水这边的车辙，在对岸又出现了。"]
    case 6:{
      const r=state.runtime.route
      const focus=Ju(r.a,r.b,.53)
      const anchor=state.cart.trip?state.people[state.cart.driver]:ve.village
      const centre=Ju(anchor,focus,.76)
      const reach=Math.hypot(focus.x-anchor.x,focus.z-anchor.z)
      return [wr(centre.x,centre.z,.51,Math.max(17.9,reach*2.98)*scale,-29,30),"路已经接上了。可那头的车辙还藏在暗处。"]
    }
    case 7:
      return [m4(state,"gate",n.camera.aspect,wr)||wr(-.45,2,.8,14*scale,1,36),"门前这么窄，搬东西的人怎么过去呢？"]
    default:
      return [field,"这场雨，落在田里，也落在了车辙上。",road]
  }
}
function passageFrame(state,clock,dt){
  const clip=moment
  const exit=()=>{
    if(!w()){p="";n.reset(true);return}
    g=n.frame();b=0;p="back"
  }
  if(!clip||state.night.review>=0||A1(state))return exit()
  const ratio=Math.max(1,1.61/n.camera.aspect)
  const age=b+=dt
  if(clip.meal){
    const at=clip.at,carrier=state.people.braids,r=state.runtime
    const feast=state.eaten>=6
    const after=feast?clock.time-r.meal/20:0
    const handed=r.giftInHand===clip.piece,slot=r.giftIds.indexOf(clip.piece),piece=state.gifts[slot]
    if(after>2.75||age>17||!feast&&!handed&&(!piece||piece.x!==at.x||piece.z!==at.z))return exit()
    const bowl=Is(at)===Vv
    const wide=wr(-2.97,-3.11,.62,8.32*ratio,5,30)
    if(!w()){n.take(wide);return}
    const distance=Math.hypot(carrier.x-at.x,carrier.z-at.z)
    const mid=bowl?wr(-2.32,-3.13,.64,4.68*ratio,-11,24):wr(-1.61,-3.13,.72,4.8*ratio,20,23)
    const ease=1-cl(distance,.89,3.8)
    const share=wr(-1.8,-3.18,.57,7.78*ratio,7,27)
    const goal=Zg(Zg(wide,mid,ease),share,cl(after,.23,2.48))
    y=age===dt?goal:Zg(y,goal,1-Math.exp(-5.7*Math.min(.12,dt)))
    n.take(ad(g,y,cl(age,0,sd(g,wide,1.24))))
    return
  }
  if(state.prayer!==clip.id||state.runtime.lastPrayer!==clip.asked)return exit()
  const opening=wr(-1.23,-3,.65,4.21*ratio,6,25)
  const [subject,remark,second]=nextView(state,clip.id,ratio)
  const first=sd(g,opening,1.16),pan=first+1.26,end=pan+(second?8.25:4.65)
  if(age>end)return exit()
  if(!clip.spoken&&age>pan+.52){clip.spoken=true;M.note(remark,clock.time,"prayer"+clip.id)}
  if(!w()){
    n.take(age<pan?opening:second&&age>pan+3.8?second:subject)
    return
  }
  let shot=ad(g,opening,cl(age,0,first))
  if(age>pan){
    // Ease back over the lip of the plate before moving across the village.
    const to=second&&age>pan+3.8?second:subject
    const from=to===second?subject:opening
    const u=cl(age-pan-(to===second?3.8:0),0,to===second?2.64:2.25)
    shot=ad(from,to,u)
    const arch=Math.sin(u*Math.PI)**2
    shot.pitch+=arch*(to===second?10:6)
    shot.zoom+=arch*(to===second?3.5:1.12)
  }
  n.take(shot)
}

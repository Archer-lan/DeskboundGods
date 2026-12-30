// All timing below is relative to the actual motion on the last step of
// the walk. The altar, the lens and the line use the same clock.
(()=>{
 function age(state,time){
   const kid=state.people.child
   if(state.prayer!==1||state.replay<211||!state.runtime.ritual.placed||
      state.eaten||kid.motion!=='dish'||Qe(kid,Z5)>.05||state.tick-state.replay>=119)return -1
   return time-Math.max(kid.since,state.replay)/20
 }
 function stride(s,id,to){
   let v=TC[id]
   if(id==='child'&&to===Z5&&s.prayer===1&&s.replay>=211&&s.tick-s.replay<100&&
      !s.runtime.giftInHand&&!s.gifts.length){
     v+=.031*cl(s.tick-s.replay,0,6)*cl(Qe(s.people.child,to),.06,.84)
   }
   return v
 }
 function portrait(kid,aspect,still,age,when){
   // Keep room for the walk on the left, then move the focus from the
   // blue rim to the eyes and hands. No camera animation in still mode.
   const wide=Math.max(1,1.45/aspect)
   if(still)return wr(-1.66,-3.6,.51,9.1*wide,5,34)
   const drift=cl(age,.36,1.84)
   const walk=wr(-1.66,-3.6,.51,9.1*wide,5,34)
   const close=wr(-1.19,-2.62,.586+.045*drift,(4.76-.48*drift)*wide,8+2.2*drift,23-2*drift,31)
   const near=1-cl(Qe(kid,Z5),.14,2.52)
   return Zg(walk,close,near*cl(when,0,.62))
 }
 // Continue turning into the final pose rather than snapping through the
 // last angle in one simulation step. Rotation affects only the model.
 function face(track,facing,age){
   const a=facing.angle
   if(age<0||age>=.32){track.toDish=a;return}
   const prev=track.toDish
   if(prev==null)return
   facing.angle=a+Math.atan2(Math.sin(prev-a),Math.cos(prev-a))*(1-cl(age,0,.32))
 }
 return {age,stride,portrait,face}
})()
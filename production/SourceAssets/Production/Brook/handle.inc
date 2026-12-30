// Water and ceramic inside the opening are tapped, the outer wall is gripped.
isLip(x,y,hit){
  if(hit.target!=="cup")return false
  if(hit.y>=3.58)return true
  const mouth=this.view.ground(x,y,3.8)
  return Qe(mouth,this.state().water.cup)<1.62
}
steadyLip(t,pose){
  // Ease out of the original footprint on pickup. In flight the cursor
  // is always the pouring target, even on a quick Space press.
  if(!t.free||t.aiming)return pose
  const r=Math.hypot(t.x-t.cx,t.y0-t.cy)
  const span=So(innerHeight*.066,18,60)
  if(r>=span||this.state().water.tilting){t.aiming=true;return pose}
  const q=Ee.smoothstep(r,0,span)
  return {x:Ee.lerp(t.original.x+1.65*Math.sin(pose.angle),pose.x,q),
    z:Ee.lerp(t.original.z-1.65*Math.cos(pose.angle),pose.z,q),angle:pose.angle}
}
cupWords(state,preview,base){
  const hand=this.active,guide=this.guide,w=state.water,short=innerWidth<550
  if(this.nearStart(hand)&&!hand.aiming)return ["pour","端稳了",short?"移到落水处":"移动杯口 · 按住空格倒水","water"]
  if(w.tilting&&w.cupLeft)return base
  const into=o4(w,preview.pose),over=!!into&&into.due>=1
  if(hand.blocked>performance.now())return ["stop",guide.conflict||"杯底放不下","右键收回","warn"]
  const rest=preview.valid?"轻点放下":"右键收回"
  if(!w.cupLeft)return ["pour","水杯空了",rest,"warn"]
  if(over)return ["ok",into.fill<1?"水够了":guide.aim,rest,"good"]
  if(guide.aim==="桌外")return ["stop","伸出桌沿了","右键收回","warn"]
  return ["pour",guide.aim,(short?"按住空格":FC)+"<i></i>"+rest,"water"]
}


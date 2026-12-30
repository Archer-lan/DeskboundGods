function VC(state,preview,controls,time){
  const line=heldHint(state,preview,controls,time),hand=controls.active
  if(!hand?.free||!preview)return line
  const rotate=controls.turns()
  const where=controls.guide
  if(preview.id==="cookie"&&preview.giftIndex===-1)return line
  if(controls.nearStart(hand))return ["move","已拿起","移到别处再点一下"]
  if(where?.conflict)return ["stop",where.conflict,"换个位置","bad"]
  if(preview.id==="cookie"&&line[0]==="heart")return [line[0],line[1],"轻点放下","good"]
  if(rotate){
    const turn=time-controls.turnedAt<1050?(Math.round(preview.pose.angle*180/Math.PI)%360+360)%360+"°":kC
    return [line[0],where.step||line[1],turn+"<i></i>轻点放下",line[3]]
  }
  return [line[0],preview.id==="sun"?"轻点落光":"轻点放下",Ku,line[3]]
}

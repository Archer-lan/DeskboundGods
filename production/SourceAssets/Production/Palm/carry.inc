// Leave pointer capture at the end of the first click. Use the same live
// preview, constraints, and release command as a held drag on the next one.
pickUp(t,e){
  if(t.button!==0||t.crossed||t.lift||e.pointerType==="touch"||
    !["cookie","pencil","eraser","cap","paper","ruler","sun"].includes(t.target))return false
  const state=this.state()
  if(state.pending||state.water.rulerPending||state.water.held||state.night.review>=0)return false
  t.free=true;t.pointer=t.id;t.id=-2;t.crossed=true
  this.grabbedAt=Tf()
  this.lastBlank.time=-1e3
  this.view.holdObject()
  this.el.toggleAttribute("data-drag",true)
  this.taught.add(t.target)
  if(xa(t.target))this.command({type:"liftTool",id:t.target})
  this.preview(t)
  this.event("carry",{target:t.target})
  return true
}
putDown(e){
  const t=this.active
  if(!t?.free||t.id!==-2)return false
  e.preventDefault()
  if(!e.isPrimary||t.pointer!==e.pointerId||e.button!==0||this.view.viewportChanged()){
    this.cancel()
    return true
  }
  t.id=e.pointerId
  if(e.isTrusted)this.el.setPointerCapture(e.pointerId)
  this.track(t,e.clientX,e.clientY,e.timeStamp)
  return true
}
glide(t,e){
  if(!t.free||t.id!==-2)return false
  if(t.pointer!==e.pointerId)return true
  if(e.buttons||this.view.viewportChanged()||!Sf(e.clientX,e.clientY))this.cancel()
  else this.track(t,e.clientX,e.clientY,e.timeStamp)
  return true
}
nearStart(t){
  return Math.hypot(t.x-t.cx,t.y0-t.cy)<6&&
    Math.abs(t.angle-t.original.angle)<.001
}

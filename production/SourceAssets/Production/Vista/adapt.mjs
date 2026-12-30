// Keep presentation and pointer geometry in step. Only affect this build.
export function fitView(src,edit){
  const put=(a,b)=>src=edit(src,a,b)
  // Leave the 16:9 camera and every authored shot alone. In a narrower
  // window keep some wood visible beyond the lid, mug and biscuit.
  put('54/this.camera.aspect,32,48','55.5/this.camera.aspect,32,55.5')
  put('  resize(){',`  private portW=0
  private portH=0
  viewportChanged(){return this.portW!==innerWidth||this.portH!==innerHeight}
  // Compare both current and requested pose BEFORE updating the aspect.
  // A clamped wheel notch is still a full view. A zoom in progress is not.
  private atTable(){
    return this.home||(!this.follow&&!this.returning&&!this.seated&&!this.framed&&!this.roll&&!this.flight?.()&&
      this.yaw===0&&this.pitch===38&&this.camera.fov===30&&Math.abs(this.y-.35)<.0001&&
      Math.abs(this.zoom-this.maxZoom())<.0001&&Math.abs(this.wanted-this.maxZoom())<.0001&&
      Math.hypot(this.focus.x-.45,this.focus.z-.45,this.target.x-.45,this.target.z-.45)<.0001)
  }
  resize(){
    this.portW=innerWidth;this.portH=innerHeight
    this.home=this.atTable()`)
  put('wanted:this.wanted,home:this.home,follow:', 'wanted:this.wanted,home:this.atTable(),follow:')
  put('if(b.home)this.wanted=this.maxZoom()', 'if(b.home)this.reset(true)')
  // Picking up a prop interrupts an active move, but need not detach a
  // stationary overview. Panning, tracking and RMB orbit still detach.
  put('  stop(){', '  holdObject(){if(!this.atTable())this.stop()}\n  stop(){')
  return src
}
export function fitHands(src,edit){
  const put=(a,b)=>src=edit(src,a,b)
  put("this.view.stop();this.el.toggleAttribute('data-drag'", "this.view.holdObject();this.el.toggleAttribute('data-drag'")
  // Pointer events can beat the browser's coalesced resize callback.
  put('if(!inside(x,y)){this.cancel();return}', 'if(this.view.viewportChanged()||!inside(x,y)){this.cancel();return}')
  put('if(!inside(e.clientX,e.clientY)){this.cancel();return}', 'if(this.view.viewportChanged()||!inside(e.clientX,e.clientY)){this.cancel();return}')
  return src
}
export function fitStage(src,edit){
  // Use Esc semantics on a real coordinate-system change. No effect for a
  // resolution-only repaint. The simulation owns all water already in flight.
  return edit(src,'  function resize(){',`  function resize(){
    if(desk.viewportChanged()&&controls.active)controls.cancel()`)
}

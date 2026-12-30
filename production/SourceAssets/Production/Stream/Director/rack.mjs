// The game clock stays at 20 Hz. Evaluate the camera on the render clock.
export function frameView(s,edit){
 const put=(a,b)=>s=edit(s,a,b)
 put('  private seated=false',`  private seated=false
  calm=false
  subframe=0
  private arrival:null|{from:Frame,age:number,length:number,pitch:number,yaw:number}=null
  private arrivalFrame(s:State,dt:number){
    const move=this.arrival
    if(!move||!this.follow)return false
    const p=s.people[this.follow],a=move.from
    const f=this.calm?1:Math.min(1,(move.age+=dt)/move.length)
    const k=f*f*(3-2*f),z=a.zoom*Math.pow(this.wanted/a.zoom,k)
    const shift=Math.abs(this.wanted-a.zoom)<.001?k:(z-a.zoom)/(this.wanted-a.zoom)
    const lerp=(a:number,b:number,q=k)=>a+(b-a)*q
    const hop=Math.sin(Math.PI*k)**2
    const distance=Math.hypot(a.focus.x-p.x,a.focus.z-p.z)
    const arc=hop*Math.min(6,Math.max(0,distance-3)*.48)
    this.focus={x:lerp(a.focus.x,p.x,shift),z:lerp(a.focus.z,p.z,shift)}
    this.target={x:p.x,z:p.z}
    this.zoom=z+arc
    this.pitch=lerp(a.pitch,move.pitch)+arc*1.4
    this.yaw=lerp(a.yaw,move.yaw)
    this.y=lerp(a.y,.52)
    this.camera.fov=lerp(a.fov,30)
    this.camera.updateProjectionMatrix()
    if(f>=1)this.arrival=null
    this.sync()
    return true
  }`)
 put('  stop(){','  stop(){\n    this.arrival=null')
 put('  interrupt(){','  interrupt(review=true){')
 put('this.seated=this.zoom<9','this.seated=review&&this.zoom<9')
 put('seated:this.seated,roll:this.roll,returning:this.returning','seated:this.seated,roll:this.roll,returning:this.returning,flight:this.flight?.()??null,arrival:this.arrival')
 put('this.roll=b.roll;this.returning=b.returning','this.roll=b.roll;this.returning=b.returning;this.arrival=b.follow?b.arrival:null')
 put('  reset(immediate=false){',`  reset(immediate=false){
    this.arrival=null
    if(!immediate&&!this.calm){
      this.stop();this.seated=false;this.roll=null
      this.returning={from:this.frame(),elapsed:0}
      return
    }
    immediate=true`)
 put('  toggle(id:ActorId){','  toggle(id:ActorId,portrait=false){')
 put('this.follow=id;this.wanted=8.4',`this.follow=id;this.wanted=portrait?7.1:8.4
    this.arrival={from:this.frame(),age:0,length:Math.min(.98,.61+.18*Math.abs(Math.log(this.zoom/this.wanted))),
      yaw:portrait?0:this.yaw,pitch:portrait?30:Math.max(30,this.pitch)}`)
 for(const key of ['spin(dx:number,dy:number)','wheel(direction:number,x:number,y:number)']){
   put('  '+key+'{','  '+key+'{\n    this.arrival=null')
 }
 put('this.take(recall(s,this.roll,n.review))','if(!this.calm)this.take(recall(s,this.roll,n.review+this.subframe))')
 put('    if(freeze)return','    if(freeze)return\n    if(this.arrivalFrame(s,dt))return')
 put('      const q=this.returning','      if(this.calm){this.reset(true);return}\n      const q=this.returning')
 put('    this.home=false\n    if(this.seated&&direction>0)', '    this.home=false;this.returning=null\n    if(this.seated&&direction>0)')
 return s
}

export function cameraSave(s,edit){
 const validate=`       const frameOK=(x:Frame)=>safeShape(x,c.frame)&&x.zoom>0&&x.zoom<100&&x.fov>1&&x.fov<90&&
         Math.abs(x.focus.x)<=45&&Math.abs(x.focus.z)<=45&&Math.abs(x.y)<45&&Math.abs(x.pitch)<=90&&Math.abs(x.yaw)<=180
       const flight=c.flight,arrival=c.arrival
       const flightOK=flight===null||(['look','intro','back'].includes(flight.mode)&&frameOK(flight.origin)&&
         (flight.mode!=='look'||frameOK(flight.dest))&&Number.isFinite(flight.timeAtStart)&&Number.isFinite(flight.age))
       const arrivalOK=arrival===null||(frameOK(arrival.from)&&Number.isFinite(arrival.age)&&Number.isFinite(arrival.pitch)&&
         Number.isFinite(arrival.yaw)&&Number.isFinite(arrival.length)&&arrival.length>0)
       if(flightOK&&arrivalOK&&r.schema===4`
 return edit(s,'       if(r.schema===4',validate)
}


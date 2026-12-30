// The survey pose holds its own height while moving in from the desk rim.
// The director supplies its current fit for the actual pitch, yaw and window.
atSurvey(){
 return this.framed&&!this.seated&&!this.follow&&this.pitch>=27&&Math.abs(this.y-.48)<1e-6&&this.surveyFit!=null
}
holdObject(){
 if(this.atTable())return
 const map=this.atSurvey()
 this.stop()
 if(map)this.framed=true
}
zoomStep(dt,fraction){
 if(!this.lensMoving||this.follow||this.seated)return fraction
 const ratio=Math.log(this.wanted/this.zoom)
 if(Math.abs(ratio)<.0001){this.lensMoving=false;return fraction}
 // Bound the change of magnification, especially on large wheel bursts.
 // Use the same fraction for the focus so that it stays on the pointer ray.
 const travel=Math.min(fraction,4.5*dt/Math.abs(ratio))
 return Math.expm1(ratio*travel)/Math.expm1(ratio)
}
wheel(direction,x,y){
 if(!direction||!Number.isFinite(direction))return
 const map=this.atSurvey()
 if(!map&&this.zoom>=52.5&&this.framed)this.framed=false
 this.arrival=null
 this.home=false
 this.returning=null
 if(this.seated&&direction>0){this.seated=false;this.returning={from:this.frame(),elapsed:0};return}
 const limit=map?this.surveyFit(this.yaw,this.pitch):this.maxZoom()
 const low=this.seated?1:this.follow?3.8:Math.min(9,this.wanted)
 const high=map&&direction>0?limit:Math.max(limit,this.wanted)
 let next=Ee.clamp(this.wanted*Math.pow(.85,-direction),low,high)
 const full=map&&direction>0&&next>=limit-1e-5
 if(full)next=limit
 if(!this.follow){
   // Pan by the ray's displacement on a horizontal plane passing through
   // the camera focus. This keeps tall props and table details aligned alike.
   const aim=this.ground(x,y,this.y)
   const contact=this.ground(x,y,0)
   const valid=Math.abs(contact.x)<=19&&Math.abs(contact.z)<=13
   const offset=valid?(this.wanted-next)/this.zoom:0
   let tx=this.target.x+(aim.x-this.focus.x)*offset
   let tz=this.target.z+(aim.z-this.focus.z)*offset
   if(full){tx=0;tz=0}
   this.target.x=Ee.clamp(tx,-17,17)
   this.target.z=Ee.clamp(tz,-11,11)
 }
 this.lensDetail=map&&!full
 this.lensMoving=!this.follow&&!this.seated
 this.wanted=next
}

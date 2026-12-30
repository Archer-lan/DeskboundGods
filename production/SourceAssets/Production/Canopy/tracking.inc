// Both the viewfinder and the character rig consume the same interpolated pose.
// Filtering the offset separately keeps footfalls from tugging the camera.
stride=null
sight=null
track(s,dt){
 const id=this.follow
 if(!id){this.stride=this.sight=null;return}
 const a=this.subject?.(id),p=s.people[id],x=a?.x??p.x,z=a?.z??p.z
 const t=(s.tick+this.subframe)/20
 let v=this.stride
 if(!v||v.id!==id||t<v.t||t-v.t>.32||Math.hypot(v.x-x,v.z-z)>1.1){
   v=this.stride={id,x,z,t,dx:0,dz:0,ax:0,az:0,travel:0,still:0}
 }
 const ds=t-v.t,dx=x-v.x,dz=z-v.z,dist=Math.hypot(dx,dz)
 if(ds>1e-6){
   v.t=t;v.x=x;v.z=z
   if(dist>ds*.12){
     const ux=dx/dist,uz=dz/dist
     if(ux*v.ax+uz*v.az<.56){v.travel=0;v.ax=ux;v.az=uz}
     const k=1-Math.exp(-12*ds)
     v.travel+=ds;v.still=0
     v.ax+=(ux-v.ax)*k;v.az+=(uz-v.az)*k
     if(v.travel>=.24){v.dx=v.ax;v.dz=v.az}
   }else if((v.still+=ds)>.16){
     v.travel=v.ax=v.az=v.dx=v.dz=0
   }
 }
 const angle=ym(this.arrival?.yaw??this.yaw),c=Math.cos(angle),sn=Math.sin(angle)
 const forward=v.dz*c-v.dx*sn,side=v.dx*c+v.dz*sn
 const size=Ee.clamp(Math.min(this.zoom,this.wanted)*.132,.48,1)
 const lead=this.calm?0:size*Math.min(.5,.29*this.camera.aspect)
 const width=lead*side,depth=lead*forward*.29
 const rate=1-Math.exp(-dt*5.75)
 v.a=(v.a??0)+(width*c-depth*sn-(v.a??0))*rate
 v.b=(v.b??0)+(width*sn+depth*c-(v.b??0))*rate
 const lift=Ee.clamp(a?.h??gi(s,{x,z}),-.3,1.25)
 // Let the walking surface rise through a crossing without following head bob.
 const eye=(id==='child'?.435:.525)*(.77+.23*Ee.smoothstep(this.zoom,3.8,6.4))
 this.sight={x:x+v.a,z:z+v.b,y:lift+eye,foot:{x,z,h:lift}}
}

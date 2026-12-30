// Keep the tin and the existing piece IDs. The chip, the settled mesh,
// and the piece in the bearer's hands use the same half of PR04a.
var animateWafer
function butterCrust(scene,src,carried,parts){
 const whole=src.parent,hold=carried.parent
 const [big,stub]=parts,base=src.position.clone()
 function half(geo,name){
   const m=new et(geo,src.material)
   m.name='PR04a · '+name
   m.scale.copy(src.scale).multiply(whole.scale)
   m.visible=false
   m.castShadow=m.receiveShadow=true
   m.raycast=()=>{}
   scene.add(m)
   return m
 }
 const broken=half(stub,'baked rim'),flake=half(big,'loose corner')
 const seed=scene.getObjectByName('Desk · Sampler').material
 // A hinged tin ledge supports both parts and reveals a star when lifted.
 const tray=new wt(625)
 Ze(tray,.327,-.227,0,1.85,.097,1.554,0xbf7532,.176)
 Ze(tray,.327,-.162,0,1.832,.054,1.544,0xffc259,.16)
 Ze(tray,.327,-.125,0,1.705,.026,1.421,0x1b5759,.142)
 for(const k of [-1,1]){
   je(tray,0xdb9142,[.049,-.221,.475*k],[1.001,-.685,.475*k],.043)
   je(tray,0xd27d27,[.71,-.128,.675*k],[1.121,-.128,.675*k],.072)
   for(let j=0;j<7;j++)clayPiece(tray,0xffdb81,-.493+j*.163,-.097,.624*k,.04,.009,.014,6)
 }
 Pt(tray,-.119,-.096,.023,.31,0xffc456,false,5)
 Pt(tray,-.119,-.093,.023,.165,0xffdf9b,false,5)
 for(let j=0;j<11;j++){
   const a=gt*j/11
   Pt(tray,-.119+.391*Math.sin(a),-.094,.023+.397*Math.cos(a),.033,0xffd99b)
 }
 const rest=Yo(scene,'PR04 · butter ledge',tray.geo(),seed,true)
 rest.position.copy(whole.position)
 rest.quaternion.copy(whole.quaternion)
 const grit=Array.from({length:7},(_,i)=>{
   const form=new wt(442+i)
   clayPiece(form,i%3?0xffc056:0x9e4517,0,0,0,.053,.036,.051,7)
   const m=Yo(scene,'Toast · '+i,form.geo(),seed)
   m.visible=false
   return m
 })
 // Loose crumbs always fly clear of the seam. Reuse the same little pieces
 // for landing on a valid support. No particles in reduced motion mode.
 function scatter(stage,u,point,level){
   for(let i=0;i<grit.length;i++){
     const m=grit[i],a=1.337*i,v=Math.min(1,u*(1+i*.041))
     m.visible=v>0&&v<1
     if(!m.visible)continue
     const x=Math.sin(a),z=Math.cos(a)
     if(stage==='break'){
       m.position.set(.281-.487*v*(1+x*.41),.19+(.27+i*.037)*4*v*(1-v)-.197*v,.461*z+.354*v*z)
       m.position.applyQuaternion(whole.quaternion).add(whole.position)
     }else{
       const d=.24+v*(.19+.054*(i%3))
       m.position.set(point.x+x*d,level+.045+v*(1-v)*(.52+i*.109),-point.z+z*d)
     }
     m.rotation.set(v*5,a,v*3)
     m.scale.setScalar((1.07+Math.sin(i)*.29)*(1-cl(v,.55,1)))
   }
 }
 const at=(m,x,y,z,tilt)=>{
   m.position.copy(base).multiply(whole.scale)
   m.position.x+=x;m.position.y+=y;m.position.z+=z
   m.position.applyQuaternion(whole.quaternion).add(whole.position)
   m.quaternion.copy(whole.quaternion)
   m.rotateZ(tilt)
 }
 const original=hold.scale.clone()
 const plate=carried.material
 // Draw the lifted wafer over scenery. Leave the ground contact at the
 // actual world-space drop point, including on a rejected attempt.
 plate.depthTest=false;plate.depthWrite=false;plate.side=0
 carried.renderOrder=110
 carried.receiveShadow=false
 let last=-1,stamp=-1,edge=false,pick=null,mode='',lastCount=0,place=null,release=0,armed=false
 const clear=()=>{
   broken.visible=flake.visible=false
   for(const m of grit)m.visible=false
   src.visible=true;src.position.copy(base)
   hold.scale.copy(original);hold.rotation.set(0,0,0)
 }
 return (s,ui,controls,view,now)=>{
   toastBoxes.length=0
   const h=controls.active,p=ui.preview,held=p?.id==='cookie'&&p.giftIndex!==-1
   const fresh=held&&p.giftIndex==null
   const still=view.calm
   if(!held&&ui.hover==='cookie'&&ui.hoverGift==null&&whole.visible)toastBoxes.push(servingRect(src,view))
   if(!held&&!mode&&!armed&&!edge&&lastCount===s.pieces){last=s.tick;return}
   clear()
   if(last>s.tick||s.pieces<lastCount||controls.isPaused()){
     edge=armed=false;pick=null;mode='';place=null
   }
   if(held){
     if(pick!==h){
       pick=h;stamp=now;mode='';place=null
     }
     if(fresh){
       broken.visible=true
       at(broken,.019,0,0,0)
       if(!still)scatter('break',(now-stamp)/365)
     }
     const attach=Is(p.pose),sink=!!attach&&p.valid
     const t=still?1:cl(now-stamp,0,174)
     const lifting=controls.nearStart(h)
     const pix=Math.max(1,innerHeight/(2*view.camera.position.distanceTo(hold.position)*Math.tan(view.camera.fov*Math.PI/360)))
     hold.children[0].visible=false
     plate.opacity=1
     plate.emissive.setHex(sink?0x4a2105:0x512303)
     if(!sink){
       // Keep the lower edge clear of the cursor, even in a 360px viewport.
       const size=So((innerHeight<500?29:35)/(.59*pix),1.055,6.45)*(1+.16*(1-t))
       const gap=So(pix*(.39*size+.235)+10,26,102)
       const y=h.cy<gap+pix*size*.36+6?h.cy+gap:h.cy-gap
       const level=So(hold.position.y,.21,1.12)
       const safe=Math.min(innerWidth*.22,pix*size*.384+3)
       const at=view.ground(So(h.cx,safe,innerWidth-safe),y,level)
       if(Number.isFinite(at.x+at.z)&&Math.abs(at.x)+Math.abs(at.z)<100){
         hold.position.set(at.x,level,-at.z)
       }
       hold.scale.setScalar(size)
       hold.rotation.set(.249,0,.095*(1-t)+.107,'YXZ')
       if(fresh&&lifting&&!still){
         const progress=cl(now-stamp,0,184)
         const d=1-progress
         hold.position.lerp(whole.position,d)
         hold.position.y+=.235*4*progress*d
         hold.scale.lerp(whole.scale,d*.626)
         hold.rotation.z+=.13*d
       }
     }
     toastBoxes.push(servingRect(carried,view))
     if(fresh)toastBoxes.push(servingRect(broken,view))
     armed=true;edge=fresh
   }else{
     if(armed||s.pieces>lastCount){
       const made=s.pieces>lastCount
       const mark=controls.stamp
       const dropped=mark?.id==='cookie'&&!mark.conflict&&s.gifts.some(q=>Zh(q,mark.point)<.002)
       place=dropped?mark.point:null
       mode=still?'':made?'new':edge?'undo':place?'land':''
       release=now;pick=null;armed=edge=false
     }
     const time=now-release
     if(mode==='undo'&&time<196){
       const d=1-cl(time,0,196)
       src.visible=false;broken.visible=flake.visible=true
       at(broken,.019*d,0,0,0)
       at(flake,-.235*d,d*.161,.09*d,-.108*d)
     }
     if(mode==='new'&&time<334){
       const amount=1-cl(time,0,334)
       src.position.x+=.198*amount
       src.position.y+=Math.sin(Math.PI*amount)*.073
       src.position.z-=.123*amount
     }
     if(mode&&place&&time<320)scatter('land',time/320,place,tc(place,s)??S3(s,place))
     if(time>=365||still)mode=''
   }
   lastCount=s.pieces;last=s.tick
 }
}

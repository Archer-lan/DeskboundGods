// Keep all gestures at the object. The specks, blossoms and winged letter
// use the same vertex-colour clay material as the original desktop.
function tableChoreography(view,spots,eggs){
 const [bird,paint,post,crumb]=spots.map(s=>s.object)
 const flag=view.scene.getObjectByName('Desk · Postal pennant')
 const forms=[]
 function piece(label,make){
   const g=new wt(6844+forms.length)
   make(g)
   const obj=Yo(view.scene,'Visit · '+label,g.geo(),bird.material)
   obj.visible=false;obj.receiveShadow=false
   forms.push(obj)
   return obj
 }
 const sparks=Array.from({length:3},(_,j)=>piece('star '+j,g=>{
   const gold=0xffbb32
   Pt(g,0,0,0,.175,gold,true,5)
   Pt(g,0,0,.004,.11,0xffeda8,true,5)
   clayPiece(g,0xffd36c,0,0,0,.049,.053,.031)
   for(let k of [-1,1])Pt(g,k*.19,k*.15,.02,.042,0xffdd77,true)
 }))
 const buds=[0xf56c40,0x36b6af,0xffd669].map((petal,j)=>piece('daisy '+j,g=>{
    for(let i=0;i<6;i++){
     const a=gt*i/6
     clayPiece(g,petal,.105*Math.cos(a),.105*Math.sin(a),0,.085,.061,.055,10,0,a)
    }
    clayPiece(g,j===2?0xcf6e3a:0xffd265,0,0,.04,.079,.078,.042,10)
    clayPiece(g,0x6eb256,.144,-.155,-.024,.113,.041,.031,9,0,.42)
 }))
 const hearts=Array.from({length:3},(_,j)=>piece('jam '+j,g=>{
    const red=j===0?0xff6354:j===1?0xd4393b:0xea6141
    for(const s of [-1,1])clayPiece(g,red,s*.048,.014,0,.07,.107,.06,12,0,-s*.61)
    clayPiece(g,0xffdda2,-.069,.057,.055,.022,.016,.009,7)
    Pt(g,.145,.135,0,.056,0xffcd61,true)
 }))
 const note=piece('post',g=>MA(g,0,0,0,0,.82,0xffe5ab))
 const wings=[-1,1].map(s=>piece('wing',g=>{
   for(let i=0;i<3;i++){
     clayPiece(g,i===0?0xffcf7a:0xffeac3,s*(.205-i*.06),.015,-.108+i*.109,.277-i*.051,.049,.083,12)
   }
 }))
 const clamp=t=>Math.min(1,Math.max(0,t))
 const put=(m,x,y,z,scale,roll=0)=>{
   m.visible=scale>.005
   m.position.set(x,y,z)
   m.quaternion.copy(view.camera.quaternion)
   m.rotateZ(roll)
   m.scale.setScalar(scale)
 }
 const hop=(t,start,span)=>{let a=clamp((t-start)/span);return 4*a*(1-a)}
 const envelope=(t,a,b,c,d)=>cl(t,a,b)*(1-cl(t,c,d))
 let posed=false
 function clean(){
   if(!posed)return
   for(const mesh of forms)mesh.visible=false
   bird.position.set(-4.42,2.456,-9.697)
   bird.rotation.z=0
   for(const q of [paint,crumb]){q.position.y=0;q.rotation.x=q.rotation.z=0}
   posed=false
 }
 function pose(id,t){
   const origin=spots[id]?.object
   if(!origin?.visible||id===0&&!eggs?.visible||t>=3.7)return
   const {sin,cos}=Math
   posed=true
   if(id===0){
     const greet=envelope(t,.09,.74,2.17,3.25)
     const shift=cl(t,.16,.55)-cl(t,2.46,2.87)
     bird.position.x-=.228*shift;bird.position.z-=.11*shift
     bird.position.y+=.187*hop(t,.16,.39)+.108*hop(t,.58,.33)+.178*hop(t,2.46,.41)
     bird.rotation.y+=(.23-bird.rotation.y)*greet
     bird.rotation.x+=greet*(.123*sin(7*t)-.058)
     bird.rotation.z=.106*greet*sin(t*4.6)
     sparks.forEach((m,j)=>{
       const u=clamp((t-.36-j*.245)/1.86),a=cl(u,0,.19),b=cl(u,.42,1)
       put(m,-6.047+(j-1)*(.173+.29*a)+.079*sin(6*u+j),2.947+.423*a+.623*b+(j===1?.22:0)+.075*sin(11*u),-10.595+.096*cos(u*6+j),a*(1-cl(u,.67,1)),.25*sin(9*u+j))
     })
   }else if(id===1||id===3){
     const painter=id===1,q=painter?paint:crumb,heart=painter?buds:hearts
     const nod=envelope(t,.06,.35,2.25,3.12)
     q.position.y=.144*hop(t,.32,.36)+.062*hop(t,.79,.32)
     q.rotation.z=nod*(.104*sin(t*5.87))
     q.rotation.x=nod*(.084*cos(t*7.11)-.046)
     q.rotation.y+=(spots[id].yaw*Math.PI/180-q.rotation.y)*nod*.76
     heart.forEach((m,j)=>{
       const u=clamp((t-.37-.253*j)/1.94),a=cl(u,0,.25),b=cl(u,.27,1)
       const side=(j===1?1:-1)*(j===2?.56:1)
       const v=side*(.35+.43*a)+sin(6*u+j)*.063
       const angle=spots[id].yaw*Math.PI/180
       const x=q.position.x+Math.cos(angle)*v+Math.sin(angle)*.39
       const z=q.position.z-Math.sin(angle)*v+Math.cos(angle)*.39
       put(m,x,.34+a*.52+.876*b+.095*sin(9*u+j),z,(j===2?.72:1)*a*(1-cl(u,.76,1)),painter?2.44*u-.41*j:sin(8*u)*.26)
     })
   }else if(id===2){
     const u=clamp((t-.1)/3.2),flagUp=envelope(u,0,.22,.76,.98)
     if(flag)flag.rotation.z+=(.13-flag.rotation.z)*flagUp
     const stretch=cl(u,.06,.38),lift=cl(u,.32,.7),exit=cl(u,.74,1)
     const x=-6.93+.94*stretch+.595*lift+1.92*exit,z=10.32+.46*stretch-.326*lift
     const y=1.118+.252*stretch+.691*lift+.581*exit+.089*sin(27*u)*stretch
     const scale=(.44+.56*stretch)*envelope(u,.02,.16,.84,1)
     note.position.set(x,y,z)
     note.scale.setScalar(scale);note.visible=scale>.001
     note.rotation.set(1.006*stretch,.4-.32*stretch,.192*sin(18*u),'YXZ')
     for(let j=0;j<2;j++){
       const m=wings[j],sgn=j===0?-1:1,w=scale*stretch
       m.visible=w>.001;m.scale.setScalar(w)
       m.position.copy(note.position);m.quaternion.copy(note.quaternion)
       m.translateX(sgn*.367*scale);m.rotateZ(sgn*(.46+.71*sin(u*47)))
     }
   }
 }
 // Only the decorative clay and foil catch this warm edge tint. Use the
 // original vertex values every time. No scene lights or game state change.
 const pieces=[bird,eggs,paint,post,crumb,...forms].filter(Boolean).map(mesh=>{
   const color=mesh.geometry.attributes.color
   const foil=forms.includes(mesh)
   const base=color.array.slice()
   const delta=new Float32Array(base.length)
   const normal=mesh.geometry.attributes.normal.array
   for(let i=0;i<base.length;i+=3){
     const d=foil?1.05:.34+.66*Math.max(0,.54*normal[i+1]+.84*normal[i+2])
     delta[i]=base[i]*d*(foil?4.5:2.55)
     delta[i+1]=base[i+1]*d*(foil?3.2:1.63)
     delta[i+2]=base[i+2]*d*(foil?1.65:.69)
   }
   return {mesh,color,base,delta,gain:0,foil}
 })
 let awake=false
 function light(night){
   if(!night&&!awake)return
   awake=night
   for(const q of pieces){
     if(!q.mesh.visible&&q.foil&&night)continue
     const d=view.camera.position.distanceTo(q.mesh.position)
     const gain=night?Math.round(32*(1-cl(d,8,17)))/32:0
     if(gain===q.gain)continue
     q.gain=gain
     for(let i=0;i<q.base.length;i++)q.color.array[i]=q.base[i]+q.delta[i]*gain
     q.color.needsUpdate=true
   }
 }
 return {clean,pose,light}
}

// Reverse faces. All additions use the existing static batch and clock uniform.
function pivotCap(x,y,z,r,s=0){
 disk(brass,x,y,z,r,r,.092,12,tau/4)
 box(walnut,x,y,z-.05,r*1.37,.036,.024,0,0,0,s)
}
function starscrew(x,y,z,col,r){
 box(col,x,y,z,r,r,.072,0,0,0,.7854)
 ball(honey,x,y,z-.043,r*.235,r*.235,.049)
}
function caseback(fn){at(-20.76,3.14,-25.63,0,()=>tilt(0,0,0,-.51,fn))}
caseback(()=>{
 // A stepped rear hatch, six tiny screws, a pair of bushed axles.
 disk(brass,0,0,-.967,2.98,2.91,.111,36,tau/4)
 disk(deep,0,0,-1.024,2.73,2.7,.112,36,tau/4)
 rim(honey,0,0,-1.091,2.46,.052,0)
 disk(0x3b2825,0,.18,-1.10,1.98,2,.068,32,tau/4)
 rim(0x89513c,0,.18,-1.131,2.02,.067,0)
 for(let k=0;k<6;k++){
   const a=tau*k/6+.32
   pivotCap(2.61*cos(a),2.61*sin(a),-1.113,.115,a+.57)
 }
 for(let x of [-.76,.92]){
   disk(cherry,x,.18,-1.21,.196,.196,.28,12,tau/4)
   pivotCap(x,.18,-1.39,.161,.61)
 }
})
at(-20.76,-2.02,-25.28,0,()=>{
 box(brass,0,1.99,-1.012,3.64,1.48,.124,.055)
 box(teal,0,1.99,-1.087,3.43,1.27,.096,.042)
 for(let s of [-1,1]){
   pivotCap(s*1.437,1.99,-1.17,.103,s*.36)
   for(let j=0;j<3;j++)box(0x163645,s*(.68+j*.18),1.99,-1.141,.076,.51,.05)
 }
 starscrew(0,1.99,-1.165,brass,.71)
 disk(0x522c2c,0,1.99,-1.251,.14,.14,.083,11,tau/4)
 box(0x522c2c,0,1.87,-1.26,.163,.23,.06)
})
function clockTrain(){
 for(let n=0;n<2;n++){
   let teeth=n?10:14,r=teeth*.07,c=n?honey:brass
   caseback(()=>{
     at(n?.92:-.76,.18,-1.252,0,()=>{
       rim(c,0,0,0,r-.188,.063,0)
       disk(c,0,0,0,.306,.309,.153,16,tau/4)
       for(let j=0;j<3;j++)box(c,0,0,0,.116,2*r-.385,.12,0,0,0,j*tau/6)
       for(let j=0;j<teeth;j++){
         let a=tau*(j+.5*n)/teeth
         box(c,(r-.034)*cos(a),(r-.034)*sin(a),0,.231,.163,.145,0,0,0,a)
       }
     })
   })
   joint(36+n)
 }
}
// Two small colour cards clipped to the painter's stretcher. The reverse is
// built within the original frame, leaving the foreground canvas unobstructed.
at(34.86,-2.65,6.72,-1.54,()=>tilt(0,3.95,.01,-.36,()=>{
 box(0xbf8352,0,0,-.244,6.47,5.4,.048)
 for(let side of [-1,1]){
   box(cherry,0,side*2.61,-.31,6.48,.268,.153)
   box(cherry,side*3.1,0,-.31,.28,5.44,.15)
   for(let n of [-1,1]){
     box(brass,side*2.98,n*2.51,-.393,.51,.42,.085)
     pivotCap(side*2.98,n*2.51,-.469,.098,.33*n)
   }
 }
 for(let n=0;n<7;n++)box(0xa46546,-2.39+.794*n,0,-.274,.028,4.88,.023)
 for(let sign of [-1,1]){
   const u=.848*sign
   box(linen,u,.21,-.31,.94,2.83,.061,.025)
   for(let k=0;k<3;k++){
     const ink=(sign===1?[sea,0x315b70,0x89b7a4]:[coral,honey,ruby])[k]
     box(ink,u,.95-k*.845,-.366,.67,.629,.053,.023)
   }
   box(brass,u,1.59,-.396,.53,.38,.143,.053)
   ball(honey,u,1.62,-.498,.109,.109,.079)
 }
}))
// The post box opens from the rear. A brass lip, hinges, three slots and a
// little enamel latch identify this side even at a very low camera angle.
at(9.4,-2.84,29.94,3.2,()=>{
 box(brass,0,2.175,-1.733,3.75,2.86,.159,.07)
 box(0x7e282d,0,2.175,-1.829,3.56,2.68,.106,.046)
 box(0xb03932,0,2.175,-1.892,3.17,2.27,.068,.03)
 for(let k=-1;k<2;k++)box(walnut,0,2.67+.243*k,-1.948,2.17,.116,.085,.038)
 for(let side of [-1,1]){
   box(brass,1.84*side,1.48,-1.915,.49,.71,.21,.057)
   disk(honey,1.83*side,1.48,-2.011,.132,.132,.883,10)
 }
 box(brass,0,1.793,-1.972,1.677,.25,.24,.055)
 starscrew(0,1.793,-2.108,teal,.52)
 box(honey,2.24,5.78,-.14,.51,.51,.08,0,0,0,.785)
})
// Thread crossings on the underside of the embroidery hoop.
at(-34.81,-2.65,8.95,1.61,()=>tilt(0,3,-.13,-.52,()=>{
 rim(brass,0,0,-.184,2.87,.092,0)
 for(let n=0;n<12;n++){
   let a=n*tau/12,x=1.41*cos(a),y=1.41*sin(a)-.23
   box(n%2?ruby:coral,x,y,-.204,.86,.135,.066,0,0,0,a)
   box(n%2?coral:ruby,x,y,-.215,.75,.109,.088,0,0,0,a+.72)
 }
 box(leaf,-1.32,-1.28,-.223,.247,1.63,.069,0,0,0,-.668)
 box(leaf,1.32,-1.28,-.223,.247,1.63,.069,0,0,0,.668)
 for(let j=-2;j<=2;j++)box(brass,0,.234*j,-.204,1.53-Math.abs(j)*.23,.143,.079,0,0,0,.16)
}))
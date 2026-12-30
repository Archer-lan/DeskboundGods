// Mount a relief with the painted face tilted toward the reader.
function tilt(x,y,z,a,make){
 const k=clay.parts.length,j=prints.length
 make()
 for(let n=k;n<clay.parts.length;n++)clay.parts[n].rotateX(a).translate(x,y,z)
 for(let n=j;n<prints.length;n++)prints[n].rotateX(a).translate(x,y,z)
}
const deep=0x19384a,sea=0x2d8076,coral=0xd95138
// The astronomer's clock. The case is oval in silhouette and has a working bob.
at(-20.76,-2.02,-25.28,0,()=>{
 shadeAt(0,0,0,3.46,1.97)
 for(let s of [-1,1]){
   ball(brass,2.41*s,.29,.19,.45,.33,.79)
   disk(teal,2.17*s,2.23,0,.36,.57,3.29,10)
   disk(brass,2.17*s,1.25,0,.59,.56,.28,10)
 }
 box(walnut,0,.67,0,6.93,.61,3.61,.28)
 box(brass,0,1,0,6.53,.18,3.33,.089)
 box(deep,0,2.2,-.14,4.45,2.3,1.7,.51)
 for(let side of [-1,1])box(brass,side*1.47,2.2,.83,.16,2.31,.24)
 tilt(0,5.16,-.35,-.51,()=>{
   disk(teal,0,0,-.15,3.31,3.17,1.58,36,1.5708)
   disk(brass,0,0,.76,3.14,3.3,.38,36,1.5708)
   disk(deep,0,0,.99,2.91,2.93,.21,36,1.5708)
   rim(honey,0,0,1.135,2.91,.105,0)
   imprint(0,5.72,5.72,0,0,1.13)
   for(let s of [-1,1]){
     ball(brass,3.24*s,0,.24,.52,.52,.57)
     ball(honey,3.24*s,.09,.68,.28)
   }
   disk(brass,0,3.19,.11,.32,.54,.8,12)
   ball(honey,0,3.8,.15,.51)
 })
})
function installPendulum(){
 at(-20.76,1.18,-23.79,0,()=>{
   box(brass,0,-.77,0,.22,1.7,.14)
   disk(brass,0,-1.41,0,.566,.56,.24,16,tau/4)
   disk(honey,0,-1.41,.144,.44,.44,.11,16,tau/4)
   box(ruby,0,-1.41,.22,.33,.33,.11,0,0,0,.785)
 })
 joint(30)
 // The hand revolves in the tilted dial plane, anchored at its spindle.
 at(-20.76,3.14,-25.63,0,()=>{
   tilt(0,0,0,-.51,()=>{
     box(coral,0,.88,1.17,.046,2.74,.049)
     box(honey,0,2.25,1.18,.22,.22,.052,0,0,0,.785)
     ball(honey,0,0,1.21,.161,.161,.115)
   })
 })
 joint(31)
 for(let j=0;j<4;j++){
   ball(0xffd86b,3.92,.21,-25.33,.056,.073,.056)
   joint(32+j)
 }
}
// A curved spine, two gilded leaves and a falling ribbon.
at(-3.6,-2.015,-25.25,-.083,()=>{
 shadeAt(0,0,0,4.33,2.2)
 box(walnut,0,.17,0,8.77,.29,4.67,.12)
 box(0x295862,0,.33,0,8.68,.21,4.64,.087)
 for(let side of [-1,1]){
  at(side*2.13,.51,0,0,()=>{
   box(0xcb9452,0,0,0,4.19,.34,4.4,.1)
   box(linen,0,.16,0,4.17,.21,4.28,.08)
   imprint(side<0?1:2,4.15,4.24,0,.288,0,-tau/4)
  })
 }
 disk(brass,0,.53,0,.14,.14,4.53,9,tau/4)
 box(ruby,.11,.838,.94,.38,.063,3.14)
 box(ruby,.11,.466,2.463,.38,.86,.09)
 ball(honey,.11,.091,2.48,.25,.26,.135)
})
at(3.92,-2.01,-25.33,-.32,()=>{
 shadeAt(0,0,0,1.85,1.71)
 for(let h of [.25,4.57]){
   disk(teal,0,h,0,1.73,1.81,.42,20)
   rim(brass,0,h+.16,0,1.7,.12)
   disk(cherry,0,h+.22,0,1.55,1.65,.14,20)
 }
 for(let i=0;i<4;i++){
   let a=.52+i*tau/4
   disk(brass,1.44*cos(a),2.45,1.44*sin(a),.116,.142,4.18,8)
   ball(honey,1.44*cos(a),4.89,1.44*sin(a),.214)
 }
 disk(0xf9cb72,0,3.33,0,1.16,.16,1.84,18)
 disk(0xeaa04b,0,1.16,0,.062,1.16,1.11,18)
 disk(honey,0,2.31,0,.057,.057,.34,7)
 for(let side of [-1,1])for(let half of [0,1]){
  const q=half?1:-1
  disk(0x9bded3,side*.86,2.4+q*.89,-.17,.047,.052,2.12,6,0,0,-q*side*.488)
 }
 rim(0x87c7b7,0,4.16,0,1.21,.084)
 rim(0x87c7b7,0,.68,0,1.21,.084)
 rim(brass,0,2.4,0,.31,.13)
 box(brass,0,4.905,0,1.08,.1,1.08,0,0,.785)
 box(teal,0,4.986,0,.74,.11,.74,0,0,.785)
})
// The painter's side. The end of each brush carries pigment from a different jar.
at(35.08,-2.65,-8.65,-tau/4,()=>{
 shadeAt(0,0,0,2.1,1.98)
 disk(sea,0,1.63,0,1.85,1.39,3.06,18)
 disk(linen,0,1.66,0,1.74,1.56,1.1,18)
 for(let j=0;j<8;j++)at(0,0,0,j*tau/8,()=>{
   box(j%2?teal:ruby,0,1.66,1.655,.56,.56,.149,0,0,0,.785)
   ball(honey,0,1.66,1.75,.11)
 })
 rim(brass,0,3.17,0,1.84,.151)
 disk(walnut,0,3.16,0,1.73,1.73,.04,16)
 for(let j=0;j<7;j++)at(0,0,0,j*2.4,()=>{
   const z=.08*j,h=2.09+1.52*(.5+.5*cos(j*3.7))
   const col=[blue,coral,honey,leaf,teal,0xb9607f,ruby][j]
   const start=clay.parts.length
   disk(j%2?cherry:brass,0,h*.5,0,.18,.143,h+.52,8)
   disk(0xedca88,0,h,0,.345,.24,.75,8)
   if(j%2)box(col,0,h+.79,0,.77,.93,.35,.17)
   else{ball(linen,0,h+.78,0,.364,.68,.36);ball(col,0,h+1.08,0,.34,.48,.34)}
   for(let k=start;k<clay.parts.length;k++)clay.parts[k].rotateZ(-.13-z*.71).translate(.25+j*.119,3.1,0)
 })
})
at(34.86,-2.65,6.72,-1.54,()=>{
 shadeAt(0,0,0,3.85,2.15)
 for(let s of [-1,1]){
  box(cherry,s*1.79,3.65,-.34,.36,7.72,.44,.09,-.31,0,s*.19)
  ball(brass,s*2.54,.21,.86,.33)
 }
 box(oak,0,3.32,-1.18,.41,6.76,.44,.11,.14)
 tilt(0,3.95,.01,-.36,()=>{
   box(oak,0,0,0,7.08,5.98,.48,.18)
   box(honey,0,0,.274,6.84,5.76,.16,.074)
   imprint(3,6.56,5.48,0,0,.383)
   box(oak,0,-3.04,.31,7.74,.31,1.04,.12)
   box(brass,0,2.97,.32,1.3,.54,.67,.1)
   ball(honey,0,3.04,.69,.17)
   for(let j=0;j<4;j++)ball([linen,coral,teal,honey][j],1.46+j*.48,-2.82,.67,.21,.154,.16)
 })
})
// Needlework waiting to be picked up. The brass fitting clamps the cloth.
at(-34.81,-2.65,8.95,1.61,()=>{
 shadeAt(0,0,0,3.21,2.06)
 for(let s of [-1,1])box(oak,s*1.66,1.37,-.65,.44,2.69,.42,.15,-.28)
 tilt(0,3,-.13,-.52,()=>{
   disk(linen,0,0,0,3.02,3.02,.34,32,tau/4)
   imprint(4,6,6,0,0,.2)
   rim(cherry,0,0,.05,3.07,.18,0)
   rim(honey,0,0,.153,3.07,.091,0)
   for(let s of [-1,1])box(brass,s*.28,3.29,0,.26,.68,.29,.09)
   disk(brass,0,3.47,0,.1,.1,1.31,9,0,0,tau/4)
   ball(honey,.71,3.47,0,.19)
 })
 box(oak,0,.27,0,5.62,.54,2.86,.18)
 box(brass,0,.58,0,5.71,.12,2.72,.05)
})
at(-35.14,-2.65,-7.55,1.41,()=>{
 shadeAt(0,0,0,2.65,2.09)
 disk(oak,0,.48,0,2,1.69,.79,18)
 rim(brass,0,.88,0,1.97,.13)
 ball(coral,0,1.48,0,2.06,1.39,2.02)
 for(let i=0;i<5;i++)at(0,0,0,i*tau/5,()=>{
   ball(leaf,.61,2.77,0,.83,.18,.31)
   for(let j=0;j<3;j++)ball(honey,1.56+.37*j,2.34-.38*j,.04,.105,.115,.11)
   at(0,0,0,.56,()=>{
     let n=clay.parts.length
     disk(0xffe1af,0,1.01,0,.052,.051,2.28,6)
     ball([teal,honey,blue,linen,ruby][i],0,2.17,0,.26)
     for(let k=n;k<clay.parts.length;k++)clay.parts[k].rotateZ(-.42-i*.07).translate(.67,2.49,0)
   })
 })
})
// A blue-green post box with a vaulted roof, feathered wings and raised flag.
at(9.4,-2.84,29.94,3.2,()=>{
 shadeAt(0,0,0,3.15,1.89)
 box(walnut,0,.25,0,5.42,.48,3.77,.15)
 box(brass,0,.57,0,5.24,.28,3.64,.14)
 box(0xac3931,0,2.15,0,4.82,3.41,3.36,.42)
 box(0xda4e33,0,3.61,0,4.88,2.7,3.43,1.12)
 box(walnut,0,3.69,1.74,3.77,.48,.15,.062)
 box(brass,0,4.06,1.81,4.08,.26,.39,.1)
 box(teal,0,2.03,1.74,2.85,2.22,.18,.082)
 imprint(5,2.71,2.08,0,2.03,1.85)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   clay.add(new Fn(1,11,7).scale(1.39-j*.26,.39,.44),j===2?honey:linen,s*(3.41-j*.31),3.59-j*.66,.12,0,0,s*(.68-j*.2))
  }
  ball(brass,s*2.42,2.69,.51,.39)
 }
 disk(brass,1.51,5.31,0,.11,.11,2.31,8)
 ball(honey,1.51,6.59,0,.22)
 box(teal,2.27,5.78,0,1.55,1.11,.23,.11)
 box(honey,2.24,5.78,.14,.51,.51,.08,0,0,0,.785)
})

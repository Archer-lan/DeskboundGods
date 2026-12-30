// The studio of an itinerant mapmaker. The pigment tray sits under the
// flowers. The bobbins echo the loose thread by the basket across the room.
at(35,-2.65,-1.45,-1.49,()=>{
 shadeAt(0,0,0,3.53,1.94)
 box(teal,0,.16,0,6.59,.31,3.78,.15)
 box(brass,0,.32,0,6.51,.12,3.71,.06)
 box(blue,0,.39,0,6.31,.08,3.51,.04)
 for(let [x,z,color,h]of [[-1.94,-.2,ruby,1.54],[.14,-.43,teal,2.24],[1.93,.54,0xa463af,.96]]){
   disk(walnut,x,.44,z,.97,.95,.04)
   disk(color,x,.46+h*.5,z,.89,.89,h)
   ball(color,x,h+.45,z,.89,.51,.89)
   disk(linen,x,.5+h*.49,z,.91,.91,h*.48)
   disk(brass,x,h+1,z,.57,.52,.38)
   disk(cherry,x,h+1.38,z,.43,.38,.46)
   disk(honey,x,h+1.61,z,.22,.22,.035)
   for(let s of [-1,1])rim(brass,x,.5+h*(.49+s*.24),z,.9,.036)
   at(x,.5+h*.49,z,0,()=>{
    for(let j=0;j<4;j++)at(0,0,0,tau*j/4,()=>{
      box(color,0,0,.9,.3,.3,.06,0,0,0,.785)
      ball(honey,0,0,.94,.084)
    })
   })
 }
})
for(let [x,z,h,color]of [[-36.1,-2.33,2.77,teal],[-34.04,-1.85,1.51,ruby]]){
 shadeAt(x,-2.64,z,.95,.94)
 disk(color,x,h/2-2.64,z,.81,.81,h)
 for(let i of [0,h])disk(honey,x,i-2.55,z,.98,.98,.19)
 disk(walnut,x,h-2.44,z,.32,.32,.06)
 rim(cherry,x,h-2.44,z,.75,.032)
 rim(brass,x,h-2.43,z,.41,.048)
 for(let i=0;i<10;i++)disk(color,x+.58*cos(i*tau/10),h-2.44,z+.58*sin(i*tau/10),.064,.064,.043,6)
 for(let i=1;i<6;i++)rim(color,x,h*i/6-2.54,z,.794,.061)
}
// Outgoing packets on the far cabinet, and a few sealed notes by the case.
function parcel(x,y,z,a,w,d,h,color){
 at(x,y,z,a,()=>{
  box(walnut,-.09,.035,.06,w+.14,.077,d+.14)
  box(color,0,h*.5+.08,0,w,h,d,.09)
  box(honey,0,h*.85+.08,0,w+.06,h*.08,d+.06)
  box(ruby,0,h/2+.08,0,.41,h+.042,d+.066)
  box(ruby,0,h/2+.08,0,w+.05,h+.074,.41)
  disk(ruby,0,h+.18,0,.55,.61,.16)
  rim(cherry,0,h+.265,0,.43,.038)
  for(let j=0;j<2;j++)box(honey,0,h+.28,0,.45,.05,.45,0,0,j*.785)
  disk(ruby,0,h+.32,0,.12,.12,.04)
  if(h>1)at(-w*.23,h+.083,-d*.22,-.19,()=>{
    box(linen,0,.025,0,1.14,.05,.62)
    for(let k of [-1,1])box(cherry,-.13,.06,k*.089,.51+k*.12,.022,.043)
    box(ruby,.33,.056,0,.22,.02,.29)
  })
 })
}
parcel(2.3,-2.86,29.9,-.14,5.21,3.7,2.52,teal)
parcel(2.57,-.26,29.9,.14,3.55,2.9,1.71,cherry)
parcel(18.17,-13,19.2,-.46,4.15,2.84,.24,linen)
parcel(17.53,-12.65,19.41,.17,3.8,2.74,.17,0xffce81)
// Star charts on the floor below the two instruments, under the edge of the rug.
for(let side of [-1,1]){
 c.save();c.translate(18.74*side,-21.45);c.rotate(side*.23)
 rect('#34152482',-.12,.25,6.9,4.94,.18)
 rect('#d49855',0,0,6.84,4.88,.16)
 rect('#25455a',0,0,6.53,4.55,.12)
 for(let r of [.73,1.42,2]){
  c.beginPath();c.arc(-.8,0,r,0,tau);c.lineWidth=.047;c.strokeStyle=cream;c.stroke()
  star(cream,cos(r*6)*r-.8,sin(r*6)*r,.24)
 }
 star(cream,-.8,0,.51)
 for(let i=0;i<5;i++)rect(cream,2.18,i*.47-1,.96+.48*cos(i),.087)
 c.restore()
}

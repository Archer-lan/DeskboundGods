const CarvingVisit={step:-1}
// Frustum-aware views in the same world, with the same action times as the dinner.
function keepsakeLens(aspect){
 const width=Math.max(.28,aspect)
 return xc({x:xr.x,z:xr.z-.639},.823,Math.max(2.66,3.15/width),-6,11,33)
}
function endOfTable(child,aspect){
 const w=Math.max(.28,aspect),tight=cl(1.22-w,0,.61)
 const shift=.203*tight
 return xc({x:child.x+.336-.809*shift,z:child.z+.249-.588*shift},.714-.084*tight,1.42*Math.max(1,.87/w),36,6+tight*10,50)
}
function z3(n,e,t,aspect=1.777778){
 const story=n.night,last=story.reviewLength-80,dish=tl(story),fit=w=>Math.max(1,w/Math.max(.28,aspect))
 const hand=xc(El(dish,Ls,.4),.78,3.66*fit(.816),7,38,39)
 const wall=keepsakeLens(aspect)
 const waiting=xc(El(Ls,$t,.48),.65,5.72*fit(.988),5,38,42)
 const seat=endOfTable(n.people.child,aspect)
 const from={...e,yaw:hand.yaw+qg(e.yaw-hand.yaw)}
 const f=[[0,from],[33,hand],[52,{...hand,yaw:-4,pitch:30,zoom:3.25*fit(.83)}]]
 if(story.reviewLength>=200)f.push([84,{...wall,pitch:16,yaw:7,zoom:wall.zoom*1.128}],[109,wall],[115,{...wall,yaw:-7}])
 if(story.reviewLength===300){
   const wet=story.story==='water',a=wet?n.water.cap:n.lamps[n.lamps.length-1],b=wet?Jt[1]:n.lamps[0]
   if(a&&b){
     const span=Math.hypot(a.x-b.x,a.z-b.z)
     f.push([135,xc(El(xr,a,.38),.74,9.3*fit(1.09),5,55,39)],
      [158,xc(El(a,b,.34),.45,Math.max(6,span*1.46)*fit(1.08),wet?8:23,40)],
      [201,xc(El(a,b,.68),.48,Math.max(6.2,span*1.34)*fit(1.08),wet?-15:12,30)],
      [222,xc(El(El(a,b,.64),$t,.48),.72,10.9*fit(1.09),2,53,42)])
   }
 }
 f.push([last+25,waiting],[last+70,seat],[last+80,seat])
 for(let j=1;j<f.length;j++){
  if(t>f[j][0])continue
  const shot=KI(f,j,t)
  // On a reverse approach, start turning while high and avoid a rush over the dish.
  if(j===1&&Math.abs(hand.yaw-from.yaw)>74){
    const u=Ee.clamp(t/33,0,1),a=.228
    const phase=u<a?u*u/(2*a):u>1-a?1-a-(1-u)*(1-u)/(2*a):u-a*.5
    shot.yaw=from.yaw+(hand.yaw-from.yaw)*(phase/(1-a))
  }
  shot.yaw=qg(shot.yaw)
  return shot
 }
 return seat
}

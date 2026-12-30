// A diner returning to the fields may start behind the new granary.
// Test the real light, footprint and bank along both legs. A way round a
// house cannot grant light, cross the stream or count as using a bridge.
function lightPath(n,start,goal){
 const plain=[goal],house=n.night.granary
 if(house.done<0||qn(start).x>7||!n.on||!Ui(n,goal))return plain
 const center=house.pose,wall=ki(center,1.46,1.4)
 function open(a,b){
   if(il(a,b,wall))return false
   const steps=Math.ceil(Qe(a,b)/.068)
   for(let j=1;j<=steps;j++)if(!Ui(n,Xn(a,b,j/steps)))return false
   return true
 }
 if(open(start,goal))return plain
 let best=Infinity,path=plain
 const corners=[]
 for(const x of [-1.78,1.78])for(const z of [-1.73,1.73]){
    const p=_t(center,x,z)
    if(qn(p).x<3.8&&Ui(n,p)&&!e5(n).some(b=>Fu(b,p,.24)))corners.push(p)
 }
 for(const a of corners){
   const cost=Qe(start,a)
   if(cost>=best||!open(start,a))continue
   for(const b of corners){
     const length=cost+Qe(a,b)+Qe(b,goal)
     if(length>=best||a!==b&&!open(a,b)||!open(b,goal))continue
     path=a===b?[a,goal]:[a,b,goal];best=length
   }
 }
 return path
}

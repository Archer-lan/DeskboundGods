// Timed keys in cinema.ts mark gazes, not cuts. Only come to rest on a
// reversal, or on arrival at the child's seat. Limit tangents per channel
// so the view cannot overshoot a tabletop, wall or near field of view.
function passage(keys:[number,Frame][],i:number,t:number):Frame{
 const [a,u]=keys[i-1],[b,v]=keys[i],length=b-a
 const f=Math.max(0,Math.min(1,(t-a)/length)),g=1-f
 function channel(value:(p:Frame)=>number){
   function tangent(k:number){
     if(k===0||k===keys.length-1)return 0
     const [l,x]=keys[k-1],[m,y]=keys[k],[r,z]=keys[k+1]
     const left=(value(y)-value(x))/(m-l),right=(value(z)-value(y))/(r-m)
     if(left*right<=0)return 0
     const h=(m-l)/(r-l)
     return 3/((2-h)/left+(1+h)/right)
   }
   return value(u)*g*g*(1+2*f)+value(v)*f*f*(3-2*f)+length*f*g*(g*tangent(i-1)-f*tangent(i))
 }
 return {focus:{x:channel(p=>p.focus.x),z:channel(p=>p.focus.z)},y:channel(p=>p.y),
   zoom:Math.exp(channel(p=>Math.log(p.zoom))),yaw:channel(p=>p.yaw),
   pitch:channel(p=>p.pitch),fov:channel(p=>p.fov)}
}

// The route's last point is the pick-up mark. Keep it for gameplay. While
// leaving, back the cart off the sill, turn in the space between the post
// and the lamp and finish on the tangent. One transform drives grips, sacks,
// driver, axle and shadows. Coordinates are table X/Z, not camera space.
const ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export function dock(s,p){
  const {cart:c,runtime:r}=s
  if(r.mode!=='cart'||r.hand||!['out','load','back'].includes(r.phase)||r.route.length-c.distance>3.5)return false
  const m=s.people[c.driver].motion
  if(m!=='push'&&m!=='load'&&m!=='shade')return false
  const heading=p.angle-(r.phase==='back'?Math.PI:0)
  const a=Math.cos(heading),b=Math.sin(heading)
  const d=Math.max(0,(13.5-p.x)*a+(7.9-p.z)*b)
  const retreat=.23*(1-ease(0,1.5,d))
  const f=r.phase==='back'?ease(.59,2.91,d):0
  const cross=(.275-.34*ease(.35,.585,f))*Math.sin(f*Math.PI)
  p.x-=retreat*a+cross*b
  p.z+=cross*a-retreat*b
  p.angle=heading-Math.PI*f
  return true
}

// Two planned turns. Follow the real walker between them, independent
// of the pencil yaw and the speed of the player's browser. The last
// pull-back leaves both lit stops in view, with the worker looking home.
const ease=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
export function procession(s,aspect,shot){
 const r=s.runtime,t=r.relay,bun=s.people.bun
 if(!s.bridge.foot||r.closed||t<161||t>=600||s.pending||s.night.review>=0||
    !['lit','place'].includes(bun.motion)||s.hazard.victims.some(v=>v.stage==='water'||v.stage==='climb'))return
 const {a,b}=r.route
 const bearing=Math.atan2(b.z-a.z,b.x-a.x)
 const theta=bearing*180/Math.PI
 const onDeck=ease(t,162,181)*(1-ease(t,245,278))
 const bend=ease(t,223,296)-ease(t,383,444)+ease(t,453,516)
 const wait=ease(t,242,291)-ease(t,399,419)+ease(t,467,505)
 const rest=ease(t,527,597)
 const lead=.68-.82*wait-2.91*rest
 const x=bun.x+lead*Math.cos(bearing),z=bun.z+lead*Math.sin(bearing)
 const distance=(5.57+.82*(1-ease(t,160,186))+.66*(1-onDeck)-1.24*wait+6.18*rest)*Math.max(1,1.56/aspect)
 return shot(x,z,.64+.24*onDeck+.16*wait,distance,theta-21.5-28*bend+21*rest,15.4+3*wait+5*rest)
}


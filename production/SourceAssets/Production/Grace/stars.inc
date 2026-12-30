// Four of the existing depth-tested flecks catch the light at the rim.
// They lift on the breath between the bow and the upward look.
(time,amount,centres,light)=>{
 const still=document.body.classList.contains('still')
 for(let i=1;i<=4;i++){
   const x=i===1?-.36:i===2?.36:i===3?-.235:.204
   const depth=i<=2?.01:.296
   let t=still?.43:cl(time,.08+.13*i,1.85+.135*i)
   const glint=still?.6:Math.sin(Math.PI*t)
   const lift=(i<=2?.74:.4)*t
   const w=(i<=2?.111:.076)*(.63+.5*glint)
   centres.setXYZW(i,x*(1+.52*t)+Math.sin(i+4*t)*.035,.455+lift,depth-.17*t,w)
   light.setXY(i,glint*amount*(i<=2?1.12:.88),2)
 }
}
// Inlay the gauge in the ceramic, using one merged mesh for the whole wall.
function glazeCup(paint){
  const clay=new ie()
  const honey=0xe6ad57,cream=0xffedc1
  for(const y of [.44,3.325]){
    clay.add(new tr(1.694,.024,5,56),honey,0,y,0,Math.PI/2)
  }
  for(let i=0;i<=8;i++){
    const mark=i%2===0
    clay.box(mark?0xffdc84:cream,.141,.4+i*.39,1.79,mark?.16:.11,mark?.049:.029,.058)
  }
  // A branch of wheat on either side of the measuring strip.
  for(const side of [-1,1]){
    const at=(a,y,w,h,t,c,d=.035)=>{
      const z=a*side
      clay.box(c,(1.699+d*.27)*Math.sin(z),y,(1.699+d*.27)*Math.cos(z),w,h,d,.014,0,z,t*side)
    }
    const stem=.63
    at(stem,1.91,.055,.95,.05,honey)
    for(let i=0;i<3;i++){
      at(stem-.062,1.78+.205*i,.122,.233,.72,cream)
      at(stem+.057,1.81+.205*i,.122,.233,-.72,0xffcb64)
    }
    at(stem,2.442,.131,.236,.03,honey)
    for(const offset of [-.295,.295])at(stem+offset,1.89,.102,.102,Math.PI/4,cream)
  }
  const trim=clay.mesh("cup inlay",paint(),false)
  trim.raycast=()=>{}
  return trim
}

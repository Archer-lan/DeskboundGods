// A painted panel on both sides, two clasps and a matching axle pin.
// Merge into the three existing WK06 draws. No new pick or shadow targets.
function finishCart(bed,wheel){
  const trim=new ie,hub=new ie,teal=0x166773,dark=0x193e4a,
    brass=0xe6a452,cream=0xffdd86,red=0xa94030,pi=Math.PI
  for (let side of [-1,1]){
    const layer=(color,x,y,z,w,h,d,a=0)=>trim.box(color,x,y,z*side,w,h,d,0,0,0,a)
    const stud=(color,x,y,z,r)=>trim.cylinder(color,x,y,side*z,r,r,.012,10,pi/2)
    layer(dark,.45,.368,.264,.788,.167,.018)
    layer(teal,.45,.37,.274,.777,.133,.009)
    for(let y of [.302,.434])layer(brass,.45,y,.279,.776,.008,.009)
    for(let sign of [-1,1]){
      const x=.45+.37*sign
      layer(0x813331,x,.373,.281,.044,.231,.019)
      for(let y of [.294,.451])stud(brass,x,y,.293,.013)
      // The barley on the livery points towards the little red seal.
      layer(brass,.45+sign*.222,.369,.28,.197,.008,.007)
      for(let j=0;j<3;j++) for(let up of [-1,1])
        layer(j===0?cream:brass,.45+sign*(.143+.051*j),.369+up*.017,.281,.049,.016,.008,up*sign*.58)
      layer(cream,.45+sign*.301,.369,.282,.031,.031,.009,pi*.25)
    }
    stud(dark,.45,.393,.281,.087)
    stud(brass,.45,.393,.29,.078)
    stud(red,.45,.393,.297,.068)
    const coin=new Jn(.059,.059,.009,10)
    const vertices=coin.attributes.position
    for(let j=0;j<vertices.count;j++){
      const x=vertices.getX(j),z=vertices.getZ(j)
      if(Math.cos(5*Math.atan2(x,z))<0)vertices.setXYZ(j,x*.44,vertices.getY(j),z*.44)
    }
    coin.computeVertexNormals()
    trim.add(coin,cream,.45,.393,side*.306,-pi*.5)
    // Slim leather ferrules sit just in front of the fingertips.
    for(let x of [-.337,-.296]){
      trim.cylinder(brass,x,.428,side*.185,.034,.034,.013,10,0,0,pi*.5-.101)
    }
    hub.cylinder(teal,0,0,side*.042,.04,.04,.012,12,pi/2)
    hub.cylinder(cream,0,0,side*.053,.023,.023,.015,8,pi/2)
    for(let n=0;n<4;n++){
      const a=n*pi/2
      hub.cylinder(brass,Math.cos(a)*.147,Math.sin(a)*.147,side*.036,.01,.01,.009,8,pi/2)
    }
  }
  const batch=(shape,additions)=>{
    const geometry=additions.mesh('trim',ln).geometry
    const result=_a([shape,geometry])
    shape.dispose();geometry.dispose()
    return result
  }
  return [batch(bed,trim),batch(wheel,hub)]
}
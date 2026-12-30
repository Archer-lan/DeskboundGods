// Each charm is baked to vertex colours. The plate and all of its charms
// retain the original material, picking surface and replay highlights.
function claySeed(){
  const k=new ie
  k.ball(0xb86c29,0,.132,0,.177,.099,.164)
  k.ball(0xf0ac44,.014,.164,0,.168,.12,.158)
  k.add(new Fn(1,12,7).scale(.106,.054,.043),0xffd987,-.024,.218,.105,-.38,0,-.36)
  k.cylinder(0x528239,.008,.322,-.008,.021,.032,.173,9,0,0,-.12)
  function leaf(sign,length,sag,lift,c){
    const shape=new Fn(1,16,10),a=shape.attributes.position
    for(let i=0;i<a.count;i++){
      const q=(a.getX(i)+1)*.5,arch=4*q*(1-q)
      a.setXYZ(i,sign*length*q,lift*q+sag*arch+a.getY(i)*.043+sign*a.getZ(i)*.047,
        sign*a.getZ(i)*.147*(1.21-.6*q)-sign*.034*q)
    }
    shape.computeVertexNormals()
    k.add(shape,c,0,.381,-.014)
    for(let j=0;j<4;j++){
      const q=(j+.5)*.213,dy=lift+4*sag*(1-2*q)
      k.box(0xd0dc79,sign*length*q,.428+lift*q+sag*4*q*(1-q),.015-sign*.034*q,
        Math.hypot(length,dy)*.237,.016,.016,.007,0,0,Math.atan2(dy,sign*length))
    }
  }
  leaf(-1,.325,.076,.118,0x87b72a)
  leaf(1,.266,.058,.216,0x5fa437)
  k.ball(0xaff3e8,-.213,.565,.053,.037)
  k.ball(0xfffdfa,-.225,.583,.076,.012)
  k.ball(0xc18844,-.211,.083,.093,.056,.042,.046)
  k.ball(0xe6ad5d,.194,.077,.132,.038,.024,.026)
  return k
}
function wagonToken(mat){
  // Leave the WK06 rolling wheel as the visible wooden core. The trim
  // sits over its actual front and back faces, within the existing radius.
  const wheel=wl(),k=new ie
  for(const side of [-1,1]){
    k.ring(0xe3a856,0,0,side*.033,.143,.0048,0)
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      k.ball(0xffda7a,Math.cos(a)*.143,Math.sin(a)*.143,side*.037,.006,.006,.0045)
    }
    k.cylinder(0x256762,0,0,side*.041,.0365,.0365,.007,18,Math.PI/2)
    k.ring(0xf2b854,0,0,side*.046,.0345,.0042,0)
    k.cylinder(0xffd671,0,0,side*.047,.018,.018,.011,6,Math.PI/2)
  }
  const trim=k.mesh("Hub and pins",mat,false)
  trim.raycast=()=>{}
  wheel.add(trim)
  return wheel
}
function dressTokens(mat,bowl,sack,door,lamp){
  function details(owner,name,make){
    const k=new ie
    make(k)
    const ornament=k.mesh(name,mat,false)
    ornament.raycast=()=>{}
    owner.add(ornament)
  }
  details(bowl,"Enamel rim",k=>{
    k.ring(0x20778a,0,.14,0,.29,.014)
    k.ring(0x429995,0,.042,0,.219,.009)
    k.ring(0x458693,0,-.136,0,.119,.016)
    for(let i=0;i<15;i++){
      const a=i*Math.PI*2/15
      k.ball(0xdb9946,Math.sin(a)*.253,.11,Math.cos(a)*.253,.012)
    }
  })
  details(sack,"Strands of straw",k=>{
    for(const side of [-1,1]){
      k.add(new Fn(1,9,6).scale(.108,.038,.035),0xe8af56,side*.08,.464,.106,0,0,side*.5)
      k.add(new Fn(1,9,6).scale(.096,.028,.022),0xffcf77,side*.062,.391,.124,0,0,-side*.86)
    }
    k.ball(0xa06038,0,.451,.137,.042)
  })
  details(door,"Gilt hinges",k=>{
    for(const side of [-1,1]){
      k.cylinder(0xffcf79,.325*side,.631,.084,.031,.031,.03,8,Math.PI/2)
      k.box(0x35665f,.325*side,.061,0,.157,.105,.175,.018)
      k.cylinder(0xffdb93,.322*side,.226+.322*.25*side,.231,.022,.023,.017,8,Math.PI/2)
    }
  })
  // WK09 has a square glass face with its own arched handle.
  // Put a pierced crescent on the glass, leaving the sculpted bail clear.
  details(lamp,"Moon on unlit glass",k=>{
    const moon=new sn
    moon.moveTo(.018,.058)
    moon.bezierCurveTo(-.062,.08,-.088,-.038,-.008,-.054)
    moon.bezierCurveTo(.014,-.059,.038,-.048,.052,-.026)
    moon.bezierCurveTo(-.023,-.063,-.054,.035,.018,.058)
    k.add(new qi(moon,{depth:.003,bevelEnabled:false,curveSegments:10}),0xf4be64,0,.182,.158)
    for(const [x,y,r] of [[.045,.211,.014],[.010,.190,.009],[.079,.16,.006]]){
      k.cylinder(0xffdb86,x,y,.162,r*.47,r,.004,5,Math.PI/2)
    }
    for(const sign of [-1,1]){
      k.box(0xbc813d,sign*.116,.184,.15,.009,.164,.009,.003)
      for(const y of [.116,.254])k.ball(0xf6c86b,sign*.116,y,.157,.009)
    }
  })
}

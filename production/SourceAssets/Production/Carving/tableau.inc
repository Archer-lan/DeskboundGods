// Both sides of the carving use the same tiny hand, star and blue plate.
// Coordinates are local to the easel. The coloured pieces have actual thickness.
function I_(scene,paint){
 const mount=new st()
 nt(mount,{x:xr.x,z:xr.z-.475},.827)
 mount.scale.set(.9,.82,1)
 const chestnut=0x7a3728,maple=0xb66637,brass=0xf3ad48,pale=0xffedaf,ivory=0xfff6d6,ink=0x192842
 const jade=0x26747b,teal=0x12505a,red=0xcb412b,blue=0x215f90,light=0x95e9d4
 const base=new ie()
 base.box(chestnut,0,-.603,-.032,1.20,.175,.27,.051)
 base.box(maple,0,-.65,-.013,1.31,.079,.31,.031)
 base.box(brass,0,-.596,.112,1.166,.021,.014)
 base.box(chestnut,0,0,0,1.678,1.066,.195,.073)
 base.box(maple,0,0,.058,1.646,1.035,.123,.054)
 base.box(brass,0,0,.106,1.566,.965,.05,.024)
 base.box(0x462733,0,0,.115,1.538,.933,.044,.021)
 const frame=base.mesh('walnut frame and brass rim',paint())
 mount.add(frame);scene.add(mount)
 // Thin bevelled cutouts, packed together by colour with the existing clay shader.
 const relief=wet=>{
  const layers=new ie(),motif=new ie()
  let d=layers
  const sq=(x,y,w,h,z,c,angle=0,r=.004)=>d.box(c,x,y,z,w,h,.012,r,0,0,angle)
  function carve(c,z,p,b=.003,a=.007){
   let profile=new sn(p.map(([x,y])=>new ue(x,y)))
   const geo=new qi(profile,{depth:a,steps:1,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:3})
   d.add(geo,c,0,0,z)
  }
  const rad=(n,pt)=>Array.from({length:n},(_,i)=>pt(i*2*Math.PI/n,i))
  const oval=(x,y,w,h,z,c,angle=0,n=12,b=.002)=>carve(c,z,rad(n,t=>[x+w*Math.cos(t)*Math.cos(angle)-h*Math.sin(t)*Math.sin(angle),y+w*Math.cos(t)*Math.sin(angle)+h*Math.sin(t)*Math.cos(angle)]),b)
  const star=(x,y,r,z,c,n=4,a=.021)=>carve(c,z,rad(n*2,(t,i)=>[x+r*(i%2?.36:1)*Math.sin(t+a),y+r*(i%2?.36:1)*Math.cos(t+a)]),.001)
  const reed=(x,y,a,r,c,z=.174)=>carve(c,z,[[0,0],[-.21,.42],[-.17,.7],[0,1],[.18,.65],[.19,.4]].map(([u,v])=>[x+r*(u*Math.cos(a)+v*Math.sin(a)),y+r*(v*Math.cos(a)-u*Math.sin(a))]),.002)
  const ground=(c,z,ends)=>carve(c,z,[[-.72,-.407],[.72,-.407],[.72,ends.at(-1)],...ends.map((h,j)=>[-.72+1.44*j/(ends.length-1),h]).reverse().slice(1)],.002)
  sq(0,0,1.49,.89,.141,wet?0x194650:0x172445,0,.005)
  ground(wet?0x216773:0x38406b,.148,[-.067,-.032,-.096,-.12,-.07,-.01,.025,-.031,-.064,-.042,.048,.016])
  ground(wet?0x3f9071:0x25576a,.157,[-.19,-.14,-.153,-.117,-.142,-.234,-.09,-.046,-.094,-.025])
  ground(wet?0x215755:0x14354b,.166,[-.248,-.245,-.222,-.24,-.209,-.235,-.205,-.175,-.16])
  for(const x of [-.763,.763])for(const y of [-.454,.454]){
   oval(x,y,.047,.047,.142,chestnut)
   star(x,y,.038,.157,brass,4,0)
  }
  for(const [x,y,r] of [[-.644,.182,.024],[-.581,.33,.013],[-.297,.279,.025],[-.203,.356,.015],[.14,.331,.026],[.385,.295,.017],[.632,.146,.022],[.683,.261,.011],[.093,.075,.014],[-.206,.058,.012]]){
   star(x,y,r,.151,ivory)
  }
  // The chapter's rising sun and the blue plate above the palm.
  oval(-.449,.252,.071,.071,.155,brass,0,21)
  sq(-.45,.199,.239,.016,.172,ivory)
  sq(-.449,.174,.16,.009,.174,brass,0,0)
  for(let j=-2;j<=2;j++){
   const a=j*.477
   sq(-.449+.108*Math.sin(a),.252+.108*Math.cos(a),.009,.032,.167,pale,-a,0)
  }
  // Five rounded digits. The thumb is on the right and separated by a notch.
  const gold=0xe5944b
  sq(-.449,-.233,.144,.127,.19,gold,0,.005)
  for(let j=0;j<4;j++){
    let a=[.28,.10,-.075,-.224][j],x=-.564+j*.060,y=[-.06,-.028,-.016,-.045][j]
    const len=.144+y
    const u=x-.5*len*Math.sin(a),v=y-.5*len*Math.cos(a)
    sq(u,v,.046,len+.027,.195,0xffc36d,a)
    oval(x,y+.009,.023,.026,.19,0xffc36d,a)
  }
  oval(-.303,-.135,.042,.092,.192,0xffc36d,-.91,16)
  oval(-.468,-.149,.121,.106,.201,0xffbb63,0,24)
  sq(-.45,-.325,.16,.147,.205,red)
  sq(-.45,-.263,.184,.047,.216,brass)
  sq(-.45,-.25,.187,.016,.228,pale)
  star(-.45,-.332,.044,.219,ivory)
  oval(-.461,.069,.178,.046,.175,ivory,0,24)
  oval(-.461,.069,.163,.033,.187,blue,0,24)
  oval(-.461,.069,.131,.022,.199,ivory,0,22)
  // Leaves curling in from the cut edges.
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)reed(.645*side,-.394,(j-1)*.65*side,[.106,.161,.09][j],j===1?0x7fac5b:0x62a681,.185+j*.009)
    oval(.633*side,-.345,.017,.017,.218,brass,0,9)
  }
  for(let j=0;j<7;j++){
   const u=j/6,x=-.263+u*.455,y=-.053+.067*Math.sin(u*Math.PI)-u*.125
   oval(x,y,.011,.011,.188,pale,0,8,.001)
  }
  if(wet){
   // The striped cup tips toward the field. Keep its handle hollow.
   const X=(u,v)=>[-.048+.854*u+.52*v,.205-.52*u+.854*v]
   let [x,y]=X(-.133,.0)
   d.add(new tr(.055,.015,5,18),ivory,x,y,.173)
   carve(ivory,.167,[X(-.121,.099),X(.121,.099),X(.09,-.107),X(-.09,-.107)],.006)
   for(const v of [.044,-.056]){
    const u=.105+.14*v
    carve(0x318cb1,.181,[X(-u,v+.021),X(u,v+.021),X(u,v-.021),X(-u,v-.021)],.002)
   }
   ;[x,y]=X(0,.09)
   oval(x,y,.124,.035,.189,ivory,-.547,20)
   oval(x,y,.102,.022,.202,0x3fc6cf,-.547,18)
   carve(0x50d8d2,.211,[X(.08,.097),[.117,.227],[.159,.193],[.166,.127],[.148,.155],[.116,.188],X(.09,.08)])
   for(let j=0;j<3;j++){
    sq(.315,-.303-j*.036,.463-j*.078,.017,.186,0x97c794,-.09)
   }
   for(const [x,y,angle] of [[.328,.036,.23],[.446,.113,-.05],[.57,.026,-.25]]){
    sq(x,-.119+y*.5,.014,.24+y,.185,0xbed55f,angle,0)
    for(const side of [-1,1])reed(x,-.207,side*.63,.132,side===1?0x81b649:0x98cc65,.192)
   }
  }else{
   // Shade, stem and the lamp's three smaller descendants.
   sq(-.078,.317,.027,.178,.161,brass)
   carve(0x9bd0be,.17,[[-.145,.306],[-.012,.306],[.087,.155],[-.238,.155]],.005)
   sq(-.077,.155,.345,.037,.189,brass)
   sq(-.078,.309,.148,.021,.186,0xe7803d)
   carve(0xae6640,.176,[[-.244,-.402],[.198,-.402],[.341,-.329],[.424,-.211],[.532,-.167],[.491,-.161],[.362,-.195],[.228,-.292]])
   for(const side of [-1,1]){
    const t=side*.04
    carve(0xf3bc62,.188,[[-.024+2*t,-.402],[.01+2*t,-.402],[.314+t,-.288],[.422+.35*t,-.203],[.499,-.173],[.408+.35*t,-.199],[.291+t,-.281]],.001)
   }
   for(let j=0;j<3;j++){
    const x=.224+j*.15,y=-.014+j*.058
    sq(x,y-.134,.021,.148,.187,brass)
    sq(x,y-.212,.077,.025,.198,maple)
    carve(red,.183,[[x-.083,y+.037],[x,y+.126],[x+.083,y+.037]],.004)
    sq(x,y+.03,.156,.019,.203,brass)
    oval(x,y+.124,.014,.018,.196,brass)
   }
  }
  d=motif
  star(-.464,-.143,.051,.218,0xfff5ac,5,.05)
  star(-.206,.112,.033,.221,pale)
  star(.261,.21,.044,.181,brass)
  if(wet){
   for(const [x,y,k] of [[.163,.059,.85],[.165,-.082,1.16],[.221,-.147,.55]]){
    carve(0x29bada,.197,[[0,.062],[.024,.019],[.032,-.004],[.023,-.023],[0,-.032],[-.022,-.023],[-.031,-.002],[-.023,.021]].map(([a,b])=>[x+k*a,y+k*b]))
    oval(x-.009,y-.002,.006,.013,.211,ivory,-.37,9)
   }
   for(const [x,y,angle] of [[.31,.036,.23],[.451,.113,-.05],[.589,.026,-.25]]){
    for(let j=-1;j<=1;j+=2)for(let m=0;m<3;m++)oval(x+.019*j+angle*(1-m)*.042,y-.049+m*.049,.019,.033,.21, m===0?0xf0a633:0xffcd4b,angle-j*.61)
    reed(x-angle*.062,y+.042,-angle,.084,0xffec83,.212)
   }
  }else{
   oval(-.078,.105,.052,.044,.191,0xffdb75,0,18)
   for(let j=-1;j<=1;j++)sq(-.078+.081*j,.026+.02*Math.abs(j),.012,.043,.192,brass,j*.56,0)
   for(let j=0;j<3;j++){
    const x=.224+j*.15,y=-.014+j*.058
    oval(x,y-.018,.053,.051,.193,0xffac3c,0,16)
    oval(x,y-.012,.035,.044,.204,pale,0,15)
   }
  }
  const face=layers.mesh(wet?'cup to wheat':'shade to three lamps',paint(),false)
  const enamel=motif.mesh('carved enamel highlights',paint(),false)
  const attr=enamel.geometry.attributes.color,rest=attr.array.slice(),position=enamel.geometry.attributes.position.array
  let previous=-2
  const trace=t=>{
   if(t===previous)return
   previous=t
   for(let i=0;i<rest.length;i+=3){
    let k=1.14
    if(t>=0){
     const u=Math.max(0,1-Math.abs(position[i]-(1.68*t-.795))/.262)
     k+=u*u*2.24
    }
    attr.array[i]=rest[i]*k;attr.array[i+1]=rest[i+1]*k;attr.array[i+2]=rest[i+2]*k
   }
   attr.needsUpdate=true
  }
  return {parts:[face,enamel],trace}
 }
 const sides=new Map()
 let which,anticipating=false
 // Leave shape construction out of the serving frame when the browser has idle time.
 // This is only a cache. The tray ledger chooses the relief after the seventh portion.
 const warm=state=>{
  if(anticipating||state.night.invited<0||!globalThis.requestIdleCallback)return
  const id=state.runtime.farm.learned?'water':'lamp'
  if(sides.has(id))return
  anticipating=true
  requestIdleCallback(deadline=>{
   anticipating=false
   if(!sides.has(id)&&deadline.timeRemaining()>10)sides.set(id,relief(id==='water'))
  })
 }
 return state=>{
  const {story,review}=state.night
  mount.visible=!!story
  if(!story){warm(state);return}
  if(which!==story){
   if(which)mount.remove(...sides.get(which).parts)
   if(!sides.has(story))sides.set(story,relief(story==='water'))
   mount.add(...sides.get(story).parts)
   which=story
  }
  const phase=review>=70&&review<=119?(review-70)/49:CarvingVisit.step
  sides.get(story).trace(document.body.classList.contains('still')?-1:phase)
 }
}


// The weather vane lives in the village scene. This group has no pick name,
// and the optional ornament never enters the inventory or the simulation.
const gust={current:null,spin:-1}
function makeVanes(scene,material){
 const parts={},swivel=new st,base=new st
 const brass=0xe09a39,light=0xffdf80,blue=0x185860,navy=0x223957,red=0xb24025,ivory=0xfff2bd
 function profile(b,color,pts,z,d=.042){
   const s=new sn(pts.map(([x,y])=>new ue(x,y)))
   b.add(new qi(s,{depth:d,bevelEnabled:true,bevelSize:.009,bevelThickness:.008,bevelSegments:2}),color,0,0,z-d/2)
 }
 function star(b,c,x,y,r,z){
   profile(b,c,Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,g=r*(i%2?.48:1);return [x+g*Math.sin(a),y+g*Math.cos(a)]}),z,.03)
 }
 function ball(b,c,x,y,z,w,h,d,angle=0){
   b.add(new Fn(1,18,12).scale(w,h,d),c,x,y,z,0,0,angle)
 }
 const pole=new ie,arrow=new ie
 pole.cylinder(blue,0,.06,0,.113,.174,.12,20)
 pole.cylinder(brass,0,.125,0,.126,.125,.043,20)
 pole.cylinder(navy,0,.28,0,.04,.065,.30,16)
 pole.cylinder(light,0,.295,0,.059,.06,.036,16)
 pole.ball(brass,0,.41,0,.091)
 arrow.cylinder(brass,0,0,0,.031,.031,1.19,14,0,0,Math.PI/2)
 profile(arrow,light,[[.46,-.1],[.74,0],[.46,.113],[.51,0]],0,.07)
 for(let i=0;i<3;i++){
   const x=-.66+i*.095
   profile(arrow,i===1?ivory:red,[[x-.06,-.10],[x+.028,0],[x-.06,.10],[x+.015,.1],[x+.1,0],[x+.015,-.1]],0)
 }
 arrow.ball(light,0,.018,0,.067,.078,.078)
 const mounts={port:pole.mesh('Turned weather vane socket',material()),pivot:arrow.mesh('Feathered brass arrow',material())}
 // Fit the existing Tripo crest with a collar, clear of the wheat sheaf.
 const socket=new ie
 socket.cylinder(navy,0,-.13,0,.113,.143,.3,18)
 socket.cylinder(brass,0,-.036,0,.142,.142,.028,18)
 const collar=socket.mesh("Roof collar",material())
 base.add(mounts.port,swivel,collar);swivel.position.y=.475;swivel.add(mounts.pivot);scene.add(base)
 for(const design of ['bird','boat','moon']){
  const b=new ie
  if(design==='bird'){
    for(const x of [-.065,.056])b.cylinder(brass,x,.092,0,.018,.017,.16,10)
    ball(b,0x216d77,-.285,.255,0,.243,.085,.069,-.37)
    ball(b,0x4ab4a2,-.27,.31,0,.19,.058,.073,-.68)
    ball(b,0x26878d,-.016,.256,0,.273,.188,.168,.15)
    ball(b,0xffd78b,.094,.228,0,.162,.142,.154,.27)
    ball(b,0x238186,.164,.425,0,.16,.162,.154)
    ball(b,0x3ea69c,.085,.556,0,.093,.035,.028,-.52)
    profile(b,0xe98024,[[.294,.38],[.441,.421],[.29,.46]],0,.108)
    for(const side of [-1,1]){
     ball(b,ivory,.22,.46,side*.128,.049,.056,.018)
     ball(b,0x251e26,.23,.46,side*.141,.032,.04,.016)
     ball(b,0xfffeee,.24,.476,side*.156,.011,.013,.004)
     ball(b,0xed8650,.145,.394,side*.149,.043,.025,.009)
     ball(b,blue,-.11,.26,side*.151,.189,.087,.057,.33)
     for(let i=0;i<3;i++)ball(b,light,-.185+.064*i,.244+.018*i,side*.202,.029,.013,.01,.68)
    }
  }else if(design==='boat'){
    profile(b,0xad4028,[[-.405,.206],[-.273,.042],[.219,.042],[.419,.22]],0,.182)
    b.box(light,0,.214,0,.84,.041,.215,.016)
    for(const side of [-1,1])for(const x of [-.19,-.045,.1,.245])b.ball(0xffde75,x,.135,side*.093,.03,.03,.016)
    b.cylinder(brass,-.07,.475,0,.022,.026,.56,14)
    profile(b,ivory,[[-.305,.253],[-.108,.65],[-.108,.253]],0)
    profile(b,0x258e8b,[[-.02,.253],[-.02,.661],[.31,.253]],0)
    profile(b,red,[[-.09,.625],[-.09,.77],[-.325,.704]],0)
    for(const side of [-1,1])star(b,light,.086,.367,.071,side*.032)
  }else{
    const curve=[]
    for(let j=0;j<=34;j++){const a=(57+j*246/34)*Math.PI/180;curve.push([-.023+.33*Math.cos(a),.376+.33*Math.sin(a)])}
    for(let j=0;j<=31;j++){const a=(-90-j*180/31)*Math.PI/180;curve.push([.16+.265*Math.cos(a),.376+.275*Math.sin(a)])}
    profile(b,0xf1af38,curve,0,.116)
    for(const side of [-1,1]){
     ball(b,red,-.222,.338,side*.063,.039,.025,.01)
     ball(b,navy,-.21,.421,side*.066,.016,.032,.008)
    }
    b.cylinder(brass,.151,.572,0,.008,.008,.178,8)
    star(b,0xffde74,.15,.387,.145,0)
    for(const side of [-1,1])b.ball(0xfffbd4,.15,.397,side*.032,.043,.043,.025)
    star(b,0x4bbbbb,.351,.189,.063,0)
  }
  parts[design]=b.mesh(design+' · rooftop',material());swivel.add(parts[design])
 }
 base.visible=false
 return function update(n,ui,key){
   const site=n.night[key],preview=gust.current?.state.night[key]===site&&gust.current.key===key
   const pick=preview?gust.current.art:site.vane
   base.visible=!!Object.hasOwn(parts,pick)
   if(!base.visible)return
   const t=ui.time*20,still=document.body.classList.contains("still")||matchMedia("(prefers-reduced-motion: reduce)").matches
   const roof=preview?gust.current.roof:site.progress>=1700||site.done>=0
   const travel=roof?still||preview||site.vaneRoof?1:Ee.smoothstep(Math.min(t-site.vaneAt,site.progress-1700),0,38):0
   const arc=travel*(1-travel)*4
   const pos=site.pose,at={x:-1.23+(pos.x+1.23)*travel,z:.94+(pos.z+.67-.94)*travel}
   collar.visible=travel>.86;collar.scale.y=Math.max(.012,(travel-.86)/.14)
   nt(base,at,.419+2.16*travel+1.42*arc)
   base.scale.setScalar(1.08-.1*travel)
   let breeze=0
   if(!still){
    const span=(t-gust.spin)/20
    if(preview&&gust.spin>=0&&span>=0&&span<1.84)breeze=2*Math.PI*(1-Math.pow(1-span/1.84,3))
    else if(!preview)breeze=Math.sin(t*.022)*.32+Math.sin(t*.066)*.046
   }
   swivel.rotation.y=(preview?.03:-.2)+breeze
   for(const [id,obj] of Object.entries(parts)){
      obj.visible=id===pick
      if(obj.visible)obj.material.emissive.setHex(n.on?0x080400:0x472611)
   }
 }
}

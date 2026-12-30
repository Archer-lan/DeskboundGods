// Coordinates are Three world coordinates, in desk units. Canvas +Y points towards the railway.
function a4(scene,day){
 const ink=document.createElement('canvas'), size=ink.width=ink.height=2048
 let c=ink.getContext('2d',{alpha:false})
 const px=size/96, tau=Math.PI*2,cos=Math.cos,sin=Math.sin
 let seed=1039
 const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 c.setTransform(px,0,0,px,size/2,size/2)
 function rect(color,x,y,w,h,r=0,stroke=0){
  c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r)
  if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 }
 function oval(color,x,y,w,h,r=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fill()
 }
 function star(color,x,y,r,b=0){
  c.beginPath()
  for(let i=0;i<8;i++){
   let a=i*tau/8+b,k=i%2?r*.31:r
   c.lineTo(x+k*cos(a),y+k*sin(a))
  }
  c.fillStyle=color;c.fill()
 }
 function shadow(x,y,w,h,x0=.55){
  c.save();c.translate(x,y);c.scale(w,h)
  const a=c.createRadialGradient(0,0,0,0,0,1)
  a.addColorStop(0,'#1b0e14');a.addColorStop(.55,'#210d15b8');a.addColorStop(1,'#1f0d1900')
  c.globalAlpha=x0;rect(a,0,0,2,2);c.restore()
 }
 // Alternating planks, worn edges, pegs and streaks.
 rect('#42252a',0,0,98,98)
 for(let i=-16;i<=16;i++){
  for(let j=-3;j<4;j++){
   let u=j*22+i%3*7,z=i*3.2
   rect(['#ac704c','#98573c','#97583e','#a06248','#b47852'][rnd()*5|0],u,z,21.94,3.135,.05)
   rect('#ffc88f57',u,z-1.49,21.8,.065)
   for(let a=0;a<23;a++)oval(a%2?'#56252929':'#ecac6d2e',u-6+rnd()*12,z-1.51+3*rnd(),.45+rnd()*4,.02+rnd()*.044,rnd()*.028-.014)
   for(let v of [-1,1])oval('#4f303062',u-10.63,z+v, .084,.084)
  }
 }
 // Wool rug, with a double stitched border, woven medals and tassels.
 const cream='#e7ba76',rust='#a64637',turq='#2c6262',shade='#173a46'
 rect('#51232588',-.22,.19,49.8,36.3,2.6)
 for(let side of [-1,1]){
  for(let i=-73;i<=73;i++){
   rect(i%4?'#c59764':'#e2b071',side*25,i*.205,1.7+rnd()*.56,.154,.06)
  }
 }
 for(let [d,color] of [[0,'#773c36'],[.13,cream],[.22,shade],[.53,'#c28254'],[.6,rust],[.98,'#c78a50'],[1.1,shade],[1.26,turq],[2.87,cream],[3.03,shade],[3.22,'#456f68'],[3.44,turq]])
  rect(color,0,0,49.4-2*d,36-2*d,Math.max(.3,2.7-d*.6))
 for(let a=0;a<4;a++){
  c.save();c.rotate(tau*a/4)
  let y=a%2?22.63:15.93,n=a%2?8:11
  for(let i=-n;i<=n;i++){
   let x=i*1.94
   if(i%2===0){
    star('#d7894a',x,y,.69,Math.PI/4);star('#ffe1a4',x,y,.59)
    oval(rust,x,y,.13,.13)
   }else{
    oval('#b9c384',x-.28,y,.39,.149,.64)
    oval('#8eae79',x+.28,y,.39,.149,-.64)
    oval('#efae62',x,y-.27,.12,.12)
   }
  }
  for(let x=-n*2;x<=n*2;x+=.38)rect('#ffe2ad99',x,y+1.3,.19,.062)
  c.restore()
 }
 for(let x of [-22.28,22.28])for(let z of [-15.62,15.62]){
  oval(shade,x,z,1.28,1.28);oval(cream,x,z,1.11,1.11);oval(rust,x,z,1,1)
  star('#e7b06d',x,z,.88,Math.PI/4);star('#ffe2ac',x,z,.88)
 }
 // Textile nap.
 for(let i=0;i<640;i++)rect(i%2?'#231d3421':'#ecdfba17',0,i*.05-16,46,.021)
 for(let i=0;i<174;i++){
  let x=(rnd()-.5)*41,y=(rnd()-.5)*28
  star('#acd0a73c',x,y,.09+rnd()*.22)
 }
 // Desk occlusion, cast towards the left. The furniture casts its own contact shapes below.
 for(let i=0;i<13;i++)rect('#210e1c16',-1.72,1.7,38+i*.64,25+i*.57,2+i*.26)
 rect('#180e1b80',0,0,36.7,24.7,1.6)
 for(let x of [-17.2,17.2])for(let z of [-11.3,11.3])shadow(x,z,3,2.2,.94)
 const patch=(name,source,vertex,fragment)=>{
  const mat=new Mn({uniforms:{day,walls:{value:walls},room:{value:qC()},floorMap:{value:source}},vertexShader:vertex,fragmentShader:fragment,depthWrite:false,depthTest:true,side:kr})
  const mesh=new et(new $n(2,2),mat)
  mesh.frustumCulled=false;mesh.renderOrder=9000;mesh.name=name;mesh.raycast=()=>{}
  scene.background?.dispose();scene.background=null;scene.add(mesh)
 }

 // All solid scenery goes in a single unpickable, non-shadow-casting draw.
 const clay=new ie(),box=clay.box.bind(clay),ball=clay.ball.bind(clay),disk=clay.cylinder.bind(clay),rim=clay.ring.bind(clay)
 const oak=0x774032,walnut=0x4f2930,cherry=0xb96c3f,brass=0xd59a47,honey=0xf3c679,teal=0x256361,ruby=0xbd4335,linen=0xffdfae,leaf=0x60914d,blue=0x365677
 const palette=[ruby,teal,brass,0x853442,blue,0x899955,0xb6613b,0x476271]
 function at(x,y,z,a,draw){
   const from=clay.parts.length
   draw()
   for(let i=from;i<clay.parts.length;i++){
    const part=clay.parts[i]
    if(a)part.rotateY(a)
    part.translate(x,y,z)
   }
 }
 function post(x,z,h,r){
   disk(oak,x,h*.49,z,.77*r,.98*r,h,10)
   for(let y of [.12,.71,.94]){
    disk(y===.71?brass:cherry,x,h*y,z,1.2*r,1.2*r,r*.64,12)
    if(y<.2)ball(walnut,x,r,z,1.13*r,r,1.13*r)
   }
 }
 // Turned legs and a deep apron under the original desktop.
 at(0,-13,0,0,()=>{
  for(let s of [-1,1]){
   box(oak,s*17.3,10.07,0,1,2.7,23.4,.21)
   box(oak,0,10.07,s*11.28,35,2.7,1,.21)
   box(cherry,0,8.86,s*11.28,35,.25,1.18)
   for(let v of [-1,1])post(s*17.2,v*11.3,11.48,.85)
  }
 })
 // Faded velvet chair, brass studs and gold piping.
 shadow(-4,18.3,8,6)
 at(-3.7,-13,17.25,-.13,()=>{
  for(let x of [-4.35,4.35]){
   post(x,-3,6,.44);post(x,3.12,12.2,.47)
   ball(brass,x,12.53,3.12,.59)
   ball(honey,x,12.93,3.12,.27)
  }
  box(walnut,0,5.59,0,10.34,.97,8.55,.43)
  box(brass,0,5.89,0,10.34,.17,8.55,.082)
  box(0x993434,0,6.4,-.25,9.62,1.25,7.32,.6)
  box(ruby,0,6.48,-.22,9.48,1.2,7.1,.58)
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)ball(0xd78750,i*1.78,7.07,j*1.8-.38,.145,.11,.145)
  box(oak,0,9.97,3.37,8.52,4.51,.83,.4)
  box(0xa43838,0,9.95,2.99,7.92,4.1,.66,.31)
  box(0xb97043,0,12.13,3.3,8.5,.43,1.08,.2)
  for(let x of [-3,3])for(let y of [8.8,11.25])ball(honey,x,y,2.61,.135)
  ball(brass,0,12.29,3.31,1.46,.68,.55)
  ball(teal,0,12.36,2.93,.74,.35,.28)
 })
 function volume(x,y,z,w,d,h,a,color){
   at(x,y,z,a,()=>{
    box(0xe8cb9d,0,h/2,0,w-.4,h*.86,d-.4)
    for(let v of [.07,.93])box(color,0,h*v,0,w,.16*h,d)
    box(color,-w*.48,h/2,0,.5,h,d,.13)
    for(let s of [-1,1]){
     box(brass,0,h,s*d*.422,w*.84,.045,.086)
     box(brass,s*w*.414,h,0,.09,.047,d*.86)
    }
    box(brass,0,h+.025,0,1.54,.044,1.54,0,0,tau/8)
    box(color,0,h+.052,0,1.28,.044,1.28,0,0,tau/8)
    box(honey,0,h+.084,0,.46,.02,.46,0,0,tau/8)
    box(0xb94835,1.6,h*.48,d*.51,.65,.06,1.98,0,-.09)
   })
 }
 function lamp(){
   disk(walnut,0,.24,0,1.36,1.47,.48)
   disk(brass,0,.61,0,1.15,1.43,.34)
   disk(0xffdf7b,0,2.16,0,.88,1,2.91,8)
   for(let i=0;i<4;i++)disk(oak,cos(i*tau/4)*1.07,2.15,sin(i*tau/4)*1.07,.107,.14,3,7)
   disk(brass,0,3.67,0,1.42,1.4,.25)
   disk(teal,0,4.27,0,.44,1.45,1.04,10)
   ball(brass,0,4.9,0,.39,.26,.39)
   rim(brass,0,5.59,0,.64,.093,0)
 }
 shadow(24.12,6.04,8,6.7,.83)
 at(24.9,-13,5.5,-.08,()=>{
  volume(.5,0,-.2,8.66,9.3,1.62,-.08,ruby)
  volume(.1,1.65,.24,8.51,8.28,1.05,.11,0x345379)
  volume(-.23,2.8,.19,7.49,7.57,1.43,-.16,teal)
  at(-.12,4.29,0,0,lamp)
 })
 // A shelf, complete with recessed shelves, gilt spines and pull handles.
 function shelf(x,z,a,width,height){
  shadow(x-.68,z+.65,a===0||a===tau/2?width*.78:6,a===0||a===tau/2?6:width*.78,.83)
  at(x,-13,z,a,()=>{
   box(walnut,0,height*.5,-1.76,width,height,.68)
   for(let s of [-1,1])box(oak,s*(width/2-.25),height/2,0,.63,height,5)
   for(let y of [.43,height*.48,height]){
    box(oak,0,y,0,width+.54,.68,5.58,.21)
    box(cherry,0,y+.09,2.76,width+.4,.28,.16)
   }
   let w=width/3
   for(let i=-1;i<=1;i++){
    box(cherry,i*w,height*.25,2.21,w-.34,height*.39,.52,.21)
    box(oak,i*w,height*.25,2.46,w-.87,height*.26,.19)
    ball(brass,i*w,height*.25,2.76,.37)
   }
   for(let u=-width/2+.77;u<width/2-1.75;){
    const w=.65+rnd()*.96,h=height*(.24+rnd()*.162),v=height*.48+.4
    box(palette[rnd()*8|0],u+w/2,v+h/2,.5,w,h,3.47,.096)
    for(let t of [.18,.79])box(brass,u+w/2,v+h*t,2.26,w*.81,.116,.045)
    u+=w+.054
   }
  })
 }
 shelf(-9,-25.6,0,31,10.62)
 shelf(15.6,-25.6,0,17.2,10.62)
 at(-12,-2,-25.5,0,lamp)
 shelf(35,-.5,-tau/4,28,10)
 shelf(-35,-.5,tau/4,29,10)
 shelf(9.7,30,tau/2,22,9.8)
 shelf(-15.3,30,tau/2,22,9.8)
 for(const [x,z,a] of [[-3,-25,.21],[20,-25,-.2],[-34,-7,.12],[9,30,.13],[35,6,-.1]]){
  let y=Math.abs(z)===25?-2:Math.abs(z)===30?-2.83:-2.62
  for(let i=0;i<2+Math.abs(x)%2;i++)volume(x,y+1.02*i,z,6.1-.41*i,4.22,.99,a-.12*i,palette[(Math.abs(x)+i*3)%8])
 }

 // Ceramic pots and two-tiered sprays of leaves. Local rotations fan from the lip.
 function plant(x,y,z,r,bloom=0){
  if(y===-13)shadow(x-.79,z+.6,r*2.06,r*1.88,.98)
  at(x,y,z,0,()=>{
   disk(0xb45b3e,0,r*.835,0,r,.69*r,1.61*r,20)
   disk(0xe8844c,0,r*1.59,0,1.07*r,1.09*r,.28*r,20)
   disk(walnut,0,1.75*r,0,.92*r,.92*r,.091*r,20)
   rim(honey,0,1.19*r,0,.928*r,.056*r)
   for(let i=0;i<14;i++){
    let a=i*2.4+x,b=(.78+rnd()*.51)*r
    at(0,1.84*r,0,a,()=>{
     const tilt=i<9?.29:.92,stem=i<9?1.09:.74
     clay.add(new Fn(1,9,6).scale(b,b*.17,b*.389),[0x315e42,leaf,0x779347,0x41845b][i%4],b*stem,b*sin(tilt)+.36*r,0,0,0,tilt)
     box(0xb5b05a,b*stem,b*sin(tilt)+.36*r+.17*b,0,b*1.55,.038*r,.046*r,0,0,0,tilt)
    })
   }
   for(let i=0;i<bloom;i++){
    let a=i*2.41,h=r*(3.2+rnd()*.83)
    const x=cos(a)*r*.82,z=sin(a)*r*.82
    disk(leaf,x,h*.72,z,.043*r,.061*r,h*.54,6)
    for(let j=0;j<5;j++)ball(i%2?0xe85a49:linen,x+cos(j*tau/5)*.27*r,h,z+sin(j*tau/5)*.27*r,.205*r,.14*r,.205*r)
    ball(brass,x,h+.06*r,z,.178*r)
   }
  })
 }
 plant(-24.76,-13,-13.4,2.76,4)
 plant(25.2,-13,-15.9,3.06)
 
 
 plant(-21,-2,-25,1.62)
 plant(3.64,-2,-25,1.37,3)
 plant(34.9,-2.65,-8.7,1.52,5)
 plant(-34.8,-2.64,9,1.82)
 plant(-19,-2.9,29.65,1.6,4)
 
 // A sleeping marmalade cat and the ball of wool it stole.
 shadow(-25.5,3,7.2,6.85,.98)
 at(-25.43,-13,2.16,.26,()=>{
  ball(0x28445b,0,1,0,5.57,1.09,5.14)
  disk(blue,0,.98,0,5.42,5.45,.53,28)
  rim(brass,0,1.51,0,4.96,.084)
  const ginger=0xd68442,cinnamon=0xae522c
  ball(ginger,-.82,2.73,-.57,3.32,1.97,3.71)
  ball(linen,.7,2.82,-.58,2.52,1.48,2.83)
  for(let j=-1;j<2;j++)ball(cinnamon,-2.23,4.24,-.23+j,1.04,.24,.23)
  for(let i=0;i<17;i++){
   let a=i*.145-.45
   ball(i>13?linen:i%5===2?cinnamon:ginger,3.72*sin(a),2.67+.057*i,-3.57*cos(a),.79,.69,.74)
  }
  for(let s of [-1,1]){
   ball(linen,1.23+s*.86,2.86,2.83,.71,.61,.79)
  }
  at(1.05,3.96,1.7,-.18,()=>{
   ball(ginger,0,0,0,2.04,1.47,1.77)
   for(let s of [-1,1]){
    disk(ginger,s*1.25,1,-.87,.06,.98,1.93,4,-.45,0,-s*.36)
    disk(0xffada1,s*1.28,1.12,-.53,.016,.69,1.24,4,-.45,0,-s*.36)
    ball(linen,s*.34,.43,1.4,.63,.55,.51)
    for(let i=-3;i<=3;i++)ball(0x412432,s*.93+i*.107,.983+.011*i*i,1.022-.057*i*s,.107,.096,.098)
   }
   ball(0x713738,0,.86,1.71,.236,.159,.176)
   for(let u of [-.49,0,.49])ball(cinnamon,u,1.388,-.29,.106,.09,.56)
  })
 })
 for(const [x,z,col] of [[-21.5,9.24,0xbc413b],[-23.84,10.88,brass]]){
   shadow(x,z,2,2)
   ball(col,x,-11.52,z,1.51)
   for(let i=0;i<6;i++)rim(col,x,-11.52,z,1.5,.08,i*.46,.55)
 }

 // Travelling case, hat box, and a basket of the tailor's odds and ends.
 function caseAt(x,y,z,a,w,h,d,col){
  at(x,y,z,a,()=>{
   box(col,0,h/2,0,w,h,d,.46)
   box(walnut,0,h*.7,0,w+.07,.31,d+.06,.14)
   for(let side of [-1,1]){
    let t=side*w*.315
    box(0x754130,t,h*.5,0,w*.092,h+.08,d+.08,.15)
    box(brass,t,h*.66,d*.51,w*.148,h*.28,.21,.1)
    for(let f of [-1,1])box(honey,t,h+.09,d*.33*f,.24,.06,.24)
    for(let back of [-1,1])box(brass,(w*.5-.47)*side,h-.41,(d*.5-.47)*back,1,.94,1,.25)
   }
   box(brass,0,h*.73,d*.52,1.24,1.32,.31,.16)
   ball(walnut,0,h*.76,d*.546,.2)
   for(let a of [-1,1])box(brass,a*1.21,h+.11,0,.29,.32,.86)
   box(oak,0,h+.26,0,2.56,.39,.64,.14)
  })
 }
 shadow(23.9,20.8,9,6,.96)
 caseAt(24.7,-13,19.97,2.94,11,5.96,7.7,0x295e63)
 caseAt(25.5,-6.98,19.73,3.33,7.8,3.91,5.68,0x974034)
 shadow(-24.5,19.5,6.62,5.78,.85)
 at(-23.78,-13,19,.2,()=>{
  disk(0xb0673b,0,2.05,0,4.36,3.25,4.1,24)
  for(let j=0;j<9;j++)rim(j%2?0xc48144:0xe0a059,0,.37+.47*j,0,3.32+j*.131,.195)
  disk(oak,0,4.05,0,4.11,4.01,.16)
  for(let j=0;j<6;j++){
   let a=j*tau/6,x=cos(a)*2.65,z=sin(a)*2.65
   ball(palette[j],x,4.72,z,1.61)
   for(let b=0;b<4;b++)rim(palette[j],x,4.72,z,1.59,.081,b*.46,a)
  }
  ball(0xe4be88,0,5.33,0,1.68)
  for(let s of [-1,1]){
   disk(cherry,1.66*s,7.31,0,.142,.085,7.86,9,0,0,-.46*s)
   ball(brass,3.39*s,10.78,0,.43)
  }
 })
 // The candles sit in a pottery dish on the shelves. Their materials catch night light.
 function candles(x,y,z){
  at(x,y,z,0,()=>{
   disk(0x29434c,0,.18,0,2.23,1.59,.36,22)
   rim(brass,0,.37,0,2.19,.1)
   for(let [u,v,h] of [[-.83,-.32,2.97],[.84,-.25,3.94],[0,.84,1.77]]){
    disk(linen,u,h*.5+.42,v,.61,.61,h,14)
    ball(0xffdd5f,u,h+.91,v,.243,.54,.24)
   }
  })
 }
 candles(12,-2.03,-25.53)
 candles(-34.74,-2.64,1.84)
 candles(-9,-2.9,29.84)
 at(17,-2.9,29.73,.27,lamp)

 // Two opposing window bays and two papered end walls share a texture atlas.
 const paper=document.createElement('canvas')
 paper.width=1536;paper.height=1536
 c=paper.getContext('2d',{alpha:false})
 for(let i=0;i<2;i++){
   c.setTransform(19.2,0,0,16,768,768*i)
   rect(i?'#8f614f':'#477171',0,24,80,48)
   for(let a=-13;a<=13;a++)for(let b=1;b<11;b++){
    let x=3*a+b%2*1.5,y=b*3.5
    star('#ebcb8557',x,y,.51)
    oval('#ebcb8540',x-.34,y-.48,.13,.4,-.75)
    oval('#ebcb8540',x+.34,y-.48,.13,.4,.75)
   }
   rect('#5a3031',0,42,80,12)
   for(let x=-39;x<41;x+=4){
    rect('#754139',x,41,3.63,8.8,.2)
    rect('#b37448',x,41,3,8,.3,.099)
   }
   for(let y of [35,46]){
    rect('#492530',0,y,80,1.82)
    rect('#ad6941',0,y-.44,80,.89)
    rect('#dda561',0,y-.82,80,.18)
   }
   for(let side of [-1,1]){
    let x=side*24
    rect('#48252c',x,26,8.9,11.5,.6)
    rect('#c88648',x,26,8.35,10.95,.46)
    rect('#edca8e',x,26,7.74,10.42,.3)
    rect('#134056',x,26,6.71,9.43,.27)
    oval('#ffe09a',x,25,1.91,1.91)
    if(side<0)oval('#134056',x+.71,24.5,1.59,1.59)
    for(let k=-2;k<=2;k++)star('#ffebae',x+k*1.32,28.1+cos(3*k),.56)
   }
   if(!i){
    const g=c.createLinearGradient(0,6,0,33)
    g.addColorStop(0,'#78bec0');g.addColorStop(.61,'#ffeebe');g.addColorStop(1,'#ffd585')
    rect('#5d3a32',0,20,34,29,1)
    rect(g,0,20,32,27)
    for(let k=0;k<215;k++){
     let x=(rnd()-.5)*29
     oval(['#4886678a','#b5c65384','#5b996a6d','#fdf299ac'][k%4],x,31-rnd()*(4+Math.abs(x)*.49),1.4,1.52)
    }
    for(let x of [-16,-8,0,8,16]){
     rect('#955238',x,20,.91,28)
     rect('#f0b26c',x+.27,20,.28,28)
    }
    for(let y of [6,15,24,33]){
     rect('#96573c',0,y,33,1)
     rect('#ffda8b',0,y-.3,33,.25)
    }
    for(let s of [-1,1]){
     for(let k=0;k<6;k++){
      const dx=s*(12+k)
      oval(k%2?'#c65137':'#983733',dx,14,2.12,14,-s*.29)
      oval(k%2?'#a44333':'#c65137',s*(14+k*.5),29,1.25,8,s*.04)
     }
     rect('#f4bb65',16*s,24.6,6,1,.43)
    }
    rect('#da9451',0,34,38,1,.4)
   }else{
    oval('#38232d',0,21,11.6,11.6)
    oval('#cb984d',0,21,11,11)
    oval('#233f53',0,21,10.19,10.19)
    for(let j=0;j<24;j++)star('#f6c472',8.87*cos(tau*j/24),21+8.87*sin(tau*j/24),j%3?.34:.71)
    star('#cb984d',0,21,7.24,tau/8);star('#f6bc5c',0,21,8.6)
    oval('#dc753b',0,21,3.55,3.55);oval('#ffdf94',0,21,2.84,2.84)
   }
 }
 const walls=new Ur(paper)
 walls.colorSpace=In

 // Warm window light crosses the grain. At night lantern light reaches the pile of books.
 const light=`
 uniform float day;
 float pool(vec2 v){return 1./(1.+.186*dot(v,v));}
 float lamp(vec2 p){
   vec2 a=p-vec2(24.7,5.5),b=p-vec2(-12.,-23.);
   return exp(-dot(a,a)*.039)+.91*exp(-dot(b,b)*.038)
        +.87*pool(p-vec2(17.,29.7))
        +.78*(pool(p-vec2(12.,-25.53))+pool(p-vec2(-34.74,1.84))+pool(p-vec2(-9.,29.84)));
 }
 vec3 indoors(vec3 albedo,vec3 p){
   vec2 w=p.xz+vec2(-.7,.4)*p.y;
   vec2 v=w+vec2(.6*w.y,-.26*w.x);
   float warm=lamp(p.xz);
   float sun=smoothstep(-9.,8.,w.x-w.y*.3)*(.84-.35*smoothstep(15.,36.,abs(p.y)));
   vec2 pane=smoothstep(vec2(.02),vec2(.126),abs(fract(v/vec2(6.4,10.2)+.16)-.5));
   float beam=sun*(.06+.82*pane.x*pane.y);
   float rim=1.-.55*smoothstep(25.,50.,length(p.xz));
   vec3 lit=albedo*(vec3(.435,.371,.327)+vec3(.358,.289,.173)*beam);
   vec3 night=albedo*(vec3(.06,.095,.206)+vec3(.051,.095,.205)*beam);
   return (mix(night,lit,day)+albedo*vec3(.76,.395,.12)*warm*(1.-day*.72))*rim+mix(vec3(.012,.014,.033),vec3(.036,.019,.018),day);
 }`
 const floorTex=new Ur(ink)
 floorTex.colorSpace=In
 patch('Study • woven floor',floorTex,`
 varying vec3 ray;
 void main(){
   ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
   gl_Position=vec4(position.xy,1.,1.);
 }`,light+`
 varying vec3 ray;
 uniform sampler2D room,floorMap,walls;
 void main(){
   vec3 d=normalize(ray);
   vec2 uv=vec2(.5+.47*atan(d.x,-d.z),.79+.93*d.y);
   vec3 c=texture2D(room,uv).rgb;
   vec3 old=mix(c*vec3(.048,.103,.22)+vec3(.028,.023,.042),c*.74+vec3(.079,.047,.031),day);
   vec2 p=cameraPosition.xz+d.xz*((cameraPosition.y+13.)/max(.001,-d.y));
   float dist=max(abs(p.x),abs(p.y));
   vec2 folded=48.-abs(mod(abs(p)-48.+17.,34.)-17.);
   vec2 q=sign(p)*mix(abs(p),folded,step(vec2(48.),abs(p)));
   vec2 g=vec2(.5)+vec2(q.x,-q.y)/96.;
   vec3 wool=texture2D(floorMap,g,.45).rgb;
   vec3 floorColor=indoors(wool,vec3(p.x,-13.,p.y));
   // The section of the room behind the camera opens up in an aerial view.
   vec2 halfRoom=vec2(39.,34.);
   vec2 grow=128.*smoothstep(vec2(1.),vec2(18.),cameraPosition.xz*sign(d.xz))*smoothstep(10.,28.,cameraPosition.y);
   vec2 roomSize=halfRoom+grow;
   vec2 times=(roomSize-sign(d.xz)*cameraPosition.xz)/max(abs(d.xz),vec2(.0001));
   times=mix(vec2(1.e5),times,step(vec2(0.),times));
   vec3 hit=cameraPosition+min(times.x,times.y)*d;
   float side=step(times.x,times.y);
   float where=mix(hit.x,hit.z,side);
   float limit=mix(roomSize.x,roomSize.y,side);
   float y=min(14.,hit.y)+17.*(1.-exp(-max(hit.y-14.,0.)/17.));
   float panel=side;
   float canvasX=abs(where)<39.?where:sign(where)*(39.-abs(mod(abs(where)-34.,10.)-5.));
   vec2 paperUV=vec2(canvasX/80.+.5,1.-.5*(panel+(35.-y)/48.));
   vec3 tint=texture2D(walls,clamp(paperUV,vec2(.005,.505-side*.5),vec2(.995,.995-side*.5)),.5).rgb;
   float edge=smoothstep(-13.2,-12.9,hit.y);
   float backLight=(1.-side)*(1.-smoothstep(13.,17.,abs(where)))*smoothstep(0.,5.,hit.y);
   vec3 wall=tint*mix(vec3(.093,.168,.357),vec3(.385,.32,.277),day)*(.86+.61*backLight);
   wall=(wall+vec3(.022,.015,.018))*mix(.41,1.,smoothstep(-13.,-6.,hit.y));
   wall*=1.-.43*smoothstep(18.,44.,hit.y);
   wall=mix(wall,old,smoothstep(-.35,-.055,d.y));
   floorColor=mix(floorColor,old,smoothstep(-.26,-.023,d.y));
   edge*=smoothstep(.055,.36,-d.y);
   gl_FragColor=vec4(mix(floorColor,wall,edge),1.);
   #include <colorspace_fragment>
 }`)
 const breath={value:0}
 const material=new Mn({
  vertexColors:true,uniforms:{day,breath},
  vertexShader:`
   uniform float breath;
   attribute float coat;
   varying vec3 paint,world;
   varying float source;
   void main(){
    world=position;
    world.y+=coat*breath;
    world.x-=.31*coat*breath;
    vec3 sun=normalize(vec3(.6,1.,-.62));
    float occlusion=.85+.15*smoothstep(-13.,-10.,position.y);
    paint=color*(.67+.31*normal.y+.34*dot(normal,sun))*occlusion;
    source=step(.998,color.r)*step(.65,color.g)*step(color.b,.32);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:light+`
   varying vec3 paint,world;
   varying float source;
   void main(){
    vec3 tint=indoors(paint,world);
    tint+=source*vec3(1.,.634,.163)*(.92-.54*day);
    gl_FragColor=vec4(tint,1.);
    #include <colorspace_fragment>
   }`
 })
 const furniture=clay.mesh('Study • furniture',material,false)
 furniture.raycast=()=>{}
 furniture.receiveShadow=false
 // A smooth displacement on the cat's flank. Never animate the floor, the cushion or the player's desk.
 const pos=furniture.geometry.attributes.position,flex=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++){
   const dx=pos.getX(i)+26.74,dz=pos.getZ(i)-1.87
   flex[i]=Math.exp(-(dx*dx+dz*dz)*.127)*Ee.smoothstep(pos.getY(i),-10.79,-8.22)
 }
 furniture.geometry.setAttribute('coat',new Ht(flex,1))
 scene.add(furniture)
 return (time,still)=>{breath.value=still?0:.104*sin(time*1.68)+.021*sin(time*3.36)}
}

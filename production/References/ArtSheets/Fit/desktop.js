// Orthographic drawing guides for §11.3.1. Width is X, depth goes
// towards the reader (+Z), support plane y=0. No live game objects.
import * as T from 'three'

const {sin,cos,PI}=Math
const {smoothstep}=T.MathUtils
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const clay=(color,roughness=.76,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
function mesh(group,name,geometry,material,x=0,y=0,z=0){
  const shape=new T.Mesh(geometry,material)
  shape.position.set(x,y,z)
  shape.name=name
  shape.castShadow=shape.receiveShadow=true
  group.add(shape)
  return shape
}
function tinted(positions,colors,indices,roughness=.74){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return [g,new T.MeshStandardMaterial({vertexColors:true,roughness})]
}

// A single section describes the whole empty cap. The ribs are rolled
// out of the vertical wall, so neither their corners nor a separate piece
// of rim can overshoot the diameter or bridge the low point of the lip.
function cap(){
  const group=new T.Group()
  group.name='PR05'
  const section=[]
  const ring=(r,y,color,tooth=0)=>section.push({r,y,color:new T.Color(color),tooth})
  ring(0,0,0x476ea4)
  ring(.98,0,0x476ea4)
  ring(1.008,0,0x426a9d)
  ring(1.028,.006,0x426a9d)
  ring(1.043,.021,0x4f7db1)
  ring(1.050,.041,0x537eb4)
  ring(1.050,.052,0x44699f)
  for(const [y,r] of [[.061,0],[.067,.42],[.079,.76],[.096,.94],[.112,1],
    [.192,1],[.292,1],[.314,.98],[.336,.82],[.348,.54],[.356,0]]){
    ring(1.05,y,0x456b9e,r)
  }
  ring(1.05,.365,0x3d6697)
  ring(1.047,.376,0x3a6497)
  ring(1.047,.382,0x4f80b5)
  ring(1.058,.396,0x75a5d4)
  // Highest bead .490, opening Ø1.86, widest smooth shell Ø2.13.
  for(let j=0;j<=20;j++){
    const a=PI*j/20
    ring(.9975+.0675*cos(a),.4225+.0675*sin(a),
      j<3?0x7baddb:j<12?0x89b9e6:j<18?0x78a8d6:0x608fc4)
  }
  ring(.930,.39,0x5885bd)
  ring(.930,.18,0x507bae)
  ring(.930,.143,0x4872a4)
  ring(.925,.120,0x436999)
  ring(.912,.105,0x3f6796)
  ring(.899,.098,0x3e6590)
  ring(.883,.095,0x406a9c)
  ring(.866,.095,0x5481af)
  // A flat pale liner. Both of its stamped colour rings lie flush.
  ring(.861,.095,0xbeaf91)
  ring(.845,.095,0xe2cda4)
  ring(.834,.095,0xf5e1ba)
  ring(.811,.095,0xf8e9c6)
  ring(.806,.095,0xd2bf9e)
  ring(.797,.095,0xdbc9a6)
  ring(.790,.095,0xf8e8c7)
  ring(.725,.095,0xffefd0)
  ring(0,.095,0xffefd0)
  const count=32,steps=count*20,pos=[],colors=[],idx=[],rib=new T.Color(0x719fd1)
  for(let i=0;i<steps;i++){
    const a=2*PI*i/steps
    const low=1-smoothstep(Math.min(a,2*PI-a),.043,.278)
    const relief=smoothstep(cos(count*a),-.72,.92)**.72
    for(const {r,y,color,tooth} of section){
      const bump=relief*tooth
      const radius=r+.060*bump
      const fall=.065*low*smoothstep(y,.215,.4225)
      pos.push(radius*sin(a),y-fall,radius*cos(a))
      const c=color.clone().lerp(rib,bump)
      colors.push(c.r,c.g,c.b)
    }
  }
  const n=section.length
  for(let i=0;i<steps;i++)for(let j=0;j<n-1;j++){
    const a=i*n+j,b=((i+1)%steps)*n+j
    if(j>0)idx.push(a,b,a+1)
    if(j<n-2)idx.push(a+1,b,b+1)
  }
  mesh(group,'Blue cap · 32 flutes and open liner',...tinted(pos,colors,idx,.52))
  group.userData.dimensions={shellDiameter:2.13,toothDiameter:2.22,openingDiameter:1.86,
    innerFloor:.095,overflow:.425,highest:.49,lowPoint:[0,.425,.9975]}
  return group
}

// Rounded paths in the drawing's top view. The plate bevel is independent
// of the plan radius, useful for very thin paper with rounded corners.
function contour(points,r){
  const corners=points.map(([x,z],i)=>{
    const c=new T.Vector2(x,-z)
    const to=([u,w])=>new T.Vector2(u,-w).sub(c).setLength(r).add(c)
    return {p:c,a:to(points[(i+points.length-1)%points.length]),b:to(points[(i+1)%points.length])}
  })
  const path=new T.Shape()
  const end=corners.at(-1).b
  path.moveTo(end.x,end.y)
  for(const {p,a,b} of corners){
    path.lineTo(a.x,a.y)
    path.quadraticCurveTo(p.x,p.y,b.x,b.y)
  }
  path.closePath()
  return path
}
const rect=(w,d)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]
function plate(group,name,points,r,y,h,b,material,x=0,z=0){
  const g=new T.ExtrudeGeometry(contour(points,r),{depth:h-2*b,steps:1,
    bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:10})
  g.translate(0,0,b).rotateX(-PI/2)
  return mesh(group,name,g,material,x,y,z)
}
function slab(group,name,w,d,r,y,h,b,material,x=0,z=0){
  return plate(group,name,rect(w-2*b,d-2*b),r-b,y,h,b,material,x,z)
}
function trace(group,name,points,y,width,material,closed=false){
  const path=new T.CatmullRomCurve3(points.map(([x,z])=>vec(x,y,z)),closed)
  const g=new T.TubeGeometry(path,points.length===2?6:Math.ceil(path.getLength()/.008),width/2,8,closed)
  return mesh(group,name,g,material)
}

// Scattered short fibres are fine paper-coloured relief, with the grain
// reflected across the fold. No texture files or random state required.
function grain(group){
  const pos=[],colors=[],idx=[]
  let state=607
  function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  for(let i=0;i<580;i++){
    const x=(random()-.5)*2.38,z=(random()-.5)*1.912
    if(x+z>1.40)continue
    const flap=x>.563&&z>.321
    const y=flap?.09735:.06738
    const color=new T.Color(flap?(random()>.5?0xe7d0a9:0xffedcb):(random()>.5?0xece1cb:0xfff9e9))
    const angle=(flap?1.36:.21)+.6*(random()-.5)
    const l=.009+.026*random(),r=.0012+.0015*random()
    const dx=cos(angle),dz=sin(angle),k=pos.length/3
    pos.push(x-dx*l,y,z-dz*l,x-dz*r,y,z+dx*r,x+dx*l,y,z+dz*l,x+dz*r,y,z-dx*r)
    for(let j=0;j<4;j++)colors.push(color.r,color.g,color.b)
    idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  const fibres=mesh(group,'Pressed paper fibres',...tinted(pos,colors,idx,.96))
  fibres.castShadow=false
}

function tissue(){
  const group=new T.Group()
  group.name='PR06'
  const paper=clay(0xfff3df,.94),edge=clay(0xe3cea8,.95)
  const crease=clay(0xcdbb9e,.95),lip=clay(0xfff9ed,.91)
  // Bottom ply carries the entire 2.55 by 2.10 contact area.
  slab(group,'Lower ply',2.55,2.10,.092,0,.035,.014,edge)
  plate(group,'Pressed edge between plies',[[-1.218,-.999],[1.223,-.999],[1.223,.26],[.502,.977],[-1.218,.977]],
    .044,.032,.008,.003,clay(0xbca688,.93))
  const upper=[[-1.229,-1.014],[1.241,-1.014],[1.241,.262],[.505,.998],[-1.229,.998]]
  plate(group,'Upper ply',upper,.045,.035,.032,.011,paper)
  // Fold the original front-right point back over x+z=1.503.
  const flap=[[.507,.264],[1.236,.264],[.507,.993]]
  plate(group,'Crease shadow',flap,.035,.063,.009,.004,clay(0xb09a78,.95),-.008,-.008)
  plate(group,'Turned corner',flap,.031,.068,.029,.010,clay(0xf8e3bf,.91))
  // The wrapped paper turns continuously around a slim diagonal barrel.
  const roll=trace(group,'Folded edge',[[.527,.978],[1.219,.286]],0,.044,clay(0xfbe7c3,.89))
  roll.position.y=.078
  roll.geometry.computeBoundingBox()
  roll.geometry.scale(1,.022/roll.geometry.boundingBox.max.y,1)
  trace(group,'Edge of fold',[[.542,.946],[.542,.451],[.543,.336],[.551,.311],[.573,.302],[.641,.301],[1.195,.301]],
    .096,.006,clay(0xe2c9a1,.93))
  const border=[[-1.083,.84],[-1.083,.05],[-1.083,-.68],[-1.083,-.789],
    [-1.073,-.838],[-1.052,-.855],[-1.009,-.864],[-.902,-.864],[.11,-.864],[1.088,-.864]]
  trace(group,'Long pressed line',border,.065,.012,crease)
  trace(group,'Fine return',border.map(([x,z])=>[x-.024,z-.024]),.066,.011,lip)
  // A fine line of lozenges shadows the long crease. Keep the centre clear.
  const pos=[],idx=[],colors=[],tint=new T.Color(0xe0ceb4)
  const dot=(x,z)=>{
    const k=pos.length/3
    pos.push(x-.011,.0674,z,x,.0674,z+.011,x+.011,.0674,z,x,.0674,z-.011)
    for(let j=0;j<4;j++)colors.push(tint.r,tint.g,tint.b)
    idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  for(let i=0;i<34;i++)dot(-1.093+i*.064,-.923)
  for(let i=0;i<28;i++)dot(-1.142,-.886+i*.064)
  mesh(group,'Embossed border',...tinted(pos,colors,idx,.94)).castShadow=false
  grain(group)
  return group
}

function book(){
  const group=new T.Group()
  group.name='EN03'
  const cloth=clay(0x507d92,.78),spine=clay(0x335870,.76)
  const hinge=clay(0x294b61,.82),gold=clay(0xefbb60,.58,.08)
  const warm=clay(0xd5b58d,.88),leaves=[0xf1d9ae,0xf6e4bf,0xf8e8c8,0xefdbb7,0xffedca]
  // Board and signatures are inset from the rounded spine at the left.
  for(const y of [0,.837]){
    slab(group,y?'Top board':'Bottom board',6.193,4.40,.173,y,y?.161:.163,.066,cloth,.2535)
    slab(group,'Hinge recess',.105,4.255,.052,y+.006,.149,.031,hinge,-2.854)
    slab(group,'Pasted endpaper',6.345,4.145,.116,y?.80:.153,.047,.018,warm,.059)
  }
  slab(group,'Compressed page block',6.292,4.061,.085,.177,.645,.032,clay(0xc8a57d,.93),.07)
  const sizes=[.076,.085,.054,.108,.077,.099,.059,.060]
  let y=.191
  for(const [i,size] of sizes.entries()){
    const offset=.0055*sin(i*3.67)
    const pages=slab(group,'Gathering '+(i+1),6.307+offset,4.093+offset*2,.082,y,size+.002,.009,
      clay(leaves[(i+2)%leaves.length],.89),.068)
    // Slightly concave fore edge opposite the fixed binding.
    const p=pages.geometry.attributes.position
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),h=p.getY(j)+y
      if(x>2.8)p.setX(j,x-.019*(1-((h-.5)/.31)**2))
    }
    pages.geometry.computeVertexNormals()
    y+=size
  }
  // Single rounded blue-grey back runs parallel to Z. A pressed hinge and
  // two discreet foil bands identify it even when viewed from above.
  const back=(name,depth,z,b,material,expand)=>{
    const shape=new T.Shape()
    const w=.242+expand-b,h=.495+expand-b,r=.198-b
    shape.moveTo(-w,-h+r)
    shape.quadraticCurveTo(-w,-h,-w+r,-h)
    shape.lineTo(w-.069,-h)
    shape.quadraticCurveTo(w,-h,w,-h+.069)
    shape.lineTo(w,h-.069)
    shape.quadraticCurveTo(w,h,w-.069,h)
    shape.lineTo(-w+r,h)
    shape.quadraticCurveTo(-w,h,-w,h-r)
    shape.closePath()
    const geometry=new T.ExtrudeGeometry(shape,{depth:depth-2*b,bevelSegments:4,
      bevelSize:b,bevelThickness:b,curveSegments:14})
    mesh(group,name,geometry,material,-3.103,.5,z-depth/2+b)
  }
  back('Spine',4.398,0,.041,spine,0)
  for(const z of [-1.61,1.61]){
    back('Binding line',.056,z,.004,gold,.005)
    back('Fine binding line',.020,z+Math.sign(z)*.101,.003,gold,.005)
  }
  const cx=.224
  const panel=contour(rect(5.793,3.811),.225)
  const frame=contour(rect(5.892,3.91),.275)
  frame.holes.push(contour(rect(5.796,3.814),.227))
  const plane=(name,shape,material)=>{
    const g=new T.ShapeGeometry(shape,18).rotateX(-PI/2)
    return mesh(group,name,g,material,cx,1,0)
  }
  plane('Cover panel',panel,clay(0x416679,.81))
  plane('Gold rule',frame,gold)
  group.userData.dimensions={coverHeight:1,binding:'-X'}
  return group
}

export const desktop={PR05:cap,PR06:tissue,EN03:book}


import * as T from 'three'

// Orthographic fit references in H. +Z is towards the viewer. The numerical
// layout below keeps game-space Z, positive towards the back of the desk.
const table=[4.40,2.30,.48], bed=[2.21,2.32,.23]
const legX=1.791,legZ=.876,legW=.252,shoulderW=.281
const {sin,cos,PI,abs,min,max,hypot}=Math
const clay=(color,roughness=.86)=>new T.MeshStandardMaterial({color,roughness,metalness:0})
function part(root,name,g,m,x=0,y=0,z=0){
  const mesh=new T.Mesh(g,m)
  mesh.position.set(x,y,z);mesh.name=name
  root.add(mesh)
  return mesh
}
function geometry(pos,idx,normals){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx)
  if(normals)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  else g.computeVertexNormals()
  return g
}

// Horizontal rounded slab. The plan radius and the edge roll are independent,
// so the platter-bearing flats survive on the two short ends of the table.
function slab(root,name,m,x,z,w,d,y0,y1,corners,roll){
  const r=typeof corners==='number'?Array(4).fill(corners):corners
  const pos=[],n=[],idx=[]
  const arc=10,layers=5,count=(arc+1)*4
  function ring(y,a){
    const normal=cos(a),inset=roll*(1-normal)
    for(let i=0;i<4;i++){
      const cx=(w/2-r[i])*(i===1||i===2?-1:1)
      const cz=(d/2-r[i])*(i<2?1:-1)
      for(let j=0;j<=arc;j++){
        const b=(i+j/arc)*PI/2
        pos.push(cx+(r[i]-inset)*cos(b),y,cz+(r[i]-inset)*sin(b))
        n.push(cos(b)*normal,sin(a),sin(b)*normal)
      }
    }
  }
  for(let side=0;side<2;side++)for(let i=0;i<=layers;i++){
    const a=(side-1+i/layers)*PI/2
    ring((side?y1-roll:y0+roll)+roll*sin(a),a)
  }
  const top=pos.length/3-count,bottomCenter=pos.length/3,topCenter=bottomCenter+1
  pos.push(0,y0,0,0,y1,0)
  n.push(0,-1,0,0,1,0)
  for(let i=0;i<count;i++){
    const j=(i+1)%count
    idx.push(bottomCenter,i,j,topCenter,top+j,top+i)
    for(let k=0;k<top;k+=count){
      const a=i+k,b=j+k
      idx.push(a,a+count,b,b,a+count,b+count)
    }
  }
  return part(root,name,geometry(pos,idx,n),m,x,0,z)
}

// Tapered ribbons sit in the painted surface. Long strokes follow the timber,
// interrupted by the occasional spindle-shaped grain around a small knot.
function streak(root,name,m,x,z,length,width,y,bend,phase=0){
  const pos=[],idx=[]
  for(let i=0;i<=36;i++){
    const t=i/36,k=sin(PI*t)
    const xx=x+(t-.5)*length,zz=z+bend*k*(.68+.37*sin(2*PI*t+phase))
    const r=width*.5*k**.7
    const a=pos.length/3
    if(i===0||i===36)pos.push(xx,y,zz)
    else pos.push(xx,y,zz-r,xx,y,zz+r)
    if(i===1)idx.push(0,2,1)
    else if(i>1){
      idx.push(a-2,a-1,a)
      if(i<36)idx.push(a,a-1,a+1)
    }
  }
  return part(root,name,geometry(pos,idx),m)
}
function softDot(root,name,m,x,y,z,rx,ry,rz,turn=0){
  const g=new T.SphereGeometry(1,24,12).scale(rx,ry,rz).rotateY(turn)
  return part(root,name,g,m,x,y,z)
}

function longTable(){
  const root=new T.Group();root.name='FE02'
  const [w,d,h]=table
  const apron=clay(0xa65932),seam=clay(0x884328)
  const walnut=clay(0x96502e),end=clay(0xc4783c)
  const ochre=clay(0xcd8244),light=clay(0xf5bd75)
  for(const tint of [ochre,light]){
    tint.polygonOffset=true;tint.polygonOffsetFactor=-1;tint.polygonOffsetUnits=-2
  }
  // Same attachment centres as the four R4 supports. No centre rail across
  // the player's wide opening. Individual legs remain countable from below.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=sx*legX,z=sz*legZ
    const foot=slab(root,'leg '+(sz>0?'front':'back')+' '+(sx>0?'right':'left'),walnut,
      x,z,legW,.23,0,.329,.057,.027)
    foot.userData.support=true
    slab(root,'leg shoulder',seam,x,z,shoulderW,.254,.243,.305,.061,.018)
  }
  slab(root,'recessed apron',apron,0,0,4.14,2.08,.277,.377,.13,.031)
  slab(root,'board joints',seam,0,0,4.30,2.21,.337,.444,.128,.038)
  const boards=[0xe2a15c,0xecac66,0xe6a15b]
  // Keep the RT01 starting centre, +.39 in drawing space, off a joint.
  const gap=.010,middle=.90,outer=(d-middle-2*gap)/2
  for(let i=0;i<3;i++){
    const depth=i===1?middle:outer
    const z=(i-1)*(d-outer)/2
    const corners=[i===2?.145:.039,i===2?.145:.039,i===0?.145:.039,i===0?.145:.039]
    slab(root,'long board '+(i+1),clay(boards[i],.77),0,z,w,depth,.356,h,corners,.032)
    const hand=i===1?-1:1
    const shift=[-.16,.17,.02][i]
    streak(root,'honey grain',light,-.55*hand,z-.236,2.86,.026,h,.043,i)
    streak(root,'growth line',ochre,.65*hand,z+.211,2.49,.018,h,-.049,2*i)
    streak(root,'growth line',ochre,1.205*hand,z-.115,1.42,.016,h,.049,i)
    streak(root,'honey grain',light,-1.35*hand,z+.18,.99,.016,h,.043,i)
    const knotX=hand*(-.77+shift),knotZ=z-.032
    streak(root,'knot arc',ochre,knotX,knotZ,1.69,.020,h,.094)
    streak(root,'knot arc',ochre,knotX,knotZ,1.44,.013,h,-.083)
    streak(root,'knot',ochre,knotX,knotZ,.256,.056,h,.003)
  }
  // The joinery is recessed below the load plane. The long aprons have
  // small wooden pegs rather than metal fasteners or glued-on decoration.
  for(const s of [-1,1])for(const side of [-1,1]){
    softDot(root,'apron peg',end,s*legX,.318,side*1.038,.025,.025,.006)
    softDot(root,'apron peg',end,s*2.067,.318,side*legZ,.007,.025,.025)
  }
  return root
}

const outlet={side:'+X',front:.963,back:.630,floor:.083}
function plot(){
  const root=new T.Group();root.name='EN02a'
  const [w,d,h]=bed
  const base=clay(0x78432e),bank=clay(0xac693f),earth=clay(0x603722)
  const rise=[0x995332,0x9e5936,0x96502e].map(c=>clay(c))
  const deep=clay(0x78422a),pale=clay(0xb67244)
  // Three longitudinal planting ridges take the nine separate R4 plants.
  // The bare collector along the front continues through a real cut in the
  // right bank. The entire bed, including the low sill, stays in its footprint.
  slab(root,'bottom soil',base,0,0,w,d,0,outlet.floor,.163,.034)
  slab(root,'dark bed',earth,-.018,-.054,1.916,2.022,.057,.099,.112,.018)
  slab(root,'left bank',bank,-.999,0,.212,d,.042,h,.105,.063)
  slab(root,'right bank',bank,.999,(outlet.back-d/2)/2,.212,outlet.back+d/2,.042,h,.105,.063)
  slab(root,'right toe',bank,.999,(outlet.front+d/2)/2,.212,d/2-outlet.front,.042,h,.093,.064)
  slab(root,'rear bank',bank,0,-1.063,2.125,.194,.042,.194,.096,.057)
  slab(root,'front bank',bank,0,1.074,2.125,.172,.042,.171,.085,.048)
  for(let i=0;i<3;i++){
    const x=.675*(i-1)
    slab(root,'planting ridge '+(i+1),rise[i],x,-.032,.493,1.844,.071,.224,.167,.074)
    // A few short, pressed clay flecks leave the planting centres clear.
    for(let j=0;j<5;j++){
      const a=i*13+j*5,sign=(i+j)%2?1:-1
      const z=-.72+j*.34+.043*sin(a)
      softDot(root,'soil impression',j%2?pale:deep,x+sign*(.108+.015*sin(a)),.221,z,
        .021+.006*cos(a),.004,.041+.009*sin(a),.32*sin(a))
    }
  }
  // A low, tapered floor leads from the toe of the furrows to the notch.
  // No raised trim, rock, plant, or simulated water occupies the outlet.
  const floor=clay(0x633820)
  const p=[-.87,.101,.896, -.87,.101,.987, .84,.101,.913, .863,.101,.986,
    .942,.101,.737, .943,.101,.957, 1.095,.084,.695, 1.095,.084,.915]
  part(root,'overflow floor',geometry(p,[0,1,2,2,1,3,2,3,4,4,3,5,4,5,6,6,5,7]),floor)
  return root
}
export const staging={FE02:longTable,EN02a:plot}

// Paper-fit check only. Signed clearances are positive inside the footprint.
// These are the R4 table-relative coordinates in Game/src/night.ts and the
// latest FE03 / RT01 radii in Docs/10, §11.3.1. No scene or rule state is read.
const round=n=>Math.round(n*1e6)/1e6
const mealRadius=.68/2,dishRadius=.85/2
function placement(width,depth,x,z,r){
  const side=width/2-abs(x)-r,front=depth/2+z-r,back=depth/2-z-r
  return {x,z,side:round(side),front:round(front),back:round(back),edge:round(min(side,front,back))}
}
export function verifySeating(){
  const [w,d,h]=table
  const plates=[['farmer',-1.15,.71],['artisan',0,.71],['bun',1.15,.71],
    ['braids',-1.80,0],['driver',1.80,0],['child',-.96,-.73]]
    .map(([id,x,z])=>({id,...placement(w,d,x,z,mealRadius)}))
  const gaps=[]
  for(let i=0;i<plates.length;i++)for(let j=0;j<i;j++){
    const a=plates[i],b=plates[j]
    gaps.push({pair:[a.id,b.id],gap:round(hypot(a.x-b.x,a.z-b.z)-2*mealRadius)})
  }
  gaps.sort((a,b)=>a.gap-b.gap)
  const start=placement(w,d,.29,-.39,dishRadius)
  const handover=placement(w,d,.29,-1.14,dishRadius)
  const lastSupportedZ=round(dishRadius-d/2)
  const pathGap=plates.map(p=>{
    const z=max(handover.z,min(start.z,p.z))
    return round(hypot(start.x-p.x,z-p.z)-dishRadius-mealRadius)
  })
  const frontLegClear=2*legX-max(legW,shoulderW)
  const [bedWidth,bedDepth,bedHeight]=bed
  const centers=[-6.5,-4],pitch=centers[1]-centers[0]
  const alt=(x,z)=>placement(2.35,1.05,x,z,dishRadius)
  return {
    units:'H',coordinates:'Game X right, Z away from player. Positions relative to each support centre. For the drawing negate Z.',
    table:{width:w,depth:d,height:h,legs:4,legCentersX:[-legX,legX],legCentersZ:[-legZ,legZ],
      frontLegClear:round(frontLegClear),openSeat:{x:.29,z:-1.62,width:.875,depth:.533,
        tableGap:round(1.62-.533/2-d/2),legGapX:round(frontLegClear/2-.29-.875/2)}},
    plateRadius:mealRadius,plates,minPlateEdge:min(...plates.map(p=>p.edge)),
    minPlateGap:gaps[0].gap,closestPlates:gaps[0].pair,
    gift:{radius:dishRadius,start,handover,lastSupportedZ,overhang:round(max(0,-handover.front)),
      frontRollStartsZ:round(-d/2+.032),frontRollContactZ:round(lastSupportedZ+.032),
      needHand:handover.front<0,travel:round(start.z-handover.z),
      safeTravel:round(start.z-lastSupportedZ),minPlateGap:min(...pathGap)},
    altar:{width:2.35,depth:1.05,start:alt(-.35,-.25),handover:alt(0,0),
      startNeedsHand:alt(-.35,-.25).front<0},
    plots:{width:bedWidth,depth:bedDepth,height:bedHeight,centersX:centers,pitch,
      gap:round(pitch-bedWidth),oldGap:round(pitch-3.20),outlet:{side:outlet.side,
        centerZ:round(-(outlet.front+outlet.back)/2),width:round(outlet.front-outlet.back),floor:outlet.floor}}
  }
}


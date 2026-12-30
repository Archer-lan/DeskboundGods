import * as T from 'three'
import {Clay,along,cos,sin,paint,contour,slab,place} from './clay.js'

const reflection=String.raw`
  vec2 streamPoint=tablePos.xz;
  vec2 reach=vec2(dot(streamPoint-vec2(0.,4.),vec2(.75015,-.66128))-7.,dot(streamPoint-vec2(0.,4.),vec2(.66128,.75015)));
  float now=riverTime.x;
  float spread=riverTime.y;
  float soft=texture2D(pearl,streamPoint*.004+vec2(.0006,0.)*now).r;
  float layer=texture2D(pearl,streamPoint*vec2(.007,.022)+vec2(.011*soft,.0017*now)).r;
  float fine=texture2D(pearl,streamPoint*vec2(.014,.067)+vec2(.004*soft,.0024*now+.008*layer)).r;
  vec2 wave=vec2(.072*layer+.034*fine,.105*soft+.109*layer+.025*fine);
  vec2 h=abs(reach+wave-vec2(.05,.12));
  float dark=smoothstep(1.72,2.59,h.x);
  float deep=mix(1.,smoothstep(.1,1.6,h.y),.22);
  float shimmer=smoothstep(.654,.841,.38*layer+.62*fine);
  float line=smoothstep(.74,.836,.28*layer+.52*fine+.2*soft);
  vec3 waterColor=vec3(.75,.88,.932)*(.655+.251*soft+.16*layer+.041*fine);
  waterColor*=mix(vec3(1.),vec3(.38,.478,.546),dark*deep);
  vec2 ellipse=max(h-vec2(1.19,2.17),vec2(0.));
  float bank=length(ellipse);
  float lip=1.-smoothstep(.004,.035,abs(bank-1.186));
  float wash=smoothstep(1.06,1.28,bank);
  vec2 shimmered=reach+wave-vec2(.1,.18);
  float circles=0.;
  for(int i=0;i<3;i++){
    vec2 originR=i==0?vec2(-.84,-3.08):i==1?vec2(1.06,-3.16):vec2(.7,2.53);
    float radius=length((shimmered-originR)*vec2(.85,1.));
    float offset=(radius-.16)-.73*fract(now*.28+.3*float(i));
    circles+=.85*(1.-smoothstep(.003,.037,abs(offset)))*(1.-smoothstep(.27,.92,radius));
  }
  float moon=(.31+.64*spread+.15*lit);
  vec3 skyReflection=vec3(.157,.271,.264)*(.3+soft*.44+layer*.26);
  // Preserve colour when the view happens to face the key light.
  vec3 surplus=max(outgoingLight-vec3(.069,.601,.72),vec3(0.));
  outgoingLight-=surplus*(1.-.127/(.34+surplus));
  outgoingLight=outgoingLight*waterColor+moon*(.31*skyReflection+vec3(.17,.28,.31)*(.18*wash+.32*lip));
  outgoingLight+=moon*vec3(.59,.735,.62)*(.144*shimmer+.71*line+.532*circles);
`
function reflected(base,texture,params,type){
 const mat=paint(base,'silk-'+type,shader=>{
   shader.uniforms.pearl={value:texture};shader.uniforms.riverTime={value:params}
   shader.fragmentShader='uniform sampler2D pearl;\nuniform vec2 riverTime;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',reflection+'\n#include <opaque_fragment>')
 })
 mat.roughness=.419
 if(type!=='deep'){mat.transparent=true;mat.depthWrite=false}
 return mat
}

function dune(g,a,b){
 // Two narrow ruts, with crumbled edges and occasional pebbles, transition
 // into a flattened clay track where the wheels meet the unbroken table.
 const strips=[[-1.02,.001,0x97764a],[-.915,.013,0xc1955b],[-.782,.019,0xe3b46c],
   [-.58,.011,0xe1b370],[-.37,.012,0xdeac64],[-.338,.014,0xbb8349],[-.284,.008,0xac6f3f],
   [-.25,.009,0xb77d49],[-.216,.015,0xe2ae68],[0,.017,0xe2b674]]
 const section=[...strips,...strips.slice(0,-1).reverse().map(([v,y,c])=>[-v,y,c])]
 const count=Math.ceil((b-a)*6)
 let previous
 for(let i=0;i<=count;i++){
   const x=a+i/count*(b-a)
   const width=.938+.042*sin(x*5)+.052*cos(x*1.98)
   const row=section.map(([z,y,h])=>{
     const extent=Math.abs(z)**4
     const sc=.032*sin(8*x+z*2)+.12*sin(x*3)*extent
     const px=x+(a===.4?.67*z*z*Math.exp(-1.72*(x-a)):-.62*z*z*Math.exp(-1.54*(b-x)))
     return g.v(px,y+(g.rand()-.5)*.004,(z*width+sc)+.015*sin(x*11+z*3),h,.936+g.rand()*.12)
   })
   if(previous)for(let k=1;k<row.length;k++){
     const p=previous,q=row
     g.faces.push(p[k-1],p[k],q[k-1],q[k-1],p[k],q[k])
   }
   previous=row
   if(i&&i<count&&g.rand()>.26){
     const sign=g.rand()>.5?1:-1
     g.bud(g.rand()>.48?0xe1b172:0xb78247,x,.024,(.84+g.rand()*.19)*sign,.04+.088*g.rand(),.019,.034+g.rand()*.062,0,0,5)
   }
 }
}
function furrows(scene,mat){
 // Hand-shaped dry soil under the existing crop instances and travelling
 // dark wet strip. Keep the centres and its .238 H high-water surface free.
 const bed=new Clay(96)
 const border=contour([[-1.057,-1.228],[-.777,-1.293],[.462,-1.345],[.998,-1.24],[1.076,-.823],[1.095,.218],
    [1.047,.922],[.673,1.009],[-.299,.968],[-1.017,.904],[-1.091,.522],[-1.129,-.575]],3)
 slab(bed,border,[[.023,-.016,0x784423],[.014,.053,0x905534],[-.026,.094,0x925232],[-.093,.113,0x894d30]])
 for(const x of [-.675,0,.675]){
   const row=[[-.265,-1.201],[-.113,-1.277],[.178,-1.263],[.281,-1.154],[.271,-.683],[.319,-.274],
      [.278,.164],[.306,.404],[.263,.872],[.12,.934],[-.211,.939],[-.297,.844],[-.288,.494],[-.319,.052],
      [-.287,-.447],[-.309,-.846]].map(([u,z])=>[x+u+.027*(bed.rand()-.5),z+.036*(bed.rand()-.5)])
   slab(bed,contour(row,2),[[.014,.081,0x874827],[.009,.132,0x95512b],[-.031,.191,0xaf6838],[-.106,.218,0xba7541]])
   for(let j=0;j<13;j++){
     const dx=x+(j%2?1:-1)*(.067+bed.rand()*.178),dz=-1.05+j*.152
     const radius=.019+.034*bed.rand()
     bed.bud(j%2===0?0xd08b49:0xa76432,dx,.215-.043*(Math.abs(x-dx)/.265)**4,dz,radius,.018,radius*.849,0,0,5)
   }
 }
 const dry=bed.geo()
 for(const id of [1,2]){
    const plot=scene.getObjectByName('plot '+id)
    const bone=plot.getObjectByName('dry furrows')
    bone.geometry=dry
    bone.material=mat
    plot.getObjectByName('absorbed water').material=mat
 }
}
function inlet(scene,mat){
 // The path, total length, gradient and active water cells are still driven
 // by the simulation. Continuous strips share a section at every 0.1 H.
 const inlet=new Clay(414)
 const rim=contour([[-7.77,.484],[-7.3,.312],[-6.4,.298],[-4.52,.281],[-2.5,.415],
   [-2.314,.62],[-2.093,.815],[-2.17,1.09],[-2.628,1.24],[-3.049,1.082],[-3.917,1.186],
   [-5.19,1.124],[-5.81,1.191],[-6.729,1.132],[-7.441,1.19],[-7.772,.862]],3)
 slab(inlet,rim,[[0,-.04,0x906038],[-.019,.018,0xbe844c],[-.118,.03,0xc68d4c]])
 function trench(g,n,x0,z0,x1,z1,base,scale){
   const span=Math.hypot(x1-x0,z1-z0)
   const u=(x1-x0)/span,v=(z1-z0)/span
   const section=[[-.234,-.023,0x9e683d],[-.182,.036,0xb47a43],[-.153,.059,0xd79956],
    [-.124,.051,0xc28b4a],[-.108,.02,0x885735],[-.062,.016,0x76472b],[.062,.016,0x78492e],
    [.108,.02,0x885735],[.124,.051,0xc28b4a],[.153,.059,0xd79956],[.182,.036,0xb47a43],[.234,-.023,0x9e683d]]
   let previous
   for(let i=0;i<=n;i++){
     const d=span*i/n,x=x0+u*d,z=z0+v*d
     const row=section.map(([q,y,c])=>{
       const f=Math.abs(q)>.118&&i>0&&i<n?1:0
       const t=q*scale+f*((g.rand()-.5)*.013+.008*sin(i*.477+6*q))
       const mould=.008*sin(i*.693+q*11)+.004*sin(i*1.214+q*4)
       return g.v(x-v*t,base+y+f*mould,z+u*t,c,.931+g.rand()*.127)
     })
     if(previous)for(let j=1;j<row.length;j++){
       const a=previous,b=row
       g.faces.push(a[j-1],a[j],b[j-1],b[j-1],a[j],b[j])
     }
     previous=row
   }
 }
 trench(inlet,18,-6.804,.898,-2.632,.923,.016,.852)
 for(const x of [-6.5,-4])trench(inlet,4,x,.427,x,.762,.018,.682)
 for(let i=0;i<30;i++){
   const x=-7.56+i*.176,r=.056+inlet.rand()*.103
   inlet.bud(i%3===0?0xc58d4e:0xad733d,x,.033,1.043+.027*sin(i),r,r*.514,r*.764,0,0,6)
 }
 const mouth=scene.getObjectByName('furrow outlet')
 mouth.geometry=inlet.geo()
 mouth.material=mat
 const [straight,ramp]=scene.children.filter(g=>g.name==='overflow groove')
 const runs=scene.getObjectByName('channel flow')
 const start=straight.position.x-straight.scale.x/2
 const edge=straight.scale.x,z=straight.position.z
 const cells=60,length=cells*.1
 // The old render meshes still receive their transforms from irrigation.ts.
 // Reading them keeps the ditch in sync with the support variant and resets.
 straight.visible=ramp.visible=runs.visible=false
 const lip=new Clay(99)
 trench(lip,cells,start,z,start+length,z,0,1.04)
 // Press down the dam corners at the open end, leaving a low rounded lip.
 for(let i=0;i<lip.xyz.length;i+=3){
   const u=Math.max(0,1-(start+length-lip.xyz[i])/.185)
   const side=Math.min(1,Math.abs(lip.xyz[i+2]-z)/.18)
   lip.xyz[i]-=u*u*side*side*.056
   lip.xyz[i+1]-=Math.max(0,lip.xyz[i+1]-.009)*u*u*.837
 }
 const bed=place(scene,'Spillway · banks',lip.geo(),mat)
 const ribbon=new Clay(79)
 const cross=[[-.119,.02,0x228eab],[-.105,.035,0x28adbf],[-.076,.039,0x32beca],
   [.038,.041,0x41c6ce],[.063,.04,0x69d8d8],[.079,.039,0x98e6dc],[.102,.034,0x32bdc9],[.119,.02,0x238da3]]
 const width=cross.length
 for(let i=0;i<=cells;i++){
    for(let j=0;j<width;j++){
      const [side,y,colour]=cross[j]
      const t=side+.006*sin(i*.67+side*6)
      const v=ribbon.v(start+i*.1,y,z+t,colour,.95+ribbon.rand()*.089)
      if(j&&i)ribbon.faces.push(v-width-1,v-width,v-1,v-1,v-width,v)
    }
 }
 const sheet=place(scene,'Spillway · running water',ribbon.geo(),runs.material)
 const water=sheet.geometry
 const faces=water.index,at=water.attributes.position
 faces.setUsage(T.DynamicDrawUsage)
 at.setUsage(T.DynamicDrawUsage)
 const stride=(width-1)*6
 let depth=NaN,last=null
 const bend=x=>{
   // Round over the change of grade without changing either endpoint.
   const d=x-start-edge,r=.166
   const down=d<-r?0:d>=r?d:(d+r)*(d+r)/(4*r)
   return depth*down/(length-edge)
 }
 return s=>{
   const next=-2*ramp.position.y
   if(depth!==next){
      depth=next
      for(const [geo,source] of [[bed.geometry,lip],[water,ribbon]]){
         const attr=geo.attributes.position
         attr.array.set(source.xyz)
         for(let i=0;i<attr.count;i++)attr.setY(i,source.xyz[3*i+1]-bend(source.xyz[3*i]))
         if(geo===water)faces.array.set(ribbon.faces)
         attr.needsUpdate=true
         geo.computeVertexNormals()
         geo.computeBoundingSphere()
      }
      last=null
   }
   const occupied=s.water.channel
   // Never join two runs across a dry cell. Rounded fronts stay inside the
   // exact occupied interval, including tails downstream from the paper.
   if(last&&occupied.every((n,i)=>(n>0)===last[i]))return
   last=occupied.map(n=>n>0)
   let count=0
   for(let i=0;i<=cells;i++){
      const before=last[i-1]||false,after=last[i]||false
      if(!before&&!after)continue
      for(let j=0;j<width;j++){
         const v=i*width+j,k=v*3
         const side=cross[j][0]/.119
         const rim=before===after?0:(after?1:-1)*side*side
         const x=ribbon.xyz[k]+.036*rim
         at.setXYZ(v,x,ribbon.xyz[k+1]-bend(x)-Math.abs(rim)*.004,ribbon.xyz[k+2])
      }
      if(after){
        const k=i*stride
        for(let j=0;j<stride;j++)faces.array[count++]=ribbon.faces[k+j]
      }
   }
   sheet.visible=count>0
   water.setDrawRange(0,count)
   at.needsUpdate=faces.needsUpdate=true
 }
}
function crossing(scene,mat){
 const path=scene.getObjectByName('grain road · tracks')
 const road=new Clay(110)
 dune(road,.4,3.15)
 dune(road,10.85,17.9)
 for(const [s,t,r] of [[11.32,.89,.1],[12.36,.68,.08],[12.5,.86,.14],[15,-.87,.13],
    [14.88,-.78,.08],[16.2,.81,.13],[16.48,.95,.07],[17.35,-.67,.12]]){
   road.pebble(0xffbf4d,s,.73*r,-t,r,r*.79,r*.91,0,6)
   road.bud(0xe19935,s+.08,.03,-t+.1,r*.56,.043,r*.49)
 }
 path.geometry=road.geo();path.material=mat
 for(const name of ['near support','far support']){
    const support=scene.getObjectByName(name)
    // Keep the load-bearing section flat. Tiny alluvial lobes extend down
    // from the sides, with a separate silhouette on each bank.
    const east=name==='far support',sign=east?-1:1
    const coast=[[-.67,-2.14],[-.56,-2.193],[.083,-2.217],[.551,-2.172],
       [.725,-2.096],[.772,-1.82],[.706,-1.531],[.819,-1.238],[.793,-1.06],
       [.691,-.784],[.688,-.474],[.709,-.276],[.739,-.066],[.683,.22],
       [.682,.597],[.737,.826],[.713,1.035],[.815,1.276],[.791,1.465],
       [.706,1.685],[.753,1.989],[.633,2.172],[.262,2.195],[-.524,2.175],[-.666,2.11],[-.669,.343]]
    const shape=contour(coast.map(([x,z])=>[sign*x,sign*z]),3)
    const bank=new Clay(east?58:23)
    const plume=(x,z)=>Math.max(0,Math.min(1,(sign*x-.34)*3.42))*
      (.02+.068*Math.max(0,sin(z*5.2+sign*3.1))+.025*cos(z*3.43+sign))
    slab(bank,shape,[[.007,-.48,0x735043],[k=>.014+k,-.132,0x976a4c],
       [k=>.007+.73*k,-.061,0xad8057],[k=>-.016+.425*k,-.026,0xc49662],
       [-.068,0,0xd4a26c],[-.11,.001,0xd8af76]],plume)
    for(const [x,z,r] of [[.766,-1.865,.113],[.812,-1.329,.18],[.936,-1.108,.093],
       [.746,-.807,.082],[.71,.712,.06],[.781,1.091,.107],[.859,1.332,.16],[.765,1.59,.095]]){
       bank.pebble(z>0?0xa8907b:0xb69e85,x*sign,-.042,z*sign,r*.817,r*.461,r*1.129,.32*sign,8)
    }
    // Keep the top of the two bearing surfaces level in their moving frames.
    for(let side of [-1,1])for(let k=0;k<7;k++){
       const x=-.546+.18*k
       bank.bud(0x95623d,x,.0014,.278*side,.074,.0022,.036,0,0,5)
    }
    for(const end of [-1,1]){
      for(const [x,z,r] of [[-.498,1.86,.213],[-.231,2.074,.206],[-.22,1.868,.112],[.034,2.101,.157],[.381,2.118,.208],[.554,1.946,.189]]){
        bank.pebble(r>.20?0xa28972:0xba9777,x,r*.048,z*end,r*1.174,r*.653,r*.961,.27,7)
      }
      for(let i=0;i<8;i++){
        const p=-.52+bank.rand()*1.022,q=.98+bank.rand()*.772,r=.03+.051*bank.rand()
        bank.bud(i%2?0xb88b57:0xf2c786,p,.009,q*end,r*1.48,r*.363,r*.839,.1,0,5)
      }
    }
    support.geometry=bank.geo();support.material=mat
 }
}
function contourWater(list,y,color){
 const g=new Clay(4)
 const p=contour(list,4)
 slab(g,p,[[0,y-.018,color],[-.018,y,color]])
 return g.geo()
}
function bank(scene,base,shore){
 const sand=scene.getObjectByName('ford · 3H')
 const outline=[[-2.39,-.774],[-2.003,-.844],[-1.777,-.936],[-1.521,-.886],[-1.177,-.798],
   [-.614,-.832],[-.359,-.782],[.216,-.776],[.541,-.842],[1.15,-.814],[1.638,-.898],[1.86,-.957],[2.39,-.837],
 [2.54,-.38],[2.46,.18],[2.56,.61],[1.78,.79],[1.12,.96],[.52,.83],[-.29,.95],[-1.66,.84],[-2.28,.73],[-2.62,.06]]
 const ford=new Clay(33)
 slab(ford,contour(outline,5),[[.019,-.481,0x745444],[0,-.156,0xa27153],[-.048,-.029,0xcb9c68],[-.105,.004,0xe1b67d],[-.15,.006,0xdbb478]])
 for(const [x,z,r] of [[-2.267,-.657,.117],[-2.04,-.805,.149],[-1.874,-.77,.094],
   [1.893,-.825,.105],[2.076,-.745,.18],[2.23,-.66,.073]]){
   ford.pebble(x<0?0xab9074:0xb59975,x,-.005,z,r*1.136,r*.422,r*.821,.27,7)
 }
 for(let i=0;i<6;i++){
   const x=i*.458-1.146
   ford.pebble(0xe5c486,x,.008,Math.sin(i)*.14,.246,.014,.21,.147*i)
 }
 sand.geometry=ford.geo();sand.material=base
 const shallow=scene.getObjectByName('shallow crossing')
 shallow.geometry=contourWater([[-1.56,-.7],[-1.05,-.795],[-.4,-.687],[.31,-.774],[1.25,-.73],[1.49,-.56],
 [1.52,.1],[1.45,.54],[.95,.753],[.16,.715],[-.68,.75],[-1.28,.67],[-1.52,.51]],.035,0x38bcca)
 shallow.material=shore
}
export function stream(scene,base,turf){
 const params=new T.Vector2(0,1)
 const surface=id=>reflected(base,turf.tex,params,id)
 const river=scene.getObjectByName('channel · static water')
 // The original, simulation-shaped water sheet lives in the desk cut-out.
 // Its first triangle fan alone is replaced with a smooth water surface.
 const water=new T.Shape()

 let ix=0
 for(const [x,z,q] of [[8.2,-2.2,-1],[8.2,2.2,0],[5.8,2.2,1],[5.8,-2.2,2]]){
   for(let i=0;i<=12;i++){
     const a=(q+i/12)*Math.PI/2,[u,v]=along(x+1.306*cos(a),z+1.306*sin(a))
     water[ix++?'lineTo':'moveTo'](u,-v)
   }
 }
 const deep=new Clay(34)
 const t=new T.ShapeGeometry(water).rotateX(-Math.PI/2).translate(0,-.32,0)
 for(let i=0;i<t.attributes.position.count;i++)
   deep.v(t.attributes.position.getX(i),-.32,t.attributes.position.getZ(i),0x33aabe)
 deep.faces.push(...t.index.array)
 river.geometry=deep.geo();river.material=surface('deep')
 const soil=paint(base,'loam',shader=>{
   shader.uniforms.clayBits={value:turf.tex}
   shader.fragmentShader='uniform sampler2D clayBits;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float silt=texture2D(clayBits,tablePos.xz*.026).r;
    float crumbs=texture2D(clayBits,tablePos.xz*.123).r;
    outgoingLight*=.764+.242*silt+.185*crumbs;
    #include <opaque_fragment>`)
 })
 furrows(scene,soil)
 const flow=inlet(scene,soil)
 crossing(scene,soil)
 bank(scene,soil,surface('ford'))
 const flood=scene.getObjectByName('flood · bridge')
 const xz=[[-3.72,-2.02],[-3.1,-2.19],[-2.47,-2.18],[-2.1,-2.53],[-1.6,-2.67],[.42,-2.58],[1.9,-2.63],[2.31,-2.48],[2.6,-2.17],[3.52,-2.15],[3.84,-1.91],[3.88,-.21]]
 flood.geometry=contourWater([...xz,...xz.map(([x,z])=>[-x,-z])],.0165,0x29bacd)
 const wet=surface('rise')
 wet.opacity=.62;flood.material=wet
 const tracks=scene.getObjectByName('flood · wheel marks')
 tracks.geometry=contourWater([[-.69,-.58],[-.29,-.81],[.38,-.72],[.75,-.75],[.82,.23],[.64,.73],[-.34,.68],[-.72,.47]],.017,0x3ec5cd)
 tracks.material=surface('tracks');tracks.material.opacity=.8
 return (s,ui,quiet)=>{flow(s);params.set(quiet?0:ui.time,s.on?1:0)}
}


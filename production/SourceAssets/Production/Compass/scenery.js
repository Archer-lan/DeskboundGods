import * as T from 'three'
export {lathe,block,stem,bloom,intersects}
import {Clay,cos,sin,tau,slab,contour,clamp} from '../Stream/Garden/clay.js'

// All coordinates below are render coordinates (front = +Z). Each vignette
// has one coloured mesh and a separate moving part only when necessary.
const brass=0xe6a140,cream=0xffe3a7,oak=0x995431,dark=0x63372b,honey=0xffc85e
const leaf=[0x527d53,0x749544,0x99af48,0x7da556,0x3f7b64]
const dyes=[0xcd4e4b,0xf4b84a,0x388878,0xf48a57,0x8060a4,0xffdb86]
const axis=new T.Vector3(0,1,0),vec=new T.Vector3(),rot=new T.Quaternion()
function glow(g,fn){
 const i=g.rgb.length
 fn()
 ;(g.hot??=[]).push([i,g.rgb.length])
}
function mesh(g,mat,name,parent,parts,pick,shadow=false){
 const m=new T.Mesh(g.geo(),mat)
 m.name=name
 m.receiveShadow=true
 m.castShadow=shadow
 if(pick)m.userData.pick=pick
 else m.raycast=()=>{}
 if(g.hot)parts.push([m.geometry.attributes.color,g.rgb,g.hot])
 parent.add(m)
 return m
}
function lathe(g,x,y,z,profile,n=14,squash=1,petals=0){
 let prev
 for(const [h,r,c,side=0,f=1] of profile){
   const ring=[]
   for(let i=0;i<n;i++){
     const a=i*tau/n
     const notch=petals*cos(a*7)
     const radius=r*(1+.019*sin(3*a+.7)+.011*cos(4*a)+.062*notch)
     ring.push(g.v(x+side+radius*cos(a),y+h+r*(.012*sin(3*a)+.043*notch),z+radius*sin(a)*squash,c,(.955+.06*cos(a*5))*f))
   }
   if(prev)g.join(prev,ring)
   else g.cap(ring,g.v(x+side,y+h,z,c,.62),false)
   prev=ring
 }
 const [h,,c,side=0]=profile.at(-1)
 g.cap(prev,g.v(x+side,y+h,z,c,1.045))
}
function block(g,x,y,z,w,h,d,hex,r=.05){
 const a=w/2,b=d/2,s=Math.min(r,w*.39,d*.39)
 const o=[[-a+s,-b],[a-s,-b],[a,-b+s],[a,b-s],[a-s,b],[-a+s,b],[-a,b-s],[-a,-b+s]]
 const k=Math.min(h*.31,s*.58)
 slab(g,contour(o.map(([dx,dz])=>[dx+x,dz+z]),1),[[-k,y,hex,.62],[0,y+k,hex,.84],[0,y+h-k,hex],[-k,y+h,hex]])
}
function stem(g,c,a,b,r,t=r,n=6){
 const d=vec.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).length()
 rot.setFromUnitVectors(axis,vec.normalize())
 g.form(c,...a.map((v,i)=>(v+b[i])*.5),r,d*.5,r,[[-.992,1,.72],[.992,t/r,1]],n,0,0,.012,rot)
}
function crown(g,x,y,z,r,n=5){
 g.puff(0x65813d,x,y+r*.19,z,.96*r,.53*r,.874*r,0,0,6)
 for(let i=0;i<n;i++){
   const a=i*tau/n+.14
   g.bud(leaf[i%5],x+.43*r*cos(a),y+.41*r,z+.43*r*sin(a),.29*r,.77*r,.382*r,-a,-.85,6)
 }
}
function bloom(g,x,y,z,r,tint=0xffefbd){
 const k=g.rand()
 for(let i=0;i<5;i++){
   const a=tau*i/5+k
   g.bud(tint,x+.509*r*cos(a),y+.296*r*sin(a),z-.41*r*sin(a),.523*r,.327*r,.391*r,-a,.09,5)
 }
 g.bud(0xffb33c,x,y+.21*r,z+.107*r,.47*r,.425*r,.428*r,0,0,5)
}
function posy(g,x,y,z,r,tint){
 crown(g,x,y,z,r)
 bloom(g,x,y+.961*r,z+.288*r,.531*r,tint)
}
function windowPane(g,x,y,z,r){
 stem(g,dark,[x,y,z-.082],[x,y,z+.04],r*1.15,r*1.07,14)
 stem(g,brass,[x,y,z+.033],[x,y,z+.074],r,r*.91,14)
 glow(g,()=>stem(g,0xffbf55,[x,y,z+.068],[x,y,z+.086],r*.823,r*.80,14))
 for(const [u,v] of [[r*.892,0],[0,r*.886]])
   stem(g,oak,[x-u,y-v,z+.104],[x+u,y+v,z+.107],r*.085)
}
function gate(g,x,y,z,w,h,c){
 block(g,x,y,z,w,h,.115,dark,.045)
 stem(g,dark,[x,y+h,z-.063],[x,y+h,z+.054],w*.496,w*.497,13)
 block(g,x,y,z+.076,w*.832,h,.074,c)
 stem(g,c,[x,y+h,z+.029],[x,y+h,z+.114],w*.423,w*.406,13)
 stem(g,dark,[x,y+.026,z+.119],[x,y+h+w*.356,z+.119],.012)
 g.bud(brass,x+w*.245,y+h*.57,z+.155,.062,.064,.063)
}
function island(g,w,d){
 g.pebble(0x945932,0,.009,0,w,.121,d,0,16,.076)
 g.pebble(0x85a149,0,.09,0,w*.97,.127,d*.96,0,16,.061)
}
function vanes(){
 const g=new Clay(45)
 for(let i=0;i<4;i++){
   const a=i*tau/4
   const map=(x,y,z)=>[1.186*x*cos(a)-1.067*y*sin(a),1.186*x*sin(a)+1.067*y*cos(a),z]
   stem(g,oak,map(.057,.023,.031),map(.161,.419,.033),.051,.043)
   stem(g,oak,map(.156,.39,.033),map(.193,1.453,.037),.048,.034)
   stem(g,dark,map(.182,1.355,.009),map(-.351,1.356,-.09),.029)
   stem(g,brass,map(.164,.542,.009),map(-.132,.548,-.09),.021)
   let prev
   for(const [v,w,c] of [[.412,.242,0xd49749],[.51,.287,cream],[.831,.379,0xffedbb],[1.23,.493,0xffefbd],[1.304,.503,0xe37a47],[1.364,.517,cream],[1.401,.517,0xebc682]]){
     const p=[0,.51,1].map(u=>g.v(...map(.172-u*w,v-.044*sin(u*Math.PI),.036-.092*u+.093*sin(u*Math.PI)),c))
     if(prev)for(let j=0;j<2;j++)g.faces.push(prev[j],p[j],p[j+1],prev[j],p[j+1],prev[j+1])
     prev=p
   }
 }
 stem(g,oak,[0,0,-.548],[0,0,.136],.212,.179,14)
 g.puff(brass,0,0,.163,.155,.153,.112,0,0,10)
 return g
}
function mill(){
 const g=new Clay(412)
 island(g,1.528,1.272)
 lathe(g,0,0,0,[[.105,1.01,0x744539],[.24,.997,0x985e44],[.312,.92,0xb46c3f],
 [.353,.912,0xebb064],[.416,.879,0xffd59a],[2.38,.598,0xffe2a8],[2.498,.638,0xc66f40],[2.597,.714,oak]],18)
 lathe(g,0,0,0,[[2.472,.743,0x294c54],[2.526,.871,0x285764],[2.613,.887,0x357476],
 [2.695,.812,0x458d87],[2.962,.639,0x448483,.034],[3.235,.417,0x337476,.106],
 [3.415,.217,0x347272,.162],[3.523,.087,0x5fa18b,.178]],18)
 stem(g,brass,[.173,3.4,0],[.182,3.875,0],.037)
 g.bud(brass,.18,3.886,0,.088,.086,.083)
 const flag=[[.185,3.851,.008],[.773,3.754,.006],[.198,3.587,.007]].map(v=>g.v(...v,0xd94143))
 g.faces.push(...flag.reverse())
 gate(g,-.014,.171,.874,.531,.618,0x9b4c30)
 windowPane(g,0,1.665,.735,.241)
 for(const side of [-1,1]){
   for(let i=0;i<5;i++){
      const x=side*(.796+.149*(i%3)),z=-.573+i*.311,h=.52+.426*g.rand()
      stem(g,0xaca040,[x,.121,z],[x+side*.082,h,z],.028)
      g.puff(i%2?0xf4b548:0xeaa03b,x+side*.071,h,z,.095,.239,.099,0,-side*.245,6)
   }
   posy(g,side*.669,.164,.832,.302,side>0?0xffb740:0xfff0bf)
 }
 g.pebble(0xd6af82,0,.189,1.093,.418,.052,.213)
 return g
}

function berry(g,x,y,z,r,c,home=false){
 const h=r*(home?1.304:1.084)
 lathe(g,x,y,z,[[0,r*.447,0xc4865e],[h*.14,r*.413,0xeec08a],[h*.59,r*.273,0xffd6a6],[h*.89,r*.327,cream],[h,r*.487,0xe0a36d]],home?15:9)
 const top=y+h
 const tilt=.083*r
 const n=home?22:r>.411?11:9
 lathe(g,x,top,z,[[0,r*.227,0xd9996e],[-.065*r,.655*r,0xe8baa4],[-.04*r,.911*r,0xffe6b9],
    [.008*r,r,0xf79074],[.074*r,1.019*r,c],[.208*r,.98*r,c],[.445*r,.831*r,c,tilt*.4],
    [.634*r,.61*r,c,tilt],[.731*r,.374*r,c,tilt*1.34],[.77*r,.149*r,c,tilt*1.61]],n,.941)
 // Cream freckles follow the curved bonnet. Their inside ends are buried.
 for(let i=0;i<(home?17:7);i++){
   const a=2.39996*i
   const t=i%3,u=[.81,.522,.249][t],b=[.457,.686,.758][t]
   const w=r*(.067+.073*g.rand())
   const px=x+tilt*(1.65-u)+cos(a)*u*r
   const pz=z+sin(a)*u*r*.941
   g.form(i%5===0?0xffce87:0xffeec8,px,top+r*(b-.006),pz,w,w*.514,w*.953,[[.018,1,.982]],home?8:6,-a,[-.816,-.429,-.153][t],.016)
 }
 if(home){
    gate(g,x-.028,y+.015,z+.381*r,.477,.569,0x477d71)
    windowPane(g,x-.011,y+.981*r,z+.309*r,.158)
    for(const side of [-1,1])posy(g,x+side*.567*r,y,z+.261*r,.246*r,side>0?0xffefb5:0xf1a644)
 }
}
function story(){
 const g=new Clay(150)
 const w=4.13,d=2.55
 block(g,0,.008,0,w,.113,d,0x20404d,.113)
 block(g,0,.098,0,w-.16,.244,d-.161,0xf2c98e,.095)
 block(g,0,.192,0,w-.127,.052,d-.12,0xc68e5b,.05)
 block(g,0,.31,0,w,.128,d,0x25566a,.112)
 block(g,-1.994,.019,0,.253,.416,d,0x275160,.117)
 for(const sign of [-1,1]){
   block(g,sign*1.93,.437,0,.034,.016,2.273,brass,.015)
   block(g,0,.437,sign*1.119,3.88,.015,.038,brass,.015)
   for(const j of [-1,1])g.bud(0xf8c66a,sign*1.812,.456,j*1.006,.083,.023,.078)
 }
 const ribbon=[[.866,.27,1.168],[1.233,.27,1.169],[1.197,.057,1.796],[1.067,.119,1.614],[.85,.056,1.78]].map(v=>g.v(...v,0xcf4a47))
 for(const i of [0,1,2,0,2,3,0,3,4])g.faces.push(ribbon[i])
 g.pebble(0x5a7c38,-.084,.49,.022,1.689,.132,.937,0,16)
 berry(g,-.29,.588,-.115,.965,0xb93761,true)
 berry(g,.912,.573,.021,.549,0xec6841)
 berry(g,1.393,.552,.397,.30,0xc23e51)
 berry(g,-1.342,.54,.021,.391,0xe95a49)
 for(const [x,z,r,c] of [[-.956,.646,.24,cream],[.496,.693,.28,0xffdb73],[1.106,.61,.191,0xfff1cd],[-1.397,.511,.268,0xf9c552]]){
    posy(g,x,.495,z,r,c)
 }
 for(let i=0;i<3;i++)g.pebble(0xf2d199,-.31+i*.071,[.59,.579,.515][i],.554+.219*i,.21,.045,.115,.1,7)
 return g
}
function crook(){
 const g=new Clay(72)
 island(g,1.234,.953)
 lathe(g,.223,0,-.04,[[.11,.612,oak],[.185,.643,brass],[.269,.56,0xcc8c53],
 [.295,.465,0x266d74],[.646,.429,0x518f87],[.706,.558,brass],[.764,.565,0xc99050],[.772,.467,0xe9ac60]],13)
 for(let i=0;i<4;i++)stem(g,i===2?0xffbf60:0x396d6b,[.224,.31+i*.084,-.04],[.224,.365+i*.084,-.04],.475,.466,12)
 const arch=[[.27,.655,-.035],[.512,1.318,-.162],[.611,1.943,-.06],[.588,2.36,0],[.461,2.656,0],[.227,2.815,0],[-.038,2.807,0],[-.207,2.688,0],[-.251,2.438,0]]
 const path=new T.CatmullRomCurve3(arch.map(v=>new T.Vector3(...v)))
 const frames=path.computeFrenetFrames(16,false)
 let prev
 for(let i=0;i<=16;i++){
    const p=path.getPointAt(i/16),r=.106-i*.003
    const row=[]
    for(let j=0;j<8;j++){
       const a=tau*j/8
       const v=vec.copy(p).addScaledVector(frames.normals[i],r*cos(a)).addScaledVector(frames.binormals[i],r*sin(a))
       row.push(g.v(v.x,v.y,v.z,i<5?0x407854:0x739040))
    }
    if(prev)g.join(prev,row,true)
    prev=row
 }
 for(const [x,y,z,r,a] of [[.785,1.078,.088,.537,-.877],[.859,1.73,-.13,.368,-.833],[.13,1.052,-.235,.36,.744],[.295,2.866,-.031,.245,-.33]]){
    g.puff(leaf[3],x,y,z,.437*r,r,.449*r,.12,a,8)
 }
 for(const [x,z,r,c] of [[-.644,.04,.422,0xff9a42],[-.334,.376,.341,0xfeefb7],[.74,.172,.38,0xffbf42],[.21,.62,.261,cream]]){
    posy(g,x,.128,z,r,c)
 }
 return g
}
function cloche(){
 const g=new Clay(433)
 stem(g,brass,[0,.046,0],[0,-.091,0],.133,.143,9)
 lathe(g,0,0,0,[[-.735,.548,0xfbda78],[-.677,.529,0xffbd42],[-.54,.413,0xe98b35],
 [-.292,.326,0xf5a641],[-.182,.238,0xfccd66],[-.128,.161,0x749638]],21,1,1)
 for(let i=0;i<5;i++){
   const a=tau*i/5
   g.bud(i%2?0x88a23c:0x588e52,.147*cos(a),-.175,.147*sin(a),.094,.191,.137,-a,.88)
 }
 glow(g,()=>g.puff(0xffd361,0,-.904,0,.253,.276,.253,0,0,10))
 g.bud(brass,0,-1.16,0,.061,.077,.067)
 return g
}
function garland(){
 const g=new Clay(531),pole=0x915232
 // A taut thread just under the eaves with two shallow arcs.
 const points=[[-4.78,2.19,-3.235],[.072,2.247,-4.021],[3.534,2.21,-3.22]]
 for(const [x,y,z] of points){
    stem(g,pole,[x,.021,z],[x,y+.084,z],.047,.031,6)
    g.bud(0xffbb4d,x,y+.064,z,.082,.087,.082)
 }
 for(let i=0;i<2;i++){
   const p=points[i],q=points[i+1]
   const at=u=>p.map((x,j)=>x+(q[j]-x)*u-(j===1?.37:j===2?-.126:0)*4*u*(1-u))
   for(let j=0;j<7;j++){
     const t=(j+.5)/7,a=at(t-.049),b=at(t+.049),c=at(t)
     stem(g,pole,at(j/7),at((j+1)/7),.021,.021,4)
     const hex=dyes[(j+3*i)%6],v=[]
     for(const p of [a,b,[c[0]+.016,c[1]-.41,c[2]+.104]])v.push(g.v(...p,hex))
     g.faces.push(v[0],v[2],v[1])
   }
 }
 return g
}

// Tiny raised foil on the fixed cloth cover. Ruler and tissue still sit
// on EN03's original, perfectly level Y=1 face and keep their own hit tests.
function gilt(){
 const g=new Clay(543),gold=0xe5b967,blue=0x417279
 function curve(points,w,c,y=1.005){
   const left=[],right=[]
   for(let i=0;i<points.length;i++){
      const [x,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)]
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),dx=-w*sin(angle),dz=w*cos(angle)
      left.push(g.v(x-dx,y,z-dz,c));right.push(g.v(x+dx,y,z+dz,c))
      if(i)g.faces.push(left[i-1],right[i-1],left[i],left[i],right[i-1],right[i])
   }
 }
 function star(x,z,r,c=gold){
   const k=g.v(x,1.009,z,c,1.21),ring=[]
   for(let i=0;i<8;i++){
     const a=i*tau/8,d=i%2?r*.32:r
     ring.push(g.v(x+d*cos(a),1.006,z+d*1.377*sin(a),c,.94))
   }
   g.cap(ring,k)
 }
 function twig(x,z,d,a){
   const path=[]
   for(let i=0;i<10;i++){
     const f=i/9,v=x+f*d,u=z+sin(f*4.228)*.118*a
     path.push([v,u])
     if(i>0&&i<9){
       const sign=i%2?1:-1
       g.bud(i%3===0?gold:blue,v+.048*Math.sign(d),1.008,u+.091*sign,.077,.003,.156,
         sign*Math.sign(d)*.682,0,7)
     }
   }
   curve(path,.014,0xb68346)
 }
 for(const z of [4.48,7.305]){
    const side=z<6?-1:1
    twig(9.645,z,1.632,side)
    twig(14.351,z,-1.622,side)
    for(const x of [9.418,14.611]){
       star(x,z,.144)
       star(x+.175,z+.171*side,.058)
       star(x-.159,z-.152*side,.045)
    }
 }
 // The crescent peeks over the ruler. Its smaller stars remain below.
 const mx=11.757,mz=4.914
 let prev
 for(let i=0;i<=17;i++){
    const a=-1.91+i*3.82/17
    const x=mx-.497*cos(a),z=mz+.516*sin(a)
    const ring=[g.v(x,1.005,z,0xe0a455),g.v(x+.249*cos(a*.822),1.005,z,0xffdf8a)]
    if(prev)g.faces.push(prev[0],ring[0],ring[1],prev[0],ring[1],prev[1])
    prev=ring
 }
 star(mx+.233,mz-.056,.151,0xffd381);star(mx+.533,mz-.243,.069)
 for(let i=0;i<23;i++){
   const a=i*2.3999,rad=.73+.792*g.rand()
   star(12+1.29*rad*cos(a),5.86+.881*rad*sin(a),.025+.057*g.rand(),i%3?blue:gold)
 }
 for(let i=0;i<3;i++)star(11.67+i*.299,i===1?7.213:7.256,i===1?.162:.063)
 // A silk bookmark bending from inside the fore edge down to the wood.
 let before
 const weave=[[-.22,0xac2436],[-.187,0xe96b50],[-.167,0xffb34e],[-.147,0xdc3946],
   [0,0xd1364c],[.147,0xd1364c],[.167,0xffb34e],[.187,0xe46549],[.22,0xa12940]]
 for(const [x,y,z] of [[9.45,.594,7.895],[9.446,.593,8.078],[9.425,.553,8.223],[9.368,.28,8.463],
    [9.284,.072,8.728],[9.17,.028,9.029],[9.098,.023,9.372]]){
   const p=weave.map(([u,c])=>g.v(x+u,y+.014*cos(u*13),z+.169*u-(z>9.3?.186*(1-Math.abs(u)/.22):0),c))
   if(before)for(let j=0;j<p.length-1;j++)g.faces.push(before[j],p[j],p[j+1],before[j],p[j+1],before[j+1])
   before=p
 }
 return g
}
// Loose pressed sprigs frame the front margin, never the central lane.
function margin(){
 const g=new Clay(382)
 for(const side of [-1,1]){
    const x=side<0?-10.95:11.946,z=side<0?9.327:9.358
    const at=t=>[x-t*side,.083+.017*t,z-.295*t+.121*sin(t*3)]
    for(let i=0;i<9;i++){
      const t=i*.296
      stem(g,0x849344,at(t),at(t+.293),.04-i*.003,.038-i*.003,4)
      const [u,y,v]=at(t)
      const a=i%2?1:-1,r=.364-.018*i
      g.bud(leaf[(i+2)%5],u-side*r*.675,y+.069,v+r*.584*a,r*1.249,.105,.623*r,side*a*.736,0,7)
      if([1,4,8].includes(i))bloom(g,u-.038,y+.117,v+.103*a,r*.94,i===4?cream:0xffbc43)
    }
    for(let i=0;i<6;i++){
       const [u,,v]=at(1.932+1.65*g.rand())
       g.bud(i%2?0xffbb46:0xf88b57,u,.022,v+1.021*g.rand()-.39,.127,.029,.073,g.rand()*3,0,6)
    }
    const c=side<0?0xe6593f:0xc6445b
    berry(g,x-.225*side,.01,z+.112,.483,c)
    berry(g,x-.951*side,.006,z+.206,.271,side<0?0xd23a55:0xfb8653)
 }
 return g
}

// Keep movable pieces and camera moves clear of the pop-up scenery.
function intersects(group,pose,w,d,padding){
 if(!pose)return false
 const a=pose.angle||0,x=pose.x-group.position.x,z=-pose.z-group.position.z
 return Math.hypot(Math.max(0,Math.abs(x*cos(a)-z*sin(a))-w),Math.max(0,Math.abs(z*cos(a)+x*sin(a))-d))<padding
}
const bounds={pencil:[4,.55],eraser:[.8,.7],cup:[1.77,1.77],cookie:[.32,.27],cap:[1.07,1.07],paper:[1.275,1.05],ruler:[2,.625]}
function blocked(o,s,r,h,camera,preview){
 if(preview){
    const d=bounds[preview.id]
    if(d&&intersects(o,preview.pose,d[0],d[1],r))return true
 }
 const w=s.water
 if(intersects(o,s.pencil,4,.55,r)||intersects(o,s.eraser,.8,.7,r)||intersects(o,w.cup,1.77,1.77,r)||
   intersects(o,w.paper,1.275,1.05,r)||intersects(o,w.ruler,2,.625,r)||intersects(o,w.cap,1.07,1.07,r))return true
 if(s.gifts.some(p=>intersects(o,p,.286,.286,r)))return true
 for(const p of s.night.homes)if(intersects(o,p,1.23,1.195,r))return true
 for(const a of [s.night.granary,s.night.station])if(a.start>=0&&intersects(o,a.pose,1.16,1.17,r))return true
 if(camera){
   const p=vec.copy(o.position)
   p.y=h*.58
   p.applyMatrix4(camera.matrixWorldInverse)
   if(p.z>-5.15&&p.z<.81&&Math.hypot(p.x,p.y)<1.04* Math.max(h,r))return true
 }
 return false
}
// One transparent pass for four contact shadows and the local candle glows.
// Faces follow the sky-facing plane for ground shadows and the camera for
// candlelight. Neither part can participate in picking or simulation lighting.
function pageLights(scene,wind,book,bell,flower){
 const material=new T.ShaderMaterial({
   transparent:true,depthTest:true,depthWrite:false,toneMapped:false,
   blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   vertexShader:`varying vec2 disk;varying float power;
    void main(){
      disk=position.xy;
      power=instanceMatrix[2][2];
      vec4 p=modelViewMatrix*instanceMatrix[3];
      if(power>0.) p.xy+=disk*instanceMatrix[0][0];
      else p=modelViewMatrix*instanceMatrix*vec4(position.x,0.,position.y,1.);
      gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`varying vec2 disk;varying float power;
    void main(){
      float r=length(disk);
      if(r>=1.)discard;
      float k=1.-r;
      if(power>0.)gl_FragColor=vec4(vec3(1.,.62,.21)*(k*k*(.72+.28*k)*power),0.);
      else gl_FragColor=vec4(vec3(.097,.023,.004),1.)*(-power)*(k*k*(3.-2.*k));
    }`
 })
 const lens=new T.InstancedMesh(new T.PlaneGeometry(2,2),material,10)
 lens.name='Bookends · candlelight'
 lens.frustumCulled=false
 lens.raycast=()=>{}
 lens.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const m=new T.Matrix4()
 const press=(x,z,w,d)=>{
   // Negative Z scale marks a stationary shadow.
   m.makeScale(w,1,-d).setPosition(x,.012,z)
   lens.setMatrixAt(lens.count++,m)
 }
 lens.count=0
 for(const x of [-10.95,11.946]){
   const side=Math.sign(x)
   press(x-side*.46,9.38,1.08,.663)
   press(x-side*1.788,8.864,1.316,.474)
 }
 scene.add(lens)
 function light(x,y,z,r,w){
    m.makeScale(r,r,w).setPosition(x,y,z)
    lens.setMatrixAt(lens.count++,m)
 }
 let night=false
 return (s,camera)=>{
   if(s.on&&!night)return
   night=!s.on
   lens.count=4
   if(night){
     if(wind.visible)light(-8.088,1.682,-4.222,.693,.789)
     if(book.visible)light(-10.057,1.202,6.127,.514,.589)
     if(bell.visible){
       vec.set(0,-.959,.094).applyQuaternion(flower.quaternion).add(flower.position)
         .applyQuaternion(bell.quaternion).add(bell.position)
       // Put the halo on the visible surface of the bead, behind the rim.
       if(camera)vec.lerp(camera.position,.239/Math.max(2,camera.position.distanceTo(vec)))
       light(vec.x,vec.y,vec.z,.835,.814)
     }
     for(const x of [-10.95,11.946]){
       const side=Math.sign(x)
       light(x-side*1.23,.318,8.799,.422,.643)
     }
   }
   lens.instanceMatrix.needsUpdate=true
 }
}

export function installScenery(scene,paint,low,desk){
 const mat=paint(),flat=paint(),parts=[]
 flat.side=T.DoubleSide
 const group=(name,x,z,angle)=>{
    const m=new T.Group()
    m.name=name;m.position.set(x,0,z);m.rotation.y=angle
    scene.add(m)
    return m
 }
 const wind=group('Paper sails',-8.17,-5.16,.087)
 const book=group('Once upon a berry',-9.66,5.65,-.178)
 const bell=group('Harebell',13.445,-.085,-.21)
 mesh(mill(),mat,'Windmill · tower',wind,parts,'mill',true)
 const sails=mesh(vanes(),flat,'Windmill · sails',wind,parts,'mill',true)
 sails.position.set(0,2.53,1.045)
 mesh(story(),flat,'Wild strawberry lodge',book,parts,'storybook',true)
 mesh(crook(),mat,'Harebell · stem',bell,parts,'bell',true)
 const flower=mesh(cloche(),mat,'Harebell · lamp',bell,parts,'bell')
 flower.position.set(-.245,2.51,0)
 flower.rotation.x=-.299
 const flags=mesh(garland(),flat,'Festival · bunting',scene,parts)
 mesh(gilt(),flat,'Cloth cover · pressed crescent',scene,parts)
 mesh(margin(),flat,'Pressed wildflowers',scene,parts)
 const trim=flags.geometry.attributes.position
 const fixed=trim.array.slice()
 const detail=document.getElementById('detail')
 const light=low?null:pageLights(scene,wind,book,bell,flower)
 let energy=-1,stamp=-9999,phase=0
 const sweep=d=>{const a=tau*clamp(d/60);return a-sin(a)}
 return (s,ui)=>{
    const quiet=low||desk?.calm||detail?.getAttribute('aria-pressed')==='false'
    const t=ui.time
    const life=s.life||{}
    const event=life.mill??-9999
    if(stamp!==event){
       // Preserve the shaft's angle when a second stroke interrupts a turn.
       phase=event>stamp&&stamp>=0?(phase+sweep(event-stamp))%tau:0
       stamp=event
    }
    const swing=clamp((t-(life.bell??-9999)/20)/1.5)
    wind.visible=!blocked(wind,s,.905,4,desk?.camera,ui.preview)
    book.visible=!blocked(book,s,1.875,2.5,desk?.camera,ui.preview)
    bell.visible=!blocked(bell,s,.862,2.9,desk?.camera,ui.preview)
    sails.rotation.z=.617-(quiet?0:t*.247+phase+sweep(t*20-stamp))
    flower.rotation.z=quiet?0:.049*sin(t*1.43)+.461*sin(swing*tau*2.62)*(1-swing)**1.4
    flags.visible=s.night.homes.every((p,i)=>Math.hypot(p.x-[-4.1,-.4,2.85][i],p.z-[4.7,5.55,4.7][i])<.08)
    if(flags.visible){
      for(let j=0;j<trim.count;j++){
         const i=3*j
         // Pointed ends alone can lift away from the rope.
         if(fixed[i+1]>1.782||fixed[i+1]<1.191)continue
         trim.array[i+2]=fixed[i+2]+(quiet?0:.067*sin(2.071*t+fixed[i]*1.484))
      }
      trim.needsUpdate=true
    }
    light?.(s,desk?.camera)
    const lit=s.on?1:9.34
    if(energy!==lit){
       energy=lit
       for(const [attr,col,rows] of parts){
          for(const [a,b] of rows)for(let j=a;j<b;j++)attr.array[j]=col[j]*energy
          attr.needsUpdate=true
       }
    }
 }
}


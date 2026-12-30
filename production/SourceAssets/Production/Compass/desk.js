// The desk is packed in loose, overlapping groups like a book illustrator's workbench.
// Render coordinates in H. A positive Z moves towards the binding at the front.
import * as T from 'three'
export {here,polygon,strip,ribbon,line,star,disk,ring,leaf,sprig,button,lathe,block,stem,bloom,keepClear,pt}
import {furnish} from './rim.js'
import {Clay,cos,sin,tau,clamp,place} from '../Stream/Garden/clay.js'
import {lathe,block,stem,bloom,intersects} from './scenery.js'
const gold=0xe8ab51,sun=0xffd475,ink=0x244657,night=0x20374b,teal=0x2c706e,berry=0xb4373e,
      page=0xffe2ae,biscuit=0xcf9056,red=0xd85540,coffee=0x703b29,choc=0x4e3027
const greens=[0x3a6c55,0x599258,0x759a42,0x437e66,0x87b14c,0x9ab75e]
const pt=(x,y,z)=>new T.Vector3(x,y,z)
function here(g,x,y,z,yaw,f){
 const start=g.xyz.length,c=cos(yaw),s=sin(yaw)
 f()
 for(let i=start;i<g.xyz.length;i+=3){
    const u=g.xyz[i],v=g.xyz[i+2]
    g.xyz[i]=x+c*u+s*v;g.xyz[i+1]+=y;g.xyz[i+2]=z-s*u+c*v
 }
}
function polygon(g,c,p){
 const ids=p.map(a=>g.v(...a,c))
 for(let j=1;j+1<ids.length;j++)g.faces.push(ids[0],ids[j+1],ids[j])
}
function strip(g,c,list){
 let last
 for(const [a,b,y=.022] of list){
    const r=[g.v(a[0],y,a[1],c),g.v(b[0],y,b[1],c)]
    if(last)g.faces.push(last[0],r[0],last[1],last[1],r[0],r[1])
    last=r
 }
}
function ribbon(g,c,y,w,pts,n=20){
 const path=new T.CatmullRomCurve3(pts.map(([x,z])=>pt(x,y,z)))
 const f=[]
 for(let j=0;j<=n;j++){
   const t=j/n,p=path.getPoint(t),q=path.getTangent(t),u=q.z*w,v=-q.x*w
   f.push([[p.x-u,p.z-v],[p.x+u,p.z+v],y])
 }
 strip(g,c,f)
}
function line(g,c,points,r=.02,n=16){
 const path=new T.CatmullRomCurve3(points.map(p=>pt(...p))).getPoints(n)
 for(let i=0;i<n;i++)stem(g,c,path[i].toArray(),path[i+1].toArray(),r,r,5)
}
function star(g,x,y,z,r,c=gold,upright=false,n=4){
 const mid=g.v(x,y+.003,z,c,1.27),ring=[]
 for(let j=0;j<n*2;j++){
    const a=-tau/4+j*tau/(2*n),l=j%2?r*.37:r,h=sin(a)*l
    ring.push(g.v(x+l*cos(a),upright?y-h:y,upright?z:z+h,c,1.19))
 }
 g.cap(ring,mid)
}
function disk(g,x,y,z,r,c,n=14){
 const a=[]
 for(let j=0;j<n;j++)a.push(g.v(x+r*cos(tau*j/n),y,z+r*sin(tau*j/n),c))
 g.cap(a,g.v(x,y+.001,z,c))
}
function ring(g,x,y,z,r,w,c,n=24){
 let a=[]
 for(let i=0;i<=n;i++){
   const u=cos(tau*i/n),v=sin(tau*i/n)
   a.push([[x+u*(r-w),z+v*(r-w)],[x+u*(r+w),z+v*(r+w)],y])
 }
 strip(g,c,a)
}
// Folded leaves with a raised vein. Separate highlight on the face towards the desk light.
function leaf(g,x,y,z,dx,dy,dz,width,c,arch=.14){
 const l=Math.hypot(dx,dz)||.01,a=-dz/l*width,b=dx/l*width
 let last
 for(const t of [0,.32,.57,.78,1]){
   const s=sin(t*Math.PI),v=s**.68*(1.18-.38*t)
   const row=[-1,0,1].map(k=>g.v(x+t*dx+a*k*v,y+t*dy+s*(arch+(k===0?.34:0)*width)+width*k*s*.2,z+t*dz+b*k*v,c,(.6+t*.54)*(1.06+k*.13)))
   if(last)for(let i=0;i<2;i++)g.faces.push(last[i],row[i+1],row[i],last[i],last[i+1],row[i+1])
   last=row
 }
}
function sprig(g,x,y,z,a,r,berries=true){
 here(g,x,y,z,a,()=>{
   const at=t=>[t*r,.06+t*.14,.182*r*sin(3*t)]
   stem(g,0x637642,at(0),at(.53),.033,.024)
   stem(g,0x637642,at(.53),at(.99),.024,.015)
   for(let i=0;i<8;i++){
     const t=i/10+.12,q=i%2?1:-1,d=r*(.34-.11*t)
     leaf(g,...at(t),d*.69,d*.098,d*q*.8,.27*d,greens[(i+1)%6],.1)
     if(berries&&[2,5,7].includes(i)){
       const [x,h,z]=at(t)
       g.puff(i===7?0xd95240:0xb6323c,x,h+.094,z+.13*q,.134,.133,.14,0,0,8)
       g.bud(0xffc483,x-.034,h+.184,z+.13*q+.076,.034,.026,.023)
     }
   }
 })
}
function pot(g){
 lathe(g,0,0,0,[[.013,1.07,0x83402d],[.13,1.19,0xc16040],[.26,1.15,0xda714a],[.37,1.08,0xac4832],[1.22,1.35,0xd87553],[1.28,1.36,page],[1.36,1.4,0xffda95],[1.42,1.36,0xd65b3d],[1.68,1.52,0xd36549],[1.86,1.55,0xe6905c],[1.9,1.45,0xfbb771],[1.78,1.24,coffee],[1.68,1.12,choc]],21)
 for(let j=0;j<16;j++){
   const a=j*tau/16
   here(g,1.237*sin(a),.86,1.237*cos(a),a,()=>star(g,0,0,.019,j%2?.08:.225,page,true))
 }
 for(let i=0;i<29;i++){
   const a=i*2.397,l=1.1+g.rand()*1.03,t=i%4,h=[2.29,.83,1.51,-.45][t]+g.rand()*.6
   const w=.31+g.rand()*.354
   leaf(g,.62*cos(a),1.72,.62*sin(a),l*cos(a),h,l*sin(a),w,greens[(i*3+t)%6],.55)
 }
 for(const [x,y,z,r] of [[-1.48,3.13,.86,.472],[.94,3.78,.85,.37],[.47,2.74,1.38,.325],[-.52,4.17,.69,.33]]){
   stem(g,greens[2],[0,1.73,0],[x,y,z],.046,.032)
   bloom(g,x,y,z,r,page)
 }
 for(const side of [-1,1]){
   const path=t=>[side*(1.29+t*.507+.13*sin(t*6)),1.99-1.91*t,1.21+.52*t]
   for(let i=0;i<8;i++){
     const p=path(i/8)
     stem(g,greens[1],p,path((i+1)/8),.039,.028,5)
     leaf(g,...p,(i%2?1:-1)*.481,-.245,.21,.208,greens[(i+1)%6])
   }
 }
}
function tome(g,x,y,z,a,w,h,d,c,c2){
 here(g,x,y,z,a,()=>{
   block(g,0,0,0,w,.1,d,c,.13)
   block(g,0,.086,0,w-.186,h-.18,d-.125,0xe5bc82,.086)
   for(const u of [.25,.48,.67])block(g,0,h*u,0,w-.171,.024,d-.119,0xf9db9f,.03)
   block(g,0,h-.1,0,w,.1,d,c,.15)
   const side=d/2-.106
   block(g,0,.016,side,w-.025,h-.032,.354,c2,.155)
   for(const a of [-1,1]){
     for(const b of [.28,.381,1.017]){
        block(g,a*(w/2-b),.062,side+.172,b>1?.094:.047,h-.123,.064,gold,.023)
     }
     for(const v of [.158,h-.182])block(g,a*(w*.25-.167),v,side+.176,w*.5-1.017,.026,.028,0xf3c270,.009)
     for(const u of [.704,1.136,1.434])star(g,a*u,h*.5,side+.206,u===.704?.108:.065,sun,true)
   }
   star(g,0,h*.51,side+.211,.26,gold,true,6)
   const l=w*.5-.41,b=d*.5-.29
   ribbon(g,gold,h+.011,.023,[[-l,-b],[-l,b]],2);ribbon(g,gold,h+.011,.023,[[l,-b],[l,b]],2)
   for(const j of [-1,1]){
      ribbon(g,gold,h+.011,.02,[[-l,j*b],[l,j*b]],2)
      for(const k of [-1,1])star(g,l*k,h+.02,b*j,.174,sun)
   }
   ring(g,0,h+.02,0,.81,.017,gold)
   star(g,0,h+.023,0,.646,sun,false,8)
 })
}
function books(g){
 tome(g,0,0,0,-.065,6.44,.854,3.37,0x914432,0xac4934)
 tome(g,-.31,.86,.08,.104,5.85,.997,3.61,teal,0x245d64)
 tome(g,-.056,1.86,-.127,-.107,5.41,.593,3.17,0x77404a,0x904552)
 // A bookmark hangs down the spine and ends in a brass charm.
 line(g,gold,[[1.42,2.47,.56],[1.44,2.45,1.64],[1.473,2.24,1.89],[1.5,1.85,1.96],[1.536,1.321,1.98]],.043,10)
 star(g,1.544,1.188,1.99,.244,sun,true,5)
}
function bird(g){
 for(const k of [-1,1]){
   stem(g,coffee,[.139*k,.009,.002],[.143*k,.46,.035],.039)
   stem(g,coffee,[.139*k,.027,-.034],[.143*k,.028,.181],.038)
 }
 for(let i=-1;i<=1;i++)g.puff(i===0?ink:teal,i*.144,.603,-.68,.138,.092,.535,i*-.105,0,7)
 g.puff(0x326572,0,.685,0,.569,.515,.627,0,0,12,.023)
 g.puff(0xffce86,0,.622,.235,.501,.428,.463,0,0,12,.016)
 g.puff(0x337884,0,1.042,.225,.476,.462,.472,0,0,12,.013)
 g.puff(0xef783e,0,.964,.453,.429,.37,.318,0,0,12,.018)
 for(const i of [-1,1]){
   g.puff(0x25546b,i*.451,.667,-.068,.177,.296,.487,0,0,10)
   g.puff(0x50968d,i*.525,.758,-.131,.136,.172,.366,0,0,9)
   g.puff(0x281f25,i*.325,1.11,.584,.076,.093,.084,0,0,9)
   g.bud(0xfffbd2,i*.326-.012,1.148,.65,.027,.025,.032)
 }
 stem(g,gold,[0,.98,.71],[0,.937,1.021],.137,.01,7)
}

// The pop-up has a visible book gutter, foil-edged paper peaks and folded trees.
function castle(g){
 for(const side of [-1,1]){
   const arc=t=>.242+.265*sin(t*2.82)
   block(g,side*1.696,.004,0,3.43,.134,3.16,teal)
   for(let i=0;i<10;i++){
     const u=i*.328,v=u+.328
     const a=arc(i/10),b=arc(i/10+.1)
     polygon(g,page,[[u*side,a,-1.45],[v*side,b,-1.45],[v*side,b,1.45],[u*side,a,1.45]])
     polygon(g,0xd5ab71,[[u*side,.117,1.45],[v*side,.117,1.45],[v*side,b,1.45],[u*side,a,1.45]])
   }
 }
 const glow=(x,y,z,r)=>{
   const a=g.rgb.length
   block(g,x,y,z,r,r*1.68,.041,0xffbe4a,.016)
   stem(g,0xffdc74,[x,y+r*1.66,z-.02],[x,y+r*1.66,z+.023],r*.5,r*.495,8)
   ;(g.hot??=[]).push([a,g.rgb.length])
 }
 for(let j=0;j<4;j++){
    const x=[-1.67,-.798,.31,1.27][j],z=[.18,-.04,-.34,.34][j],h=[1.77,2.74,3.044,2.245][j]
    const r=[.376,.533,.655,.469][j],c=[0x44807b,0x44768b,0x345474,0xc35743][j]
    const top=h+r*1.955
    lathe(g,x,0,z,[[.293,r,0xc07844],[h-.3,r,0xffdeb0],[h-.217,r*1.14,0xd49554],[h-.12,r*1.14,0xffcb80],[h,r,0xffdf9c]],9)
    lathe(g,x,0,z,[[h-.055,r*1.34,night],[h,r*1.4,gold],[h+.088,r*1.38,c],[h+r*.53,r*.834,c],[top,r*.048,c]],10)
    g.bud(sun,x,top,z,.088,.1,.088)
    glow(x,h-.86,z+r*.991,r*.37)
    if(j===2||j===0){
      stem(g,coffee,[x,top,z],[x,top+.645,z],.025,.017)
      polygon(g,red,[[x,top+.216,z],[x+.687,top+.498,z],[x,top+.594,z]])
    }
 }
 block(g,-.252,.28,.615,3.25,1.18,.515,0xedbe83)
 block(g,-.252,1.247,.617,3.351,.175,.601,0xb65b3f)
 for(let i=0;i<9;i++){
   const x=-1.774+i*.407
   block(g,x,1.398,.618,.218,.264,.564,page,.015)
   if(i%2===1)glow(x,.671,.887,.167)
 }
 for(const [x,z,h] of [[-2.727,.34,1.373],[-2.335,-.33,1.661],[-2.006,.86,1.178],[2.45,-.42,1.86],[1.86,.858,1.41],[2.635,.673,1.14],[.325,1.225,.733]]){
    for(let k=0;k<3;k++){
      const a=.384+k*h*.248
      lathe(g,x,a,z,[[0,h*(.331-.05*k),0x225661],[h*.055,h*(.343-.05*k),greens[k+1]],[h*.551,.013,greens[k+1]]],7)
    }
 }
}
function linen(g,w,d,palette){
 // Woven gingham and a turned hem, kept below the draggable objects.
 const h=.013,dx=w/17,dz=d/15
 for(let j=0;j<15;j++){
   const z=dz*j-d*.5
   for(let i=0;i<17;i++){
     const x=dx*i-w*.5
     polygon(g,palette[i%2+j%2],[[x,h,z],[x+dx,h,z],[x+dx,h,z+dz],[x,h,z+dz]])
   }
 }
 for(const k of [-1,1]){
   const z=k*(d*.5-.124),x=k*(w*.5-.119)
   ribbon(g,palette[2],.022,.034,[[-w*.5,z],[w*.5,z]],2)
   ribbon(g,palette[2],.022,.034,[[x,-d*.5],[x,d*.5]],2)
   for(let i=0;i<24;i++){
     const t=(i-11.5)*d/24
     stem(g,palette[i%2],[k*w*.5,.02,t],[k*(w*.5+.085+.101*g.rand()),.021,t+.073*g.rand()],.048,.028,4)
   }
 }
}
function spool(g){
 lathe(g,0,0,0,[[.012,.543,coffee],[.066,.596,biscuit],[.199,.596,0xe8aa69],[.244,.529,0xefbc75],[.227,.423,berry],[1.22,.433,red],[1.25,.567,coffee],[1.31,.591,biscuit],[1.437,.586,0xf2bd7e],[1.49,.51,0xf3ca84],[1.489,.17,biscuit],[1.46,.152,coffee],[1.31,.121,choc]],18)
 for(let i=0;i<13;i++){
    const y=.249+i*.078
    lathe(g,0,y,0,[[0,.445,0xb43037],[.025,.469,i%4?0xe04b42:0xcd3537],[.059,.466,0xf96d56],[.089,.435,berry]],15)
 }
 for(const [a,b] of [[.072,.541],[.138,.607],[.833,.26]]){
   let f=[]
   for(let i=0;i<=11;i++){
     const u=i/11
     f.push([-.482*cos(3.14*u),.26+a+(b-a)*u,.482*sin(3.14*u)])
   }
   line(g,0xeb5847,f,.026,12)
 }
 ring(g,0,1.5,0,.406,.022,coffee)
}
function button(g,x,z,r,c,a=0){
 here(g,x,0,z,a,()=>{
   lathe(g,0,0,0,[[.018,r*.88,choc],[.058,r,c],[.125,r*.969,c],[.161,r*.86,c],[.16,r*.77,c],[.118,r*.713,c]],14)
   for(let i of [-1,1])for(let j of [-1,1])disk(g,i*.24*r,.128,j*.24*r,.129*r,choc,9)
   for(let i of [-1,1])stem(g,page,[i*.245*r,.147,-.24*r],[i*.245*r,.147,.24*r],.021)
 })
}
function letter(g){
 // Texture-free, embossed envelope. The postcard below is exposed at the bottom right.
 here(g,.63,.005,.319,.312,()=>{
   block(g,0,0,0,4.005,.023,2.762,0xd4a467,.025)
   block(g,0,.018,0,3.969,.016,2.701,0xf4d6a8,.025)
   for(let k=0;k<19;k++){
     const x=k*.202-1.88
     ribbon(g,k%2?red:teal,.042,.041,[[x-.025,1.291],[x+.074,1.16]],2)
   }
   for(let i=0;i<4;i++)ribbon(g,0x997453,.042,.019,[[.43,.16+.165*i],[1.684-(i===3?.49:0),.16+.165*i]],2)
   disk(g,1.56,.043,-.75,.292,0x448c80);star(g,1.56,.047,-.75,.231,page,false,5)
 })
 here(g,-.164,.051,-.222,-.192,()=>{
   block(g,0,0,0,3.911,.032,2.23,0xe0b375,.043)
   polygon(g,0xecca92,[[-1.951,.035,-1.11],[1.955,.035,-1.11],[1.955,.035,1.11],[-1.951,.035,1.11]])
   polygon(g,0xedbe8f,[[-1.955,.037,1.11],[0,.102,-.216],[1.955,.037,1.11]])
   polygon(g,biscuit,[[-1.955,.045,-1.109],[0,.111,.436],[1.955,.045,-1.109]])
   polygon(g,0xf5cea3,[[-1.955,.051,-1.112],[0,.15,.364],[1.955,.051,-1.112]])
   lathe(g,0,.117,.196,[[.002,.37,0x922331],[.057,.399,0xb92836],[.127,.346,0xe64d3c],[.147,.31,red],[.136,.268,berry]],17,1,1.44)
   star(g,0,.279,.205,.209,sun,false,5)
   ring(g,0,.279,.205,.238,.012,0xe77e49,18)
   sprig(g,-1.558,.053,.715,.516,1.28)
 })
}
// A little fold in each shaving makes the alternating bare wood and paint read from above.
function curl(g,x,z,r,a){
 here(g,x,0,z,a,()=>{
   for(let k=0;k<2;k++){
     const row=[]
     for(let i=0;i<=19;i++){
       const f=i/19,t=5.12*f,u=cos(t),v=sin(t)
       const l=r*(1+f*.4),b=l*(k?.914:.37),d=l*(k?1.116+.08*sin(i*2.7):.92)
       row.push([[b*u,b*v],[d*u,d*v],.033+r*(.292+.262*sin(t*1.58)+.358*f)])
     }
     strip(g,k?0xf9a32d:0xffcd80,row)
   }
 })
}
function watch(g){
 lathe(g,0,0,0,[[.011,.844,coffee],[.087,.956,0xb36222],[.229,.983,0xc98032],[.284,.963,0xffcb6a],[.346,.897,0xf2a13c],[.339,.818,0xffda84],[.286,.799,coffee],[.272,.763,page]],32)
 disk(g,0,.289,0,.772,0xffe3a3,30)
 ring(g,0,.299,0,.733,.012,0x8b542e,32)
 for(let i=0;i<24;i++){
   const a=i*tau/24
   here(g,0,0,0,a,()=>ribbon(g,ink,.309,i%6===0?.04:.022,[[0,.718],[0,i%2?.661:i%6?.582:.515]],2))
 }
 for(const k of [1,-1])star(g,k*.384,.311,0,.083,0xb98442)
 star(g,0,.312,-.324,.148,gold,false,8)
 stem(g,coffee,[0,.186,-.951],[0,.186,-1.18],.124)
 stem(g,gold,[0,.186,-1],[0,.186,-1.196],.178,.166,10)
 ring(g,0,.183,-1.34,.238,.046,0xffc469,19)
}

// The inscription stays clear of the biscuit's separate interactive mesh.
function crest(g){
 here(g,16.3,0,-7.278,0,()=>{
   for(const y of [.253,1.261])block(g,0,y,0,3.352,.04,.063,gold,.018)
   stem(g,gold,[0,.763,-.036],[0,.763,.041],.467,.472,24)
   stem(g,0x8d3e34,[0,.763,.032],[0,.763,.067],.407,.407,24)
   star(g,0,.766,.076,.332,sun,true,7)
   for(const side of [-1,1]){
     stem(g,gold,[.572*side,.648,.016],[1.41*side,.827,.016],.018)
     for(let j=0;j<6;j++){
       let x=(.683+j*.13)*side,y=.681+j*.028,k=j%2?1:-1
       g.bud(j%3===1?0xe39e48:0xffd775,x,y+k*.081,.031,.058,.142,.027,0,-side*k*.69,6)
     }
     star(g,side*1.571,.758,.037,.104,gold,true)
   }
 })
}
function feather(g){
 // Alternating cuts in the vane meet along a gently bent gold rib.
 const center=t=>[1.431+t*4.812,.04+.166*t*t,9.745-t*1.073+.172*sin(t*6.22)]
 const colors=[0x33766e,0x317e81,0x398e8a,0x327273,0x418983,0x588e80]
 for(let k=0;k<2;k++){
   const sign=k?1:-1
   let old
   for(let j=0;j<33;j++){
     const t=j/32,[x,y,z]=center(.212+.788*t),w=sin(t*Math.PI)**.72*(k?.454:.574)
     const notch=[4,11,12,19,23,28].includes(j)?.42:1,c=colors[(Math.floor(j*.368)+k*3)%6]
     const [u,h,v]=center(.212+.788*t+.286*w)
     const row=[g.v(x,y+.14*w,z,c,.62),g.v(x+(u-x)*notch,h+w*.26,v+sign*w*notch,c,1.18)]
     if(old)g.faces.push(old[0],old[1],row[1],row[1],row[0],old[0])
     old=row
   }
 }
 const pts=Array.from({length:16},(_,i)=>{const [x,y,z]=center(i/15);return [x,y+.029+.111*sin(i/15*3.1415),z]})
 line(g,gold,pts,.028,15)
 stem(g,coffee,center(0),center(.087),.023,.072)
 for(let i=0;i<8;i++){
   const t=.425+i*.062
   const [x,y,z]=center(t)
   star(g,x+.062,y+.188,z-.271,.045,gold)
 }
}
function lampFoot(g,x,z,i){
 if(i===2)return
 lathe(g,x,0,z,[[.017,.362,coffee],[.084,.395,biscuit],[.124,.378,gold],[.172,.219,teal],[.212,.204,teal],[.258,.16,gold],[.442,.079,coffee]],12)
 if(i===1||i===4||i===3){
    const turn=t=>[x+.16*cos(7*t),.134+1.673*t,z+.18*sin(7*t)]
    for(let k=0;k<9;k++){
       const t=k/9
       stem(g,greens[0],turn(t),turn(t+.115),.027,.022)
       const q=k%2===1?-1:1,l=.44-.22*t
       leaf(g,...turn(t),l*q,.105,.198,l*.375,greens[k%6],.06)
    }
    bloom(g,x+.147,1.217,z+.151,.237,0xffce76)
 }
}
// Display-only pieces must give way to the live poses, including a valid
// landing preview. The same test is used when looking across the back row.
const sizes={cup:[1.79,1.79],cap:[1.05,1.05],pencil:[4,.55],paper:[1.28,1.04],ruler:[2,.63],eraser:[.804,.701]}
// Share the same footprint catalogue between fixed props and the rail brake.
export function occupied(s,preview,visit){
 for(const id in sizes)if(visit(s[id]||s.water[id],...sizes[id]))return true
 if(preview){
   const id=preview.id,d=sizes[id]||(id==='cookie'?[.331,.331]:id==='station'||id==='granary'||id.startsWith('house')?[1.226,1.164]:null)
   if(d&&visit(preview.pose,...d))return true
 }
 for(const p of s.gifts)if(visit(p,.331,.331))return true
 for(const p of s.night.homes)if(visit(p,1.226,1.164))return true
 for(const p of [s.night.granary,s.night.station])if(p.start>=0&&visit(p.pose,1.213,1.15))return true
 return false
}
function keepClear(o,s,preview,eye){
 const {m,r,h}=o,pos=m.position
 if(occupied(s,preview,(p,w,d)=>intersects(m,p,w,d,r)))return false
 if(!eye||h<1)return true
 const width=h>3?2*r:r
 const x=eye.x-pos.x,z=eye.z-pos.z
 if(eye.y<h+.658&&Math.hypot(x,z)<width+.822)return false
 if(z>3.9&&h>3.2)return true
 for(const id in s.people){
   const p=s.people[id],dx=eye.x-p.x,dz=eye.z+p.z,q=dx*dx+dz*dz
   if(q<.01)continue
   const u=(x*dx+z*dz)/q
   if(u<0||u>1||Math.hypot(x-u*dx,z-u*dz)>width+.123)continue
   if(eye.y*(1-u)+.46*u<h+.051)return false
 }
 return true
}
function lamps(g,lights){
 const anchors=[[-15.1,3.76,-11.3],[-8.165,3.493,-11.46],[.153,3.592,-11.165],[6.16,3.872,-11.57],[14.414,2.82,-11.7]]
 for(let i=0;i<anchors.length;i++){
   const [x,y,z]=anchors[i]
   lampFoot(g,x,z,i)
   stem(g,0x9c6d42,[x,0,z],[x,y,z],.046,.047)
   g.puff(gold,x,y+.04,z,.098,.112,.095)
   if(!i)continue
   const [u,h,v]=anchors[i-1],pos=t=>[u+(x-u)*t,h+(y-h)*t-3.55*t*(1-t),v+(z-v)*t+.18*sin(t*3.14)]
   // Sample at the exact pendant knots so no hanging thread floats off the cord.
   let knot=pos(0)
   for(let j=0;j<6;j++){
     const [a,b,d]=pos((j+.54)/6),m=j===2||j===5
     const next=[a,b,d]
     stem(g,coffee,knot,next,.023,.023,6);knot=next
     stem(g,0x926738,[a,b+.021,d],[a,b-(m?.277:.112),d],.031)
     const e=b-(m?.386:.163),o=g.rgb.length
     if(m)star(g,a,e,d,.181,sun,true,5)
     else g.puff(0xffe9a4,a,e,d,.082,.112,.086,0,0,6)
     ;(g.hot??=[]).push([o,g.rgb.length])
     lights.push([a,e,d,m?.479:.371])
   }
   stem(g,coffee,knot,pos(1),.023,.023,6)
 }
}
function effect(scene,shadows,lights){
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,
   blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   uniforms:{evening:{value:0}},vertexShader:`varying vec2 uvp; varying float k;
   void main(){
    uvp=position.xy;k=instanceMatrix[2][2];
    vec4 p=modelViewMatrix*instanceMatrix[3];
    if(k>0.)p.xy+=uvp*instanceMatrix[0][0];
    else p=modelViewMatrix*instanceMatrix*vec4(uvp.x,0.,uvp.y,1.);
    gl_Position=projectionMatrix*p;
   }`,
   fragmentShader:`varying vec2 uvp;varying float k; uniform float evening;
   void main(){
     float t=max(0.,1.-length(uvp));
     if(k>0.)gl_FragColor=vec4(vec3(1.,.60,.17)*t*t*(.58+evening*.47),0.);
     else gl_FragColor=vec4(.081,.024,.009,1.)*t*t*(3.-2.*t)*-k;
   }`})
 const fx=new T.InstancedMesh(new T.PlaneGeometry(2,2),mat,shadows.length+lights.length)
 fx.raycast=()=>{};fx.frustumCulled=false;fx.name='Lamplighter · ambient'
 const m=new T.Matrix4(),off=new T.Matrix4().makeScale(0,0,0),linked=[]
 let i=0
 function instance(owner){
    if(owner)linked.push({owner,index:i,shown:true,matrix:m.clone()})
    fx.setMatrixAt(i++,m)
 }
 for(const [x,z,w,d,h=.014,owner] of shadows){
   m.makeScale(w,1,-d).setPosition(x,h,z);instance(owner)
 }
 for(const [x,y,z,r,owner] of lights){
   m.makeScale(r,r,1).setPosition(x,y+.064,z+.09);instance(owner)
 }
 scene.add(fx)
 return s=>{
   mat.uniforms.evening.value=s.on?0:1
   for(const link of linked)if(link.shown!==link.owner.visible){
      link.shown=link.owner.visible
      fx.setMatrixAt(link.index,link.shown?link.matrix:off)
      fx.instanceMatrix.needsUpdate=true
   }
 }
}
export function installDesk(scene,paint,low,desk){
 const mat=paint(),shadows=[],lights=[],lit=[],props=[]
 mat.side=T.DoubleSide
 const add=(name,g,x,y,z,a,cast=false)=>{
   const m=place(scene,'Desk · '+name,g.geo(),mat,cast)
   m.position.set(x,y,z);m.rotation.y=a
   if(g.hot)lit.push([m.geometry.attributes.color,g.rgb,g.hot])
   return m
 }
 const group=(name,x,z,a,r,h,fn,cast=true)=>{
    const g=new Clay(252+props.length)
    fn(g)
    const m=add(name,g,x,0,z,a,cast)
    props.push({m,r,h})
    return m
 }
 // Upper silhouettes leave a little sky above the highest flag.
 const plant=group('Nasturtium',-10.768,-9.701,.22,1.46,4.6,pot)
 const stack=group('Favourite stories',-4.353,-10.279,.032,1.73,3.89,books)
 const popup=group('Once upon a time',2.096,-10.353,-.032,1.51,4.6,castle)
 plant.scale.y=.873
 popup.scale.y=.89
 const robin=new Clay(75);bird(robin)
 const chick=add('Robin',robin,-4.42,2.456,-9.697,.89,true)
 const spoolObj=group('Red cotton',-10.438,1.552,.268,.544,1.502,spool)
 const clock=group('Fob watch',10.817,1.795,-.918,.91,.378,watch)
 const hands=new Clay(332)
 for(const a of [-.918,.971]){
   const d=a<0?.488:.679
   stem(hands,ink,[.158*sin(a),.369,.158*cos(a)],[-sin(a)*d,.37,-cos(a)*d],.047,.021,7)
 }
 stem(hands,gold,[0,.322,0],[0,.46,0],.092,.081,9)
 const handsObj=add('Hands',hands,clock.position.x,0,clock.position.z,-.918)
 const tick=new Clay(63)
 stem(tick,red,[0,.41,.21],[0,.41,-.693],.02,.015,5)
 const seconds=add('Tick',tick,clock.position.x,0,clock.position.z,-.918)
 const g=new Clay(782)
 crest(g);feather(g)
 here(g,-12.54,0,-5.38,.26,()=>linen(g,5.45,5.016,[0xffeba9,0x96c2a5,0x447f7b]))
 here(g,16.357,0,-7.187,.237,()=>linen(g,4.075,5.58,[0xf2d1ac,0xce7a58,0xaa3c36]))
 const note=new Clay(61)
 here(note,-4.43,0,7.981,.141,()=>letter(note))
 for(let i=0;i<note.rgb.length;i++)note.rgb[i]*=.683
 add('Letter home',note,0,0,0,0)
 const coils=[[-10.039,.588,1.757],[-9.679,.032,2.047],[-9.795,.037,2.795],[-11.352,.042,2.986],[-12.245,.044,2.209],[-11.892,.045,1.676],[-11.263,.042,2.093],[-11.795,.049,3.492],[-11.714,.03,4.459],[-10.713,.03,5.047]]
 line(g,berry,coils,.049,45)
 for(const t of [[-11.77,1.217,.368,teal,.85],[-10.945,2.501,.271,gold,.357],[-8.261,7.587,.327,berry,.221],[-7.611,7.816,.262,teal,-.427],[-7.84,8.374,.247,gold,.36]]){
    button(g,...t);shadows.push([t[0],t[1],t[2]*1.52,t[2]*1.472])
 }
 // The pocket chain makes a shallow S, ending at the right edge.
 const chain=new T.CatmullRomCurve3([[12.007,.157,.989],[12.501,.08,1.39],[12.996,.073,2.222],[13.819,.067,2.214],[14.157,.066,1.699],[14.331,.061,1.212]].map(v=>pt(...v)))
 for(let i=0;i<=26;i++){
    const {x,y,z}=chain.getPointAt(i/26)
    ring(g,x,y+i%2*.032,z,.115,.032,i%3===0?0xe1a046:0xf5c46a,10)
 }
 lathe(g,14.33,0,1.11,[[.006,.221,coffee],[.056,.26,gold],[.112,.231,sun],[.122,.194,teal]],12)
 star(g,14.333,.133,1.109,.163,gold,false,5)
 for(const v of [[-11.796,.039,-1.933,.255,1.89],[11.769,.032,3.818,.38,2.213],[16.274,.026,-4.821,-2.748,2.32],[8.762,.04,10.087,3.22,2.208],[-8.44,.032,10.628,.28,2.52],[5.042,.032,-8.563,.513,1.57]])sprig(g,...v)
 for(const p of [[-1.388,6.546,.225,.195],[-1.836,7.269,.183,2.28],[-.875,7.691,.238,-2.818],[.059,8.089,.133,1.17]])curl(g,...p)
 for(let i=0;i<21;i++){
   const x=-2.018+g.rand()*2.893,z=6.632+g.rand()*1.953
   if(x>-.733&&z<7.93)continue
   g.bud(i%3===0?choc:gold,x,.049,z,.092,.038,.044,g.rand()*tau,0,5)
 }
 for(let i=0;i<21;i++){
    const x=13.786+g.rand()*2.15,z=-5.793+g.rand()*2.66
    const l=g.rand()*.104+.026
    g.pebble(i%4===0?coffee:0xe29b4c,x,.047,z,l,.093,l*.86,0,6)
 }
 for(let k=0;k<3;k++){
    const x=-1.33+k*1.361
    star(g,x,.036,9.11+.155*sin(2.32*k),.14,gold,false,5)
 }
 add('Linen, seal and crumbs',g,0,0,0,0)
 shadows.push([-4.074,-10.07,5.093,3.645,.014,stack],[-10.768,-9.946,2.112,2.063,.014,plant],[2.083,-10.371,4.98,2.581,.014,popup],[-10.358,1.77,1.014,.824,.014,spoolObj],[10.824,1.829,1.657,1.582,.014,clock],[-4.116,7.99,3.762,2.063])
 const wire=new Clay(911);lamps(wire,lights);add('Fairy lights',wire,0,0,0,0)
 const edges=furnish({add,group,shadows,lights,desk,popup,stack})
 const glow=effect(scene,shadows,lights)
 const detail=document.getElementById('detail')
 let last=-1
 return (s,ui)=>{
   const quiet=low||desk?.calm||detail?.getAttribute('aria-pressed')==='false'
   const t=quiet?0:ui.time
   chick.rotation.y=.874+.345*sin(t*1.247)*clamp(2*cos(.747*t))
   chick.rotation.x=.055*sin(4*t)+.518*Math.pow(Math.max(0,sin(1.489*t)),19)
   seconds.rotation.y=-.918-Math.floor(t)*tau/60
   const energy=s.on?2.66:13.1
   if(energy!==last){
     last=energy
     for(const [a,col,ids] of lit){
       for(const [i,end] of ids)for(let j=i;j<end;j++)a.array[j]=col[j]*energy
       a.needsUpdate=true
     }
   }
   for(const o of props)o.m.visible=keepClear(o,s,ui.preview,desk?.camera?.position)
   edges(s,ui,t,quiet)
   glow(s)
   chick.visible=stack.visible
   handsObj.visible=seconds.visible=clock.visible
 }
}


// Four edges of the real 38 x 26 H tabletop. Nothing here participates in picking.
import {Clay,cos,sin,tau,clamp,along} from '../Stream/Garden/clay.js'
import {here,polygon,strip,ribbon,line,star,disk,ring,leaf,sprig,button,lathe,block,stem,bloom,occupied} from './desk.js'
const gold=0xe3a043,light=0xffd481,brass=0xaa6029,oak=0x884328,tea=0xc88043,
      red=0xd34d39,wine=0x9e3440,paper=0xf7dfad,navy=0x203e59,sea=0x2a7979,moss=0x658a39,
      ink=0x373041,cream=0xffebc8,green=0x428159
const hues=[wine,red,0xe99727,0xf4ce52,0x8db14c,sea,0x27629a,0x824476]
function luminous(g,draw){
 const a=g.rgb.length;draw();(g.hot??=[]).push([a,g.rgb.length])
}
function band(g,c,x,z,w,d,y=.034,r=.022){
 for(let q of [-1,1]){
  ribbon(g,c,y,r,[[x-w,z-q*d],[x+w,z-q*d]],1)
  ribbon(g,c,y,r,[[x+q*w,z-d],[x+q*w,z+d]],1)
 }
}
function binding(g){
 // Rounded parquet border and bookbinder's corner guards follow the desk outline.
 for(let j=0;j<4;j++){
   const side=j%2===1,z=side?19:13,l=side?13:19
   here(g,0,0,0,j*tau/4,()=>{
     for(const [y,h,d,c] of [[-.641,.102,.0,brass],[-.607,.039,.015,light],[-1.358,.052,-.009,gold]]){
        block(g,0,y,z+d,(l-.91)*2,h,.052,c,.023)
     }
     for(const [s,w,c] of [[.281,.024,gold],[.381,.019,brass],[.423,.013,light]])ribbon(g,c,.016,w,[[-l+1.44,z-s],[l-1.44,z-s]],1)
     for(let i=0;i<5;i++){
       const x=(i-2)*(l-3.27)*.47
       star(g,x,.033,z-.354,.191,light)
       star(g,x,-.996,z+.023,.216,gold,true)
       for(const sign of [1,-1]){
          star(g,x+sign*.365,-.996,z+.023,.066,gold,true)
          for(let k=0;k<4;k++)g.bud(k%2?brass:gold,x+sign*(.6+.207*k),-.996,z+.023,.065,.16,.035,0,sign*(k%2?.81:-.81),6)
       }
     }
     const p=[]
     for(const [u,v] of [[1.718,.121],[.86,.056],[.39,.165],[.163,.383],[.062,.894],[.115,1.721],[.29,1.723],[1.721,.299]])p.push([l-u,.022,z-v])
     polygon(g,brass,p)
     block(g,l-.68,.024,z-.68,.689,.041,.688,gold,.16)
     disk(g,l-.682,.074,z-.682,.242,tealBlue,12);star(g,l-.682,.081,z-.68,.198,light)
     for(const [u,v] of [[.228,1.361],[1.361,.228],[.249,.75],[.75,.249]])g.bud(light,l-u,.048,z-v,.077,.066,.077,0,0,6)
   })
 }
}
const tealBlue=0x286160
function pen(g,a,b,r,c,brush=false){
 const at=t=>a.map((v,i)=>v+(b[i]-v)*t)
 stem(g,c,a,at(.762),r*.84,r,7)
 stem(g,gold,at(.05),at(.105),r*.921,r*.951,8)
 stem(g,brush?gold:biscuit,at(.749),at(.91),r*1.03,brush?r*.86:r*.417,8)
 if(brush){
   stem(g,oak,at(.906),at(.956),r*.823,r*.912,8)
   stem(g,c,at(.951),b,r*.902,.018,8)
 }else stem(g,c,at(.904),b,.434*r,.009,7)
}
const biscuit=0xe2ac68
function crayons(g){
 lathe(g,0,0,0,[[.01,1.094,navy],[.119,1.161,gold],[.20,1.163,navy],[.33,1.083,sea],[1.89,1.167,tealBlue],[1.964,1.179,gold],[2.023,1.161,light],[2.059,1.171,sea],[2.135,1.173,sea],[2.194,1.115,gold],[2.168,1.023,navy],[1.822,.979,0x252636]],20)
 for(let i=0;i<15;i++){
   const a=i*tau/15
   here(g,1.15*sin(a),.995,1.15*cos(a),a,()=>star(g,0,i%2?.35:-.034,.007,i%2?.094:.199,i%2?cream:light,true))
 }
 for(let i=0;i<11;i++){
   const a=(i+.3)*tau/11,k=1.111+.629*g.rand()
   pen(g,[.146*cos(a),.024,.146*sin(a)],[k*cos(a),3.121+g.rand()*1.821,k*sin(a)],.173,hues[(i*3)%8],i%4===0)
 }
 pen(g,[-.076,.751,0],[.196,4.976,-.254],.159,0xe9873a,true)
}
function paperStack(g,w,d){
 for(let k=0;k<3;k++){
   here(g,0,k*.034+.01,0,[-.124,.071,0][k],()=>{
      block(g,0,0,0,w,.036,d,[tea,0xe9bb80,0xf6d7a8][k],.054)
   })
 }
 band(g,tea,0,0,w*.5-.156,d*.5-.152,.127,.018)
}
function picture(g){
 // Gouache study of the actual three little houses.
 paperStack(g,3.9,2.679)
 disk(g,-1.032,.139,-.603,.322,0xf9a63c,18)
 for(const [x,z,r] of [[-1.153,-.032,.53],[1.15,.117,.44],[-.143,-.312,.471],[.54,-.101,.406]]){
    disk(g,x,.145,z,r,0x669051)
    disk(g,x-.113,.148,z-.113,r*.741,0x95ad50)
 }
 for(let i=0;i<3;i++){
    here(g,(i-1)*1.063,.166,i===1?-.205:.081,i===0?.074:-.037,()=>{
       polygon(g,cream,[[-.413,.002,-.173],[.411,.002,-.173],[.411,.002,.538],[-.413,.002,.538]])
       polygon(g,red,[[-.492,.017,-.047],[-.301,.017,-.336],[.317,.017,-.336],[.471,.017,-.047]])
       block(g,-.142,.02,.315,.191,.019,.402,oak)
       disk(g,.185,.026,.179,.098,sea,9)
    })
 }
 ribbon(g,0x77aaa6,.198,.094,[[-1.56,.793],[-.907,.757],[.019,.868],[.841,.694],[1.627,.776]])
 for(let i=0;i<3;i++)star(g,.678+i*.379,.155,-.868+sin(i)*.132,.099,gold)
}
function paints(g){
 block(g,0,0,0,3.001,.186,4.591,navy,.222)
 block(g,0,.167,0,2.934,.048,4.528,gold,.181)
 block(g,0,.216,0,2.821,.101,4.452,0xe6cca2,.16)
 for(let i=0;i<8;i++){
   const x=i%2?.641:-.651,z=(Math.floor(i/2)-1.5)*1.037
   disk(g,x,.329,z,.49,oak)
   lathe(g,x,.316,z,[[.009,.447,ink],[.101,.438,hues[i]],[.124,.338,hues[i]],[.091,.215,hues[i]]],13)
   g.bud(paper,x-.177,.438,z-.16,.123,.012,.054,-.65)
 }
 pen(g,[-1.12,.492,2.625],[.29,.453,-2.15],.091,0xe77e3d,true)
 pen(g,[1.211,.475,-2.37],[.817,.482,2.549],.078,0x295861,true)
}
function stitches(g){
 // A small embroidery hoop with a mushroom and a sprig of clover.
 lathe(g,0,0,0,[[.012,1.444,oak],[.236,1.484,tea],[.288,1.436,biscuit],[.291,1.349,oak],[.244,1.334,0x2a6663]],28)
 for(let j=0;j<35;j++){
   const a=j*tau/35
   g.bud(0xe3ae60,1.213*cos(a),.267,1.213*sin(a),.065,.019,.021,-a+1.57,0,4)
 }
 block(g,0,.056,-1.499,.499,.236,.312,brass)
 stem(g,light,[-.438,.247,-1.527],[.441,.247,-1.527],.062)
 for(const [x,z,s] of [[-.37,-.08,.909],[.381,.288,.54]]){
   g.puff(paper,x,.294,z+.328*s,.211*s,.051,.388*s,0,0,9)
   g.puff(red,x,.315,z-.207*s,.543*s,.121,.392*s,0,0,10)
   for(const [u,v] of [[-.267,-.21],[.197,-.074],[.164,-.358]])disk(g,x+u*s,.444,z+v*s,.082*s,cream,7)
 }
 for(let i=0;i<7;i++){
    const x=(i-3)*.212
    g.bud(i%2===0?0x97b44d:0xd4b749,x,.295,.747-sin(i)*.084,.055,.023,.161,i%2?.57:-.97,0,6)
 }
 for(const [x,z] of [[.785,-.441],[.323,-.809],[-.85,.32]])star(g,x,.285,z,.147,light)
}
function cushion(g){
 lathe(g,0,0,0,[[.012,.756,brass],[.157,.976,oak],[.248,1.102,gold],[.363,1.168,tea],[.41,1.167,oak],[.49,1.143,gold]],21)
 g.puff(0xcd4144,0,.566,0,1.112,.753,1.101,0,0,14,.038)
 for(let i=0;i<7;i++){
   const a=i*tau/7,x=cos(a),z=sin(a)
   line(g,wine,[[0,1.254,0],[.55*x,1.215,.55*z],[.906*x,.995,.906*z],[1.064*x,.568,1.064*z]],.031,6)
   const l=.561+g.rand()*.63,h=1.381+g.rand()*.744
   stem(g,0xffdfbe,[x*.239,.779,z*.239],[l*x,h,l*z],.021,.021,5)
   g.puff([light,cream,sea,0xf8a63b][i%4],l*x,h,l*z,.113,.116,.113)
 }
 for(let i=0;i<6;i++)leaf(g,0,1.286,0,.498*cos(1.047*i),-.148,.498*sin(1.047*i),.126,moss,.038)
}
function skein(g,x,z,c){
 g.puff(c,x,.896,z,.927,.891,.91,0,0,11,.015)
 for(let k=-3;k<=3;k++){
   const list=[]
   for(let i=0;i<=14;i++){
     const a=i*tau/14,t=k*.153+.085*sin(a),w=Math.sqrt(.864-t*t)
     list.push([x+cos(a)*w,.904+sin(a)*w*.731-t*.69,z+sin(a)*w*.689+t*.73])
   }
   line(g,c,list,.055,15)
 }
 for(let k=-2;k<=2;k++){
   let f=[]
   for(let i=0;i<=10;i++){
     const a=.287+i*.254,t=k*.132+.212*sin(2*a),w=Math.sqrt(.996-t*t)
     f.push([x+t,.88+w*sin(a),z+w*cos(a)])
   }
   line(g,c,f,.067,11)
 }
}
function basket(g){
 block(g,0,0,0,4.041,.691,2.738,oak,.262)
 for(let j=0;j<5;j++){
   const d=.002+j*.059
   block(g,0,.249+j*.158,0,4.235+d,.137,2.841+d,j%2?0xcf8144:0xe6a663,.219)
 }
 for(let k of [-1,1]){
   for(let i=-5;i<=5;i++)block(g,i*.367,.285,k*1.47,.097,.761,.153,biscuit)
   for(let i=-3;i<=3;i++)block(g,k*2.171,.285,i*.372,.151,.766,.099,biscuit)
 }
 for(const [i,c] of [0xb93245,0xe7a334,0x388178].entries())skein(g,(i-1)*1.262,i===1?-.344:.374,c)
 for(const q of [-1,1]){
   stem(g,biscuit,[.372,.851,0],[q*1.207,2.589,.041*q],.066)
   g.puff(gold,q*1.207,2.589,.041*q,.129,.143,.128)
 }
}
function shears(g){
 for(const k of [-1,1]){
   const x=k*.391
   ring(g,x,.128,.928,.365,.082,gold,17)
   ribbon(g,brass,.097,.093,[[x,.656],[.006,-.012]],2)
   polygon(g,k<0?0xebc994:0xf9dbaf,[[.13*k,.105,.22],[-.272*k,.105,-1.51],[-.145*k,.105,.05]])
 }
 lathe(g,0,0,0,[[.052,.161,tea],[.124,.164,gold],[.183,.107,light]],10)
}

// Afternoon tea, writing set and chart at the other end of the table.
function tart(g){
 lathe(g,0,0,0,[[.024,1.294,navy],[.081,1.536,sea],[.126,1.827,sea],[.217,1.856,tealBlue],[.24,1.801,light],[.227,1.764,cream],[.137,1.421,paper],[.147,1.329,0xffdfac]],32)
 for(let i=0;i<20;i++)star(g,1.62*cos(i*tau/20),.229,1.62*sin(i*tau/20),.081,sea)
 lathe(g,0,.161,0,[[.015,1.041,oak],[.223,1.169,tea],[.334,1.226,biscuit],[.391,1.177,light],[.352,1.063,0xd68d46],[.317,.935,0x922237]],24)
 for(let i=0;i<19;i++){
   const a=i*2.3991,r=.197*Math.sqrt(i)
   g.puff(i%3===0?wine:0xdb3541,r*cos(a),.491,r*sin(a),.233,.175,.232,0,0,7)
 }
 for(const a of [.73,-.73])here(g,0,0,0,a,()=>{
    for(let j=-2;j<=2;j++){
      const x=j*.384,l=Math.sqrt(1.077-x*x)
      line(g,0xf4b560,[[x,.507,-l],[x,.646+a*.025,0],[x,.507,l]],.074,5)
    }
 })
 for(let i=0;i<3;i++)leaf(g,0,.769,.008,.61*cos(2.09*i),.036,.534*sin(2.09*i),.171,moss,.083)
}
function marmalade(g){
 lathe(g,0,0,0,[[.017,.633,coffee],[.086,.724,brass],[.211,.763,tea],[1.204,.759,0xe98125],[1.482,.526,gold],[1.648,.571,brass]],18)
 lathe(g,0,0,0,[[.352,.767,light],[.423,.779,red],[.466,.781,paper],[.938,.781,paper],[.98,.783,red],[1.042,.771,light]],18)
 for(let i=0;i<8;i++){
   here(g,.792*sin(i*tau/8),.706,.792*cos(i*tau/8),i*tau/8,()=>star(g,0,0,.012,.232,berry,true,5))
 }
 lathe(g,0,0,0,[[1.28,.926,red],[1.547,.681,cream],[1.602,.649,red],[1.66,.649,light],[1.68,.661,red],[1.792,.759,berry],[1.858,.66,red]],20,1,1)
 disk(g,0,1.877,0,.425,paper);star(g,0,1.892,0,.314,red,false,6)
}
const berry=0xb5343f,coffee=0x542e2a
function citrus(g,x,y,z,r){
 lathe(g,x,y,z,[[.016,r*.948,tea],[.117,r,0xea8926],[.177,r*.963,light],[.181,r*.891,0xffe4aa]],16)
 for(let i=0;i<9;i++){
   let a=i*tau/9
   const loc=(t,d)=>[x+r*d*cos(t),y+.193,z+r*d*sin(t)]
   polygon(g,i%3?0xed8b22:0xf5ab36,[loc(a,.134),loc(a+.037,.826),loc(a+.347,.86),loc(a+.652,.828)])
 }
}
function seal(g){
 lathe(g,0,0,0,[[.015,.499,tea],[.141,.533,gold],[.233,.531,light],[.261,.341,brass],[.587,.169,gold],[.712,.278,light],[.739,.269,coffee],[.924,.34,oak],[1.461,.49,0x99432e],[1.647,.42,oak],[1.73,.281,coffee],[1.751,.198,gold]],15)
}
function inkPot(g){
 lathe(g,0,0,0,[[.013,.633,ink],[.146,.766,navy],[.239,.774,tealBlue],[.298,.764,gold],[.354,.761,sea],[1.208,.749,navy],[1.34,.48,tealBlue],[1.441,.419,gold],[1.534,.472,navy],[1.62,.472,sea],[1.665,.398,light],[1.644,.311,ink],[1.54,.28,0x0b2038]],9)
 for(let i=0;i<9;i++){
   let a=(i+.5)*tau/9
   here(g,.741*cos(a),.803,.741*sin(a),tau/4-a,()=>star(g,0,0,0,.235,gold,true))
 }
 pen(g,[-.11,1.446,0],[.98,3.469,-.387],.098,berry)
}
function chart(g){
 paperStack(g,4.85,3.937)
 block(g,0,.119,0,4.381,.04,3.441,navy)
 band(g,gold,0,0,2.098,1.62,.174,.018)
 for(let i=0;i<34;i++)star(g,(g.rand()-.5)*3.89,.178,(g.rand()-.5)*3.17,.046+g.rand()*.088,light)
 for(const d of [.622,.998,1.325])ring(g,0,.186,0,d,.016,gold,32)
 for(const k of [-1,1]){
    star(g,1.483*k,.192,1.021,.344,light,false,8)
    ring(g,1.483*k,.197,1.021,.311,.016,tea,19)
 }
}
function solar(g){
 lathe(g,0,0,0,[[.178,1.169,coffee],[.309,1.242,brass],[.403,1.149,gold],[.521,1.041,sea],[.631,.916,navy],[.683,.907,gold],[.788,.248,tea],[.903,.176,light],[1.92,.134,gold]],24)
 for(let i=0;i<18;i++){
   const a=i*tau/18
   star(g,.69*cos(a),.727,.69*sin(a),.078,paper)
 }
 luminous(g,()=>g.puff(0xffba45,0,2.278,0,.612,.615,.612,0,0,13,.014))
 for(let i=0;i<12;i++){
   const a=i*tau/12
   stem(g,gold,[.539*cos(a),2.278+.539*sin(a),0],[.812*cos(a),2.278+.812*sin(a),0],.099,.013,5)
 }
}
function planets(g){
 for(let k=0;k<3;k++){
    const a=k*tau/3,r=[1.726,1.426,1.962][k]
    const x=cos(a)*r,z=sin(a)*r,y=[1.849,1.62,2.549][k],d=[.34,.228,.287][k]
    const h=.99+k*.179
    lathe(g,0,h,0,[[-.066,.179,coffee],[-.047,.204,brass],[.044,.202,gold],[.067,.175,light]],10)
    stem(g,tea,[0,h,0],[x,h,z],.048)
    g.bud(gold,x,h,z,.072,.074,.072)
    stem(g,gold,[x,.99+k*.179,z],[x,y,z],.038)
    g.puff([0x409995,0xd85235,0x7389bf][k],x,y,z,d,d,d,0,0,10,.009)
    if(k===2){
       ring(g,x,y,z,.432,.079,light,18)
       for(const side of [-1,1])stem(g,brass,[x+side*.232,y,z],[x+side*.421,y,z],.022)
    }
    if(k===0){
       for(let i=0;i<3;i++)g.bud(0x71994e,x+.229*cos(2*i),y+.172,z+.22*sin(2*i),.175,.141,.129)
       stem(g,tea,[x,y,z],[x+.473,y+.291,z],.018)
       g.puff(paper,x+.473,y+.291,z,.115,.115,.115)
    }
 }
}
function starGlass(g){
 lathe(g,0,0,0,[[.012,.785,navy],[.118,.866,gold],[.216,.827,brass],[.274,.531,sea],[.415,.377,brass],[.521,.422,gold],[.562,.641,navy],[.683,.753,sea],[1.818,.593,tealBlue],[1.963,.684,gold],[2.153,.353,sea],[2.247,.165,navy]],15)
 for(let i=0;i<8;i++){
   const a=i*tau/8
   here(g,.693*sin(a),1.238,.693*cos(a),a,()=>luminous(g,()=>star(g,0,0,.01,.233,light,true,5)))
 }
 g.bud(gold,0,2.351,0,.122,.17,.122)
}
function rails(g){
 // Flush miniature railway. The cap and folded tissue still use desk Y=0.
 for(let j=-19;j<=17;j++){
    const x=j*.725
    block(g,x,.001,0,.24,.009,1.174,j%2?oak:0x995831,.031)
    for(const k of [-1,1])disk(g,x,.015,k*.479,.045,gold,5)
 }
 for(const k of [1,-1]){
    block(g,-.8,.009,k*.344,26.38,.009,.112,brass,.014)
    block(g,-.8,.017,k*.344,26.314,.008,.082,light,.014)
    const end=k>0?12.517:-14.116
    block(g,end,.002,0,.273,.018,1.29,red,.031)
    for(const z of [-.36,0,.36])block(g,end,.015,z,.274,.01,.144,paper,.028)
 }
}
function coach(g,i){
 const c=[sea,red,navy][i]
 block(g,0,.486,0,2.027,.181,.948,coffee,.064)
 block(g,0,.625,0,1.973,.144,.953,c,.057)
 for(const sign of [1,-1]){
   stem(g,brass,[sign*.863,.57,0],[sign*1.183,.57,0],.075)
   if(i>0){
     block(g,sign*.791,.691,0,.119,.546,.903,c,.029)
     block(g,0,.685,sign*.424,1.678,.449,.147,c,.037)
     block(g,0,1.06,sign*.449,1.81,.074,.131,gold,.035)
     for(let k of [-1,1])star(g,.407*k,.891,sign*.513,.13,light,true)
   }
 }
 if(i===0){
    block(g,-.524,.756,0,.922,.416,.922,red,.034)
    for(let x of [-.899,-.154])for(let z of [-.384,.384])block(g,x,1.112,z,.134,.552,.135,red,.036)
    block(g,-.524,1.59,0,1.117,.176,1.095,navy,.095)
    block(g,-.524,1.708,0,.998,.079,1.013,tealBlue,.078)
    stem(g,sea,[-.119,.981,0],[.912,.981,0],.382,.366,12)
    for(let x of [.153,.681])stem(g,gold,[x,.981,0],[x+.058,.981,0],.381,.38,12)
    lathe(g,.514,1.253,0,[[.012,.194,tea],[.104,.216,gold],[.238,.125,coffee],[.527,.244,navy],[.575,.248,gold],[.586,.172,coffee]],11)
    stem(g,brass,[.865,.989,0],[1,.989,0],.23,.24,11)
    luminous(g,()=>stem(g,light,[.99,.989,0],[1.064,.989,0],.174,.128,9))
    for(let q of [-1,1])star(g,-.513,.951,.469*q,.164,light,true)
 }else{
    for(let j of [-1,1]){
      const h=j===1?.685:.496
      if(i===1){
        block(g,j*.321,.921,0,.562,h,.624,j===1?sea:gold)
        block(g,j*.321,.934,0,.126,h,.641,paper)
        block(g,j*.321,.938,0,.578,h,.12,paper)
        for(let k of [-1,1])g.bud(red,j*.321+k*.116,.972+h,0,.13,.081,.109)
      }else{
        g.puff(j===1?green:0x709844,j*.312,1.111,0,.415,.257,.388)
        for(let k=0;k<3;k++)bloom(g,j*.327+.17*cos(2*k),1.355,.182*sin(2*k),.211,k===0?cream:gold)
      }
    }
 }
}
function wheels(g){
 for(const x of [-.651,.651])for(const q of [-1,1]){
    stem(g,coffee,[x,.44,q*.231],[x,.44,q*.473],.241,.248,12)
    stem(g,red,[x,.44,q*.467],[x,.44,q*.514],.191,.192,12)
    stem(g,light,[x,.44,q*.512],[x,.44,q*.551],.087,.081,8)
 }
}

function flecks(g,x,z,w,h,n,swatches){
 for(let i=0;i<n;i++){
   const u=x+w*(g.rand()-.5),v=z+h*(g.rand()-.5),r=.036+.098*g.rand(),a=g.rand()*tau
   if(i%4===0)star(g,u,.042,v,r*1.19,gold,false,5)
   else g.bud(swatches[i%swatches.length],u,.055,v,r,.05,.61*r,a,0,6)
 }
}
function railKit(add,desk){
 const train=[],railDrop=.197-.025
 for(let i=0;i<3;i++){
   const g=new Clay(142+i)
   wheels(g);coach(g,i)
   const m=add(['Juniper express','Parcel wagon','Flower wagon'][i],g,0,-railDrop,11.51,0,true)
   train.push({m,r:.876,h:i===0?1.9:1.66})
 }
 const axle=new Clay(2050)
 for(const sign of [1,-1]){
    stem(axle,gold,[-.65,0,sign*.571],[.65,0,sign*.571],.029)
    for(const x of [-.65,.65])stem(axle,light,[x,0,sign*.514],[x,0,sign*.618],.048)
 }
 const drive=add('Brass connecting rods',axle,0,0,0,0)
 const steam=new Clay(70)
 for(let i=0;i<4;i++)steam.puff(i%2?0xe0ceac:cream,-.173*i,.242*i,0,.147+i*.038,.149+i*.017,.154+i*.044,0,0,7)
 const plume=add('Cotton steam',steam,0,0,0,0)
 // Track phase and speed are independent of the game's clock while stopped.
 // One complete consist spans [engine-5.821,engine+1.183] along the track.
 const left=-8.084,span=19.159,rail=11.51,spacing=2.319
 const front=1.185,rear=front+2*spacing,halfDepth=.651
 const stock=[...train.map(q=>q.m),drive,plume]
 const original=drive.material
 let ghost,opacity=1,clock=5.62,rate=1,lastTime,wall=performance.now()
 const at=p=>clamp((Math.min(p,32-p)-.72)/14.56)
 const position=p=>{const u=at(p);return left+span*u*u*(3-2*u)}
 const arrival=x=>.72+14.56*(.5-sin(Math.asin(1-2*clamp((x-left)/span))/3))
 let ahead,behind,occupiedNow,x
 function track(p,w,d){
    if(!p)return
    const dz=rail+p.z,a=p.angle||0,c=cos(a),s=sin(a),ac=Math.abs(c),as=Math.abs(s)
    if(Math.abs(dz)>halfDepth+w*as+d*ac)return
    // Clip the oriented footprint to the wheel lane. In particular a diagonal
    // pencil may only reach the track with its tip, not its entire length.
    let l=-w*ac-d*as,r=-l
    if(ac>1e-7){
       const k=dz*s/c,b=(w+as*halfDepth)/ac
       l=Math.max(l,k-b);r=Math.min(r,k+b)
    }
    if(as>1e-7){
       const k=-dz*c/s,b=(d+ac*halfDepth)/as
       l=Math.max(l,k-b);r=Math.min(r,k+b)
    }
    if(l>r)return
    l+=p.x-front;r+=p.x+rear
    if(x<=l)ahead=Math.min(ahead,l)
    else if(x>=r)behind=Math.max(behind,r)
    else occupiedNow=true
 }
 function screenBlocked(s){
   const e=desk?.camera?.position
   if(!e)return false
   const l=x-rear-.23,r=x+front+.23
   if(e.y<2.2&&e.x>l-.39&&e.x<r+.39&&Math.abs(e.z-rail)<1.16)return true
   if(e.z<=rail)return false
   for(const p of Object.values(s.people)){
      const f=(e.z-rail)/(e.z+p.z)
      if(!(f>0&&f<1)||e.y+f*(.46-e.y)>1.925)continue
      const u=e.x+(p.x-e.x)*f
      if(u>l&&u<r)return true
   }
   return false
 }
 function coast(dt){
   let distance=Infinity
   if(ahead<=left+span+.18){
      const p=arrival(ahead-.18)
      distance=clock<16?Math.max(0,p-clock):32-clock+p
   }
   if(behind>=left-.18){
      const p=32-arrival(behind+.18)
      distance=Math.min(distance,clock>=16?Math.max(0,p-clock):p-clock)
   }
   if(occupiedNow||distance<1e-8){rate=0;return}
   // Solve a constant-acceleration ramp in timetable seconds. Integrate small
   // steps only while changing speed so manual seeks cannot skip a blocker.
   while(dt>1e-9){
      if(rate===1&&distance>dt+.5){clock=(clock+dt)%32;return}
      const h=Math.min(dt,1/60)
      const next=Math.min(1,rate+1.52*h,Math.sqrt(2.36*distance))
      const move=Math.min(distance,h*(rate+next)*.5)
      clock=(clock+move)%32
      distance-=move;dt-=h;rate=next
      if(distance<1e-8){rate=0;return}
   }
 }
 return (s,ui,t,quiet)=>{
   if(lastTime===undefined||ui.time<lastTime){clock=5.62;lastTime=0;rate=1}
   const dt=quiet?0:Math.max(0,ui.time-lastTime)
   lastTime=ui.time
   x=position(clock);ahead=Infinity;behind=-Infinity;occupiedNow=false
   occupied(s,ui.preview,track)
   coast(dt)
   x=position(clock)
   // An object placed directly on a stationary carriage has no braking
   // distance. Yield as a single unit, including steam, rods and shadows.
   const now=performance.now(),cover=occupiedNow||screenBlocked(s)
   const delta=Math.min(.083,(now-wall)/1000)
   wall=now
   const a=quiet?+!cover:clamp(opacity+(cover?-6.2:4.3)*delta)
   if(a!==opacity){
     opacity=a
     if(!ghost&&a>0&&a<1){
       ghost=original.clone()
       ghost.onBeforeCompile=original.onBeforeCompile
       ghost.customProgramCacheKey=original.customProgramCacheKey
       ghost.transparent=true;ghost.forceSinglePass=true
     }
     if(ghost)ghost.opacity=a
     for(const m of stock){
       m.material=a>0&&a<1?ghost:original
       m.visible=a>0
     }
     for(const q of train)q.m.castShadow=a>.68
   }
   for(let i=0;i<3;i++)train[i].m.position.x=x-i*spacing
   drive.position.set(x+.128*sin(x/.244),.44-railDrop+.128*cos(x/.244),rail)
   const f=(t*.89)%1,k=at(clock)
   const size=.854*sin(f*Math.PI)*clamp(14*k*(1-k))*rate
   plume.visible=opacity>0&&t>0&&size>.002
   plume.position.set(x+.518+(clock<16?-1:1)*f*.317,1.927-railDrop+.665*f,rail)
   plume.scale.set(clock<16?1:-1,1,1).multiplyScalar(size)
   return x
 }
}
function bank(g){
 for(const [d,k] of [[5.282,3.281],[6.452,3.483],[8.59,-3.409],[9.267,-3.192]]){
    const [x,z]=along(d,k)
    for(let i=0;i<8;i++){
       const a=i*2.4,h=.347+g.rand()*.488
       leaf(g,x+.09*cos(a),-.207,z+.09*sin(a),.4*cos(a),h,.394*sin(a),.088,[0x658239,0x88a642,0x418459][i%3],.091)
       if(i%3===0){
         const b=[x+.238*cos(a),h-.09,z+.238*sin(a)]
         stem(g,moss,[x,-.263,z],b,.019)
         stem(g,0xb76133,b,[b[0]+.036,h+.102,b[2]],.057)
       }
    }
 }
}
function lilies(g){
 for(const [a,b] of [[6.292,-2.284],[7.598,2.123]]){
   const [x,z]=along(a,b)
   for(let i=0;i<6;i++){
     const t=i*2.396,l=.291*Math.sqrt(i),u=x+l*cos(t),v=z+l*sin(t),r=.298-i*.023
     const h=.017-i*.002
     for(let j=0;j<11;j++){
       const q=t+j*.512,w=q+.516
       polygon(g,[0x469264,0x73ae4a,0x43885c][i%3],[[u,h,v],[u+r*cos(w),h+.012,v+r*sin(w)],[u+r*cos(q),h+.012,v+r*sin(q)]])
     }
   }
   for(let i=0;i<9;i++){
     const q=i*tau/9
     g.bud(i%2?0xffb6ad:0xffe3cd,x+.118*cos(q),.088,z+.118*sin(q),.159,.092,.077,-q,.321)
   }
   g.bud(gold,x,.152,z,.113,.106,.111)
 }
}
function backdrop(g){
 // Other faces of the storybook castle and the windmill are visible in free orbit.
 here(g,2.096,0,-10.353,-.032,()=>{
   const t=g.xyz.length
   for(const [x,z,h,r] of [[-1.67,.18,1.77,.376],[-.798,-.04,2.74,.533],[.31,-.34,3.044,.655],[1.27,.34,2.245,.469]]){
     for(const q of [0,.928,-.928]){
       here(g,x+r*sin(q),h-.792,z-r*cos(q),-q,()=>{
         block(g,0,-.076,0,.247,.463,.067,coffee)
         luminous(g,()=>block(g,0,-.019,-.036,.154,.331,.024,light))
         block(g,0,.097,-.051,.173,.033,.022,oak)
       })
     }
   }
   for(let i=t+1;i<g.xyz.length;i+=3)g.xyz[i]*=.89
 })
}
import {post} from './post.js'
export function furnish({add,group,shadows,lights,desk,popup,stack}){
 const g=new Clay(709)
 binding(g)
 here(g,0,0,11.51,0,()=>rails(g))
 here(g,-13.41,0,3.83,.318,()=>picture(g))
 here(g,-10.732,0,10.148,-1.56,()=>shears(g))
 here(g,15.678,0,10.224,.065,()=>chart(g))
 here(g,16.954,0,4.884,-.236,()=>paperStack(g,2.189,3.493))
 for(const [x,z,a] of [[-16.662,-5.167,-.181],[-17.361,-5.683,.277],[12.954,-10.902,.659]]){
    here(g,x,0,z,a,()=>{
       citrus(g,0,0,.05,.646);citrus(g,.598,.167,-.26,.481)
    })
 }
 for(let i=0;i<3;i++){
   const x=7.015+i*.376
   stem(g,oak,[x,.148,-11.606],[x+.509,.147,-9.72],.154,.144,10)
   stem(g,light,[x+.122,.143,-11.071],[x+.198,.146,-10.811],.162,.164,9)
 }
 for(const args of [[-18.173,.024,-7.58,-1,1.876],[-15.128,.041,-8.158,.368,1.98],[-15.227,.03,-3.334,.29,1.589],[6.112,.04,-9.492,1.367,2.173],[9.11,.029,-11.526,.222,2.713],[17.78,.027,-11.79,-3.096,2.908],[15.335,.035,2.593,.196,2.54],[-17.432,.04,9.398,-.832,2.265],[12.631,.031,-2.097,-.64,1.41]])sprig(g,...args)
 for(const [x,z,r,c,a] of [[-14.458,7.825,.328,gold,.521],[-13.678,9.579,.359,wine,.46],[-16.037,2.081,.293,sea,.778],[16.578,5.92,.53,wine,.689],[-14.788,2.322,.292,red,.137]])button(g,x,z,r,c,a)
 pen(g,[-17.788,.102,1.727],[-16.042,.104,5.98],.093,0xe9ab37,true)
 pen(g,[-18.233,.106,2.614],[-17.069,.106,5.938],.107,red)
 pen(g,[17.773,.136,4.409],[17.347,.144,8.661],.104,wine)
 pen(g,[-8.401,.154,-8.14],[-5.277,.149,-7.949],.128,0xd57b28)
 // The loose cotton winds back towards the thimble.
 line(g,0xc83549,[[-16.24,.193,8.11],[-14.51,.076,8.445],[-14.324,.064,9.76],[-15.38,.069,10.559],[-14.727,.071,11.378],[-13.762,.043,10.437],[-12.159,.073,9.879]],.044,34)
 flecks(g,-14.36,-.038,1.234,3.396,25,hues)
 flecks(g,9.676,-11.539,5.522,1.137,26,[red,light,green,gold])
 flecks(g,16.753,7.514,2.312,1.746,17,[navy,wine,gold])
 flecks(g,-15.91,6.101,2.657,1.178,20,[green,red,brass])
 flecks(g,-13.22,-11.707,2.866,.918,15,[green,red])
 flecks(g,16.091,-2.515,2.905,.934,19,[gold,tea,oak])
 for(const k of [-1,1]){
   for(const j of [-1,1]){
      const x=17.913*j,z=11.922*k
      for(let i=0;i<7;i++){
        const a=i*2.39
        leaf(g,x,.057,z,(-.642+.502*cos(a))*j,.146,(-.648+.478*sin(a))*k,.202,[moss,green,0x77aa44][i%3],.131)
      }
      bloom(g,x-.401*j,.319,z-.422*k,.338,k<0?light:cream)
   }
 }
 // Folded handkerchief beneath the embroidery.
 here(g,-12.671,.012,7.589,.249,()=>{
   block(g,0,0,0,3.672,.042,3.017,0xe6a664)
   band(g,paper,0,0,1.747,1.421,.055,.024)
   band(g,berry,0,0,1.616,1.349,.056,.029)
 })
 for(let i=0;i<6;i++)star(g,(i-2)*1.914,.037,10.396+.242*cos(i),.158,light,false,5)
 const deliver=post({g,group,add,shadows})
 add('Inlaid border and artist papers',g,0,0,0,0)
 const back=new Clay(85);backdrop(back)
 const windows=add('Rear paper windows',back,0,0,0,0)
 const known=(name,x,z,a,w,h,fn)=>{
   const m=group(name,x,z,a,w,h,fn)
   shadows.push([x,z,w*1.824,w*1.59,.014,m])
   return m
 }
 known('Pot of pencils',-16.967,-9.217,.143,1.219,5,crayons)
 known('Paint box',-16.762,-1.491,.081,1.471,.638,paints)
 known('Tailor cushion',-14.341,1.815,.24,1.095,2.16,cushion)
 known('Sampler',-12.78,7.57,.218,1.39,.422,g=>here(g,0,.051,0,0,()=>stitches(g)))
 known('Mending basket',-15.961,7.917,-1.29,1.637,2.589,basket)
 known('Raspberry pie',16.532,-.421,-.217,1.702,.911,tart)
 known('Jam jar',15.555,-3.234,.115,.728,1.88,marmalade)
 known('Ink and nib',16.761,4.117,.487,.781,3.452,inkPot)
 known('Seal',15.743,6.254,.09,.491,1.8,seal)
 const starLamp=known('Star lantern',12.636,-8.958,.079,.846,2.524,starGlass)
 const westLamp=known('West lamp',-16.224,10.982,.07,.811,2.522,starGlass)
 const stand=known('Sun',15.678,10.224,.108,1.271,2.853,solar)
 const orbs=new Clay(319)
 planets(orbs)
 lights.push([15.678,2.659,10.756,1.45,stand],[-16.224,1.351,11.678,.66,westLamp],[12.636,1.362,-8.257,.64,starLamp])
 const arm=add('Planetarium',orbs,15.678,0,10.224,0,true)
 const lake=new Clay(342)
 bank(lake);add('Rushes',lake,0,0,0,0)
 const flowers=new Clay(128)
 lilies(flowers)
 const pads=add('Water lilies',flowers,0,-.32,0,0)
 const roll=railKit(add,desk)
 return (s,ui,t,quiet)=>{
   windows.visible=popup.visible
   arm.visible=stand.visible
   arm.rotation.y=t*.327
   pads.position.y=-.318+.007*sin(t*1.88)
   pads.visible=!s.water.flooded&&!s.hazard?.victims?.length
   deliver(roll(s,ui,t,quiet),t,stack)
 }
}


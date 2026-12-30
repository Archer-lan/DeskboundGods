// Small rolled-clay pieces. Share a joined surface for the two-tone faces,
// so the bib cannot cut through the forehead at a low viewing angle.
function clayPiece(g,paint,x,y,z,rx,ry,rz,lobes=10,yaw=0,lean=0){
 const rings=Math.max(5,Math.floor(lobes*.55)),ca=Math.cos(yaw),sa=Math.sin(yaw),cl=Math.cos(lean),sl=Math.sin(lean)
 const vert=(u,v,w)=>{
   const a=u*rx*cl-v*ry*sl,b=v*ry*cl+u*rx*sl,d=w*rz
   const tone=typeof paint==='function'?paint(u,v,w):paint
   return g.v(x+a*ca+d*sa,y+b,z+d*ca-a*sa,tone,.91+.16*v+.017*Math.sin(4*u+2*v+w*6))
 }
 let prior
 for(let i=1;i<rings;i++){
   const row=[],p=i*Math.PI/rings
   for(let j=0;j<lobes;j++){
     const a=2*Math.PI*j/lobes
     row.push(vert(Math.sin(p)*Math.cos(a),-Math.cos(p),Math.sin(p)*Math.sin(a)))
   }
   if(prior)g.join(prior,row)
   else g.cap(row,vert(0,-1,0),false)
   prior=row
 }
 g.cap(prior,vert(0,1,0))
}
function beadEye(g,x,y,z,r){
 clayPiece(g,0x34202a,x,y,z,r,r*1.21,r*.85,12)
 clayPiece(g,0xfff4d7,x-r*.24,y+r*.42,z+r*.734,r*.289,r*.304,r*.235,8)
 clayPiece(g,0xc79070,x+r*.31,y-r*.49,z+r*.65,r*.113,r*.152,r*.14,7)
}
function ZA(n){
 const ball=(...args)=>clayPiece(n,...args)
 for(const k of [-1,1]){
   je(n,0x9b4a27,[.144*k,.018,.003],[.149*k,.463,.035],.044)
   for(const j of [-1,1])je(n,0xe59535,[.145*k,.043,-.034],[.149*k+j*.055,.043,.181],.046,.03,7)
   ball(0x286a70,k*.178,.65,-.703,.126,.088,.491,10,-k*.17)
 }
 ball(0x204765,0,.687,-.762,.13,.089,.548)
 ball((u,v,w)=>w>.5&&v<.26?0xffd491:w>.5?0xf18744:0x32737b,0,.668,0,.57,.522,.64,24)
 const teal=new He(0x387f86),orange=new He(0xf58242),mix=new He()
 ball((u,v,w)=>mix.copy(teal).lerp(orange,cl(w-.59*Math.max(0,v),.41,.58)),0,1.08,.222,.532,.494,.525,32)
 for(const k of [-1,1]){
   ball(0x25546b,k*.481,.692,-.105,.168,.302,.484,16,-k*.08)
   ball(0x49928e,k*.553,.775,-.091,.129,.187,.341,12)
   for(let i=0;i<3;i++)ball(0x80b8a0,k*(.664-.014*i),.82-.072*i,-.065-.095*i,.021,.047,.055,8)
   beadEye(n,k*.278,1.128,.658,.085)
   ball(0xf75238,k*.356,1.008,.604,.088,.046,.025,12,k*.704)
 }
 ball(0x29636f,-.083,1.528,.126,.105,.106,.166,12,.181,.31)
 ball(0x458d89,.06,1.535,.16,.092,.075,.145,12,-.134,.31)
 ball(0x9f4920,0,1.004,.783,.137,.060,.193)
 je(n,0xffb734,[0,1.043,.701],[0,1.01,1.032],.142,.024,12)
}
function bv(n,coat,trim){
 const ball=(...args)=>clayPiece(n,...args),ivory=0xffdfaf
 jr(n,0xd58879,[[0,.22,-.214],[.178,.078,-.506],[.445,.061,-.591],[.59,.046,-.461],[.481,.041,-.311]],.034,14)
 ball(coat,0,.289,-.07,.333,.305,.426,14)
 ball(trim,0,.42,.129,.342,.109,.303,16)
 ball((x,y,z)=>y<-.16+.13*z&&z>.37?ivory:coat,0,.629,.204,.364,.329,.378,26)
 for(const k of [-1,1]){
   ball(ivory,k*.203,.08,.15,.107,.084,.166,11)
   ball(coat,k*.285,.855,.117,.193,.201,.104,18,-k*.37)
   ball(0xda7363,k*.305,.865,.168,.151,.156,.071,16,-k*.37)
   ball(0xffab8e,k*.294,.834,.188,.116,.113,.068,13,-k*.37)
   beadEye(n,k*.173,.693,.528,.055)
   ball(0xf47e64,k*.252,.624,.477,.064,.032,.012,11,k*.7)
   ball(ivory,k*.069,.538,.554,.14,.099,.114,14)
   ball(trim,-.313,.424,.014+k*.092,.067,.096,.103)
   n.rod(coat,[k*.229,.308,.144],[k*.135,.324,.425],.07,.086,9)
   ball(ivory,k*.119,.33,.446,.073,.066,.086,10)
   for(let j=0;j<2;j++)je(n,0xffdeb2,[k*.139,.54-j*.03,.631],[k*(.303+.032*j),.539-.055*j,.687],.008,.003,5)
 }
 ball(0x512a2b,0,.597,.659,.071,.057,.058,13)
 ball(0xf0ac91,-.018,.628,.702,.016,.011,.009,7)
 ball(0xffbc56,-.35,.436,.014,.059,.052,.061)
 if(trim===0x27998d){
   ball(trim,-.089,.861,.435,.055,.046,.025,11,-.29)
   ball(0xf7b33a,.055,.925,.376,.027,.023,.02,9)
 }else{
   ball(0xbd362f,.119,.523,.645,.031,.034,.02)
 }
}

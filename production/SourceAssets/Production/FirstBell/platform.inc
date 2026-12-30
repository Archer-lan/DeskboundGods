const greetTrain=(()=>{
 const milk=0xffedbb,red=0xcf4331,blue=0x215775,dark=0x382134,gold=0xffb633
 const box=Ze,rod=je
 function caseOf(g,x,y,z,a,col){
  Xt(g,x,y,z,a,()=>{
   box(g,0,0,0,1.17,.51,.69,col,.119)
   box(g,0,.296,0,1.18,.04,.7,hi)
   for(let q of [-.362,.362]){
    box(g,q,.012,0,.091,.514,.708,ir,.02)
    box(g,q,.24,.353,.112,.104,.03,gold)
   }
   for(let q of [-.16,.16])rod(g,hi,[q,.526,0],[q,.623,0],.034)
   rod(g,ir,[-.16,.623,0],[.16,.623,0],.047)
   Pt(g,0,.263,.349,.138,milk,true,5)
  })
 }
 f("Lost luggage",-12.144,10.156,.057,1.03,1.267,g=>{
  caseOf(g,-.248,0,.026,-.139,di)
  caseOf(g,-.19,.522,-.047,.165,red)
  Bt(g,.578,0,.075,[[0,.345,ir],[.15,.384,yt],[.36,.346,di],[.49,.365,yt],[.511,.39,red],[.58,.394,red]],13)
  Pt(g,.578,.585,.075,.238,milk,false,5)
 })
 const halt=f("Swallow halt",11.247,9.938,0,1.54,2.405,g=>{
  box(g,0,0,0,3.044,.167,1.289,ir,.137)
  box(g,0,.152,0,3.094,.085,1.332,yt)
  for(let j=-4;j<=4;j++)box(g,j*.336,.235,0,.326,.044,1.25,j%2?0xc77b43:0xda9452)
  Bt(g,-1.144,.279,.288,[[0,.379,ir],[.05,.394,yt],[.308,.367,di],[.377,.397,yt]],14)
  box(g,.5,.266,-.316,1.78,1.219,.342,di)
  box(g,.5,.423,-.131,1.521,.833,.071,milk)
  box(g,.031,1.092,-.08,.434,.052,.04,red)
  for(let j of [-1,1])rod(g,red,[-.185,1.118,-.05],[-.039,1.118+j*.116,-.05],.041)
  for(let j=1;j<3;j++){
   let x=.025+.455*j
   box(g,x,.914,-.08,.321,.043,.04,ir)
   Pt(g,x,1.12,-.046,.109,yt,true,5)
  }
  caseOf(g,.81,.28,.193,.041,red)
  for(let q of [-.374,1.369]){
   rod(g,ir,[q,.269,.318],[q,1.664,.318],.064)
   g.bud(yt,q,.47,.318,.103,.168,.103)
  }
  for(let j=-4;j<=4;j++){
   let x=.5+j*.244,c=j%2?milk:red
   box(g,x,1.46,0,.244,.199,1.31,c)
   g.puff(c,x,1.464,.631,.124,.136,.087)
   box(g,x,1.632,0,.244,.114,.987,c)
  }
  Bt(g,.5,1.74,0,[[0,.224,hi],[.078,.142,yt],[.198,.171,yt],[.29,.08,hi]],10)
  n1(g,()=>Pt(g,.5,2.083,.013,.238,Yt,true,5))
 })
 let g=new wt(882),ball=(c,x,y,z,w,h,d)=>g.puff(c,x,y,z,w,h,d,0,0,9)
 ball(0xd95d26,0,.414,0,.4,.427,.37)
 ball(milk,0,.385,.146,.319,.28,.277)
 ball(0xea7935,0,.846,0,.471,.413,.436)
 ball(gold,0,.756,.445,.113,.086,.139)
 for(let q of [-1,1]){
  ball(hi,q*.38,.436,-.017,.134,.226,.242)
  ball(dark,q*.187,.88,.4,.048,.068,.043)
  ball(milk,q*.184-.009,.904,.44,.018,.018,.014)
  ball(red,q*.078,.59,.41,.101,.068,.051)
  ball(red,q*.293,.763,.309,.08,.051,.046)
  ball(gold,q*.16,.055,.112,.119,.061,.163)
 }
 const robin=n("Robin in uniform",g,10.103,.656,10.226,-1,true)
 g=new wt(883)
 Bt(g,0,1.131,0,[[0,.38,blue],[.072,.431,yt],[.131,.51,blue],[.25,.49,blue],[.31,.318,Di]],14)
 ball(Di,0,1.146,.31,.361,.048,.28)
 n1(g,()=>Pt(g,0,1.322,.515,.114,Yt,true,5))
 const cap=n("Gold braid",g,0,0,0,0,true)
 robin.add(cap)
 return x=>{
  const w=On((x-6.2)/4.76)
  robin.visible=halt.visible
  const lift=halt.userData.greet||0
  robin.rotation.y=-.943+.87*w*w*(3-2*w)+lift*(.541-w*.947)
  robin.rotation.x=-.272*pe(w*6.283)*w+.154*lift
  cap.position.y=lift*.407
  cap.rotation.z=lift*.124
 }
})()


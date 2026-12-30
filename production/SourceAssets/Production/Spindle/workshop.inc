// Hand-stitched Little Dipper, from the embroidery hoop to the printed castle.
// Only decorative meshes. Respect the desktop's own prop and sight-line masks.
function needlework(view,controls,spots){
 const {sin,cos,PI}=Math
 const wool=0xffedc2,cream=0xfff8da,blush=0xfd8878,ink=0x4e2826,gilt=0xffbb3e,
       coat=0x21777d,poppy=0xc83638,red=0xfc5841,brass=0xbe6232,sky=0x70d2c3
 const hoop=spots[4].object,sun=spots[5].object,fable=spots[6].object
 const drawn=[]
 function model(name,make,cast=false){
   const g=new wt(917+drawn.length)
   const ball=(...p)=>clayPiece(g,...p)
   const bar=(...p)=>je(g,...p)
   make(g,ball,bar)
   const mesh=Yo(view.scene,'Stitch · '+name,g.geo(),hoop.material,cast)
   mesh.visible=false
   const attr=mesh.geometry.attributes.color,day=attr.array.slice(),night=day.slice()
   if(name.startsWith('Star')||name==='Comet'){
     for(let i=0;i<day.length;i+=3){day[i]*=2.05;day[i+1]*=1.59;day[i+2]*=1.17}
   }
   for(let i=0;i<day.length;i+=3){
     const lit=day[i]>.73&&day[i+1]>.29&&day[i+2]<.21
     night[i]*=lit?7:2.63;night[i+1]*=lit?4.2:1.98;night[i+2]*=lit?2.1:1.35
   }
   drawn.push({mesh,attr,day,night})
   return mesh
 }
 function star(g,x,y,z,r,c=gilt){
   const a=g.v(x,y,z+r*.33,0xffeb8c,1.4),b=g.v(x,y,z-r*.28,c)
   const rim=Array.from({length:10},(_,j)=>{
     const ang=j*PI/5,d=j%2?.49*r:r
     return g.v(x+d*sin(ang),y+d*cos(ang),z,j%2?c:0xffdb68,j%2?1:1.22)
   })
   rim.forEach((v,i)=>{const w=rim[(i+1)%10];g.faces.push(a,w,v,v,w,b)})
 }
 const doll=model('Corduroy',(g,ball,bar)=>{
   ball(coat,0,.389,0,.426,.486,.382,20)
   ball(0x379293,0,.35,.17,.331,.344,.239,16)
   for(const k of [-1,1]){
     ball(wool,.32*k,.114,.291,.199,.165,.265,16,-k*.28)
     ball(0xf3b48d,.349*k,.128,.527,.102,.099,.048,12)
     for(let j=-1;j<=1;j++)ball(cream,.334*k+j*.055,.213+.022*cos(j*2),.485,.027,.048,.038,8)
   }
   for(let i=0;i<2;i++){
     ball(gilt,.026,.419-i*.159,.413,.056,.056,.029)
     for(const k of [-1,1])ball(brass,.026+k*.017,.419-i*.159,.441,.007,.011,.006,6)
   }
   ball(coat,-.412,.444,.117,.137,.249,.148,14,0,-.352)
   ball(wool,-.474,.267,.166,.132,.151,.129,12)
   ball(coat,.444,.568,.153,.269,.148,.141,14,0,.385)
   ball(wool,.658,.66,.183,.143,.125,.133,14)
   ball(red,0,.654,.043,.461,.163,.406,18)
   ball(poppy,-.231,.45,.38,.119,.315,.068,13,0,-.345)
   for(let j=-1;j<=1;j++)bar(gilt,[-.28+j*.055,.258,.421],[-.345+j*.055,.11,.411],.016)
   ball(0xf84329,-.162,.592,.432,.139,.101,.083)
   star(g,-.152,.592,.517,.082)
   // Copper sewing needle, with a closed eye above the paw.
   bar(brass,[.62,.416,.179],[.778,1.236,.177],.009,.023)
   for(let i=0;i<9;i++){
     const oval=t=>[.799+.043*sin(t)+.018*cos(t),1.318+.092*cos(t),.177]
     bar(gilt,oval(2*PI*i/9),oval(2*PI*(i+1)/9),.014)
   }
 },true)
 const face=model('Apricot',(g,ball,bar)=>{
   for(const k of [-1,1]){
     const h=k<0?.31:-.088
     ball(wool,.267*k,.673,0,.171,.51,.122,20,0,h)
     ball(0xfaac91,.277*k,.715,.084,.103,.386,.065,17,0,h)
     for(let i=0;i<5;i++){
       const y=.75+i*.062
       ball(0xe68376,.268*k-(y-.67)*sin(h)+k*.056,y,.126,.008,.02,.011,6,0,h)
     }
   }
   ball(wool,0,0,0,.56,.497,.447,28)
   for(const k of [-1,1]){
     ball(0xff9679,k*.339,-.094,.353,.102,.066,.045,14,-k*.56)
     ball(ink,k*.221,.018,.411,.067,.081,.041,16,-k*.35)
     ball(0xfff5ce,k*.221-.014,.048,.445,.023,.025,.013,10)
     ball(cream,.064*k,-.093,.428,.112,.096,.034,14)
     jr(g,ink,[[0,-.108,.47],[k*.027,-.141,.469],[k*.069,-.135,.465]],.008,5)
   }
   ball(0x973f37,0,-.065,.472,.049,.037,.026,12)
   ball(0xf18c78,-.012,-.054,.497,.016,.008,.004)
   // A running seam and a rosette pinned behind one ear.
   for(let i=0;i<4;i++){
     const a=.453+.196*i
     bar(0xd69265,[0,.507*sin(a),.454*cos(a)],[0,.507*sin(a+.097),.454*cos(a+.097)],.009)
   }
   for(let i=0;i<6;i++){
     const a=i*PI/3
     ball(red,-.355+.107*cos(a),.392+.107*sin(a),.207,.086,.053,.055,11,0,a)
   }
   ball(gilt,-.353,.391,.253,.078,.077,.048,12)
 },true)
 const thimble=model('Garden',(g,ball,bar)=>{
    for(const [x,z,h,col] of [[-1,.01,.39,gilt],[-.79,-.62,.667,red],[.59,-.71,.55,sky],[.97,-.398,.333,gilt]]){
      bar(0x618949,[x,.014,z],[x+.025,h,z],.022)
      ball(0x91bd54,x-.097,.12,z,.156,.062,.061,10,0,-.62)
      ball(0x63963d,x+.107,.176,z,.145,.063,.048,10,0,.58)
      for(let j=0;j<5;j++){
        const a=j*gt/5
        ball(col,x+.025+.133*cos(a),h+.133*sin(a),z,.099,.081,.061,11,0,a)
      }
      ball(col===gilt?brass:gilt,x+.025,h,z+.061,.096,.093,.047,10)
    }
 })
 const spindle=model('Thread',(g,ball,bar)=>{
   jr(g,gilt,[[0,0,0],[.201,.263,0],[.464,.247,.014],[.518,.082,.054],[.431,-.006,.084],[.323,.116,.068],[.51,.353,.046],[.77,.433,.041]],.012,36)
   star(g,.802,.433,.056,.221)
   Pt(g,.563,.546,.02,.088,0xffda79,true)
   Pt(g,.905,.193,.02,.061,0xffda79,true)
 })

 // Seven brass points make a curved ladle behind the rotating planets.
 const pattern=[[-2.29,2.88],[-1.78,3.657],[-.937,3.9],[-.112,3.777],[.515,3.145],[1.731,3.25],[2.083,4.322]]
 const smile=model('Sleepy sun',(g,ball,bar)=>{
   for(const k of [-1,1]){
     ball(0xef7233,.364*k,-.047,.501,.093,.058,.032,14,.54*k)
     for(let j=-1;j<=1;j++)bar(0xb84729,[k*.32+.033*j,-.069,.535-k*.022*j],[k*.34+.033*j,-.028,.532-k*.022*j],.006)
   }
   jr(g,ink,[[-.094,-.064,.614],[0,-.121,.618],[.094,-.064,.614]],.015,12)
 })
 const sleepy=model('Velvet lashes',(g,ball,bar)=>{
   for(const k of [-1,1]){
     jr(g,ink,[[k*.146,.082,.608],[k*.225,.04,.589],[k*.309,.088,.536]],.022,10)
     bar(ink,[k*.286,.063,.548],[k*.352,.066,.511],.015,.01)
   }
 })
 const awake=model('Wide awake',(g,ball)=>{
   for(const k of [-1,1]){
     ball(ink,k*.219,.087,.569,.068,.091,.046,17,.383*k)
     ball(cream,k*.218-.016,.12,.608,.022,.026,.014)
   }
 })
 const nightSky=model('Dipper',(g,ball,bar)=>{
   const points=pattern.map(([x,y])=>[x,y,0])
   for(let j=0;j<points.length;j++){
     const a=points[j]
     ball(gilt,...a,.077,.077,.066,11)
     bar(0xffcf69,a,points[j===6?3:j+1],.017)
     if(j===0||j===6){
       const vertical=[a[0],.064,0]
       bar(brass,vertical,a,.025)
       Bt(g,a[0],0,0,[[.009,.235,ink],[.095,.191,gilt],[.178,.104,brass],[.232,.054,gilt]],13)
       ball(gilt,a[0],.255,0,.086,.091,.086)
     }
   }
 })
 const stars=pattern.map(([x,y],j)=>model('Starlight '+j,(g,ball)=>{
   star(g,0,0,0,[0,2,6].includes(j)?.253:.144)
   star(g,.211,.181,.02,.051)
   star(g,-.16,-.163,.01,.036)
 }))
 const shuttle=model('Comet',(g,ball)=>{
   star(g,0,0,0,.255)
   for(let j=0;j<7;j++){
     let r=.071-j*.008
     ball(j%2?gilt:cream,-.186-j*.137,.034*sin(.712*j),0,r*1.3,r,r)
   }
 })
 // Twelve silk gores, stitched trim, mooring lines, pennants and a woven basket.
 const balloon=model('Wishing well',(g,ball,bar)=>{
   const profile=[[.97,.263],[1.092,.322],[1.391,.493],[1.779,.806],[2.087,.919],[2.39,.931],[2.708,.851],[2.997,.671],[3.214,.393],[3.283,.174],[3.31,.002]]
   const pos=(i,j)=>{
     const a=gt*i/48,[y,r]=profile[j],d=r*(1+.066*sin((i%4)*PI/4))
     return [d*sin(a),y,d*cos(a)]
   }
   for(let j=0;j<12;j++){
     const tone=[0xe83731,0xffe3a3,0x158991,0xffdd96][j%4]
     for(let i=0;i<4;i++){
       let prev
       for(let h=0;h<profile.length;h++){
         const row=[i,i+1].map(k=>g.v(...pos(j*4+k,h),tone,1-.134*Math.abs(k-2)+.074*h/10))
         if(prev)g.faces.push(prev[0],prev[1],row[0],prev[1],row[1],row[0])
         prev=row
       }
     }
     const a=gt*j/12
     for(let k=0;k<3;k++)bar(gilt,pos(j*4+k,3),pos(j*4+k+1,3),.014)
     bar(gilt,pos(j*4+3,3),pos(j*4+4,3),.014)
     ball(gilt,...pos(j*4,3),.058,.071,.058,9)
     if(j%2)continue
     bar(brass,[.306*sin(a),.368,.306*cos(a)],[.294*sin(a),1.131,.294*cos(a)],.017)
     ball(0xf2a341,.324*sin(a),.208,.325*cos(a),.062,.098,.062,9)
     Xt(g,0,0,0,a+PI/12,()=>star(g,0,2.282,1.002,.186))
   }
   Bt(g,0,0,0,[[.016,.22,brass],[.063,.261,0xe38732],[.275,.32,0xf3a243],[.296,.353,gilt],[.37,.346,brass],[.403,.32,gilt]],18)
   for(let j=0;j<3;j++)Yr(g,0,.117+j*.055,0,.288+j*.013,.017,brass,20)
   star(g,0,.249,.357,.117)
   Bt(g,0,0,0,[[.913,.24,ink],[.954,.295,brass],[1.075,.298,gilt],[1.09,.304,brass]],18)
   ball(gilt,0,3.32,0,.113,.078,.113,12)
   // The rabbit peeking out from the gondola.
   ball(wool,0,.535,.028,.198,.181,.182,18)
   for(const k of [-1,1]){
     ball(wool,k*.092,.778,.027,.055,.17,.051,13,0,-k*.18)
     ball(blush,k*.092,.787,.063,.028,.123,.024,10,0,-k*.18)
     ball(ink,k*.077,.549,.199,.022,.027,.021,11)
     ball(wool,k*.126,.421,.233,.065,.058,.069)
     ball(blush,k*.113,.494,.17,.032,.021,.018,10)
   }
   ball(brass,0,.518,.215,.021,.018,.013,8)
 },true)
 const cloud=model('Marshmallow',(g,ball,bar)=>{
   for(const [x,y,z,a] of [[-3.2,1.68,.654,.64],[-2.769,3.272,.414,.428],[.86,1.948,1.517,.548],[3.18,1.37,.622,.529]]){
     bar(0xb77c34,[x,.306,z],[x,y,z],.014)
     for(let j=-1;j<=1;j++)ball(j===1?0xffe3ae:wool,x+.73*j*a,y+(j===0?.318:0)*a,z,.649*a,(j===0?.632:.397)*a,.426*a,14)
     star(g,x+.496*a,y-.717*a,z+.031,.165*a)
     bar(gilt,[x+.496*a,y,z],[x+.496*a,y-.624*a,z+.031],.012)
   }
 })
 let light
 const {cos:C,sin:S}=Math
 function set(m,x,y,z,yaw=0,pitch=0,tilt=0){
   m.position.set(x,y,z)
   m.rotation.set(pitch,yaw,tilt,'YXZ')
 }
 function stitch(s,state){
   if(light!==s.on){
     light=s.on
     for(const p of drawn){
       p.attr.array.set(light?p.day:p.night)
       p.attr.needsUpdate=true
     }
   }
   const still=view.calm||document.getElementById('detail')?.getAttribute('aria-pressed')==='false'
   const t=still?0:(s.tick+view.subframe)/20
   const age=k=>state.place===k&&!state.travel?(still?1.55:state.age):-1
   const bloom=(a,s=.05,e=3.18)=>cl(a,s,s+.61)*(1-cl(a,e-.81,e))
   for(const m of [doll,face,spindle,thimble])m.visible=hoop.visible
   if(hoop.visible){
     const a=age(4),f=bloom(a),d=-13.02,y=.428,z=7.99,w=.485
     const bob=still?0:.021*S(2.722*t)
     set(doll,d,y,z,w)
     set(thimble,d,y-.046,z,w)
     set(face,d,y+1.114+bob+.076*f,z,w+.093*S(1.42*t)+f*.225,.032*S(1.63*t)+.11-f*.216,-.053+.08*S(1.6*t)+f*(still?.153:.226*S(4.48*a)))
     set(spindle,d+.799*C(w)+.177*S(w),y+1.318,z-.799*S(w)+.177*C(w),w,0,.057*S(t*1.6)+f*(still?.66:.538+.202*S(a*7)))
   }
   const a=age(5),D=15.678,Z=10.224,w=-.326
   // Blank brass glints still show the attachment points when the stars are quiet.
   const pos=(m,x,y,z,r=0)=>set(m,D+x*C(w)+z*S(w),y,Z-x*S(w)+z*C(w),w,0,r)
   nightSky.visible=sun.visible
   pos(nightSky,0,0,-1.33)
   const blink=!s.on? a<0||a>3.6: !still&&t%5.17>.0&&t%5.17<.153
   for(const m of [smile,sleepy,awake]){
     m.visible=sun.visible&&(m===smile||blink===(m===sleepy))
     m.position.set(D,2.278,Z)
     m.rotation.set(-.218,-.148+.108*S(t*1.351),.011+.051*S(.817*t),'YXZ')
   }
   for(let j=0;j<stars.length;j++){
     const m=stars[j],[x,y]=pattern[j],p=bloom(a,.18+j*.246,3.94)
     m.visible=sun.visible
     pos(m,x,y,-1.28,still?.08:.074*S(t*1.342+j)+p*.29)
     m.scale.setScalar(.751+.764*p+(still?0:.094*S(2.654*t+j)))
   }
   const u=Math.min(6,Math.max(0,(a-.16)/.246)),j=Math.min(5,Math.floor(u)),l=pattern[j],r=pattern[j+1]
   shuttle.visible=sun.visible&&u>0&&u<6&&!still
   if(shuttle.visible){
     const k=u-j
     pos(shuttle,l[0]+(r[0]-l[0])*k,l[1]+(r[1]-l[1])*k,-1.166,Math.atan2(r[1]-l[1],r[0]-l[0]))
     shuttle.scale.setScalar(cl(u,0,.53)*(1-cl(u,5.6,6)))
   }
   const b=age(6),v=bloom(b,.16,4.26)
   cloud.visible=balloon.visible=fable.visible
   if(fable.visible){
     set(cloud,2.096,0,-10.353)
     set(balloon,4.889+.21*S(.787*t)+.195*v,1.302+.142*S(1.186*t)+.874*v,-9.767+.091*C(.691*t),.026+.161*S(.65*t)+v*.227,0,.064*S(1.146*t)+v*.122)
   }
 }
 return stitch
}

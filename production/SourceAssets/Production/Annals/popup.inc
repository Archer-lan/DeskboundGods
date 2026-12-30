// A fold-out made of card on the free half of EN03. One shared material,
// no new light or raycast. The book yields to a prop placed over its cover.
function deskChronicle(view,controls){
 const material=view.scene.getObjectByName('Desk · Robin').material
 const anchor={x:13.478,z:-5.85},parts=[]
 const ochre=0xeb982c,paper=0xffe8ae,gold=0xffc447,teal=0x24676b,ink=0x573434,red=0xed5631,grass=0x62954c
 function cut(g,color,x,y,z,w,h,d,angle=0){
   const a=Math.cos(angle),b=Math.sin(angle)
   const vert=(u,v,r,shade)=>g.v(x+a*u*w-b*v*h,y+b*u*w+a*v*h,z+r*d,color,shade)
   for(const [u,v,r,shade] of [[0,0,1,1],[0,0,-1,.87],[1,0,0,.76],[-1,0,0,.78],[0,1,0,1.08],[0,-1,0,.56]]){
     const q=[]
     for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       q.push(vert((u||i*(r||v))*.5,(v||(r?j:i))*.5,(r||(u?j*u:-j))*.5,shade))
     }
     g.faces.push(q[0],q[1],q[2],q[0],q[2],q[3])
   }
 }
 function part(label,make,show=()=>true){
   const g=new wt(2764+parts.length)
   make(g,(...a)=>cut(g,...a),(...a)=>clayPiece(g,...a))
   const obj=Yo(view.scene,'Chronicle · '+label,g.geo(),material,true)
   obj.position.set(anchor.x,1.028,-anchor.z)
   parts.push({obj,show})
   return obj
 }
 const base=part('Foldout',(g,block,ball)=>{
   // Gilt edges, sewn spine, two curled paper leaves and a ribbon.
   block(0xa63923,0,.031,0,1.948,.065,1.46)
   block(0xef973d,0,.067,0,1.90,.021,1.425)
   block(0x902d24,-.86,.048,0,.058,.094,1.49)
   for(const k of [-1,1]){
     block(0xe9ac60,.455*k,.109,0,.9,.074,1.35,k*.054)
     block(paper,.455*k,.146,0,.906,.039,1.36,k*.060)
     block(0x82a34b,.417*k,.175,-.11,.827,.025,.839,k*.059)
     Pt(g,k*.793,.198,.49,.071,ochre)
   }
   block(0xd43521,.542,.142,.762,.146,.016,.177)
   block(0xca2d1f,.542,.035,.847,.146,.224,.022)
   Pt(g,.541,.013,.864,.05,gold,true)
   // Two trees, distant foliage and clouds cut out of different stock.
   for(const [x,y,z,s] of [[-.672,.66,-.326,1],[.687,.53,-.266,.78]]){
     block(ink,x,.366,z,.053,.36,.049)
     ball(teal,x,y,z,.208*s,.327*s,.067,15)
     ball(grass,x-.016,y+.081,z+.031,.183*s,.239*s,.049,15)
     block(0xffd468,x,y-.093,z+.097,.023,.242,.017,-.07)
     for(let k of [-1,1])block(paper,x+.04*k,y-.055+.052*k,z+.096,.019,.103,.013,-k*.76)
   }
   for(let k of [-1,1]){
     for(let i=0;i<3;i++)ball(0x4ba376,k*(.492+i*.126),.25+.037*(i%2),-.016,.153,.114+.055*(i%2),.11,11)
     for(let i=0;i<3;i++)ball(i===1?gold:paper,k*(.492+i*.126),.281+.045*(i%2),.085,.035,.035,.028,9)
   }
   // A little red roof, gable, lit windows, flag and path.
   block(0xe99d4a,-.117,.466,-.19,.663,.568,.46)
   block(paper,-.11,.477,.049,.63,.546,.041)
   block(0xf7c676,-.11,.742,.079,.575,.034,.021)
   block(paper,-.11,.712,.034,.437,.437,.074,Math.PI/4)
   for(const k of [-1,1]){
     block(red,-.11+.19*k,.899,-.171,.612,.087,.646,-k*.738)
     block(0xff9351,-.11+.19*k,.898,.154,.592,.04,.027,-k*.738)
     block(teal,-.11+.206*k,.558,.08,.108,.142,.022)
     block(gold,-.11+.206*k,.557,.096,.073,.106,.014)
     block(0xf58c26,-.11+.206*k,.56,.109,.081,.014,.013)
     block(0x7a382c,-.11+.206*k,.481,.098,.139,.024,.038)
   }
   block(0xb45130,-.11,.369,.083,.16,.288,.03)
   ball(0xb45130,-.11,.503,.084,.08,.076,.016,12)
   ball(gold,-.06,.364,.111,.019,.019,.017,9)
   Pt(g,-.11,.764,.093,.094,ochre,true,5)
   je(g,ink,[-.11,.955,-.195],[-.11,1.463,-.195],.018)
   ball(gold,-.11,1.463,-.195,.034,.037,.034)
   block(red,.024,1.345,-.195,.247,.135,.029)
   Pt(g,-.013,1.35,-.169,.046,paper,true)
   for(let i=0;i<4;i++)ball(0xe8b366,-.105+.024*i*i,.198,.19+i*.123,.094+.012*i,.015,.05,11)
   // Windmill tower and a string of brass stars.
   block(0xf1ba71,.398,.484,-.073,.195,.574,.243)
   block(0xffdf98,.398,.499,.056,.171,.571,.032)
   block(0xb45027,.39,.355,.081,.072,.117,.034)
   ball(teal,.397,.782,-.078,.147,.132,.137,14)
   for(let i=0;i<3;i++){
     const x=-.655+i*.178,y=1.10+.17*Math.sin(i*1.4)
     je(g,0xdeb96e,[x,.141,-.376],[x,y,-.376],.006,.003)
     Pt(g,x,y,-.372,.041+i*.009,gold,true)
   }
   for(const k of [-1,1])for(let j=0;j<3;j++){
     const x=k*(.63+j*.072)-.046,z=.17+.027*(j%2)
     for(let m=0;m<5;m++)ball(j%2?red:paper,x+.029*Math.cos(m*1.257),.221+.029*Math.sin(m*1.257),z,.022,.022,.02,8)
     ball(gold,x,.221,z+.022,.022,.022,.021,8)
   }
 })
 const wheel=part('Pinwheel',(g,block,ball)=>{
   for(let k=0;k<4;k++){
     const a=k*Math.PI/2
     block(teal,.168*Math.cos(a),.168*Math.sin(a),0,.35,.035,.024,a)
     block(k%2?0x38a59e:0x308489,.221*Math.cos(a)-.035*Math.sin(a),.221*Math.sin(a)+.035*Math.cos(a),.016,.222,.10,.021,a)
     block(paper,.286*Math.cos(a)-.035*Math.sin(a),.286*Math.sin(a)+.035*Math.cos(a),.029,.022,.102,.012,a)
   }
   ball(gold,0,0,.041,.069,.07,.05,12)
   ball(red,0,0,.084,.031,.031,.016)
 })
 wheel.position.set(anchor.x+.398,1.771,-anchor.z+.149)
 part('Sheaf',(g,block,ball)=>{
   for(let k=-1;k<2;k++){
     const a=-k*.32
     block(0xab5828,-.496+k*.082,.438,.31,.028,.537,.027,a)
     for(let j=0;j<5;j++){
       const x=(j%2-.5)*.075,y=.276+j*.049
       ball(j%2?gold:ochre,-.496+x*Math.cos(a)-y*Math.sin(a),.197+y*Math.cos(a)+x*Math.sin(a),.316,.034,.078,.032,10,0,a+(j%2?-.55:.55))
     }
   }
   block(0xc53828,-.496,.338,.353,.237,.071,.055)
   for(let k of [-1,1])ball(red,-.496+k*.067,.337,.39,.074,.047,.029,10,0,k*.39)
 },s=>s.log.some(e=>e.kind==='harvest'))
 const lamp=part('Lamp',(g,block,ball)=>{
   block(ink,.657,.512,.431,.045,.639,.045)
   block(ink,.588,.805,.431,.295,.043,.055)
   block(red,.657,.875,.431,.082,.083,.082,.7854)
   block(teal,.657,.289,.431,.103,.163,.108)
   je(g,ink,[.493,.797,.431],[.493,.69,.431],.011)
   ball(gold,.493,.591,.431,.104,.117,.105,12)
   for(const y of [.475,.706])block(red,.493,y,.431,.124,.04,.141)
   for(let k of [-1,1])Pt(g,.493+k*.135,.578+k*.031,.46,.036,gold,true)
 },s=>s.lamps.length>0||s.learned)
 lamp.position.x+=.123
 lamp.position.y-=.004
 lamp.scale.y=.825
 // Pre-bake the little paper windows and the lantern into each mesh's vertex
 // colours. This keeps the night scene on the same material and shadow budget.
 for(const p of parts){
   const {position,color}=p.obj.geometry.attributes
   const day=p.day=color.array.slice(),night=p.night=color.array.slice()
   for(let j=0;j<position.count;j++){
     const x=position.getX(j),y=position.getY(j),z=position.getZ(j)
     const window=p.obj===base&&Math.abs(Math.abs(x+.11)-.206)<.041&&Math.abs(y-.557)<.058&&z>.08&&z<.105
     const brass=p.obj===base&&z<-.36&&z>-.39&&y>1.032&&day[3*j]>.72
     const lantern=p.obj===lamp&&Math.abs(x-.493)<.11&&Math.abs(y-.591)<.123&&day[3*j+1]>.25
     const pool=Math.exp(-4*(x*x+(y-.56)**2+(z-.23)**2))
     const spill=Math.exp(-12*((x-.59)**2+(y-.48)**2+(z-.42)**2))
     const warmth=.96*pool+1.88*spill
     const glow=window?7.6:lantern?11:brass?2.4:0
     night[3*j]=day[3*j]*(1.18+warmth*1.3)+glow
     night[3*j+1]=day[3*j+1]*(1+.49*warmth)+.36*glow
     night[3*j+2]=day[3*j+2]*(.97+.06*warmth)+.028*glow
   }
 }
 let lastLight=null
 const place={id:4,title:'村庄小史',object:base}
 let prior=null,stamp=-1,visible=false
 function update(s){
   if(s!==prior||stamp!==s.tick||controls.active){
     prior=s;stamp=s.tick
     const near=(p,x,z)=>{const q=fn({x:p.x,z:p.z,angle:p.angle||0},anchor)
       return Math.abs(q.x)<x+.99&&Math.abs(q.z)<z+.77}
     const w=s.water
     visible=!(near(s.pencil,4,.55)||near(s.eraser,.804,.701)||near(w.ruler,2,.63)||near(w.cup,1.8,1.7)||near(w.cap,1.05,1.05)||near(w.paper,1.28,1.04)||s.gifts.some(g=>near(g,.43,.43)))
     for(const p of parts)p.obj.visible=visible&&!!p.show(s)
   }
   if(lastLight!==s.on){
     lastLight=s.on
     for(const p of parts){
       const color=p.obj.geometry.attributes.color
       color.array.set(s.on?p.day:p.night)
       color.needsUpdate=true
     }
   }
   wheel.rotation.z=view.calm?-.48:-s.tick*.034-.13*Math.sin(s.tick*.037)
 }
 return {place,update,visible:()=>visible,hit:(x,y)=>{
   if(!visible)return false
   const a=view.project(anchor,1.625)
   if(view.p.z>1||view.p.z< -1)return false
   const d=Math.hypot(view.camera.position.x-anchor.x,view.camera.position.z+anchor.z,view.camera.position.y-1.625)
   const scale=innerHeight/(2*d*Math.tan(view.camera.fov*Math.PI/360))
   return Math.abs(x-a.x)<Math.max(11,scale*.94)&&Math.abs(y-a.y)<Math.max(11,scale*.88)
 }}
}


import {Clay,along,angle,across,cos,sin,tau,paint,place,clamp,slab,contour} from './clay.js'
const leaf=[0x527539,0x68823c,0x789440,0x89a346,0xa9b94b,0x97ac43,0x698739]
const stone=[0x847467,0xa79981,0xb09d84,0xc7ac87,0xa49283,0x977e68,0x8f887c]
function daisy(g,x,y,z,r,warm=false,phase=0){
 for(let j=0;j<5;j++){
   const a=j*tau/5+phase
   g.bud(warm?0xffd573:0xfff9d7,x+r*.58*cos(a),y+r*.2*sin(a),z+r*.58*sin(a),r*.572,r*.294,r*.401,-a,-.04,5)
 }
 g.bud(warm?0xe77725:0xffb42d,x,y+r*.256,z+r*.059,r*.426,r*.373,r*.417,0,0,6)
}
function bouquet(g,x,z,w,y=0,colour=1){
 // Stout buds emerge from a single base. The downward-facing leaves
 // darken at their roots, like a pressed cluster of coloured clay.
 g.puff(0x75893d,x,y+.235*w,z,.79*w,.51*w,.68*w)
 for(let i=0;i<6;i++){
   const a=i*tau/6+.44,h=.26+.22*g.rand(),k=.73+g.rand()*.22
   g.bud(leaf[(colour+i)%7],x+.576*cos(a)*w,y+h*w,z+.553*sin(a)*w,.334*w,k*.60*w,.318*w,-a,-.67)
 }
}
function wood(g,x,z,h,r,variant){
 const bark=0x89542c
 g.rod(bark,[x,.01,z],[x+r*.068,h+.22*r,z],.219*r,.16*r,9)
 for(let j=0;j<4;j++){
   const a=j*tau/4+variant
   g.rod(j%2===0?0x976039:0x7c4c2f,[x,h*.4,z],[x+.64*r*sin(a),h+.17*r,z+.64*r*cos(a)],.135*r,.085*r,7)
   g.rod(0x905a33,[x+.36*r*sin(a),.016,z+.36*r*cos(a)],[x,h*.29,z],.114*r,.105*r,6)
 }
 // Each tier overhangs the one below like thumb-pressed drops of clay.
 // Staggered rings break up the silhouette without showing gaps at the core.
 const stretch=[1,.89,.91,1.06][variant]
 g.puff(0x557336,x,h+.2*r,z,.911*r,.69*r,.91*r,variant,0,10)
 for(const [tier,[n,ring,up,lean,width,length]] of [
  [9,.899,-.124,.18,.398,.532],[8,.803,.276,.595,.439,.481],
  [6,.576,.618,1.012,.432,.408],[4,.234,.876,1.31,.334,.35]
 ].entries()){
  const offset=variant*.76+.48*tier
  for(let j=0;j<n;j++){
   const a=(tau*j/n)+offset,u=cos(a),v=sin(a)
   const w=r*(.926+.157*g.rand())
   const hue=leaf[Math.min(tier+(j*7+variant*3+tier)%3,5)]
   const k=r*(ring+.031*sin(j*7+variant))
   g.puff(hue,x+k*u,h+(up+.054*sin(j*9+variant))*r*stretch,z+k*v,
      w*(.328-.037*tier),length*w,width*w,-a,lean+.076*sin(j*5),8,.044)
  }
 }
}
function fence(g){
 // Field fence preserves the exact opening of the irrigation channel.
 const posts=[]
 for(let i=0;i<6;i++){
   const x=-8.05+i*.84,h=.61+.042*sin(i*8)
   posts.push([x,h,-2.088])
   g.rod(0xbe7847,[x,0,-2.086],[x+.039*cos(i*11),h,-2.104],.095,.103,7)
   g.bud(0xd99b62,x+.039*cos(i*11),h-.008,-2.104,.093,.022,.092,0,0,7)
   g.bud(0x774621,x,.348,-1.989,.032,.031,.023,0,0,5)
 }
 for(let k=0;k<5;k++){
   const [x,h,z]=posts[k]
   for(const offset of [.35,.154])g.rod(0xc28a54,[x,.04*sin(k)+offset,z-.03],[x+.851,.04*sin(k+1)+offset,z-.031],.06,.064,6)
 }
}
function decorateHouse(parent,mat,index){
 const house=parent.getObjectByName('cottage')
 const g=new Clay(472)
 // All local attachments travel with the house, including after relocation.
 // Keep the door centre and shutters free.
 const x=.794,z=-.128
 const cream=0xffdfa8
 function brick(dx,y,dz,w,h,b,hex,r=.045){
   const a=w*.5,c=b*.5,rim=Math.min(.026,h*.244,b*.15)
   const edge=contour([[-a+r,-c],[a-r,-c],[a,-c+r],[a,c-r],[a-r,c],[-a+r,c],[-a,c-r],[-a,-c+r]].map(([i,k])=>[dx+i,dz+k]),1)
   slab(g,edge,[[-rim,y-h*.5,hex,.67],[0,y-h*.5+rim,hex,.88],[0,y+h*.5-rim,hex],[-rim,y+h*.5,hex]])
 }
 brick(x,2.37,z,.372,.849,.378,0xe9c082)
 brick(x,2.775,z,.557,.181,.55,cream,.061)
 brick(x,2.869,z,.30,.021,.29,0x66412c)
 brick(x,2.689,z,.403,.067,.409,0xc58553)
 brick(x+.041,2.546,z+.181,.178,.06,.029,0xbd6950,.012)
 for(let j=0;j<3;j++){
   const size=1-j*.145
   g.pebble([0xdfbe92,0xcead85,0xd6b888][j],-.418+.047*sin(j*3+index),.011,1.182+j*.398,.481*size,.078*size,.273*size,.11*sin(j*6+index),8,.071)
 }
 for(let j=0;j<4;j++){
   const sign=j<2?-1:1
   const px=sign*(1.115+.09*cos(j*2)),pz=j%2===1?1.046:.722,w=.234+.078*g.rand()
   g.puff(j%2===1?0x839a3b:0x9eb343,px,w*.6,pz,w*1.13,w,w,0,0,8)
 }
 g.pebble(0x92664c,.86,.093,1.149,.271,.084,.109,.04)
 g.pebble(0xac805e,.308,.082,1.15,.184,.071,.118,.02)
 daisy(g,1.182,.423,1.22,.17)
 daisy(g,1.367,.29,1.2,.122,true)
 daisy(g,-1.094,.321,1.29,.136)
 const result=place(house,'Cottage · stone step and hearth',g.geo(),mat,true)
 return result
}

// For an orbit or a tool moved behind the tree line, clear a sightline
// along the ray to the hand, the object centre or the character's face.
// Return a height fraction. No changes to picking, terrain or movement.
function heightLimit(o,p,eye){
 const dx=eye.x-p.x,dz=eye.z-p.z
 const q=Math.hypot(dx,dz)
 if(q<.02)return 1
 const vx=o.x-p.x,vz=o.z-p.z
 const d=(vx*dx+vz*dz)/q
 if(d<-.3||d>q+o.r)return 1
 const r=o.crown+.13
 const lateral=Math.abs(vx*dz-vz*dx)/q
 if(lateral>=r+.415)return 1
 const front=Math.sqrt(Math.max(0,r*r-lateral*lateral))
 const y=p.head+Math.max(0,d-front)/q*(eye.y-p.head)
 const k=clamp((y-.24)/o.height)
 return k+(1-k)*clamp((lateral-r)/.415)
}
export function orchard(scene,base,turf,low,camera){
 const {stamp}=turf
 const grove=new Clay(717), patch=new Clay(52)
 const fieldTime={value:0}
 const green=paint(base,'leaf',shader=>{
   if(low)return
   shader.uniforms.orchardTime=fieldTime
   shader.vertexShader='uniform float orchardTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float wind=orchardTime*1.327-position.x*.734+position.z*.391;
     float mass=smoothstep(1.182,3.48,position.y);
     float gust=smoothstep(-.89,.848,sin(orchardTime*.653-position.x*.316));
     float lift=position.y*.58+position.z*.94;
     transformed.x+=mass*(.032+.049*gust)*(sin(wind)+.226*sin(2.315*wind+lift));
     transformed.y+=mass*(.008+.019*gust)*cos(1.512*wind+lift);
     transformed.z+=mass*.027*sin(wind*.67-lift);
   `)
 })
 const earth=paint(base,'flowerbed')
 const obstacles=[]
 function mobile(g,x,z,r,fn){
   const first=g.xyz.length
   fn()
   obstacles.push({array:g.xyz,x,z,r,first,end:g.xyz.length,scale:1})
 }
 for(const [i,[x,z,h,r]] of [[-2.72,-7.38,2.161,1.23],[1.30,-7.45,1.968,1.117],[3.864,-7.165,1.582,.819],[-4.61,-7.19,1.436,.774]].entries()){
   mobile(grove,x,z,r*.552,()=>wood(grove,x,z,h,r,i))
   Object.assign(obstacles[obstacles.length-1],{crown:r*1.29,height:h+1.186*r})
   stamp(x,z,1.09*r,.79*r,.58)
 }
 for(let i=0;i<3;i++){
   const house=scene.getObjectByName('house'+i)
   if(house)decorateHouse(house,earth,i)
 }
 fence(grove)
 for(const [x,z,r] of [[-2.51,-4.37,.362],[1.13,-4.74,.44],[4.42,-4.53,.43],[4.67,-5.27,.46],
    [-5.55,-4.33,.51],[-6.43,-3.69,.354],[-3.34,-6.61,.414],[.44,-6.86,.445],[4.98,-6.33,.461],
    [-8.54,-1.59,.379],[-8.65,-.31,.286],[-8.24,.668,.33],[-3.2,-2.25,.229],[-7.43,-2.22,.231],
    [-1.92,-2.69,.241],[-2.19,-3.11,.237],[.68,-3.09,.251],
    [-4.09,5.126,.19],[-6.998,4.64,.236],[-6.871,4.78,.14],[.31,5.292,.23],[1.82,5.59,.327],
    [-7.083,2.51,.317],[-6.748,2.394,.209],[-6.556,4.815,.205],[-5.423,4.83,.208],
    [4.217,4.7,.281],[3.96,4.92,.194],[-.913,5.187,.229],[2.81,5.828,.26],[4.283,5.169,.345],[3.87,5.308,.166],
    [-8.452,-.92,.192],[10.164,-1.016,.294],[11.783,-5.35,.287],[11.573,-5.1,.189],
    [8.739,-1.083,.399],[10.665,-1.71,.36],[11.656,-2.51,.31],[12.4,-4.59,.223]]){
   const y=(z>4.9?.057:.031)
   mobile(patch,x,z,r,()=>{
     bouquet(patch,x,z,r,y,Math.floor(patch.rand()*5))
     if(patch.rand()>.12){
       daisy(patch,x-r*.27,y+r*.793,z+.245*r,.503*r,z>2&&patch.rand()>.52,patch.rand()*1.4)
       daisy(patch,x+r*.35,y+r*.76,z+.13*r,.364*r,patch.rand()>.55,.159)
     }
   })
   stamp(x,z,r*1.65,r*1.41,.483)
 }
 // Coin-sized moss clusters follow the outer contour only. Leave the
 // walking surface, active plots and harvest area clear.
 for(const outline of turf.edges)for(let i=1;i<outline.length;i+=4){
   const {x,z,dx,dz}=outline[i], [s,t]=across(x,z)
   if(Math.abs(t)<1.36||z>4.9&&x<1.3||z<-5.9&&x<-4.9||s>10.8&&t>1.9||Math.abs(z-1)<.41||patch.rand()<.46)continue
   const r=.134+.118*patch.rand(),a=x-.194*dx,b=z-.194*dz
   for(let j=0;j<3;j++){
     const p=a+.17*cos(j*2.09),q=b+.169*sin(j*2.09)
     const sc=r*(.54+.38*patch.rand())
     patch.bud(j===0&&patch.rand()>.37?0xb3a27d:leaf[(i+j)%6],p,.097+sc*.27,q,sc*1.1,sc*.739,sc,0,0,6)
   }
   if(patch.rand()>.76)daisy(patch,a,.238,b,.09,patch.rand()>.7)
 }
 for(const [s,t,w] of [[5.41,3.53,.353],[5.954,3.54,.28],[6.46,3.596,.176],[7.19,3.53,.36],
   [7.79,3.526,.252],[8.45,3.52,.363],[8.83,3.376,.185],[9.37,2.9,.196],
   [5.39,-4.076,.36],[6.11,-4.185,.284],[6.39,-4.32,.142],[7.76,-4.129,.222],[8.04,-4.094,.359],[8.57,-3.995,.25],
   [9.69,-2.68,.27],[10.3,-2.47,.217],[4.24,-2.45,.21],[3.76,-2.33,.185]]){
    const [x,z]=along(s,t)
    mobile(patch,x,z,w,()=>{
      patch.pebble(stone[Math.floor(patch.rand()*stone.length)],x,.044,z,w*1.319,w*.79,w*.91,angle+.32*patch.rand(),9,.153)
      patch.pebble(0xa99d85,x+.062,.02,z+.73*w,w*.64,w*.474,w*.68,angle,6)
      if(w>.29){
        patch.puff(0x94a64a,x-.78*w,.112,z,w*.628,w*.51,w*.78)
        for(let j=0;j<4;j++)patch.bud(leaf[(j+4)%7],x-w*.626,.186,z-.193,.046,.225*patch.rand()+.098,.076,j*2.391,.57)
      }
    })
    stamp(x,z,w*1.88,w*1.65,.482)
 }
 // A few little water-worn stones where the saturated clay meets the bank.
 // Keep the full bridge contact plane clear between the two banks.
 for(const [s,t,r] of [[5.43,3.091,.238],[5.75,3.147,.134],[7.49,3.266,.247],
   [8.34,3.12,.29],[8.57,2.994,.162],[4.577,2.33,.102],[4.45,-2.66,.232],
   [8.965,-2.88,.243],[8.65,-2.628,.108]]){
    const [x,z]=along(s,t)
    patch.pebble(stone[Math.floor(patch.rand()*stone.length)],x,-.286,z,r*1.247,r*.796,r*.817,angle,8)
 }
 for(let k=0;k<2;k++){
    const x=-4-k*2.5
    stamp(x,-.622,1.8,1.79,.53)
    for(let i=0;i<27;i++){
       const px=x+(patch.rand()-.5)*2.02,pz=-1.684+patch.rand()*2.099
       const r=.019+.075*patch.rand()
       patch.bud(patch.rand()>.43?0xbf7e45:0xae6838,px,.19,pz,r*1.27,r*.52,r,0,0,5)
    }
 }
 stamp(-1.196,3.05,.947,.813,.381)
 stamp(-.72,-1.62,1.641,.83,.329)
 for(const [x,z] of [[-1.35,-2.99],[-1.185,-2.56],[.593,-2.37],[.281,-2.036],[.226,-1.56],[-2.894,-3.124]]){
    patch.pebble(0xc6a879,x,.008,z,.288,.036,.187,.217,7)
    stamp(x,z,.4,.265,.223)
 }
 const a=place(scene,'Orchard · coppice and fence',grove.geo(),green,true)
 const b=place(scene,'Orchard · bank moss and daisies',patch.geo(),earth)
 // Compress decorative growth if the real player puts a tool, a building or
 // a piece of food there. No ghosts, no hit surfaces, no new path blockers.
 const shape=(p,w,h,head=.19)=>({x:p.x,z:-p.z,yaw:p.angle||0,w,h,head})
 for(const o of obstacles)o.attribute=(o.array===grove.xyz?a:b).geometry.attributes.position
 let signature=''
 return (s,ui,quiet)=>{
   fieldTime.value=quiet?0:ui.time
   const props=[shape(s.pencil,4,.55),shape(s.eraser,.803,.7),shape(s.water.cap,1.06,1.08),shape(s.water.cup,1.81,1.81,1.45),
     shape(s.water.paper,1.28,1.04),shape(s.water.ruler,2.01,.626)]
   s.gifts.forEach(p=>props.push(shape(p,.35,.31)))
   for(const p of s.night.homes)props.push(shape(p,1.19,1.16,1.32))
   for(const p of [s.night.granary,s.night.station])if(p.start>=0)props.push(shape(p.pose,1.19,1.19,1.12))
   const key=props.map(o=>o.x+','+o.z+','+o.yaw).join('|')
   const changed=key!==signature
   signature=key
   const rays=props.slice()
   if(ui.preview)rays.push(shape(ui.preview.pose,.3,.3,.38))
   for(const p of Object.values(s.people))rays.push(shape(p,.26,.26,.61))
   for(const o of obstacles){
     if(!changed&&!o.crown)continue
     if(changed){
       o.space=1
       for(const p of props){
          const x=o.x-p.x,z=o.z-p.z
          const u=Math.abs(x*cos(p.yaw)-z*sin(p.yaw))-p.w
          const v=Math.abs(z*cos(p.yaw)+x*sin(p.yaw))-p.h
          o.space=Math.min(o.space,clamp((Math.hypot(Math.max(0,u),Math.max(0,v))/o.r-.61)*2.13))
       }
     }
     let k=o.space
     if(o.crown){
       for(const p of rays)k=Math.min(k,heightLimit(o,p,camera.position))
     }
     if(Math.abs(o.scale-k)<.002)continue
     const attr=o.attribute
     for(let i=o.first;i<o.end;i+=3){
       if(o.crown){
         const radius=.11+.89*k
         attr.array[i]=o.x+(o.array[i]-o.x)*radius
         attr.array[i+2]=o.z+(o.array[i+2]-o.z)*radius
       }
       attr.array[i+1]=o.array[i+1]*k-.012*(1-k)
     }
     attr.needsUpdate=true;o.scale=k
   }
 }
}


function buildPencil(scene){
 const solid=scene.getObjectByName('yellow pencil'),lift=scene.getObjectByName('pencil preview')
 const stamp=inlayPencil(),seed=scene.getObjectByName('Desk · Sampler').material
 const top=Yo(solid,'PR03 · Star foil',stamp,seed)
 const gloss=seed.clone()
 gloss.transparent=true;gloss.depthWrite=false
 const plate=Yo(lift,'PR03 · Held foil',stamp,gloss)
 plate.renderOrder=7
 const banks=nibShadows(scene),wash=nibWater(scene,seed),arrive=nibDust(scene,seed)
 const nightInk=new Pn({vertexColors:true,transparent:true,opacity:0,depthWrite:false,side:zn})
 const marks=new wt(80),slots=[]
 for(const x of [-1.785,-1.29,-.96,-.406,.153,.74,1.68]){
   const z=x===1.68?0:x===-1.785?-.10:x===-1.29?.114:x===-.96?-.059:x===-.406?.054:x===.153?-.156:.079
   const r=x===1.68?.198:x===-1.785||x===-.406?.162:.06
   slots.push([x,marks.rgb.length/3])
   Pt(marks,x,.173,z,r,0xfff5ae,false,x===1.68?5:4)
 }
 const spark=Yo(solid,'PR03 · Starlight',marks.geo(),nightInk)
 const glint=nibGlint(scene,solid)
 const gold=spark.geometry.attributes.color
 const seedRGB=gold.array.slice()
 const ink=new ht(new Float32Array(gold.count*4),4)
 for(let j=0;j<gold.count;j++)ink.setXYZW(j,seedRGB[3*j],seedRGB[3*j+1],seedRGB[3*j+2],1)
 spark.geometry.setAttribute("color",ink)
 let last,placed=-1,step=-1,tracked=null,tilt=0,hover=.24,when=0
 return (s,ui,controls,view,now)=>{
   const pose=s.pencil,b=s.bridge,v=ui.preview
   const pen=v?.id==='pencil'?v:null
   const real=solid.visible,calm=view.calm
   if(!last||s.tick<step||s.tick>step+30||calm)placed=-1
   else if((last.x!==pose.x||last.z!==pose.z||last.angle!==pose.angle)&&s.tick-s.runtime.settledSince<=5)
      placed=s.runtime.settledSince
   last=pose;step=s.tick
   const age=placed>=0?s.tick-placed:100
   const seconds=age*.05
   gloss.opacity=lift.material.opacity
   plate.visible=!!(pen?.valid||!pen)
   const band=controls.guide?.bank
   if(lift.visible){
      lift.rotation.set(0,lift.rotation.y,0,'YXZ')
      const current=pen?.valid&&band&&!controls.nearStart(controls.active)
      const blend=calm?1:1-Math.exp(-Math.min(64,now-when)/42)
      if(!current){tracked=null;tilt=0;hover=lift.position.y}
      if(current){
         const direct=Pg(pen.pose),slope=Math.cos(direct.angle-pen.pose.angle)<0?-1:1
         const dn=band[0]==='ok',df=band[1]==='ok'
         const a=dn?.14:.69,c=df?.14:.69
         const angle=Math.atan2((c-a)*slope,6.5)
         const height=(a+c)*.5-.25*Math.sin(angle)
         const t=tracked===controls.active?blend:calm?1:.23
         tracked=controls.active
         tilt+=t*(angle-tilt)
         hover+=t*(height-hover)
         lift.rotation.z=tilt;lift.position.y=hover
      }
   }
   when=now
   if(!lift.visible){tracked=null;tilt=0;hover=.26}
   if(real&&b.stable&&age<5){
     const k=age/5
     solid.position.y=l1(s,'pencil').bottom+.15+.24*(1-cl(k,0,.64))+.039*Math.sin(Math.PI*cl(k,.61,1))
   }
   banks(s,real,pen,band)
   wash(s,real&&!b.stable&&xn(_t(pose,.25)),seconds,solid,calm)
   arrive(s,real&&b.stable&&age<15,seconds)
   const pass=real&&b.stable&&QgPass(s)
   const shine=pass?1:!s.on?.63:age>2&&age<15?Math.sin((age-2)*Math.PI/13):0
   spark.visible=real&&b.stable&&shine>0
   nightInk.opacity=shine*.83
   const at=pass?fn(pose,s.cart).x:0
   if(spark.visible){
     for(let i=0;i<slots.length;i++){
       const [x,j]=slots[i],end=slots[i+1]?.[1]??ink.count
       const strength=pass&&!calm?1-cl(Math.abs(at-x),.19,1.51):1
       for(let n=j;n<end;n++)ink.setW(n,.21+.79*strength)
     }
     ink.needsUpdate=true
   }
   glint(pass&&!calm,at)
 }
}
function QgPass(s){
 const c=s.cart,r=s.runtime.route
 return c.distance>r.entry&&c.distance<r.exit&&s.runtime.phase!=='idle'
}

// Project only the straight wood onto each actual bank. Clip against each
// landing separately so no contact shadow can bridge an open piece of water.
function nibShadows(scene){
 const pool=Array.from({length:4},(_,i)=>{
   const g=new Mt(),p=new ht(new Float32Array(5*5*3),3),a=new ht(new Float32Array(5*5*4),4),ix=[]
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){
     const d=j*5+k
     ix.push(d,d+1,d+5,d+1,d+6,d+5)
   }
   g.setAttribute('position',p);g.setAttribute('color',a);g.setIndex(ix)
   const m=Yo(scene,'PR03 · Bearing '+i,g,new Pn({vertexColors:true,transparent:true,depthWrite:false,side:zn}))
   m.frustumCulled=false;m.renderOrder=2
   return {m,p,a}
 })
 function dock(s,pose,i,idx,carried){
   const {m,p,a}=pool[idx],bank=Ou[i]
   const y=-s.runtime.roadRise-(s.seed==='support'&&!i?.2:0)+.038
   let visible=false
   for(let j=0;j<5;j++){
     const d=[-.87,-.51,0,.51,.87][j]
     const hit=il(_t(pose,-3,d),_t(pose,3.5,d),bank)
     const width=hit?(hit[1]-hit[0])*6.5:0
     const alpha=hit?[0,.82,1,.82,0][j]*Math.min(1,width/.37):0
     const start=hit?-3+6.5*hit[0]:So(fn(pose,bank).x,-3,3.5)
     if(width>.01)visible=true
     for(let k=0;k<5;k++){
        const q=_t(pose,start+width*[0,.15,.5,.85,1][k],d)
        p.setXYZ(j*5+k,q.x,y,-q.z)
        a.setXYZW(j*5+k,.084,.026,.007,(carried?.66:.53)*alpha*[0,.85,1,.85,0][k])
     }
   }
   m.visible=visible
   if(visible)p.needsUpdate=a.needsUpdate=true
 }
 let last=null
 return (s,real,pen,band)=>{
   if(s.pencil!==last||real!==pool.on||s.runtime.roadRise!==pool.rise||s.seed!==pool.seed){
     last=s.pencil;pool.on=real;pool.rise=s.runtime.roadRise;pool.seed=s.seed
     for(let i=0;i<2;i++){
       pool[i].m.visible=false
       if(real&&(s.bridge.near||s.bridge.far))dock(s,last,i,i,false)
     }
   }
   for(let i=0;i<2;i++){
     pool[2+i].m.visible=false
     if(pen?.valid&&band)dock(s,pen.pose,i,2+i,true)
   }
 }
}
function nibDust(scene,seed){
 const g=new wt(176)
 for(let j=0;j<2;j++){
  const k=j?1:-1
  for(let i=0;i<5;i++){
   const x=.26*Math.sin(i*2.17+j),y=.13+Math.abs(Math.sin(i*1.41+j))*.23
   clayPiece(g,i%2?0xffda86:0xf2ae45,x,y,k*(.633+i*.061),.046,.065,.05,6)
  }
 }
 const pair=[0,1].map(k=>Yo(scene,'PR03 · Settle '+k,g.geo(),seed))
 return (s,on,seconds)=>{
    for(let i=0;i<2;i++){
      const m=pair[i],p=(seconds-.14-i*.049)/.432
      m.visible=on&&p>0&&p<1
      if(!m.visible)continue
      const pos=_t(Pg(s.pencil),i?3.06:-3.06)
      nt(m,pos,S3(s,pos)+.178*Math.sin(Math.PI*p),s.pencil.angle)
      m.scale.set(.66+p,Math.sin(Math.PI*p),.87+p*.48)
    }
 }
}

// Intersect the upper facet with the water and let the wake follow the seam.
function nibWater(scene,seed){
 const g=new wt(541)
 for(const k of [-1,1]){
   const line=[]
   for(let i=0;i<=18;i++){
      const a=-1.19+2.38*i/18,d=.019*Math.sin(Math.PI*i/18)
      line.push([[Math.sin(a)*.72,k*Math.cos(a)*(.66+d)],[Math.sin(a)*.72,k*Math.cos(a)*(.66-d)],0])
   }
   _g(g,0xd9ffff,line)
 }
 const arcs=g.geo()
 const rings=[0,1].map(i=>Yo(scene,'PR03 · Wake '+i,arcs,new Pn({vertexColors:true,transparent:true,side:zn,depthWrite:false})))
 const foam=new wt(541)
 for(const s of [-1,1]){
   clayPiece(foam,0xcbf7ed,.014,0,.455*s,.108,.029,.076,9)
   clayPiece(foam,0xdafaf5,-.064,.003,.355*s,.044,.016,.037,7)
   for(let i=0;i<5;i++)oi(foam,-.09+.25*Math.sin(i*2),.017,(.55+.047*i)*s,.024+.009*Math.cos(i*4),0xddffff,7)
   Yi(foam,0xe4fff3,.018,.012,[[0,s*.49],[-.082,s*.567],[0,s*.68],[.195,s*.74]],18)
 }
 Yi(foam,0xb9ffff,.01,.034,[[0,-.47],[.02,-.21],[-.008,.059],[.05,.226],[0,.467]],22)
 const sea=seed.clone()
 sea.emissive.setHex(0x386672)
 const f=Yo(scene,'PR03 · Waterline',foam.geo(),sea)
 const d=new wt(47)
 clayPiece(d,0x94e9fa,0,0,0,.062,.126,.065,8)
 clayPiece(d,0xffffff,-.01,.043,.037,.029,.042,.028,7)
 const drop=d.geo(),beads=Array.from({length:9},(_,i)=>Yo(scene,'PR03 · Splash '+i,drop,sea))
 return (s,wet,t,m,calm)=>{
   const h=xf(s),theta=m.rotation.z,ct=Math.cos(theta),sn=Math.sin(theta)
   const along=sn?(h-m.position.y-.16*ct)/sn:8
   const point=_t(s.pencil,along*ct-.16*sn)
   const hit=wet&&along>-3.1&&along<3.6&&xn(point)
   f.visible=hit
   if(hit)nt(f,point,h+.016,s.pencil.angle+(sn>0?Math.PI:0))
   for(let i=0;i<2;i++){
     const r=rings[i],v=(t-.14-i*.17)/.96
     r.visible=hit&&!calm&&v>0&&v<1
     if(!r.visible)continue
     nt(r,point,h+.022,s.pencil.angle)
     r.material.opacity=Math.sin(Math.PI*v)*.9
     r.scale.setScalar(.72+1.39*v)
   }
   for(let i=0;i<beads.length;i++){
      const b=beads[i],v=(t-.155-i*.012)/(.39+.032*(i%4))
      b.visible=hit&&!calm&&v>0&&v<1
      if(!b.visible)continue
      const q=_t({...point,angle:s.pencil.angle},Math.cos(i*2.61)*.63*v,(i%2?1:-1)*(.37+(.26+.12*(i%5))*v))
      nt(b,q,h+v*(1-v)*(1.75+.4*(i%4)))
      b.rotation.z=(i%2?1:-1)*.53*(1-2*v)
      b.scale.setScalar(.86*Math.sin(Math.PI*v))
   }
 }
}

// A small glint travels along the gilding at wheel height. The same light is
// visible at both edges of the deck and always moves with the actual axle.
function nibGlint(scene,solid){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=96
 const c=canvas.getContext('2d'),a=c.createRadialGradient(48,48,0,48,48,48)
 a.addColorStop(0,'#fffad7');a.addColorStop(.21,'#fff0a5db');a.addColorStop(.45,'#ffc16364');a.addColorStop(1,'#ffab4600')
 c.fillStyle=a;c.fillRect(0,0,96,96)
 const g=new Mt()
 g.setAttribute('position',new ht([-1,0,1,1,0,1,1,0,-1,-1,0,-1],3))
 g.setAttribute('uv',new ht([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3])
 const light=new Pn({map:new Ur(canvas),transparent:true,depthWrite:false})
 const pair=[-1,1].map(i=>Yo(solid,'PR03 · Wheel glint '+i,g,light))
 return (on,x)=>{
   light.opacity=.91*(1-cl(Math.abs(x-.25),2.4,3.25))
   for(const [i,m] of pair.entries()){
     m.visible=on&&light.opacity>0
     if(!m.visible)continue
     m.position.set(x,.185,i?.403:-.403)
     m.scale.set(.46,.01,.216)
   }
 }
}

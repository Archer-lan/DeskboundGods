// A glint travels from the water or the lamps actually in this save.
// The effect only lives in the accepted review, never in a puzzle or a paused book.
function eveningEcho(scene){
 const root=new st()
 root.visible=false;scene.add(root)
 const gold=0xffc15b,ice=0x83e9ff
 function baked(g,name,colour,intensity){
  const m=new an({vertexColors:true,emissive:colour,emissiveIntensity:intensity,roughness:.39,transparent:true,depthWrite:false})
  const shape=g.mesh(name,m,false)
  shape.raycast=()=>{}
  shape.receiveShadow=false;root.add(shape);return shape
 }
 const glass=new ie(),drop=new Fn(.113,18,14),p=drop.attributes.position
 for(let i=0;i<p.count;i++){
   const y=p.getY(i)/.113,t=Math.max(0,y)
   const squeeze=1-.72*t
   p.setXYZ(i,p.getX(i)*squeeze,.118*y+.108*t*t,p.getZ(i)*squeeze)
 }
 drop.computeVertexNormals()
 glass.add(drop,0x55cfff)
 glass.ball(0xdfffef,-.044,.028,.085,.021,.034,.017)
 const bead=baked(glass,'dew on the furrow',0x33a8c9,.83)
 function cutStar(){
   const g=new ie()
   const points=[[0,.204],[.049,.052],[.158,0],[.049,-.041],[0,-.192],[-.041,-.041],[-.158,0],[-.041,.052]]
   g.add(new qi(new sn(points.map(v=>new ue(...v))),{depth:.023,steps:1,bevelSize:.014,bevelThickness:.008,bevelSegments:1}),0xffdf72)
   g.ball(0xfff7c5,0,0,.024,.062,.074,.026)
   return baked(g,'light passed from lamp to lamp',0xffcf5a,1.68)
 }
 const spark=cutStar(),shine=Bs(1.16,gold);root.add(shine)
 const rings=[0,1].map(j=>{
   const g=new ie()
   g.add(new tr(1,.021,5,50),0x9bfff1,0,0,0,Math.PI/2)
   return baked(g,'echo on the water '+j,ice,.83)
 })
 const posts=[0,1,2].map(()=>{const q=Bs(1.48,gold);root.add(q);return q})
 let wasWet=false
 return (s,leads,step)=>{
  const wet=s.night.story==='water'
  const on=s.night.reviewLength===300&&step>=141&&step<222&&!document.body.classList.contains('still')&&(wet||s.lamps.length)
  root.visible=!!on
  if(wasWet&&(!wet||!on)){
   for(const m of leads)m.material.color.setHex(16766853)
   wasWet=false
  }
  if(!on)return
  wasWet=wet
  const bank=wet?s.water.cap:s.lamps[s.lamps.length-1]
  const field=wet?Jt[1]:s.lamps[0]
  const span=wet?1:Math.max(1,s.lamps.length-1)
  function point(v,obj){
    const f=Ee.clamp(v,0,1),u=f*span,j=Math.min(span-1,Math.floor(u)),t=u-j
    const a=wet?bank:s.lamps[s.lamps.length-1-j]||bank
    const b=wet?field:s.lamps[s.lamps.length-2-j]||field
    const arc=Math.sin(Math.PI*t)
    const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
    const y=wet?.366-.192*t+.527*arc:1.09+.298*arc
    obj.position.set(x,y,-z+(wet?.107:.035)*arc)
  }
  const phase=(step-148)/56
  const k=cl(step,142,151)*(1-cl(step,202,210))
  const main=wet?bead:spark
  bead.visible=wet;spark.visible=!wet
  point(phase,main)
  main.scale.setScalar(k*(wet?.94:.89))
  main.rotation.z=wet?-.47*Math.cos(phase*Math.PI):.13*Math.sin(phase*Math.PI*4)
  main.rotation.x=wet?0:-.49
  shine.position.copy(main.position)
  shine.material.color.setHex(wet?ice:gold)
  shine.material.opacity=k*(wet?.56:.78)
  for(const [i,obj] of leads.entries()){
   const u=phase-i*.014
   obj.visible=u>=0&&u<=1&&i%2===0
   if(!obj.visible)continue
   point(u,obj)
   if(wet)obj.material.color.setHex(ice)
   const l=i/leads.length
   obj.material.opacity=.82*(1-l)*Math.min(1,Math.sin(u*Math.PI)*7)
   obj.scale.setScalar((wet?.305:.44)*(1-l*.57))
  }
  for(let j=0;j<rings.length;j++){
   const ring=rings[j],back=step<176
   const t=(step-(back?141:201)-5*j)/16
   ring.visible=wet&&t>0&&t<1
   if(!ring.visible)continue
   const a=back?bank:field
   ring.position.set(a.x,back?.209:.117,-a.z)
   ring.scale.setScalar((back?.66:.78)*(.13+.87*t));ring.material.opacity=.77*Math.sin(t*Math.PI)
  }
  for(const [j,glow] of posts.entries()){
    const a=s.lamps[j]
    glow.visible=!!a&&!wet
    if(!glow.visible)continue
    glow.position.set(a.x,.826,-a.z)
    const v=1-Math.abs(phase-(1-j/span))/.256
    glow.material.opacity=Math.max(0,v)*.86
  }
 }
}

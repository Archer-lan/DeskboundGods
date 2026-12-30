// Render the simulation's in-flight samples. Every particle keeps its own
// destination and birth height. Join close neighbours, never a jump across the desk.
function uw(scene,paint){
  const mug=UI(scene,paint),cap=FI(scene,paint),impact=OI(scene,paint)
  const start=new WeakMap(),sides=12,segments=6,stride=sides*3
  const g=new Mt(),pos=new Ht(new Float32Array(stride*(segments+1)*5),3).setUsage(Rn)
  const tint=new Ht(new Float32Array(pos.array.length),3),idx=[]
  g.setAttribute("position",pos)
  g.setAttribute("color",tint)
  for(let j=0;j<5;j++)for(let k=0;k<=segments;k++){
    const a=(j*(segments+1)+k)*sides
    for(let i=0;i<sides;i++){
      const u=a+i,v=a+(i+1)%sides
      const rim=i===4||i===3
      tint.setXYZ(u,rim?.39:.023,rim?.96:.59,rim?.95:.71)
      if(k<segments)idx.push(u,v,u+sides,u+sides,v,v+sides)
    }
  }
  g.setIndex(idx)
  const material=paint()
  material.side=zn
  material.roughness=.21
  material.emissive.setHex(0x063339)
  const thread=new et(g,material)
  thread.name="falling water"
  thread.frustumCulled=false
  thread.visible=false
  scene.add(thread)
  const clay=new ie()
  clay.ball(0x32c8db,0,0,0,.151,.49,.151)
  clay.ball(0xbdfafa,-.04,.108,.132,.043,.16,.026)
  const bead=clay.mesh("airborne water",paint(),false)
  const pearls=[bead,...Array.from({length:4},()=>bead.clone())]
  scene.add(...pearls)
  const reduced=matchMedia("(prefers-reduced-motion: reduce)")
  const lip=scene.getObjectByName("cup · lip")
  const axes=Array.from({length:sides},(_,i)=>[Math.cos(i*St/sides),Math.sin(i*St/sides)])
  const blend=(a,b,t)=>a+(b-a)*t
  return (state,frame)=>{
    const h=mug(state,frame),w=state.water
    cap(state,frame)
    impact(state,frame)
    for(const p of pearls)p.visible=false
    thread.visible=false
    const active=w.tilting&&w.held==="cup"&&w.stream>0
    if(lip){
      if(active){
        lip.visible=true
        const stream=Math.sqrt(w.stream/1600)
        lip.position.set(0,3.86,1.676)
        lip.scale.set(1.57*stream,.67+.18*stream,1.8*stream)
      }else if(lip.scale.x!==1||lip.position.y!==3.648){
        lip.position.set(0,3.648,1.795)
        lip.scale.setScalar(1)
      }
    }
    if(!w.drops.length)return
    const dt=Ee.clamp(frame.time*20-state.tick,0,1)
    const list=[]
    for(let i=w.drops.length-1;i>=0&&list.length<5;i--){
      const d=w.drops[i]
      if(!start.has(d))start.set(d,h)
      const from=start.get(d),land=w.held!=="cap"&&Qe(d.at,w.cap)<=1.06?.11+.33*w.capLeft/(2.5*ke):I3(state,d.at)
      const fall=t=>from-(from-land)*t*(.58+.42*t)
      const t=Ee.clamp((5-d.left+dt)/5,0,1)
      list.push({p:d.at,height:fall(t),end:fall(Math.min(1,t+.19)),w:Math.sqrt(Math.min(1,d.amount/1600)),step:d.left})
    }
    let j=0
    const close=(a,b)=>a&&b&&a.step===b.step+1&&Qe(a.p,b.p)<.74&&a.height>b.height
    for(let i=0;i<list.length;i++){
      const a=list[i],n=list[i+1],prev=list[i-1]
      const lipNow=active&&a.step===5&&Qe(a.p,w.aim)<.36
      const connected=close(a,n),linked=close(prev,a)
      if(!connected&&!linked&&!lipNow||!active){
        const p=pearls[i]
        p.visible=true
        nt(p,a.p,(a.height+a.end)*.5)
        p.scale.set(a.w,Math.max(.12,(a.height-a.end)*.6*a.w),a.w)
        continue
      }
      const u=lipNow?w.aim:a.p,v=connected?n.p:a.p
      const y0=lipNow?h+.116:a.height,y1=connected?n.height:a.end
      const rw=lipNow?1.28*a.w:a.w,tw=connected?n.w:a.w*.75
      for(let k=0;k<=segments;k++){
        const t=k/segments,y=blend(y0,y1,t)
        const pulse=reduced.matches?0:Math.sin(y*5+frame.time*14)
        const r=.109*blend(rw,tw,t)*(1+.066*pulse)
        const nose=k===segments&&!connected?.075:k===0&&!linked&&!lipNow?.12:1
        const x=blend(u.x,v.x,t),z=-blend(u.z,v.z,t)
        for(let l=0;l<sides;l++){
          const [dx,dz]=axes[l]
          pos.setXYZ((j*(segments+1)+k)*sides+l,x+dx*r*nose,y,z+dz*r*nose)
        }
      }
      j++
    }
    g.setDrawRange(0,j*segments*sides*6)
    if(j){pos.needsUpdate=true;g.computeVertexNormals();thread.visible=true}
  }
}

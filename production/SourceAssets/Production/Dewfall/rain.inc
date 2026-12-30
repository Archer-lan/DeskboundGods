
// Short impact crowns, drawn only at the destination of a bead still present
// on the preceding tick. A preview, a cancelled tilt or a pause emits nothing.
// Time is the session clock, so tab switches do not let the spray run ahead.
function makeSpray(scene:T.Scene,paint:Paint){
  const shape=new Clay()
  shape.ball(0x61dcf4,0,0,0,1,1.16,1)
  shape.ball(0xfff9ce,-.33,.45,.70,.37,.41,.29)
  const seed=shape.mesh('water pearl',paint(),false)
  seed.material.emissive.setHex(0x256670)
  const pearls=new T.InstancedMesh(seed.geometry,seed.material,24)
  pearls.name='fall · impact'
  pearls.frustumCulled=false
  pearls.instanceMatrix.setUsage(T.DynamicDrawUsage)
  pearls.count=0
  pearls.visible=false
  scene.add(pearls)
  const matrix=new T.Matrix4()
  const track=new Map<number,{x:number,z:number,volume:number}>()
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  let prior=-1,session:State|null=null
  return (s:State,ui:UiFrame)=>{
    const tick=s.tick
    if(session!==s||tick<prior||tick>prior+8||calm.matches)track.clear()
    session=s
    prior=tick
    if(!calm.matches)for(const d of s.water.drops){
      const at=tick+d.left
      if(!track.has(at))track.set(at,{x:d.at.x,z:d.at.z,volume:d.amount})
    }
    let n=0
    const now=ui.time*20
    for(const [at,d] of track){
      const age=(now-at)/20
      if(age<0)continue
      if(age>=.31){track.delete(at);continue}
      const cap=s.water.held!=='cap'&&Math.hypot(d.x-s.water.cap.x,d.z-s.water.cap.z)<=1.06
      const floor=cap?.11+.33*s.water.capLeft/(2.5*U):surfaceAt(s,d)
      const force=Math.sqrt(d.volume/1600)
      for(let j=0;j<2+(at%2);j++){
        const a=at*2.4+2.62*j
        const v=(1.97+.49*Math.sin(a*1.41)+.42*j)*force
        const gravity=18.8
        const dy=(v-.5*gravity*age)*age
        if(dy<0)continue
        const range=(.09+(1.36+.4*Math.cos(a*.47))*age)*force
        const size=(.059+.015*Math.sin(a))*(1-.62*age/.31)*force
        matrix.makeScale(size,size*(1+.28*Math.abs(v-gravity*age)),size)
        matrix.setPosition(d.x+range*Math.cos(a),floor+dy+.032,-d.z+range*Math.sin(a))
        pearls.setMatrixAt(n++,matrix)
      }
    }
    pearls.count=n
    pearls.visible=n>0
    if(n)pearls.instanceMatrix.needsUpdate=true
  }
}

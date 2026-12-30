// Work in the neutral wrist frame, with +Z down the shaft. The turn into
// this basis is also used by the wrist solve, independent of elbow yaw.
// Store a second silhouette only for the vertices touched by each hand.
// Skinned meshes keep their existing shaders and all original weights.
function prepareGrip(basis,skins,sides){
  const updates=[]
  let closed=false
  for (const mesh of skins) {
    const {position,normal,skinIndex,skinWeight}=mesh.geometry.attributes
    const toRig=basis.clone().multiply(mesh.matrixWorld)
    const fromRig=toRig.clone().invert()
    const samples=[]
    let lo=position.count,hi=-1
    for(const part of sides){
      const index=mesh.skeleton.bones.indexOf(part.hand.o)
      if(index<0)continue
      const {hand,grip,s}=part
      const turn=fl(Sr(hand.p,grip.p),wP),inverse=turn.clone().invert()
      const long=part.palm>.063
      for(let n=0;n<position.count;n++){
        let weight=0
        for(let j=0;j<4;j++)if(skinIndex.getComponent(n,j)===index)weight+=skinWeight.getComponent(n,j)
        if(weight<.05)continue
        const v0=vi().fromBufferAttribute(position,n),n0=vi().fromBufferAttribute(normal,n)
        const vertex=v0.clone().applyMatrix4(toRig).sub(hand.p).applyQuaternion(turn)
        const {x,y,z}=vertex
        const f=ix(z,-.004,.052)*ix(weight,.07,.96)
        if(f<=0)continue
        // Compress the palm pad, turn the outside of the mitten down and
        // tuck the thumb a little further in. The wrist seam stays put.
        const angle=x/(long?.045:.04)
        const radius=Math.max(.032,(long?.055:.053)+y*.84)
        const co=Math.cos(angle),sn=Math.sin(angle)
        vertex.set(sn*radius,co*radius-(long?.055:.053),z*.89-.012*ix(z,.09,.16))
        vertex.applyQuaternion(inverse).add(hand.p).applyMatrix4(fromRig)
        const normal1=n0.clone().transformDirection(toRig).applyQuaternion(turn)
        const nx=normal1.x,ny=normal1.y
        normal1.set(nx*co+ny*sn,ny*co-nx*sn,normal1.z)
        normal1.applyQuaternion(inverse).transformDirection(fromRig)
        samples.push([n,v0,n0,v0.clone().lerp(vertex,f),n0.clone().lerp(normal1,f).normalize()])
        lo=Math.min(lo,n);hi=Math.max(hi,n)
      }
    }
    if(samples.length)updates.push({position,normal,samples,lo,hi})
  }
  return function change(active){
    if(closed===active)return
    closed=active
    for(const {position,normal,samples,lo,hi} of updates){
      for(const [n,v0,n0,v1,n1] of samples){
        const v=active?v1:v0,u=active?n1:n0
        position.setXYZ(n,v.x,v.y,v.z)
        normal.setXYZ(n,u.x,u.y,u.z)
      }
      for(const dst of [position,normal]){
        dst.clearUpdateRanges()
        dst.addUpdateRange(lo*3,(hi-lo+1)*3)
        dst.needsUpdate=true
      }
    }
  }
}
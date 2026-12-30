  // An actual earned reserve, always on the original clay sun. No extra
  // target and no light source for the simulation or the exposure meter.
  const moteMaterial=new T.MeshBasicMaterial({color:0xffde6c,toneMapped:false})
  const motes=new T.InstancedMesh(new T.OctahedronGeometry(1),moteMaterial,9)
  motes.frustumCulled=false
  motes.raycast=()=>{}
  motes.name='Sun · gold dust'
  holder.add(motes)
  const helper=new T.Object3D()
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  function kindle(time:number,active:boolean,hot:boolean){
    motes.visible=active&&!reduced.matches
    if(!motes.visible)return
    const pulse=Math.sin(2.6*time)
    ember.position.y+=(hot?.048:.035)+.021*pulse
    for(let i=0;i<9;i++){
      const t=(time*.45+i*.618)%1, a=i*2.4+.53*time
      const r=.138+.146*t
      const w=(hot?.034:.025)*Math.sin(t*Math.PI)
      helper.position.set(Math.cos(a)*r,.125+t*.43,Math.sin(a)*r)
      helper.rotation.set(0,a,Math.sin(a)*.4)
      helper.scale.set(w*.68,w*1.44,w*.68)
      helper.updateMatrix()
      motes.setMatrixAt(i,helper.matrix)
    }
    motes.instanceMatrix.needsUpdate=true
  }

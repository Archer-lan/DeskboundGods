// FE04b has a solid flat foot and a wider belly below the centre of the old Toast.
// Local adjustments only. The original actors still drive pose, duration and visibility.
export function setupCups(scene){
 const entries=[]
 for(const [id,x,y,z] of [
   ['child',0,-.0205,0],['farmer',.025,-.0822,.025],['driver',0,-.085,0],
   ['artisan',0,-.0794,0],['braids',0,-.103,0],['bun',0,-.0837,0]
 ]){
   const holder=scene.getObjectByName(id)
   const toast=holder?.getObjectByName('Toast')
   const art=toast?.getObjectByName('FE04b · in play')
   if(!art)continue
   const root=toast.matrixWorld.clone(),p=art.position.clone()
   const palm=[]
   let skin,grip
   entries.push(()=>{
     if(!toast.visible||!toast.parent.visible)return
     art.position.set(x,y,z)
     if(id!=='child'&&id!=='braids')return
     grip??=holder.getObjectByName('Grip_R')
     if(!grip)return
     toast.updateWorldMatrix(true,false)
     grip.updateWorldMatrix(true,false)
     root.copy(toast.matrixWorld).invert()
     // Wait for the actual hand to finish its short blend from the preceding task.
     p.setFromMatrixPosition(grip.matrixWorld).applyMatrix4(root)
     art.visible=Math.abs(p.x)<.045&&Math.abs(p.z)<.045&&p.y<-.05&&p.y>-.14
     if(!art.visible)return
     if(id==='child'){
       art.position.y-=.0031*toast.rotation.z/.099
       return
     }
     if(!skin){
       skin=holder.getObjectByName('CH05_Tripo')
       if(!skin)return
       const {skinIndex,skinWeight}=skin.geometry.attributes
       const hand=skin.skeleton.bones.findIndex(o=>o.name==='Hand_R')
       for(let i=0;i<skinIndex.count;i++){
         let top=0
         for(let k=1;k<4;k++)if(skinWeight.getComponent(i,k)>skinWeight.getComponent(i,top))top=k
         if(skinIndex.getComponent(i,top)===hand)palm.push(i)
       }
     }
     // Her wrist turns as the cup comes up. Follow the palm directly beneath
     // the footprint, in the tilted vessel's own frame, including the seat blend.
     // In frameArt the renderer has not propagated this frame's interpolated
     // shoulder and spine transforms yet. Refresh both the skeleton and bind.
     holder.updateMatrixWorld(true)
     root.multiply(skin.matrixWorld)
     let support=-Infinity
     for(const i of palm){
       skin.getVertexPosition(i,p).applyMatrix4(root)
       if(p.x*p.x+p.z*p.z<.061**2)support=Math.max(support,p.y)
     }
     if(Number.isFinite(support))art.position.y=support+.0011
   })
 }
 return ()=>{for(const update of entries)update()}
}

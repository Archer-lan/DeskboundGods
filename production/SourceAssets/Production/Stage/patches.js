import * as T from 'three'
const locations=[[-.67,.82],[.04,.79],[.67,.76],[-.65,-.17],[.66,-.14],[-.06,-.11],[-.63,-.9],[.05,-.88],[.67,-.92]]
const shrubs=[[-5.5,-3.3],[-3.14,-3.22],[-5.96,-5.1],[-1.38,-3.98],[.84,-3.94],[1.79,-3.19],[4.33,-3.66],[4.7,-5.3],[-8.9,-1.84],[-8.83,.33],[-5.4,-1.94],[-4.21,-2.32]]
// Repeat the approved tiny clay meshes with one draw for each group.
export function patches(scene,models,installed){
 const env=scene.getObjectByName('yards').material
 function geo(id,part){
   const root=models[id].scene
   root.updateMatrixWorld(true)
   let found
   root.traverse(o=>{if(o.isMesh&&(!part||o.name.toLowerCase().includes(part)))found=o})
   if(!found)throw Error(id+'/'+part)
   const g=found.geometry.clone().applyMatrix4(found.matrixWorld)
   installed[id]=(installed[id]||0)+1
   return g
 }
 function scatter(root,id,positions){
  const obj=new T.InstancedMesh(geo(id),env,positions.length)
  obj.name=id+' · cluster'
  const transform=new T.Object3D()
  positions.forEach(([x,y,z,angle=0,size=1],i)=>{
   transform.position.set(x,y,z)
   transform.rotation.set(0,angle,0)
   transform.scale.setScalar(size);transform.updateMatrix()
   obj.setMatrixAt(i,transform.matrix)
  })
  obj.castShadow=obj.receiveShadow=true;obj.raycast=()=>{}
  root.add(obj)
 }
 if(models.EN06c){
   scatter(scene,'EN06c',shrubs.map(([x,z],i)=>[x,.054,z,i*.8,.86+.17*(i%2)]))
   scatter(scene,'EN06a',shrubs.map(([x,z],i)=>[x+.13,.054,z,i*1.3,.72]))
   const stones=[]
   for(const [along,w] of [[5.8,-3.61],[6.3,-3.65],[6.75,-3.64],[7.35,-3.61],[7.88,-3.59],[6.16,3.63],[6.42,3.64],[6.79,3.65],[7.23,3.6],[7.71,3.56],[8.02,3.59]]){
    stones.push([along*.75-w*.661,-.04,4-along*.661-w*.75,along*2,.73+Math.cos(along*5)*.23])
   }
   scatter(scene,'EN06b',stones)
   scene.getObjectByName('field fence').visible=false
   scatter(scene,'EN06d',Array.from({length:4},(_,i)=>[-7.60+1.10*i,0,-2.08,0,.986]))
 }
 if(models.WK01b)for(let i=1;i<=2;i++){
   const bed=scene.getObjectByName('plot '+i)
   const shoots=bed.getObjectByName('seedlings'),ears=bed.getObjectByName('grain heads')
   const seeds=bed.getObjectByName('fresh seed')
   seeds.material.visible=false
   scatter(seeds,'WK01a',locations.map(([x,z],n)=>[x,.216,z,n*2.4]))
   shoots.geometry=geo('WK01b').scale(1,1.57,1)
   const col=shoots.geometry.getAttribute('color')
   if(col)for(let j=0;j<col.count;j++){
     const k=.62+.7*col.getY(j);col.setXYZ(j,k,k,k)
   }
   const stem=geo('WK01c','stem').scale(1.1,1.16,1.1)
   const ear=geo('WK01c','ear').scale(1.1,1.16,1.1)
   ears.geometry=ear
   const stalk=new T.InstancedMesh(stem,env,locations.length)
   stalk.instanceMatrix=ears.instanceMatrix
   stalk.name='WK01c · Stem'
   stalk.frustumCulled=false;stalk.receiveShadow=stalk.castShadow=true
   stalk.raycast=()=>{}
   ears.add(stalk)
   Object.defineProperty(stalk,'count',{get(){return ears.count}})
 }
}

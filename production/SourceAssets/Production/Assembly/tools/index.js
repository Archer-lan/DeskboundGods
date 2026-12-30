// Display-only replacements. The R4b meshes retain their identity, interaction
// and animation clocks. Every rigid group shares immutable vertex data.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const half=Math.PI/2
const v=(...a)=>new T.Vector3(...a)
const spin=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
const idNames=['farmer','artisan','driver','bun','braids','child']
const actorOf=o=>{for(;o;o=o.parent)if(idNames.includes(o.name))return o}
const material=src=>{
  const a=src.clone()
  a.onBeforeCompile=src.onBeforeCompile
  a.customProgramCacheKey=src.customProgramCacheKey
  a.vertexColors=true
  return a
}
function hide(ref){
  ref.material=material(ref.material)
  ref.material.visible=false
  ref.castShadow=false
}
function stamp(o,key,name){
  o.name=key+' · '+name
  o.userData.tripo=key
  o.raycast=()=>{}
  o.castShadow=o.receiveShadow=true
  return o
}
function object(parent,key,name,g,mat){
  const mesh=stamp(new T.Mesh(g,mat),key,name)
  parent.add(mesh)
  return mesh
}
function copy(g,at=[0,0,0],rot=[0,0,0],scale=[1,1,1]){
  return g.clone().applyMatrix4(new T.Matrix4().compose(v(...at),spin(...rot),v(...scale)))
}
function flatten(geometries){
  return mergeGeometries(geometries.map(g=>{
    let x=g.index?g.toNonIndexed():g.clone()
    for(const a of Object.keys(x.attributes))if(!['normal','position','color'].includes(a))x.deleteAttribute(a)
    const c=x.attributes.color
    if(c.itemSize!==3||c.normalized||!(c.array instanceof Float32Array)){
      const rgb=new Float32Array(c.count*3)
      for(let i=0;i<c.count;i++)rgb.set([c.getX(i),c.getY(i),c.getZ(i)],3*i)
      x.setAttribute('color',new T.BufferAttribute(rgb,3))
    }
    return x
  }))
}
function subset(g,test){
  const src=g.index?g.toNonIndexed():g
  const idx=[]
  for(let i=0;i<src.attributes.position.count;i+=3){
    if(test(src.attributes.position,src.attributes.color,i))idx.push(i,i+1,i+2)
  }
  return src.clone().setIndex(idx)
}
export function install(scene,models){
 const before=[]
 scene.traverse(o=>{if(o.isMesh)before.push(o)})
 const moves=[]
 const stock=(key,name)=>{
   const art=models[key].scene
   let obj=name?art.getObjectByName(name):null
   if(!obj)art.traverse(o=>{if(!obj&&o.isMesh)obj=o})
   if(!obj?.geometry?.attributes.color)throw Error('Missing vertex colours '+key)
   return obj.geometry
 }
 const food=copy(stock('WK05'),[0,-.130,0],[0,-half,0])
 const body=flatten(['CartBed','Axle'].map(key=>copy(stock('WK06',key),[.22,0,0],[0,-half,0])))
 const wheel=copy(stock('WK06','RollingWheel'),[0,0,0],[0,-half,0])
 const frame=flatten(['Bail','Housing'].map(k=>stock('WK09',k)))
 const lanternBase=stock('WK09','Housing')
 const wick=stock('WK09','Wick')
 const twig=stock('WK07b'),stake=stock('WK07c'),bar=stock('WK07d'),board=stock('WK07e')
 const bundleWood=flatten([
   copy(board,[0,.013,0],[0,0,0],[1,.108/.095,.93]),
   copy(board,[0,.244,0],[0,.055,0],[.945,.107/.095,.90]),
   copy(bar,[0,.121,0],[0,0,0],[.902/1.52,.123/.13,.91]),
   ...[-1,1].map(side=>copy(twig,[0,.128,side*.103],[0,0,0],[.944/1.15,1.10,1]))
 ])
 const footing=flatten([-1,1].flatMap(x=>[-1,1].map(z=>copy(stake,[x*1.018,0,z*.967],[0,0,0],[1.37,.48,1.37]))))
 let timber
 for(const ref of before){
   const mat=ref.material
   if(ref.name==='Handcart'){
     object(ref,'WK06','bed & axle',body,mat)
     hide(ref)
   }else if(ref.name==='Spoked wheel'||ref.name==='offering · wheel'){
     object(ref,'WK06','wheel',wheel,mat)
     hide(ref)
   }else if(ref.name==='Cargo'){
     // One six-slot instanced draw. Keep the old count, including the last
     // frame of unloading when one sack has already passed to the driver.
     const bags=stamp(new T.InstancedMesh(food,mat,6),'WK05','cartload')
     const x=new T.Matrix4()
     for(let i=0;i<6;i++){ref.getMatrixAt(i,x);bags.setMatrixAt(i,x)}
     bags.computeBoundingSphere()
     ref.add(bags);hide(ref)
     moves.push(()=>{bags.count=ref.count})
   }else if(ref.name==='Trial sack'){
     const sack=object(ref,'WK05','trial',stock('WK05'),mat)
     sack.position.y=-.18
     sack.scale.set(1.22,1.36,1.23)
     hide(ref)
   }else if(ref.name==='One portion'){
     const actor=actorOf(ref)
     // The relief biscuit and the first six edible portions belong to the
     // existing serving path, never to the cart.
     if(!actor||actor.name==='braids')continue
     const sack=object(ref,'WK05','transfer',food,mat)
     const hidden=material(mat)
     hidden.visible=false
     const cast=ref.castShadow
     moves.push(s=>{
       const motion=s.people[actor.name].motion
       const use=motion==='load'||motion==='unload'||motion==='carry'
       sack.visible=use
       ref.material=use?hidden:mat
       ref.castShadow=!use&&cast
     })
   }else if(ref.name==='Mallet'||ref.name==='Sickle'){
     const hammer=ref.name==='Mallet',key=hammer?'WK07a':'WK02b'
     const part=object(ref,key,'tool',stock(key),mat)
     if(hammer)part.position.set(0,-.134,-.0012)
     else{
       part.rotation.y=Math.PI
       part.position.set(.1366,-.104,0)
     }
     const actor=actorOf(ref)
     const point=v()
     // The original tip pose may be beyond an adult's physical reach.
     // Keep the arm swing, but put the handle inside the visible palm.
     let grip
     if(actor)moves.push(()=>{
       if(!ref.visible||!ref.parent.visible)return
       grip??=actor.getObjectByName('Grip_R')
       if(!grip)return
       grip.getWorldPosition(point)
       ref.parent.worldToLocal(point)
       ref.position.copy(point)
     })
     hide(ref)
   }else if(ref.name==='Lantern'||ref.name==='offering · dark lamp'||ref.name==='village lamp'){
     const post=ref.name==='village lamp',core=ref.children.find(o=>o.isMesh)
     const shade=post?flatten([
        subset(ref.geometry,(p,c,i)=>p.getY(i)<1.005),
        copy(lanternBase,[0,.949,0],[0,0,0],[1.35,1.05,1.35])
     ]):frame
     const shell=object(ref,'WK09','frame',shade,mat)
     const luminous=material(core.material)
     luminous.color.setHex(post?0xffd158:0xffffff)
     luminous.emissive.copy(core.material.emissive)
     const warm=object(ref,'WK09','wick',wick,luminous)
     warm.castShadow=false
     if(post){
       warm.position.y=.949
       warm.scale.set(1.24,1.09,1.24)
     }else{
       shell.rotation.y=warm.rotation.y=half
       warm.scale.set(.92,1.04,.92)
       moves.push(()=>{
         luminous.color.copy(core.material.color)
         luminous.emissive.copy(core.material.emissive)
         luminous.emissiveIntensity=core.material.emissiveIntensity
       })
     }
     core.visible=false
     hide(ref)
   }else if(ref.name==='timber'){
     if(!timber){
       // Fit both bindings to the transformed planks using the original
       // lashing positions. Keep a single draw for all five wooden members.
       const tie=new T.BoxGeometry(.047,.366,.333)
       const rgb=new Float32Array(tie.attributes.position.count*3)
       const color=new T.Color(0x794632)
       for(let i=0;i<tie.attributes.position.count;i++)color.toArray(rgb,i*3)
       tie.setAttribute('color',new T.BufferAttribute(rgb,3))
       const ties=flatten([copy(tie,[.258,.19,0]),copy(tie,[-.258,.19,0])])
       timber=flatten([bundleWood,ties])
     }
     const pack=object(ref,'WK07e','bundle',timber,mat)
     pack.userData.parts=['WK07e','WK07d','WK07b']
     hide(ref)
   }else if(ref.name.endsWith(' · marked post feet')){
     object(ref,'WK07c','markers',footing,mat)
     hide(ref)
   }else if(ref.name==='drift · wooden float'){
     const obj=object(ref,'WK07e','drift',board,mat)
     obj.rotation.y=half
     obj.position.y=-.132
     obj.scale.set(.86/.93,.132/.095,.21/.31)
     hide(ref)
   }else if(ref.name==='shore · handhold'){
     object(ref,'WK07d','handhold',bar,mat).rotation.y=half
     const last=ref.children.at(-1)
     last.scale.set(.80/1.52,.12/.13,.127/.13);last.position.y=-.12
     hide(ref)
   }else if(ref.name==='shore · braces'){
     const pieces=flatten([-1,1].map(side=>copy(twig,[.5,-.046,side*.31],[0,0,0],[1/1.15,.92,1.06])))
     object(ref,'WK07b','shore braces',pieces,mat)
     hide(ref)
   }else if(ref.name==='Rescue pole'){
     const o=object(ref,'WK07d','rescue pole',bar,mat)
     o.scale.set(1/1.52,.78,.78)
     o.position.set(.0507,.5,0);o.rotation.z=half
     hide(ref)
   }
 }
 return (s,ui)=>{for(const update of moves)update(s,ui)}
}

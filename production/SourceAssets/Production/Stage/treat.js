// The R4b tin and its separate pickable cookie retain their original roots,
// transforms and raycasts. A5 also compares the unmodified geometry by identity.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
let update
export function frameTreat(s,ui){update?.()}

function mesh(gltf){
 const found=[]
 gltf.scene.traverse(o=>{if(o.isMesh)found.push(o)})
 if(found.length!==1||!found[0].geometry.attributes.color)throw Error('Missing Tripo service geometry')
 return found[0]
}
function skin(asset,source,preview=false){
 const m=asset.material.clone()
 m.onBeforeCompile=source.onBeforeCompile
 m.customProgramCacheKey=source.customProgramCacheKey
 m.roughness=.77
 m.vertexColors=true
 if(preview){
   m.transparent=true
   m.depthWrite=false
 }
 return m
}
function mute(root){
 const mat=root.material=root.material.clone()
 mat.visible=false
 root.castShadow=false
 return mat
}
function pickable(owner,part){
 part.castShadow=true
 part.receiveShadow=true
 owner.add(part)
 return part
}

// A5 uses a .321 H radial hand envelope, unlike the enlarged rectangular
// cookie on the tin. Round just the outer corners of the table copy once,
// before drag, drop or pickup. Neither the pick geometry nor the GLB changes.
function servingShape(wafer){
 const g=wafer.geometry.clone(),p=g.attributes.position
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x*.64/1.2,z*.636)
   const limit=p.getY(i)>.105?.3208:.3118
   const factor=r>limit-.012?(limit-.012/(1+(r-limit+.012)/.012))/r:1
   p.setX(i,x*factor)
   p.setZ(i,z*factor)
 }
 g.computeBoundingBox()
 g.computeBoundingSphere()
 return g
}

export function setupTreat(scene,models){
 const tin=mesh(models.PR04),wafer=mesh(models.PR04a)
 const fixed=scene.getObjectByName('open biscuit tin · fixed')
 const source=scene.getObjectByName('biscuit edge')
 const preview=scene.getObjectByName('cookie preview')
 const carrier=scene.getObjectByName('braids').getObjectByName('One portion')
 const tinSkin=skin(tin,fixed.material)
 const innerSkin=skin(wafer,fixed.material)
 mute(fixed)
 const open=pickable(fixed,new T.Mesh(tin.geometry,tinSkin))
 open.name='PR04 · open tin'
 open.rotation.y=-Math.PI/2
 // The simulation reserves 4 x 3.8 H at a fixed top Y of 1.6 H.
 open.scale.set(3.8/3.4,1.60/1.25,4/2.6)
 // An embossed insert supports a single visible layer and the top two wafers.
 const insert=new T.Mesh(new RoundedBoxGeometry(3.36,.966,3.214,2,.105),
   new T.MeshStandardMaterial({color:0xffdfa8,roughness:.84}))
 insert.name='PR04 · butter paper'
 insert.position.y=.690
 pickable(fixed,insert)
 const pack=new T.InstancedMesh(wafer.geometry,innerSkin,8)
 pack.name='PR04a · stacked'
 const matrix=new T.Matrix4()
 let index=0
 const add=(x,y,z,yaw)=>{
   matrix.makeRotationY(yaw).setPosition(x,y,z)
   pack.setMatrixAt(index++,matrix)
 }
 for(let i=-1;i<=1;i++)for(const side of [-1,1])
   add(side*.702,1.173,i*1.036,.019*side*i)
 add(.55,1.393,.635,-.17)
 add(.693,1.393,-.542,.066)
 pickable(fixed,pack)
 // Both A5's handoff and its six pieces continue to use the exact same
 // geometry objects. Only add or withdraw the matching visible skin.
 const original=source.geometry
 const serving=servingShape(wafer)
 const addVisual=(parent,mode)=>{
   const ghost=mode==='preview'
   const material=skin(wafer,parent.material,ghost)
   const object=pickable(parent,new T.Mesh(mode==='source'?wafer.geometry:serving,material))
   object.name='PR04a · '+mode
   // The stock projects from the rim. On the table the rigid handoff follows
   // A5's .321 H circular hand guide, leaving its .64 × .52 rule box alone.
   object.scale.set(.64/1.2,.149/.22,mode==='source'?.54:.636)
   object.position.y=-.0745
   if(mode==='source')object.position.y+=.082/2.4
   if(ghost){
     object.castShadow=false
     object.renderOrder=6
     object.raycast=()=>{}
   }
   if(mode==='hand')object.raycast=()=>{}
   const saved=parent.material
   const mask=mute(parent)
   return ()=>{
     if(mode==='hand'){
       const on=parent.geometry===original
       parent.material=on?mask:saved
       parent.castShadow=!on
       object.visible=on
     }
     material.emissive.copy(parent.material.emissive)
     if(ghost)material.opacity=parent.material.opacity
   }
 }
 const skins=[addVisual(source,'source'),addVisual(preview,'preview'),addVisual(carrier,'hand')]
 const count=new Set()
 // R4b lazily creates these siblings for successive feed / move actions.
 update=()=>{
   for(const o of scene.children){
     if(o.name!=='relief biscuit'||count.has(o))continue
     count.add(o)
     skins.push(addVisual(o,'landed'))
   }
   for(const draw of skins)draw()
 }
 update()
}

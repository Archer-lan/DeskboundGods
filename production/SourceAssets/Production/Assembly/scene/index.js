import * as T from 'three'

// Keep the original scene nodes as hit surfaces and animation drivers. Their
// materials feed the new geometry, including the table's occluded light shader.
// Installing on another scene must not retain any transforms from the old one.
export function install(scene,models){
  const refs=new Map(),hands=[]
  scene.traverse(o=>{
    if(o.name==='Dry soil')hands.push(o)
    if(o.name)refs.set(o.name,o)
  })
  function get(name){
    const node=refs.get(name)
    if(!node)throw Error('Scene attachment missing: '+name)
    return node
  }
  function mount(ref,id){
    const base=ref.material
    const surface=base.clone()
    surface.emissive=base.emissive
    surface.visible=false
    ref.material=surface
    const cast=ref.castShadow
    ref.castShadow=false
    return name=>{
      const src=models[id].scene.getObjectByName(name)
      if(!src?.isMesh)throw Error('Missing model part '+id+'/'+name)
      const o=new T.Mesh(src.geometry,base)
      o.name=id+' · '+name
      o.userData.tripo=id
      o.castShadow=cast
      o.receiveShadow=ref.receiveShadow
      o.renderOrder=ref.renderOrder
      o.raycast=()=>{}
      ref.add(o)
      return o
    }
  }

  // The cord and moon invitation remain vertical. The illuminated lens
  // stays in the original head, with exactly the same direction and control.
  mount(get('lamp arm'),'PR02')('stand')
  mount(get('pivoting shade'),'PR02')('shade')
  mount(get('switch pull'),'PR02')('cord')
  mount(get('altar · replay'),'RT02')('stone').position.y=-.172
  const sun=mount(get('sun · terracotta'),'RT05')('disk')

  // Keep only the original drooping green shoot above the split clay.
  const dry=get('offering · dry soil')
  const addSoil=mount(dry,'RT03b')
  const seat=addSoil('west')
  const other=addSoil('east')
  seat.scale.set(2.28,1.84,2.48)
  other.scale.copy(seat.scale)
  const leaves=dry.geometry.clone()
  const color=leaves.attributes.color,green=[]
  for(let i=0;i<color.count;i+=3)if(color.getY(i)>color.getX(i)*.89)green.push(i,i+1,i+2)
  leaves.setIndex(green)
  const shoot=new T.Mesh(leaves,seat.material)
  shoot.name='offering · wilted sprout'
  shoot.raycast=()=>{};shoot.castShadow=shoot.receiveShadow=true
  dry.add(shoot)
  const pieces=hands.map(ref=>{
    const create=mount(ref,'RT03b')
    const both=[create('west'),create('east')]
    for(const o of both){
      o.position.y=-.069
      o.scale.set(.72,.944,.736)
    }
    return {ref,both}
  })

  // The four material deliveries grow around distinct local pivots. In
  // particular, the move preview uses its own translucent surface and keeps
  // the original threshold, turning circle and red collision outline.
  const layers=['base','posts','walls','roof']
  for(const [kind,id] of [['granary','BD02'],['station','BD03']]){
    const ghost=get(kind+' · move')
    for(const [i,layer] of layers.entries()){
      const original=get(kind+' · '+layer)
      const preview=ghost.children.find(o=>o.geometry===original.geometry)
      if(!preview)throw Error('Missing preview '+kind+'/'+layer)
      mount(original,id)(layer)
      mount(preview,id)(layer)
    }
    // The lit window was authored on the old facade. Bring it onto the new
    // front pillar without putting it in the cart's path.
    const glow=get(kind+' · window')
    const x=kind==='station'?1.126:.827
    glow.position.set(x-.762,-.058,-.102)
    for(const child of glow.parent.children)if(child.isSprite)child.position.set(x,1.33,1.232)
  }
  return (s,ui)=>{
    // The original ember (including hover lift, pickup and night dimming),
    // dashed preview and settled light pools continue to use game state.
    sun.material.emissive.setHex(ui.hover==='sun'&&s.sun&&s.on?0x984804:0)
    for(const {ref,both} of pieces)if(ref.visible&&ref.parent.visible){
      const gap=.048*(1-ref.scale.x)
      both[0].position.x=-gap;both[1].position.x=gap
    }
  }
}

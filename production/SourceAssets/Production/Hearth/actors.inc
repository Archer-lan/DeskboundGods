  // One depth material for each kind of rig. Three also uses a shared shadow
  // material for rigid props. Mixing both on a single cache entry can trigger
  // a new program when a villager reveals the very first carried prop.
  {
    const depthBySide=new Map()
    scene.traverse(o=>{
      if(!o.isSkinnedMesh||o.customDepthMaterial||Array.isArray(o.material))return
      const m=o.material
      if(m.displacementMap||m.alphaTest||m.alphaToCoverage||m.clippingPlanes)return
      const key=m.shadowSide??m.side
      if(!depthBySide.has(key))depthBySide.set(key,new T.MeshDepthMaterial())
      o.customDepthMaterial=depthBySide.get(key)
    })
  }

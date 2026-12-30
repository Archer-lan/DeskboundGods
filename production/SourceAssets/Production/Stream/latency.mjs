// A fixed conservative local bound only rejects rays outside the whole
// character. The final ray test still uses the deformed triangles.
const envelope=`fit.updateMatrixWorld(true)
  const toFit=fit.matrixWorld.clone().invert()
  fit.traverse(o=>{
    if(!o.isSkinnedMesh)return
    const local=toFit.clone().multiply(o.matrixWorld).invert()
    o.boundingSphere=new T.Sphere(new T.Vector3(0,.49,0),1.08).applyMatrix4(local)
  })`
export function child(s,edit){
 s=edit(s,'    mesh.boundingSphere=null','')
 return edit(s,'  fit.updateMatrixWorld(true)','  '+envelope)
}
export function braids(s,edit){
 s=s.replaceAll("\r\n","\n")
 const i=s.indexOf('    // Three.js caches animated bounding spheres.'),j=s.indexOf('\n }\n report=',i)
 if(i<0||j<i)throw Error('CH05 guard')
 return edit(s.slice(0,i)+s.slice(j),' align.add(fit)',' align.add(fit)\n  '+envelope)
}
export function speed(s,edit){
 const put=(a,b)=>s=edit(s,a,b)
 put('    renderer.setPixelRatio(density(low))\n    renderer.setSize(innerWidth,innerHeight)',`    fitCanvas()`)
 put("  const backdrop=document.createElement('canvas')",`  function fitCanvas(){
    const d=density(low)
    if(canvas.width!==Math.floor(innerWidth*d)||canvas.height!==Math.floor(innerHeight*d)||renderer.getPixelRatio()!==d)
      renderer.setDrawingBufferSize(innerWidth,innerHeight,d)
    canvas.style.width=innerWidth+'px'
    canvas.style.height=innerHeight+'px'
  }
  fitCanvas()
  const backdrop=document.createElement('canvas')`)
 const line=s.split('\n').find(x=>x.includes('const updateGarden='))
 if(!line)throw Error('garden')
 put(line,'')
 put('  await prepareArt(scene,new GLTFLoader())','  setupClay(scene)\n'+line.replace('controls,canvas','controls:{get active(){return controls.active}},canvas')+'\n  await prepareArt(scene,new GLTFLoader())')
 put('  await prepareArt(scene,new GLTFLoader())','  const releasePrime=Light.readySet(scene,renderer,desk,low)\n  await prepareArt(scene,new GLTFLoader())')
 put('  await Light.prepare(renderer,scene,desk.camera)','  await Light.prepare(renderer,scene,desk.camera)\n  releasePrime()')
 put('      contact:()=>{',`      skinned:()=>['CH01 live','CH05 live'].map(name=>{
        const rows=[]
        const node=scene.getObjectByName(name)
        node.updateWorldMatrix(true,true)
        node.traverse(o=>{
          if(!o.isSkinnedMesh)return
          let max=0
          const v=new T.Vector3(),sphere=o.boundingSphere,count=o.geometry.attributes.position.count
          for(let i=0;i<count;i++)max=Math.max(max,o.getVertexPosition(i,v).distanceTo(sphere.center))
          rows.push({count,usage:max/sphere.radius,frustum:o.frustumCulled})
        })
        return {name,rows}
      }),
      contact:()=>{`)
 return s
}

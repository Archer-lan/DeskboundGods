// The original sibling remains a pick surface and drives the coverage.
// Neither the simulation nor the visible book edge is touched.
import * as T from 'three'

export function setupWet(paper,ref){
  const patch=ref.parent.getObjectByName('absorbed into paper')
  if(!paper||!patch)return ()=>{}
  const box=new T.Vector4()
  const geometry=patch.geometry
  if(!geometry.boundingBox)geometry.computeBoundingBox()
  const half=geometry.boundingBox.getSize(new T.Vector3()).multiplyScalar(.5)
  patch.material=patch.material.clone()
  patch.material.visible=false
  patch.castShadow=false
  const materials=new Set()
  paper.traverse(o=>{
    if(o.isMesh)for(const m of [].concat(o.material))materials.add(m)
  })
  for(const m of materials){
    const before=m.onBeforeCompile,key=m.customProgramCacheKey.call(m)
    m.customProgramCacheKey=()=>key+'-pr06-fibre-v1'
    m.onBeforeCompile=function(shader,renderer){
      before.call(this,shader,renderer)
      shader.uniforms.paperWetBox={value:box}
      shader.vertexShader='varying vec2 creaseXZ;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\ncreaseXZ=position.xz;')
      shader.fragmentShader='varying vec2 creaseXZ;\nuniform vec4 paperWetBox;\n'+shader.fragmentShader.replace(
        '#include <map_fragment>',`#include <map_fragment>
        // The ink follows the same expanding footprint in folded-paper
        // coordinates. Tint before lighting so the table shader, rim,
        // table lamp and night colours all continue to shade this sheet.
        vec2 edge=abs(creaseXZ-paperWetBox.xy)-paperWetBox.zw;
        float wetRadius=min(.086,.28*min(paperWetBox.z,paperWetBox.w));
        vec2 sEdge=edge+vec2(wetRadius);
        float wetDist=min(max(sEdge.x,sEdge.y),0.)+length(max(sEdge,0.))-wetRadius;
        wetDist+=.006*sin(43.*creaseXZ.x+16.*creaseXZ.y)+.003*sin(88.*creaseXZ.y);
        float soaked=1.-smoothstep(-.034,.032,wetDist);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.259,.589,.759),soaked);
        diffuseColor.rgb*=1.-.06*exp(-1250.*wetDist*wetDist);`)
    }
    m.needsUpdate=true
  }
  function update(){
    box.set(patch.position.x,patch.position.z,half.x*patch.scale.x,half.z*patch.scale.z)
  }
  update()
  return update
}

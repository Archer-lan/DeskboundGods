// Three's materials keep their independent uniforms and draw states. Group
// static clay variants only where differences are colour or face selection.
function kindlingParams(p,m){
  if(!m.isMeshStandardMaterial||p.skinning||p.flatShading||p.normalMap||p.bumpMap||p.transmission||p.alphaTest||p.vertexTangents||p.morphColors||p.instancingColor||p.batching)return p
  // Silk materials have identical river code. Each retains its own pearl
  // texture, riverTime and opacity. Exclude all custom meshes such as the
  // glazed plate, the sunflower stamens, paper lanterns and the child rig.
  const k=p.customProgramCacheKey
  if(/^table-r3-clay-garden-silk-(tracks|ford|rise|deep)-stream$/.test(k))p.customProgramCacheKey='kindling-silk'
  else if(!['table-r3-clay-stream','table-r3-clay','onBeforeCompile(){}-stream'].includes(k))return p
  p.kindling={paint:p.vertexColors,alpha:p.vertexAlphas,opaque:p.opaque}
  p.doubleSided=!p.flipSided
  // Never share the front and back passes of transparent materials.
  // Three can reuse uniforms when a two-pass draw reselects a program.
  p.vertexColors=true
  p.vertexAlphas=true
  p.opaque=false
  return p
}
function kindlingShade(p){
  const f=p.kindling
  if(!f)return
  p.uniforms.kilnPaint={value:f.paint?1:0}
  p.uniforms.kilnOpaque={value:f.opaque?1:0}
  p.fragmentShader='uniform float kilnPaint, kilnOpaque;\n'+p.fragmentShader
    .replace('#include <color_fragment>', 'if(kilnPaint>.5){\n#include <color_fragment>\n}')
    .replace('#include <opaque_fragment>', 'if(kilnOpaque>.5)diffuseColor.a=1.;\n#include <opaque_fragment>')
}

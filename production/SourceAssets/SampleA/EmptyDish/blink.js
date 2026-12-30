// The two eye patches share their boundary with the cheek. Changing geometry
// would open holes in the face. Shade across the shared boundary instead,
// using the original bind coordinates so the stroke stays on the moving head.
export function makeBlink(fit){
 const body=fit.getObjectByName('CH05_Tripo')
 const eyes=fit.getObjectByName('CH05_Tripo_1')
 if(eyes.material.name!=='CH05_Eyes')throw Error('无法确认眼睛材质')
 const {position,color}=body.geometry.attributes
 let skin
 for(let i=0;i<position.count;i++){
    if(position.getZ(i)>.105&&Math.abs(position.getY(i)-.82)<.044&&Math.abs(position.getX(i)-.05)<.04&&color.getX(i)>.8){
      skin=eyes.material.color.clone().fromBufferAttribute(color,i)
      break
    }
 }
 if(!skin)throw Error('未找到脸颊肤色')
 const dark=eyes.material.color.clone()
 const amount={value:0}
 for(const obj of [eyes,body]){
    const mat=obj.material,prepare=mat.onBeforeCompile
    const patch=obj===eyes
    const key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-eyelid-'+Number(patch)
    mat.onBeforeCompile=function(shader,r){
       prepare.call(this,shader,r)
       shader.uniforms.closeEye=amount
       shader.uniforms.cheek={value:skin}
       shader.uniforms.ink={value:dark}
       shader.vertexShader='varying vec3 bindPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nbindPoint=position;')
       shader.fragmentShader='varying vec3 bindPoint; uniform float closeEye; uniform vec3 cheek,ink;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       if(bindPoint.z>.105 && abs(bindPoint.y-.825)<.044 && abs(abs(bindPoint.x)-.052)<.035 && closeEye>0.){
          float u=(abs(bindPoint.x)-.052)/.024;
          float curve=.819+.007*u*u;
          float h=bindPoint.y-curve;
          float brush=length(vec2(u,h/.0062));
          float feather=clamp(.58*fwidth(brush),.16,.75);
          float lid=1.-smoothstep(.94-feather,.94+feather,brush);
          ${patch?'float aperture=1.-smoothstep(-.002,.002,abs(h)-.056*(1.-closeEye)+.002*closeEye);diffuseColor.rgb=mix(cheek,diffuseColor.rgb,aperture);':''}
          diffuseColor.rgb=mix(diffuseColor.rgb,ink,lid*closeEye);
       }`)
    }
 }
 eyes.userData.lidAmount=amount
 return ({bow})=>{
    const u=Math.max(0,Math.min(1,(bow-.23)/.47))
    return amount.value=u*u*(3-2*u)
 }
}

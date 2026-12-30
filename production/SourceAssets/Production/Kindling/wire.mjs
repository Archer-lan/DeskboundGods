// Only transform the pinned module in esbuild's input stream. Keep the original
// geometry layout in the renderer's dirty-state check, even when we can feed
// an RGB attribute to a vec4 input (WebGL supplies 1 for the fourth lane).
export function wire(api,{text,edit,additions,resolve}){
  const here=name=>resolve('../Kindling',name)
  additions.push(...['build.py','wire.mjs','clay.inc'].map(here))
  api.onLoad({filter:/[\\/]three[\\/]build[\\/]three\.module\.js$/},({path})=>{
    let s=text(path)
    const key='const programCacheKey = programCache.getProgramCacheKey( parameters );'
    s=edit(s,key,'kindlingParams(parameters,material);\n'+key)
    const hook='material.onBeforeCompile( parameters, _this );'
    s=edit(s,hook,hook+'\nkindlingShade(parameters);')
    s=edit(s,'materialProperties.vertexAlphas = parameters.vertexAlphas;',
      'materialProperties.vertexAlphas = parameters.kindling?.alpha ?? parameters.vertexAlphas;')
    return {loader:'js',contents:text(here('clay.inc'))+'\n'+s}
  })
}

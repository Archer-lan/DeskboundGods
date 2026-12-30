(()=>{
const markers=[],calls={},shaders=[],programs=[],slow=[],nativeGet=HTMLCanvasElement.prototype.getContext
const stamp=(name,ts=performance.now())=>markers.push([name,Math.round(ts)])
const id=o=>programs.findIndex(m=>m.program===o)
stamp('script')
HTMLCanvasElement.prototype.getContext=function(kind,...args){
 const start=performance.now(),res=nativeGet.call(this,kind,...args)
 if(kind.startsWith('webgl')||performance.now()-start>15){stamp(kind+'-start',start);stamp(kind)}
 return res
}
const p=WebGL2RenderingContext.prototype
for(const key of ['createProgram','attachShader','shaderSource','linkProgram','compileShader','getShaderParameter','getProgramParameter','getUniformLocation','getActiveUniform','getExtension','getParameter','drawArrays','drawElements','drawElementsInstanced','getProgramInfoLog','getShaderInfoLog','texImage2D','texSubImage2D','bufferData','useProgram','checkFramebufferStatus','readPixels','generateMipmap']){
 const fn=p[key]
 const info=calls[key]={n:0,time:0,max:0,start:0}
 p[key]=function(...args){
   if(window.finished)return fn.apply(this,args)
   const t=performance.now()
   const res=fn.apply(this,args)
   const end=performance.now(),d=end-t
   if(!info.n)info.start=t
   info.n++;info.time+=d;info.max=Math.max(info.max,d)
   if(key==='shaderSource')shaders.push({shader:args[0],source:args[1],name:args[1].match(/SHADER_NAME ([^\n]+)/)?.[1],size:args[1].length})
   if(key==='createProgram')programs.push({program:res,index:programs.length,t,shaders:[]})
   if(key==='attachShader')programs[id(args[0])].shaders.push(shaders.findIndex(m=>m.shader===args[1]))
   if(key==='useProgram'&&args[0]&&programs[id(args[0])])programs[id(args[0])].used=(programs[id(args[0])].used||0)+1
   if(d>=6)slow.push({t,d,key,id:id(args[0]),attr:typeof args[1]==='number'?args[1]:null})
   return res
 }
}
document.addEventListener('DOMContentLoaded',()=>stamp('dom'))
window.addEventListener('load',()=>stamp('loaded'))
requestAnimationFrame(()=>stamp('raf'))
window.snapshotProfile=()=>{
 window.finished=true
 return {markers,calls,slow,shaders:shaders.map(({name,size,source})=>({name,size,preamble:source.split('precision highp')[0].slice(0,320)})),programs:programs.map(({program,...rest})=>rest)}
}
})()

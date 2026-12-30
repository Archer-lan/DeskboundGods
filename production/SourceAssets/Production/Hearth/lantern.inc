// The WK09 wick is already a cuboid inside its own enamel housing. Project
// the stencil on all four paper panels in local space, including the posts.
function stampPaper(material){
 const prev=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+'-seed'
 material.onBeforeCompile=function(shader,renderer){
   prev.call(this,shader,renderer)
   shader.vertexShader='varying vec3 vPaper;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPaper=position;')
   shader.fragmentShader='varying vec3 vPaper;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    {
      float u=abs(vPaper.x)>abs(vPaper.z)?-vPaper.z*sign(vPaper.x):vPaper.x*sign(vPaper.z);
      vec2 xy=vec2(u,vPaper.y-.181)*10.75;
      float aa=max(.024,fwidth(xy.y)*.52);
      float leaf=length(mat2(.80,-.60,.60,.80)*(vec2(abs(xy.x),xy.y)-vec2(.255,.013))/vec2(.334,.144))-1.;
      float stem=max(abs(xy.x)-.038,abs(xy.y+.335)-.192);
      float sun=length(xy-vec2(0.,.399))-.128;
      float hill=abs(length((xy-vec2(0.,-1.26))*vec2(.61,1.))-.711)-.038;
      float edge=max(abs(xy.x)-1.235,abs(xy.y)-.851);
      float sprout=min(min(leaf*.147,stem),min(sun,hill));
      float print=(1.-smoothstep(-aa,aa,sprout))*(1.-smoothstep(.34,.68,abs(xy.x)));
      float hot=smoothstep(.01,.22,emissive.r);
      float paper=max(0.,1.-length(xy*vec2(.63,.92)));
      vec3 silk=mix(vec3(.91,.278,.043),vec3(1.,.831,.291),sqrt(paper));
      silk*=1.-.175*smoothstep(-.14,.0,edge);
      silk=mix(silk,vec3(.677,.162,.026),.74*print);
      outgoingLight=mix(outgoingLight,silk,.89*hot);
    }
    #include <opaque_fragment>`)
 }
}
// Ferrules and a flared enamel foot grow under the actual WK09 shade.
// One batch with the original wood. No dynamic lights, picks or colliders.
function footings(){
 return [[.202,.24,.326,-.182,0x794129],[.214,.22,.04,-.042,0xb77539],[.185,.209,.087,.019,0x67341e],[.139,.177,.091,.099,0x2b5a5d],
    [.142,.149,.022,.148,0xffb84f],[.094,.106,.033,.192,0xc5782a],
    [.096,.09,.028,.759,0xf1af47],[.154,.088,.069,.811,0x266063],
    [.164,.143,.022,.854,0xffc459]].map(([a,b,h,y,color])=>{
    const piece=new T.CylinderGeometry(a,b,h,14).translate(0,y,0)
    const tint=new T.Color(color),rgb=new Float32Array(piece.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i)
    piece.setAttribute('color',new T.BufferAttribute(rgb,3))
    return piece
 })
}

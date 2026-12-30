// QA only, after the main render. Read the matrices of that exact pose.
// Draw a flat ID pass with its own WebGL2 context and depth buffer. Do not
// touch the original render target, scene, materials, buffers or statistics.
import * as T from 'three'

const cream=new T.Color(0xf9e6bf)
// makeBasket() in Game/src/actors/models.ts. Only the six OUTER bottom
// ellipsoids are eligible. The other six cream ellipsoids face sideways.
const shapes=[[0,0,.094,.010,.113]]
for(let i=-2;i<=2;i++)shapes.push([.115-.017*Math.abs(i),.061*i,.065,.011,.026])

function identify(geometry){
  const {position:p,color:c}=geometry.attributes
  if(!c)throw Error('Empty basket has no clay color attribute')
  const ids=new Uint8Array(p.count)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)+.195,z=p.getZ(i)
    if(Math.abs(y)>.01101||Math.abs(x)>.181||Math.abs(z)>.149)continue
    if(Math.abs(c.getX(i)-cream.r)+Math.abs(c.getY(i)-cream.g)+Math.abs(c.getZ(i)-cream.b)>1e-5)continue
    for(let k=0;k<shapes.length;k++){
      const [cx,cz,rx,ry,rz]=shapes[k]
      const q=((x-cx)/rx)**2+(y/ry)**2+((z-cz)/rz)**2
      if(Math.abs(q-1)<1.e-5){ids[i]=k+1;break}
    }
  }
  // Reject a changed source mesh instead of accepting a partial selection.
  const at=i=>ids[geometry.index?geometry.index.getX(i):i]
  const counts=[0,0,0,0,0,0,0]
  const total=geometry.index?.count??p.count
  for(let i=0;i<total;i+=3){
    const a=at(i)
    if(a!==at(i+1)||a!==at(i+2))throw Error('Mixed basket ID triangle')
    counts[a]++
  }
  if(counts.slice(1).some(n=>n!==168))throw Error('Recheck makeBasket geometry '+counts.join(','))
  return ids
}

function setup(){
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true})
  if(!gl)throw Error('WebGL2 needed for palm depth test')
  const program=gl.createProgram()
  function attach(kind,source){
    const s=gl.createShader(kind)
    gl.shaderSource(s,source)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s)
    gl.deleteShader(s)
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec3 point;
    layout(location=1) in float label;
    uniform mat4 mv, projection;
    flat out float id;
    void main(){gl_Position=projection*(mv*vec4(point,1.));id=label;}`)
  attach(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    flat in float id;
    out vec4 mask;
    void main(){mask=vec4(id/255.,0.,0.,1.);}`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const mv=gl.getUniformLocation(program,'mv')
  const projection=gl.getUniformLocation(program,'projection')
  const vertices=gl.createBuffer(),indices=gl.createBuffer(),tags=gl.createBuffer()
  const model=new T.Matrix4(),view=new T.Matrix4(),point=new T.Vector3()
  let readback
  function begin(width,height,camera,viewport,scissor){
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width
      canvas.height=height
    }
    if(gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height)throw Error('Palm mask size mismatch')
    gl.disable(gl.DITHER)
    gl.disable(gl.SCISSOR_TEST)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)
    gl.clearColor(0,0,0,1)
    gl.clearDepth(1)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.viewport(...viewport)
    if(scissor){
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(...scissor)
    }
    gl.uniformMatrix4fv(projection,false,camera.projectionMatrix.elements)
  }
  function draw(mesh,camera,ids){
    const geo=mesh.geometry,pos=geo.attributes.position,idx=geo.index
    if(!pos?.count)return
    let array=pos.array
    // Snapshot the current skinned pose without updating bone textures.
    if(mesh.isSkinnedMesh||mesh.morphTargetInfluences||!(array instanceof Float32Array)
        ||pos.itemSize!==3||pos.isInterleavedBufferAttribute){
      array=new Float32Array(3*pos.count)
      for(let i=0;i<pos.count;i++)mesh.getVertexPosition(i,point).toArray(array,i*3)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices)
    gl.bufferData(gl.ARRAY_BUFFER,array,gl.STREAM_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)
    if(ids){
      gl.bindBuffer(gl.ARRAY_BUFFER,tags)
      gl.bufferData(gl.ARRAY_BUFFER,ids,gl.STREAM_DRAW)
      gl.enableVertexAttribArray(1)
      gl.vertexAttribPointer(1,1,gl.UNSIGNED_BYTE,false,0,0)
    }else{
      gl.disableVertexAttribArray(1)
      gl.vertexAttrib1f(1,0)
    }
    if(idx){
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx.array,gl.STREAM_DRAW)
    }
    const range=geo.drawRange
    const groups=Array.isArray(mesh.material)?geo.groups:[{start:0,count:Infinity}]
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh){
        mesh.getMatrixAt(i,model)
        model.premultiply(mesh.matrixWorld)
      }else model.copy(mesh.matrixWorld)
      gl.frontFace(model.determinant()<0?gl.CW:gl.CCW)
      view.multiplyMatrices(camera.matrixWorldInverse,model)
      gl.uniformMatrix4fv(mv,false,view.elements)
      for(const g of groups){
        const m=Array.isArray(mesh.material)?mesh.material[g.materialIndex]:mesh.material
        // R4a's translucent glows, shadows and hints do not hide a surface.
        if(!m?.visible||m.wireframe||(m.transparent&&m.opacity<1)||m.blending===T.AdditiveBlending)continue
        if(m.side===T.DoubleSide)gl.disable(gl.CULL_FACE)
        else{
          gl.enable(gl.CULL_FACE)
          gl.cullFace(m.side===T.BackSide?gl.FRONT:gl.BACK)
        }
        const start=Math.max(range.start,g.start)
        const end=Math.min(idx?.count??pos.count,range.start+range.count,g.start+g.count)
        if(end<=start)continue
        if(idx){
          const bytes=idx.array.BYTES_PER_ELEMENT
          const type=bytes===4?gl.UNSIGNED_INT:bytes===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_BYTE
          gl.drawElements(gl.TRIANGLES,end-start,type,start*bytes)
        }else gl.drawArrays(gl.TRIANGLES,start,end-start)
      }
    }
  }
  function measure(){
    const w=canvas.width,h=canvas.height
    if(readback?.length!==w*h*4)readback=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,readback)
    if(gl.getError()!==gl.NO_ERROR)throw Error('Palm mask read failed')
    let x0=w,x1=-1,y0=h,y1=-1,pixels=0
    const parts=[0,0,0,0,0,0]
    for(let i=0;i<readback.length;i+=4){
      const id=readback[i]
      if(id===0)continue
      const x=(i/4)%w,y=h-1-Math.floor(i/4/w)
      x0=Math.min(x0,x)
      y0=Math.min(y0,y)
      x1=Math.max(x1,x)
      y1=Math.max(y1,y)
      pixels++
      parts[id-1]++
    }
    return pixels?{pixels,x:x0,y:y0,width:x1-x0+1,height:y1-y0+1,parts}:null
  }
  return {begin,draw,measure,gl}
}

// One lazily allocated, isolated context used only by the verifier.
let probe
export function measurePalm(renderer,scene,camera,basket){
  const empty={pixels:0,width:0,height:0,x:0,y:0,palmPixels:0,
    fingerPixels:[0,0,0,0,0],visibleFingers:0,cssWidth:0,cssHeight:0,
    unoccludedPixels:0,visibleFraction:0}
  if(!basket?.isMesh||!basket.layers.test(camera.layers))return empty
  for(let o=basket;o;o=o.parent){
    if(!o.visible)return empty
    if(o===scene)break
    if(!o.parent)return empty
  }
  const size=renderer.getDrawingBufferSize(new T.Vector2())
  const viewport=renderer.getCurrentViewport(new T.Vector4())
  const ratio=renderer.getPixelRatio()
  const scissor=renderer.getScissorTest()?renderer.getScissor(new T.Vector4()).multiplyScalar(ratio).round():null
  const ids=identify(basket.geometry)
  if(!probe||probe.gl.isContextLost())probe=setup()
  probe.begin(size.x,size.y,camera,viewport,scissor)
  // First include the entire basket (self-occlusion and frame clipping),
  // then occlude with the rest of the scene in the very same depth buffer.
  probe.draw(basket,camera,ids)
  const available=probe.measure()
  if(!available)return empty
  scene.traverseVisible(o=>{
    if(o.isMesh&&o!==basket&&o.layers.test(camera.layers))probe.draw(o,camera)
  })
  const result=probe.measure()
  if(!result)return {...empty,unoccludedPixels:available.pixels}
  const {pixels,width,height,x,y,parts}=result
  const [palmPixels,...fingerPixels]=parts
  const canvas=renderer.domElement
  return {pixels,width,height,x,y,palmPixels,fingerPixels,
    visibleFingers:fingerPixels.filter(n=>n>0).length,
    cssWidth:width*(canvas.clientWidth||size.x/ratio)/size.x,
    cssHeight:height*(canvas.clientHeight||size.y/ratio)/size.y,
    unoccludedPixels:available.pixels,visibleFraction:pixels/available.pixels}
}

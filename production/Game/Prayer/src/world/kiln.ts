import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Clay, TAU, type Paint } from './clay'
import type { Point } from '../contract'

type Course=[radius:number,y:number,tint:number]
const {sin,cos}=Math

// Closed, gently rounded profiles with vertex colours. Preserve the inner
// wall of the empty basket and the flat seating face of the altar.
function turned(rows:Course[],basket=false){
  const sides=basket?48:64
  const points:number[]=[],colors:number[]=[],index:number[]=[]
  let last=0
  for(let k=0;k<rows.length;k++){
    const [radius,y,tint]=rows[k],base=points.length/3
    const color=new T.Color(tint)
    for(let i=0;i<(radius?sides:1);i++){
      const a=i*TAU/sides
      const thumb=.47*sin(3*a+1.3)+.34*sin(5*a-.8)+.19*sin(7*a)
      const rim=!basket&&radius>.44
      const pressed=rim&&radius>.529&&y>.087&&y<.138
      const stamp=pressed?(.5+.5*cos(16*a))**3:0
      const r=radius+(rim?.006*thumb-.008*stamp:0)
      const h=y+(rim&&y>0?.0028*thumb:0)
      const value=1-.22*stamp+(radius?.026*thumb:0)
      points.push(r*sin(a),h,r*cos(a))
      colors.push(color.r*value,color.g*value,color.b*value)
    }
    if(k>0)for(let i=0;i<sides;i++){
      const j=(i+1)%sides
      if(!rows[k-1][0])index.push(last,base+j,base+i)
      else if(!radius)index.push(last+i,last+j,base)
      else index.push(last+i,last+j,base+j,last+i,base+j,base+i)
    }
    last=base
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function altarBody(paint:Paint){
  // Local origin .172 above the desk. Keep the front blank for the story.
  // Outer lip clears the .425 H dish. The .206 H foot rests on the flat.
  const surface=turned([
    [0,-.172,0x885031],[.573,-.172,0x885031],[.618,-.168,0x975936],
    [.642,-.153,0xb67445],[.655,-.132,0xc78556],[.654,-.112,0xd99560],
    [.639,-.091,0xe4a569],[.614,-.080,0xe8b475],[.594,-.077,0xbd7845],
    [.579,-.068,0x9e5935],[.577,-.053,0xb77249],[.574,-.032,0xd3915c],
    [.562,.029,0xe7ae78],[.557,.047,0xeeb984],[.558,.059,0xc78352],
    [.567,.065,0xb76a40],[.574,.074,0xca8142],[.577,.083,0xe9b96d],
    [.585,.093,0xf9d693],[.590,.109,0xfde2ae],[.589,.122,0xffe6b7],
    [.583,.136,0xffe8bd],[.570,.150,0xffe2b1],[.549,.157,0xf8d497],
    [.531,.162,0xe6a456],[.521,.166,0xffcf73],[.509,.166,0xffdf96],
    [.499,.162,0xe4a24f],[.493,.156,0xb87943],[.484,.153,0xbb7c44],
    [.474,.155,0xefbf81],[.461,.1565,0xffe7b6],[.435,.1565,0xffedc8],
    [.245,.1565,0xf9dba6],[.224,.157,0xf7d7a4],[.188,.157,0xf7d7a4],
    [0,.1565,0xffe0b4]
  ])
  const mat=paint()
  mat.roughness=.69
  const body=new T.Mesh(surface,mat)
  body.name='altar · replay'
  body.castShadow=body.receiveShadow=true
  return body
}

// The two baskets share a weave but never a load or a pose. The five pale
// fingers face the player on the fixed relief basket. The public rim is teal.
export function wicker(aid:boolean,paint:Paint){
  const cane=aid?0xe8aa55:0x55928c
  const bright=aid?0xffce75:0x8ac7b3
  const shade=aid?0xb37736:0x346965
  const shell=turned([
    [0,0,0x854425],[.264,0,0x864525],[.286,.006,0x97542d],
    [.31,.019,shade],[.313,.036,cane],[.304,.05,bright],[.3,.057,0x90502a],
    [.316,.107,0xbd7540],[.317,.115,0x854322],[.322,.122,0xc98548],
    [.338,.177,0xd39353],[.346,.182,shade],[.358,.194,cane],[.357,.207,bright],
    [.346,.218,shade],[.35,.229,0x99542e],[.362,.268,0xcb8446],
    [.365,.278,0x985431],[.37,.285,0xd59352],[.386,.342,0xb8723a],
    [.398,.346,shade],[.408,.356,cane],[.41,.368,cane],[.406,.381,bright],
    [.392,.39,bright],[.37,.39,bright],[.354,.38,cane],[.348,.369,shade],
    [.341,.345,0x965330],[.321,.287,0xca8443],[.286,.171,0xb47037],
    [.259,.079,0x94512b],[.25,.055,0x733b24],[.209,.055,0x854927],[0,.055,0xa26030]
  ],true)
  const trim=new Clay()
  for(let i=0;i<18;i++){
    if(aid&&(i<=1||i>=17))continue
    const a=i*TAU/18
    const rib=new T.CylinderGeometry(.011,.009,.303,5)
    rib.rotateX(.277).rotateY(a)
    trim.add(rib,i%2?0x99512a:0x90502d,.343*sin(a),.199,.343*cos(a))
  }
  if(aid){
    trim.ball(0xffebc7,0,.18,.351,.087,.078,.045)
    for(let i=-2;i<=2;i++)trim.ball(0xffebc7,.047*i,.267-.014*Math.abs(i),.371,.02,.055,.028)
  }
  const holder=trim.mesh(aid?'relief basket':'public basket',paint())
  holder.geometry=mergeGeometries([shell.toNonIndexed(),holder.geometry])
  return holder
}

// One feathered contact pass also works on machines without shadow maps.
// Only add an impression under a prop while it is actually sitting there.
export function contact(scene:T.Scene){
  const vertices:number[]=[],colors:number[]=[],index:number[]=[]
  const steps=[[.0,.42],[.46,.40],[.68,.29],[.80,.16],[.91,.046],[1,0]]
  const segments=40
  for(let i=0;i<steps.length;i++){
    const [r,alpha]=steps[i]
    for(let j=0;j<segments;j++){
      const a=j*TAU/segments
      vertices.push(r*Math.sin(a),0,r*Math.cos(a))
      colors.push(.047,.009,.001,alpha)
      if(i===0)continue
      const b=i*segments+j,n=i*segments+(j+1)%segments
      if(i>1)index.push(b-segments,b,n-segments)
      index.push(b,n,n-segments)
    }
  }
  const shadow=new T.BufferGeometry()
  shadow.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  shadow.setAttribute('color',new T.Float32BufferAttribute(colors,4))
  shadow.setIndex(index)
  const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false})
  const shade=new T.InstancedMesh(shadow,m,4)
  shade.name='shrine · contact'
  shade.frustumCulled=false
  shade.raycast=()=>{}
  shade.renderOrder=-1
  scene.add(shade)
  const matrix=new T.Matrix4()
  return (slot:number,p:Point,y:number,r:number)=>{
    matrix.makeScale(r,1,r).setPosition(p.x,y,-p.z)
    shade.setMatrixAt(slot,matrix)
    shade.instanceMatrix.needsUpdate=true
  }
}

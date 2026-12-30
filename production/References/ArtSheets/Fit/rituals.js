import * as T from 'three'
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js'

// Orthographic studies in H. Front = +Z. Keep the turned pieces centred
// on their contact rings. No hanging cord, light source or serving here.
const tau = 2 * Math.PI
const material = (color, roughness = .84) =>
  new T.MeshStandardMaterial({color, roughness, metalness:0})

function part(group, name, geometry, clay) {
  const mesh = new T.Mesh(geometry,clay)
  mesh.name = name
  group.add(mesh)
  return mesh
}

function turn(group,name,profile,clay,segments=96) {
  return part(group,name,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments),clay)
}

// One master die, its opening pointing up and right as on the art sheet.
// Blunt the two very ends slightly so the cut paper bevel has room to turn.
function moon(x,y,r) {
  const path = new T.Shape()
  const curve = (a,b,c,d,e,f)=>path.bezierCurveTo(x+a*r,y+b*r,x+c*r,y+d*r,x+e*r,y+f*r)
  path.moveTo(x+.292*r,y+.984*r)
  curve(-.337,1.078,-.838,.616,-.838,.001)
  curve(-.838,-.554,-.397,-1,.159,-1)
  curve(.395,-1,.657,-.911,.823,-.753)
  curve(.848,-.728,.840,-.713,.809,-.708)
  curve(.22,-.62,-.101,-.342,-.04,.116)
  curve(-.006,.420,.14,.694,.311,.944)
  curve(.329,.968,.321,.980,.292,.984)
  path.closePath()
  return path
}

function invitation() {
  const card = new T.Group()
  card.name='FE01'
  const edge=.006
  const w=.59-edge, h=1.29-edge, corner=.084
  const paper=new T.Shape()
  paper.moveTo(-w+corner,edge)
  paper.lineTo(w-corner,edge)
  paper.absarc(w-corner,edge+corner,corner,-tau/4,0,false)
  paper.lineTo(w,h-corner)
  paper.absarc(w-corner,h-corner,corner,0,tau/4,false)
  paper.lineTo(-w+corner,h)
  paper.absarc(-w+corner,h-corner,corner,tau/4,tau/2,false)
  paper.lineTo(-w,edge+corner)
  paper.absarc(-w+corner,edge+corner,corner,tau/2,3*tau/4,false)
  paper.closePath()

  // The original pull point was at .505 above a -.62 baseline.
  const eye = new T.Path()
  eye.absarc(0,1.125,.056,0,tau,true)
  paper.holes.push(eye,moon(0,.586,.349))
  const sheet = new T.ExtrudeGeometry(paper,{
    depth:.023,curveSegments:18,bevelEnabled:true,bevelSegments:4,
    bevelThickness:edge,bevelSize:edge,
  })
  sheet.translate(0,0,-.0115)
  // Separate paper faces and the thin fibrous edge so that the crescent reads
  // even on white. Both the moon and the suspension hole remain open.
  for (const section of sheet.groups) {
    const geometry = new T.BufferGeometry()
    for (const key of ['position','normal']) {
      const array=sheet.attributes[key].array.slice(3*section.start,3*(section.start+section.count))
      geometry.setAttribute(key,new T.BufferAttribute(array,3))
    }
    const face=section.materialIndex===0
    part(card,face?'Ivory paper':'Cut edges',geometry,material(face?0xffeac4:0xd49e61,.91))
  }
  sheet.dispose()
  card.userData.hole=[0,1.125,0]
  return card
}

function plate() {
  const bowl=new T.Group()
  bowl.name='FE03'
  // Ø .50 flat well, narrow lifted rim and a small recessed foot.
  turn(bowl,'Milk glaze',[
    [0,.010],[.148,.010],[.151,.009],[.153,.006],[.154,.003],
    [.156,0],[.17,0],[.173,.001],[.176,.005],[.177,.009],
    [.181,.011],[.202,.012],[.227,.014],[.253,.0175],
    [.275,.022],[.294,.028],[.312,.036],[.326,.0435],[.336,.051],
    [.339,.055],[.34,.059],[.339,.063],[.336,.066],[.332,.068],
    [.326,.068],[.322,.0665],[.315,.0615],[.307,.054],[.295,.046],
    [.282,.039],[.267,.034],[.256,.0325],[.25,.032],[.244,.032],[0,.032]
  ],material(0xfff0cf,.47),128)
  // The stamp lies flush inside the well. Seen from above, +Z is down.
  const imprint=new T.ShapeGeometry(moon(0,0,.109),20)
  imprint.rotateX(-Math.PI/2)
  imprint.translate(0,.03212,0)
  part(bowl,'Wheat gold imprint',imprint,material(0xe9a533,.56))
  bowl.userData.well=.50
  return bowl
}

// Continuous silhouette of four rounded fingers, a thumb and a heel.
// Local stamp +Y is the direction of the fingers, +Z faces the viewer.
function palm(scale,depth) {
  const p=new T.Shape()
  p.moveTo(-.090,-.455)
  p.bezierCurveTo(-.235,-.412,-.279,-.319,-.337,-.213)
  p.lineTo(-.491,.017)
  p.bezierCurveTo(-.556,.119,-.433,.202,-.356,.118)
  p.lineTo(-.272,.022)
  p.quadraticCurveTo(-.250,-.004,-.250,.041)
  p.lineTo(-.271,.342)
  p.bezierCurveTo(-.280,.443,-.158,.453,-.148,.350)
  p.lineTo(-.127,.160)
  p.quadraticCurveTo(-.119,.117,-.105,.159)
  p.lineTo(-.09,.432)
  p.bezierCurveTo(-.086,.54,.040,.543,.042,.432)
  p.lineTo(.049,.162)
  p.quadraticCurveTo(.058,.118,.072,.16)
  p.lineTo(.098,.381)
  p.bezierCurveTo(.109,.481,.23,.462,.226,.363)
  p.lineTo(.211,.119)
  p.quadraticCurveTo(.217,.070,.234,.109)
  p.lineTo(.266,.263)
  p.bezierCurveTo(.289,.351,.399,.334,.394,.238)
  p.lineTo(.384,-.069)
  p.bezierCurveTo(.384,-.366,.177,-.521,-.090,-.455)
  p.closePath()
  const mat = new T.ExtrudeGeometry(p,{
    curveSegments:9,depth:depth/scale,bevelSegments:3,
    bevelSize:.0075,bevelThickness:.0075
  })
  mat.translate(.060,-.017,0)
  mat.scale(scale,scale,scale)
  return mat
}

function basket() {
  const basket=new T.Group()
  basket.name='WK03'
  const straw=material(0xe2a251), honey=material(0xf0b85d)
  const brown=material(0xa05c31), tan=material(0xc77b40)
  const inside=material(0xb96b37), white=material(0xfff3d9,.77)
  // The broad bands cover the outside of this continuous open shell.
  turn(basket,'Inside and contact ring',[
    [0,.012],[.239,.012],[.25,.011],[.257,.008],[.26,.003],[.264,0],
    [.286,0],[.294,.002],[.3,.007],[.306,.018],[.307,.033],
    [.299,.053],[.356,.322],[.354,.35],[.341,.351],
    [.288,.092],[.284,.078],[.277,.068],[.264,.061],[.247,.057],[.23,.057],[0,.057]
  ],inside)
  turn(basket,'Lower binding',[
    [.299,.009],[.306,.011],[.313,.016],[.317,.023],[.317,.032],
    [.314,.04],[.307,.046],[.300,.046],[.295,.037],[.299,.009]
  ],tan)
  const bandRadius=y=>.303+.207*y
  const course=.057
  const first=.038
  const ribs=24
  const layers=[straw,tan,straw,tan,straw]
  for(const [i,clay] of layers.entries()) {
    const y=first+i*course
    const band=turn(basket,'Woven course '+(i+1),[
      [0,-.002],[.007,0],[.012,.006],[.014,.015],[.014,course-.015],
      [.012,course-.006],[.007,course],[0,course+.002],
      [-.011,course-.001],[-.011,.002],[0,-.002]
    ].map(([dr,h])=>[bandRadius(y+h)+dr,y+h]),clay,144)
    const geometry=band.geometry,pts=geometry.attributes.position
    for(let j=0;j<pts.count;j++) {
      const x=pts.getX(j),z=pts.getZ(j)
      const angle=Math.atan2(x,z)
      const k=1+.005*Math.cos(ribs*angle/2+i*Math.PI)/Math.hypot(x,z)
      pts.setX(j,x*k)
      pts.setZ(j,z*k)
    }
    geometry.computeVertexNormals()
  }
  // Staves go over, under, over. Recess the front three beneath the stamp.
  for(let i=0;i<ribs;i++){
    const theta=i*tau/ribs
    const path=[]
    for(let j=0;j<=25;j++){
      const y=.026+.312*j/25
      const key=(y-first)/course-.5
      const cover=(i<=1||i===ribs-1)?1:0
      const r=bandRadius(y)+.007-.012*Math.cos(Math.PI*(i+key))-.021*cover
      path.push(new T.Vector3(r*Math.sin(theta),y,r*Math.cos(theta)))
    }
    const stave=new T.TubeGeometry(new T.CatmullRomCurve3(path),45,.0104,8,false)
    part(basket,'Reed '+(i+1),stave,brown)
  }
  turn(basket,'Rolled rim',[
    [.347,.313],[.374,.311],[.385,.314],[.394,.323],[.399,.336],
    [.4,.346],[.4,.352],[.396,.365],[.388,.374],[.377,.379],
    [.37,.38],[.36,.38],[.35,.377],[.341,.37],[.336,.358],[.335,.347],
    [.338,.336],[.341,.329],[.347,.313]
  ],honey,128)
  // Subdivide the palm before wrapping to follow the taper, rather than
  // stretching a flat disc through several courses.
  const stamp=new TessellateModifier(.016,8).modify(palm(.238,.016))
  const pos=stamp.attributes.position
  for(let i=0;i<pos.count;i++) {
    const y=.178+pos.getY(i), theta=pos.getX(i)/.36
    const r=bandRadius(y)+.009+pos.getZ(i)
    pos.setXYZ(i,r*Math.sin(theta),y,r*Math.cos(theta))
  }
  stamp.computeVertexNormals()
  part(basket,'Side palm',stamp,white)
  const bottom=palm(.344,.006)
  bottom.rotateX(Math.PI/2)
  bottom.translate(0,.012,0)
  part(basket,'Underside palm',bottom,white)
  return basket
}

export const rituals={WK03:basket,FE01:invitation,FE03:plate}

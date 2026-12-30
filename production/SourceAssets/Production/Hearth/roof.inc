// Clip-on glazed slips for the fitted Tripo station. Keep the timber,
// wheel, gables, old roof structure and original pick surface intact.
function coatStation(original){
  const tiles=[],rgb=new T.Color()
  function part(g,color,x,y,z,rx=0,rz=0){
    if(g.index)g=g.toNonIndexed()
    g.rotateX(rx).rotateZ(rz).translate(x,y,z)
    const c=new Float32Array(3*g.attributes.position.count)
    rgb.setHex(color)
    for(let i=0;i<c.length;i+=3)rgb.toArray(c,i)
    g.deleteAttribute('uv')
    g.setAttribute('color',new T.BufferAttribute(c,3))
    tiles.push(g)
  }
  const glaze=[0x458f8b,0x388288,0x468f8d,0x3b8787,0x39868a]
  const a=.45
  for(const side of [-1,1]){
    part(new RoundedBoxGeometry(3.012,.092,1.515,1,.028),0x225661,0,.492,side*.668,a*side)
    for(let row=0;row<3;row++){
      const z=.263+row*.447,y=.936-z*Math.tan(a)-.035*row
      for(let k=0;k<7;k++)
        part(new RoundedBoxGeometry(.431,.123,.566,1,.044),glaze[(3*k+2*row+(side>0?1:0))%5],(k-3)*.44,y,side*z,(a-.024)*side)
    }
    for(const e of [-1,1]){
      part(new RoundedBoxGeometry(.085,.113,1.452,1,.025),0xb46a36,e*1.462,.469,side*.644,a*side)
      part(new RoundedBoxGeometry(.098,.121,1.39,1,.026),0x7c4129,e*1.187,.391,side*.613,a*side)
    }
    part(new T.CylinderGeometry(.129,.129,.115,16),0xd98f36,side*1.474,.941,0,0,Math.PI/2)
    part(new T.SphereGeometry(.064,12,8),0xffcd69,side*1.541,.941,0)
    part(new T.CylinderGeometry(.14,.14,.081,16),0x93522c,side*1.207,.283,0,0,Math.PI/2)
    part(new T.SphereGeometry(.086,12,8),0xffb348,side*1.25,.283,0)
  }
  part(new T.CylinderGeometry(.116,.116,3.036,16),0x2e666d,0,.941,0,0,Math.PI/2)
  const m=new T.Mesh(mergeGeometries(tiles),original.material)
  m.name='Glaze · roof cap'
  m.castShadow=original.castShadow
  m.receiveShadow=original.receiveShadow
  m.raycast=()=>{}
  m.renderOrder=original.renderOrder
  original.add(m)
}

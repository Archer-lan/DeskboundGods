import * as T from 'three'

// The blue droplet on the greybox bowl's underside is a sphere and a
// sideways cone. Keep both in relief but leave the ceramic bottom intact.
export function fitMark(bowl){
 if(!bowl?.geometry||bowl.userData.a2Drop)return
 const g=bowl.geometry.clone()
 const {position:p,color:c}=g.attributes
 const tint=new T.Color(0x3a8ba2),read=new T.Color()
 const old=[],now=[]
 for(let i=0;i<p.count;i++){
  read.fromBufferAttribute(c,i)
  if(Math.abs(read.r-tint.r)+Math.abs(read.g-tint.g)+Math.abs(read.b-tint.b)>1e-5)continue
  const y=p.getY(i)
  old.push(y)
  const v=y+.113
  if(Math.abs(v)>.0061)p.setY(i,-.113+v*(.006/.046))
  now.push(p.getY(i))
 }
 if(old.length===0||Math.max(...now)>-.106||Math.min(...now)<-.120)throw Error('请复查取水碗底水滴的几何和颜色')
 g.computeBoundingSphere()
 g.computeBoundingBox()
 bowl.geometry=g
 bowl.userData.a2Drop={vertices:old.length,before:[Math.min(...old),Math.max(...old)],after:[Math.min(...now),Math.max(...now)],bottom:-.07}
}

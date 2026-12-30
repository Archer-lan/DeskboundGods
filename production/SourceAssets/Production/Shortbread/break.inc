// PR04a has an authored zigzag joining two faces on the top crust. Split
// triangles against each strip of that seam. Keep normals and vertex colours.
function divideWafer(g){
 const {position:p,normal:n,color:c}=g.attributes
 const verts=[],cut=[]
 for(let i=0;i<p.count;i++){
   const row=[p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),
     c.getX(i),c.getY(i),c.getZ(i),c.getW(i)]
   verts.push(row)
   if(c.array[i*4]===15878)cut.push(row)
 }
 if(cut.length!==12)throw Error('PR04a score')
 const knots=cut.slice(0,6).map((v,j)=>[(v[0]+cut[11-j][0])*.5,v[2]]).reverse()
 knots.unshift([knots[0][0]+.012,-.501])
 knots.push([knots.at(-1)[0]-.012,.501])
 const halves=[[],[]]
 const clip=(poly,dist)=>{
    const out=[]
    let a=poly.at(-1)
    if(!a)return out
    let h=dist(a)
    for(const b of poly){
      const k=dist(b)
      if((k>0&&h<0)||(k<0&&h>0)){
        const t=h/(h-k)
        out.push(a.map((v,i)=>v+(b[i]-v)*t))
      }
      if(k>=0)out.push(b)
      h=k;a=b
    }
    return out
 }
 const idx=g.index.array
 for(let l=1;l<knots.length;l++){
   const [x,a]=knots[l-1],[u,b]=knots[l],slope=(u-x)/(b-a)
   const line=z=>x+(z-a)*slope
   const cross=[]
   for(let i=0;i<idx.length;i+=3){
     const va=verts[idx[i]],vb=verts[idx[i+1]],vc=verts[idx[i+2]]
     if(Math.max(va[2],vb[2],vc[2])<=a||Math.min(va[2],vb[2],vc[2])>=b)continue
     const strip=clip(clip([va,vb,vc],v=>v[2]-a),v=>b-v[2])
     for(let h=0;h<2;h++){
       const poly=clip(strip,v=>(v[0]-line(v[2]))*(2*h-1))
       for(let j=2;j<poly.length;j++)halves[h].push(poly[0],poly[j-1],poly[j])
       if(!h)for(const v of poly)if(Math.abs(v[0]-line(v[2]))<1e-7&&!cross.some(q=>Math.abs(q[2]-v[2])+Math.abs(q[1]-v[1])<1e-6))cross.push(v)
     }
   }
   // Butter-coloured, toasted cross-section. At the rolled edges the fan
   // follows the geometry of the bevel rather than leaving an uncapped slit.
   const cy=cross.reduce((s,v)=>s+v[1],0)/cross.length,cz=cross.reduce((s,v)=>s+v[2],0)/cross.length
   const phi=v=>Math.atan2(v[2]-cz,v[1]-cy)
   cross.sort((v,w)=>phi(v)-phi(w))
   for(let h=0;h<2;h++){
     const nx=(1-2*h)/Math.hypot(slope,1)
     const crumb=(y,z,shade)=>[line(z),y,z,nx,0,-slope*nx,shade,.49*shade,.127*shade,1]
     const center=crumb(cy,cz,1)
     const edge=cross.map(v=>crumb(v[1],v[2],.71+.16*Math.sin(71*v[2]+23*v[1])))
     edge.forEach((q,i)=>{const w=edge[(i+1)%edge.length];halves[h].push(center,h?w:q,h?q:w)})
   }
 }
 const meshes=halves.map(poly=>{
   const piece=new g.constructor()
   for(const [key,attr,from,size] of [['position',p,0,3],['normal',n,3,3],['color',c,6,4]]){
     const a=new attr.array.constructor(poly.length*size)
     poly.forEach((row,j)=>{
       for(let k=0;k<size;k++)a[j*size+k]=row[k+from]*(attr.normalized?65535:1)
     })
     piece.setAttribute(key,new attr.constructor(a,size,attr.normalized))
   }
   piece.computeBoundingSphere()
   return piece
 })
 return meshes
}

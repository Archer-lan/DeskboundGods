// PR03's flat is [-3,3.5] x [-.45,.45]. Thin lines sit on the actual
// supporting facet. All overlays ignore raycasts including during inspection.
function inlayPencil(){
 const g=new wt(574)
 const foil=0xffe79c,cream=0xffedc0,ink=0x165361,red=0xae4827,bronze=0xa45a1e
 const band=(x,w,y,z,d,c)=>_g(g,c,[[[x-w*.5,z+d],[x-w*.5,z-d],y],[[x+w*.5,z+d],[x+w*.5,z-d],y]])
 const bar=(x,w,y,c)=>band(x,w,y,0,.451,c)
 const curve=(x,z,points,y,d,c)=>{
   const path=[]
   for(const [a,b] of points)path.push([x+a,z+b])
   Yi(g,c,y,d,path,36)
 }
 const edge=(x,w,c)=>{
   bar(x,w,.155,c)
   for(const sign of [-1,1]){
      const a=x-sign*w*.5,b=x+sign*w*.5
      const h=[[.451,.155],[.555,0],[.451,-.149]].map(([r,v])=>[g.v(a,v,r*sign,c),g.v(b,v,r*sign,c)])
      for(let i=0;i<2;i++){
        const [l,r]=h[i],[u,v]=h[i+1]
        g.faces.push(l,u,r,r,u,v)
      }
   }
 }
 for(const s of [-1,1]){
   // Two different lacquer colours distinguish the graphite and eraser ends.
   const from=s===1?3.5:-3,col=s===1?ink:red
   edge(from-s*.049,.082,bronze)
   edge(from-s*.102,.027,foil)
   edge(from-s*.215,.157,col)
   edge(from-s*.32,.036,cream)
   edge(from-s*.39,.022,bronze)
   for(let j=-2;j<=2;j++)Pt(g,from-s*.215,.16,.164*j,j===0?.073:.045,foil)
   band(.25,5.62,.157,s*.4,.013,bronze)
   band(.25,5.62,.157,s*.371,.009,foil)
   for(const [x,k] of [[-2.46,1],[2.96,-1]]){
     const z=s*.315
     curve(x,z,[[0,0],[.232*k,0],[.312*k,-.075*s],[.43*k,-.075*s]],.159,.014,bronze)
     Pt(g,x+.54*k,.161,z-.075*s,.068,cream)
   }
 }
 // A small constellation runs along the centre. The two .70-wide wheels
 // straddle it, leaving the maker's gold stamp readable between them.
 const x=1.68
 oi(g,x,.158,0,.321,bronze,32);oi(g,x,.16,0,.302,foil,32)
 oi(g,x,.162,0,.273,ink,32);Yr(g,x,.163,0,.239,.007,foil,32)
 Pt(g,x,.165,0,.203,foil,false,5);Pt(g,x,.168,0,.104,cream,false,5)
 const path=[[-2.276,0],[-1.785,-.1],[-1.29,.114],[-.96,-.059],[-.406,.054],[.153,-.156],[.74,.079],[1.192,0]]
 curve(0,0,path,.155,.018,0xce781d)
 curve(0,-.015,path,.158,.01,foil)
 for(let i=0;i<path.length;i++){
   const [a,b]=path[i],w=[.053,.164,.098,.059,.163,.054,.091,.03][i]
   Pt(g,a,.161,b,w+.022,bronze);Pt(g,a,.164,b,w,cream)
 }
 for(const [a,b,w] of [[-1.41,-.15,.038],[-1.98,.13,.04],[-.829,.173,.044],[.58,-.167,.055],[.03,.132,.035],[2.15,0,.073],[2.447,0,.122],[2.742,0,.073]]){
   Pt(g,a,.158,b,w+.02,red);Pt(g,a,.16,b,w,cream)
 }
 // Three ridges in the existing metal sleeve, leaving the pink rubber visible.
 for(const a of [3.53,3.607,3.69])edge(a,.034,0xf8ce85)
 return g.geo()
}

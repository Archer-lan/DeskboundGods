// Screen-space bounds of the actual pastry, including perspective and tilt.
// Keep the prompt on one side. The player can inspect both the scored wafer
// and what remains in the tin without walking the cursor away.
let toastBoxes=[]
function servingRect(mesh,view){
 mesh.updateWorldMatrix(true,false)
 if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox()
 const {min,max}=mesh.geometry.boundingBox,q=new O()
 let x=Infinity,y=x,r=-x,b=-x
 for(const a of [min.x,max.x])for(const c of [min.z,max.z])for(const v of [min.y,max.y]){
   q.set(a,v,c).applyMatrix4(mesh.matrixWorld).project(view.camera)
   const i=(1+q.x)*innerWidth/2,j=(1-q.y)*innerHeight/2
   x=Math.min(i,x);r=Math.max(r,i);y=Math.min(y,j);b=Math.max(b,j)
 }
 return [x,y,r,b]
}
function besideWafer(n,view,l,people,w,h){
 const [left,top,right,bottom]=toastBoxes[0]
 const px=l.x,py=l.y,space=14,L=Math.min(px-space,left)-space,T=Math.min(py-space,top)-space
 const R=Math.max(px+space,right)+space,B=Math.max(py+space,bottom)+space
 const blocked=[...toastBoxes,[px-17,py-18,px+19,py+22],[9,9,62,59]]
 const faces=[]
 for(const p of Object.values(people)){
   const a=view.project(p,.76),f=view.project(p,0)
   const d=So(Math.hypot(a.x-f.x,a.y-f.y)*.61,11,43)
   faces.push([a.x-d,a.y-d,a.x+d,a.y+d])
 }
 const crosses=([x,y,a,b],i,j)=>Math.max(0,Math.min(i+w,a+4)-Math.max(i,x-4))*Math.max(0,Math.min(j+h,b+4)-Math.max(j,y-4))
 const x=px-w*.5,y=py-h
 let best=Infinity,ox=0,oy=0
 for(const [a,b,c] of [[R,T-h,1],[L-w,T-h,7],[R,y,14],[L-w,y,21],[x,T-h,25],[R,B,31],[L-w,B,34],[x,B,42],[x,9,121],[x,innerHeight-h-9,131]]){
   const i=Math.round(So(a,9,innerWidth-9-w)),j=Math.round(So(b,9,innerHeight-9-h))
   const score=c+Math.hypot(i-a,j-b)+blocked.reduce((s,r)=>s+crosses(r,i,j)*4,0)+faces.reduce((s,r)=>s+crosses(r,i,j)*.31,0)
   if(score<best){best=score;ox=i;oy=j}
   if(score===1)break
 }
 n.style.transform='translate3d('+ox+'px,'+oy+'px,0)'
}

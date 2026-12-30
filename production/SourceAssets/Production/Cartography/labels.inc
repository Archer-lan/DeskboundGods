el.classList.toggle('up',up)
})
if(compact){
 // Reserve a small gap around each label, including the rounded border.
 for(let i=0;i<chips.length;i++){
  const el=chips[i]
  if(el.hidden)continue
  const u=parseInt(el.style.left)+14,v=parseInt(el.style.top)+14
  const [cx,cy]=coords[i],d=el.classList.contains('up')?1:-1
  const r=el.lastChild.textContent.length>2?32:26
  let x,y,low=Infinity
  for(const [dx,dy] of [[0,36*d],[r+20,0],[-r-20,0],[0,-36*d],[r,36*d],[-r,36*d],[r,-36*d],[-r,-36*d],[r+20,-22],[-r-20,-22],[r+20,22],[-r-20,22]]){
   const a=Ee.clamp(u+dx,r+5,vw-r-5),b=Ee.clamp(v+dy,21,vh-21)
   if(Math.abs(u-a)<r+17&&Math.abs(v-b)<33)continue
   let cost=Math.abs(a-cx)<r+13&&Math.abs(b-cy)<29?1:0
   for(const z of zones)if(a-r<z.right+1&&a+r>z.left-1&&b-16<z.bottom+1&&b+16>z.top-1)cost+=10
   if(cost<low){low=cost;x=a-u;y=b-v;if(!cost)break}
  }
  el.style.setProperty('--tagX',x+'px')
  el.style.setProperty('--tagY',y+'px')
 }
}
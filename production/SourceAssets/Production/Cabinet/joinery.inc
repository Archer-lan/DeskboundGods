// Each cabinet keeps its footprint and the old shelf height.
const tailor=x< -32,studio=x>32,mail=z>20,observatory=z< -20
const stain=tailor?0x41675c:studio?0x945239:mail?0x883e34:0x5f3933
const back=tailor?0x173c42:studio?0x512e25:mail?0x462327:0x312633
function custom(i,w){
 if(observatory&&i!==0)return false
 at(i*w,height*.246,2.21,0,()=>{
  let cols=tailor?3:mail?2:studio?1:2,rows=studio?1:2
  let size=(w-.43)/cols,r=height*.38/rows
  for(let k=0;k<cols;k++)for(let j=0;j<rows;j++){
    let xx=(k-(cols-1)/2)*size,yy=(j-(rows-1)/2)*r
    let tone=studio?(i===0?0x356769:cherry):mail?0xa5563a:tailor?0x45847b:0x76443d
    box(tone,xx,yy,0,size-.13,r-.12,.57,.12)
    if(studio){
     box(stain,xx,yy,.3,size-.72,r-.68,.13)
     box(teal,xx,yy,.4,1.82,1.82,.12,0,0,0,.785)
     box(brass,xx,yy,.5,1.24,1.24,.09,0,0,0,.785)
     ball(walnut,xx,yy,.61,.29)
    }else{
     box(brass,xx,yy+.11,.32,Math.min(1.82,size*.63),r*.42,.12)
     box(linen,xx,yy+.12,.39,Math.min(1.45,size*.47),r*.26,.05)
     ball(brass,xx,yy-.41,.31,.24,.19,.19)
    }
  }
 })
 return true
}
function skip(u,w){
 const limit=width*.124
 if(!(tailor||studio||mail)||u+w< -limit||u>limit)return false
 if(u< -limit){
    // Cloth bolts, dry pigment and tied letters left in the centre niche.
    let v=height*.48+.4
    if(tailor){
     for(let j=0;j<4;j++){
       const color=[0xebb468,0xb2413b,0x37657a,linen][j]
       box(color,-.3+j*.13,v+.54+j,1,limit*1.69,.95,3.14,.43)
       box(oak,-1.31,v+.53+j,2.52,.32,.84,.21)
     }
    }else if(studio){
     for(let j=-1;j<2;j++){
       const x=j*2.01,h=1.81+.46*(j+1)
       disk(palette[j+1],x,v+h/2,1,.9,.89,h,10)
       disk(cherry,x,v+h+.18,1,.75,.75,.45,10)
       disk(linen,x,v+h*.5,1,.91,.92,.6,10)
     }
    }else{
     box(linen,0,v+1,.91,limit*1.5,1.97,3.1,.17)
     box(ruby,0,v+1,.91,.42,2.14,3.15)
     box(ruby,0,v+1,.91,limit*1.52,.19,3.22)
    }
 }
 return true
}

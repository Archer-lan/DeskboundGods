// One crop raised by the villagers matters. Assisting a patch is still useful,
// but must not imply that the village now knows how to water by itself.
function preparingNext(n){
 const f=n.runtime.farm,w=n.water
 return !n.independent&&n.night.invited<0&&!n.hazard.joint&&
   f.phase==='idle'&&!w.bowl&&w.capLeft<2*ke&&
   w.plots.some(q=>q.planted&&q.assisted&&q.water>=2*ke)&&
   !w.plots.some(q=>q.planted&&q.water<2*ke)&&!villageCrop(n)
}
function suppliedByVillage(n){
 const w=n.water,f=n.runtime.farm
 return w.plots.some((q,i)=>q.planted&&!q.assisted&&
  (f.supplied[i]||0)+(f.field===i?w.bowl||0:0)+w.capLeft>=2*ke)
}
function wateringHint(n,preview,controls,time){
 const hand=controls.active
 if(preview?.id==='cup'&&hand?.target==='cup'&&n.eaten===6&&n.night.taken<0&&
    t4(n.water,preview.pose)===2){
   const w=n.water,cap=o4(w,w.cap)
   const landed=w.capLeft>=2*ke,ready=landed||cap?.due>=.8
   const supplied=!n.independent&&!n.hazard.joint&&suppliedByVillage(n)
   if(ready||supplied){
     const word=w.capLeft>=2.5*ke?'瓶盖已满':landed?'两碗齐了':supplied?'这畦水够了':'水够了'
     return ['ok',word,w.tilting?'松开空格停水':hand.free?'右键收杯':controls.guide.conflict?'松手收回':'松手放下','good']
   }
 }
 return VC(n,preview,controls,time)
}

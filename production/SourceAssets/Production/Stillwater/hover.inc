// Reuse the wheel's hit regions. Reading the room must not select a target,
// mutate the active camera anchor or emit a gameplay command.
(camera,hand,tip,marks)=>{
 let since=0,showing=false,tag='',px=0,py=0,at=-100,mx=-1,my=-1
 const words=new Map([[-25.38,'橘猫'],[-3,'布兔'],[10.6,'柠檬茶'],[-4,'卷图'],[31,'星球仪'],[-31,'望远镜'],[-23.78,'毛线篮'],[24.9,'书上的灯'],[25,'旅行箱'],[35,'颜料瓶'],[-35,'线轴'],[2.3,'待寄的包裹']])
 return ready=>{
  let {x,y}=hand.mouse
  let next='',now=performance.now()
  if(ready&&marks.hidden&&x>0&&y>0&&Sf(x,y)){
   if(mx===x&&my===y&&now-at<58&&(!tag||showing||now-since<320))return
   at=now;mx=x;my=y
   const p=camera.ground(x,y)
   if(Math.abs(p.x)>19||Math.abs(p.z)>13){
    const target=roomDetail(camera,x,y,false,true,true)
    if(target){next=words.get(target.u);if(next==='橘猫'&&camera.kitten(x,y))next+=' · 轻点摸摸，'}
   }
  }
  if(next!==tag){
    tag=next;since=now
    if(showing){tip.hidden=true;showing=false}
  }
  if(!tag||now-since<320)return
  if(showing&&x===px&&y===py)return
  if(!showing)tip.textContent=tag+(tag.endsWith('，')?'':' · ')+'滚轮推近'
  px=x;py=y
  let m=tag.endsWith('，')?116:102
  tip.style.left=Ee.clamp(x,m,innerWidth-m)+'px'
  tip.style.top=Math.min(innerHeight-57,y<(innerHeight<460?100:128)?y+67:y-21)+'px'
  tip.hidden=false;showing=true
 }
}
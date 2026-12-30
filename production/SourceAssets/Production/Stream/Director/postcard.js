// An offline souvenir from the camera chosen by the player. Repaint the
// frozen scene once before copying: ordinary WebGL frames are not preserved.
const id=k=>document.getElementById(k)
function inscription(s){
 const n=s.night
 if(n.taken>=0){
   const m=[n.gift,...n.plates]
   const count=m.filter(x=>x?.source==='plot').length
   return count===7?['一穗麦，七份饭','从田垄到餐桌，最后一份盛进了你的碟子。']:
     count===0?['灯火过桥','车轮滚过的地方，亮起了一盏又一盏小灯。']:
     ['同桌','过了桥的，田里长的，都在这一桌了。']
 }
 if(n.served>=0)return ['第七个座位','那只小碟又到了你面前。这次，它装得满满的。']
 if(n.setup>0)return ['灯下的长桌','餐盘碰着餐盘，村口热闹起来。']
 if(n.invited>=0)return ['月亮信','台灯的拉绳上，多了一弯小小的月亮。']
 if(s.hazard.mural)return ['雨后','村民把那一场雨，画在了木板上。']
 if(s.runtime.farm.independent)return ['新的麦穗','田间的脚印，从瓶盖一直走到了垄边。']
 if(s.learned&&s.lamps.length)return ['借来的光','村口的小灯也能照亮来时的路了。']
 if(s.eaten===6)return ['第一餐','从今天起，六个人有了同一张饭桌。']
 return ['第一只空碟','黄帽子捧着一只碟，来到了我的桌上。']
}
export function postcard({canvas,state,render,show}){
 const page=id('card'),paper=id('print'),save=id('saveCard')
 id('snap').onclick=()=>{
   const s=state(), [title,line]=inscription(s)
   show()
   const message=id('cardMessage')
   message.textContent='这一刻，留在桌边。'
   save.hidden=paper.hidden=true
   try{
     render()
     const w=canvas.width,h=canvas.height
     const r=Math.min(2560/(w+1),2000/(h+1),Math.max(1,1350/(w+1)))
     const x=Math.round(w*r),y=Math.round(h*r),rel=x/1300
     const edge=Math.ceil(40*rel),base=y+2*edge
     paper.width=x+edge*2;paper.height=base+Math.floor(154*rel)
     const c=paper.getContext('2d',{alpha:false})
     const grad=c.createLinearGradient(0,0,paper.width,paper.height)
     grad.addColorStop(0,'#fffcf0');grad.addColorStop(.65,'#fff1d4');grad.addColorStop(1,'#f3dcb6')
     c.fillStyle=grad;c.fillRect(0,0,paper.width,paper.height)
     c.drawImage(canvas,edge,edge,x,y)
     c.translate(edge,base);c.scale(rel,rel)
     c.strokeStyle='#bf854c';c.lineWidth=2;c.strokeRect(0,-y/rel-edge/rel,1300,y/rel)
     c.fillStyle='#613b26';c.font='bold 54px KaiTi, STKaiti, SimSun, serif'
     c.fillText(title,8,42,875)
     c.fillStyle='#735743';c.font='28px KaiTi, STKaiti, SimSun, serif'
     c.fillText(line,9,108,935)
     c.strokeStyle='#307474';c.fillStyle='#275f5e';c.lineWidth=3
     c.beginPath();c.moveTo(940,2);c.lineTo(940,106);c.stroke()
     c.textAlign='center';c.font='bold 35px KaiTi, STKaiti, SimSun, serif'
     c.fillText('神明的桌面',1086,49)
     c.font='25px KaiTi, STKaiti, SimSun, serif';c.fillText('第一章  ·  空碟',1086,93)
     c.translate(1245,58);c.rotate(.15);c.strokeStyle=c.fillStyle='#b74e32';c.lineWidth=4
     c.strokeRect(-41,-47,82,94)
     c.font='bold 33px KaiTi, STKaiti, SimSun, serif'
     c.fillText('桌边',0,-5);c.fillText('留念',0,32)
     paper.hidden=save.hidden=false
     save.onclick=()=>{
       const a=document.createElement('a')
       a.download='神明的桌面-'+title+'.png';a.href=paper.toDataURL('image/png')
       a.click()
     }
   }catch(e){message.textContent='暂时无法绘制明信片，请返回游戏再试。'}
 }
}

// Local, inert illustrations. Geometry is projected through DeskView, never
// added to its raycast list. Only Controls may dispatch a player intent.
const names={
  child:'黄帽子',braids:'双辫子',driver:'红头巾',bun:'高发髻',artisan:'工匠',farmer:'农人',
  cookie:'饼干',pencil:'黄铅笔',eraser:'橡皮',cup:'水杯',cap:'瓶盖',
  paper:'纸巾',ruler:'短尺',switch:'灯绳',lamp:'灯罩',altar:'祭坛',sun:'日光',gift:'回礼',
  house0:'小屋',house1:'小屋',house2:'小屋',granary:'粮仓',station:'驿站'
}
const actors=new Set(['child','braids','driver','bun','artisan','farmer'])
const icons={
  move:'M11 4v16M4 12h16M8 7l3-3 3 3M8 17l3 3 3-3M7 9l-3 3 3 3M17 9l3 3-3 3',
  point:'M10 13V5a1.8 1.8 0 1 1 3.6 0v5l5 1.4q2 .6 2 2.6l-1 5q-.4 1.9-3 2H12q-2 0-3.6-2L5 14.7q-1.5-2.4.7-2.9Q7 11.6 10 15M5 4l1.6 1.4M18 4l-1 1m-10 3-3-.5',
  turn:'M5 8a8 8 0 1 1-1 6M4 3v6h6M10 14l5-5',
  pour:'M11.9 3C10 7 5 10.5 5 14.5a7 7 0 0 0 14 0c0-4-5-8-7.1-11.5ZM8.5 14.5q.1 2.8 2.8 3.3',
  wait:'M6 3h12M6 21h12M7 4q0 6 5 8-5 2-5 8M17 4q0 6-5 8 5 2 5 8M10 17l2-2 2 2',
  land:'M4 15v2q0 3 3 3h10q3 0 3-3v-2M12 3v12M7 10l5 5 5-5',
  ok:'M4 12l5 5L20 6',
  warning:'M12 5v9m0 4v1',
  stop:'M6 6l12 12M6 18 18 6',
  person:'M2 12C7 3 17 3 22 12 17 21 7 21 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  light:'M16.7 11a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v1M3 11H2m19 0h-1m-2-6 1-1M4 4l1 1m3 14h7m-5 3h3',
  heart:'M12 20C9 17 3 13 3 8.5A4.6 4.6 0 0 1 12 7 4.6 4.6 0 0 1 21 8.5C21 13 15 17 12 20Z',
  wheel:'M5 10a7 7 0 1 1 14 0v4a7 7 0 1 1-14 0ZM12 7v4'
}
function icon(name){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'
}
const key=k=>'<kbd>'+k+'</kbd>'
const spin=key('Q')+key('E')+' 快转'
const roll=icon('wheel')+' 转向'
const turning=spin+'<i></i>'+roll
const fine=key('Shift')+' + 滚轮微调'
const aim='按住 '+key('空格')+' 倒水'
const cancel=key('Esc')+' 取消'
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
const inside=p=>p.x>=0&&p.y>=0&&p.x<innerWidth&&p.y<innerHeight
function hoverHint(s,ui,hand){
  const id=ui.hover,name=names[id]
  if(!id||!name||s.night.review>=0)return
  if(actors.has(id))return ['person',name,ui.follow===id?'轻点结束跟随':'轻点跟随，按住捧起']
  if(id==='switch')return ['light',name,s.on?'轻点关灯':'轻点开灯']
  if(id==='lamp')return ['light',name,'拖动灯头']
  if(id==='altar')return s.prayer?['point',name,'轻点重看祈愿']:['point',name]
  if(id==='sun')return ['light',name,'拖出一束光']
  if(id==='gift')return ['heart','蓝边小碟','轻点接礼']
  if(id==='cookie')return ['move',name,ui.hoverGift==null?'拖出一块':'拖到别处']
  if(id==='cup')return ['pour',name,'拖起后按住 '+key('空格')+' 倒水']
  if(id==='paper'&&!s.water.paperLeft)return ['move',name,'已吸饱水']
  if(id==='granary'||id==='station'||id.startsWith('house'))return ['move',name,'轻点敲门，拖动搬屋']
  return ['move',name,hand.known(id)?'拖动挪开':'按住拖动']
}

function previewHint(s,p,hand,now){
  if(!p)return ['light',s.on?'移动光圈':'灯头转向',cancel]
  const g=hand.guide,id=p.id
  const angle=((Math.round(p.pose.angle*180/Math.PI)%360)+360)%360+'°'
  const rotating=now-hand.turnedAt<1050
  if(id==='cup'){
    const w=s.water
    if(!w.cupLeft)return ['pour','水杯空了',g.conflict?'松手放回原处':'松手放下','warn']
    if(w.tilting)return ['pour',g.aim,'松开空格停水','water']
    const landing=g.conflict?'松手收回':'松手放下'
    const turn=rotating?angle:icon('wheel')+' 转杯'
    return ['pour',g.aim,aim+'<i></i>'+turn+'<i></i>'+landing,'water']
  }
  const controls=hand.turns()?(rotating?angle+'<i></i>'+fine:turning):cancel
  if(id==='cookie'&&p.giftIndex===-1)return ['ok',g.conflict,'','good']
  if(g.conflict)return ['stop',g.conflict,hand.turns()?controls:'松手收回','bad']
  if(g.step){
    const solid=g.step==='两端稳了'||g.step==='垫稳了'
    return [solid?'ok':'warning',g.step,solid?'松手放下':controls,solid?'good':'warn']
  }
  if(id==='cookie')return ['land','松手放下',cancel]
  if(id==='sun')return ['light','松手落光',cancel]
  return [hand.turns()?'turn':'land',names[id],controls]
}

// Only one caption is visible. It is placed on the short side of a long tool,
// below a raised cup, and away from the cursor and the closest window edge.
function caption(el,desk){
  let signature='',width=0,height=0,viewport=''
  let prior=null
  const hide=()=>{if(!el.hidden)el.hidden=true}
  hide()
  return (data,pt,side='top',tilt=0,people)=>{
    if(!data||!inside(pt)){hide();return}
    const [what,title,more='',tone='']=data
    const k=what+title+more+tone
    const wh=innerWidth+'x'+innerHeight
    const change=k!==signature||el.hidden||viewport!==wh
    if(k!==signature){
      signature=k
      el.dataset.tone=tone
      el.innerHTML='<b>'+icon(what)+'</b><strong>'+title+'</strong>'+(more?'<span>'+more+'</span>':'')
    }
    el.hidden=false
    if(change){
      viewport=wh
      width=el.offsetWidth;height=el.offsetHeight
    }
    const pad=9,dx=21,gap=side==='tool'?56:side==='bottom'?41:30
    const below=pt.y<height+gap+pad||side==='bottom'&&pt.y+gap+height+pad<=innerHeight
    // Prefer the open diagonal across the shaft. If it is occupied by the
    // window edge, mirror both axes so the hint doesn't hide a bearing point.
    const left=pt.x-width-dx,right=pt.x+dx
    const leftFits=left>=pad,rightFits=right+width+pad<=innerWidth
    let x=rightFits?right:left,y=below?pt.y+gap:pt.y-height-gap
    if(side==='tool'&&Math.abs(tilt)>.08){
      const preferLeft=below?tilt<0:tilt>0
      if(preferLeft?leftFits:rightFits)x=preferLeft?left:right
      else if((below?pt.y:innerHeight-pt.y)>height+pad+gap)y=!below?pt.y+gap:pt.y-height-gap
    }
    if(side==='bottom')x=pt.x-width*.5
    // Leave the six performances visible. Remember the offset for the next few
    // pixels so walking villagers cannot make a stationary label jump around.
    if(change||!prior||Math.hypot(pt.x-prior.x,pt.y-prior.y)>18){
      const faces=Object.values(people).map(w=>{
        const a=desk.project(w,.66),b=desk.project(w,0)
        const r=clamp(Math.hypot(a.x-b.x,a.y-b.y)*.73,13,56)
        return {...a,r}
      })
      const score=(x,y)=>{
        const x0=clamp(x,pad,innerWidth-width-pad),y0=clamp(y,pad,innerHeight-height-pad)
        return faces.reduce((n,p)=>n+Number(p.x>x0-p.r&&p.x<x0+width+p.r&&p.y>y0-p.r&&p.y<y0+height+p.r),0)
      }
      let best=score(x,y),ox=0,oy=0
      if(best){
        const dy=(y>pt.y?1:-1)*(height+12)
        const options=side==='bottom'?
          [[x,y+dy],[left,y],[right,y],[left,y+dy],[right,y+dy],[x,y+dy*2]]:
          [[x,y+dy],[x,y+dy*2],...(side==='tool'?[]:[[x===left?right:left,y],[x===left?right:left,y+dy]])]
        for(const [tx,ty] of options){
          if(ty<pad||ty+height+pad>innerHeight)continue
          const value=score(tx,ty)
          if(value<best){ox=tx-x;oy=ty-y;best=value}
          if(!best)break
        }
      }
      prior={x:pt.x,y:pt.y,ox,oy}
    }
    x+=prior.ox;y+=prior.oy
    el.style.transform='translate3d('+Math.round(clamp(x,pad,innerWidth-width-pad))+'px,'+Math.round(clamp(y,pad,innerHeight-height-pad))+'px,0)'
  }
}

const svgNS='http://www.w3.org/2000/svg'
const TAU=Math.PI*2
const palette={warm:['#784119','#ffdf84'],ok:['#126158','#ccffe2'],water:['#146a77','#cdfaff'],bad:['#922e20','#ffb088']}
// Double-stroked footprints are legible both on wood and in the dark. All
// lengths are H projected through the actual camera, except the tiny seals.
function stamps(desk,canvas){
  const svg=document.createElementNS(svgNS,'svg')
  svg.id='hands-feedback'
  svg.setAttribute('aria-hidden','true')
  canvas.after(svg)
  const paths=[]
  let used=0,last=0
  function line(d,tone='warm',weight=2,opacity=1){
    if(!d||opacity<=0)return
    let item=paths[used]
    if(!item){
      const dark=document.createElementNS(svgNS,'path'),light=dark.cloneNode()
      svg.append(dark,light)
      paths.push(item={duo:[dark,light]})
    }
    const prev=item.d!==d,colors=item.tone!==tone,sizes=item.weight!==weight
    for(let i=0;i<2;i++){
      const p=item.duo[i]
      if(prev)p.setAttribute('d',d)
      if(colors)p.setAttribute('stroke',palette[tone][i])
      if(sizes)p.setAttribute('stroke-width',weight+(i?0:2.6))
      if(used>=last||item.opacity!==opacity)p.style.opacity=String((i?1:.84)*opacity)
    }
    item.d=d;item.tone=tone;item.weight=weight;item.opacity=opacity
    used++
  }
  const f=n=>Math.round(n*10)/10
  const xy=p=>f(p.x)+' '+f(p.y)
  const proj=(q,h=.035)=>desk.project(q,h)
  function finish(){
    for(let i=used;i<last;i++)for(const p of paths[i].duo)p.style.opacity='0'
    if(!used!==!last)svg.style.display=used?'block':'none'
    last=used;used=0
  }
  // Three individually curved strokes leave air around the centre.
  function arc(at,r,tone,h=.035,a=0,opacity=1,frontOnly=false){
    function v(t){return xy(proj({x:at.x+r*Math.cos(t),z:at.z+r*Math.sin(t)},h))}
    let path=''
    for(let i=0;i<(frontOnly?1:3);i++){
      const k=a+i*TAU/3
      path+='M'+v(k)
      for(let j=1;j<=10;j++)path+='L'+v(k+j*.163)
    }
    line(path,tone,2,opacity)
  }
  function corners(at,hx,hz,tone){
    const c=Math.cos(at.angle),s=Math.sin(at.angle)
    function p(x,z){return xy(proj({x:at.x+x*c-z*s,z:at.z+x*s+z*c}))}
    let path=''
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=(hx+.115)*i,z=(hz+.115)*j
      path+='M'+p(x-i*Math.min(.52,hx*.61),z)+'Q'+p(x,z)+' '+p(x,z-j*.12)+'L'+p(x,z-j*Math.min(.45,hz*.69))
    }
    line(path,tone,2.1)
  }
  function seal(at,kind){
    const {x,y}=proj(at,.11)
    if(kind==='ok')line('M'+f(x-4.5)+' '+f(y)+'l3 3 6 -7','ok',2.3)
    else if(kind==='short')line('M'+f(x-3.5)+' '+f(y)+'h7','bad',2.7)
    else line('M'+f(x)+' '+f(y)+'l.01 .01','warm',4)
  }
  function show(s,p,g,t){
    if(!p){arc(s.light,.43,'warm',.06,.32);return}
    const {id,pose:q}=p,tone=!p.valid?'bad':'ok'
    if(id==='cup'){
      const a=s.water.tilting?t*.003:.42
      arc(q,.425,'water',g.surface,a)
      if(!s.water.tilting){
        const pos=desk.camera.position
        const front=Math.atan2(-pos.z-g.base.z,pos.x-g.base.x)
        arc(g.base,1.77,tone,.04,front-.815,.8,true)
      }
    }else if(id==='cookie')arc(q,.53,tone,.05,.38)
    else if(id==='cap')arc(q,1.17,tone)
    else if(g.shape){
      const unstable=g.step&&(g.bank&& !p.bridge?.stable || id==='ruler'&&g.step!=='两端稳了')
      corners(q,...g.shape,unstable?'warm':tone)
      if(g.bank){
        seal(p.bridge.from,g.bank[0]);seal(p.bridge.to,g.bank[1])
      }
    }
  }
  function land(stamp,elapsed){
    const u=clamp(elapsed/440,0,1)
    if(u>=1||stamp.pending||stamp.conflict)return
    const r=stamp.id==='cup'?1.7:stamp.id==='cap'?1.05:stamp.id==='cookie'?.35:.57
    arc(stamp.point,r+.46*(1-(1-u)**3),'warm',.04,.5+u*.43,1-u*u)
  }
  function hover(pt,age){
    const pulse=clamp(age/180,0,1)
    if(!pulse)return
    const dx=pt.x>innerWidth-32?-1:1
    const at=(x,y)=>xy({x:pt.x+x*dx,y:pt.y+y})
    const path='M'+at(9,-10)+'l'+4*dx+' -6M'+at(15,-4)+'l'+6*dx+' -2'
    line(path,'warm',2.4,pulse)
  }
  return {finish,show,land,hover}
}

export function install({scene,desk,controls:hand,canvas}){
  const drawing=stamps(desk,canvas)
  const hint=caption(document.getElementById('hint'),desk)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const ghosts=Object.fromEntries(['pencil','eraser','ruler','cookie'].map(id=>[id,scene.getObjectByName(id+' preview')]))
  return (s,ui)=>{
    const a=hand.active,p=ui.preview,pt=hand.pointing,t=performance.now(),stamp=hand.stamp
    let message,side,anchor=pt,tilt=0
    if(a){
      if(a.crossed&&a.button===0&&(p||a.target==='lamp')){
        // In a live game an existing piece may be collected during a drag.
        // Never display a duplicate after its real owner has taken it.
        const ghost=ghosts[p?.id]
        if(p?.id==='cookie'&&p.giftIndex===-1&&ghost)ghost.visible=false
        else{
          drawing.show(s,p,hand.guide,t)
          // A small lift and settle on the already elevated ghost. The world
          // places it afresh each frame. Never animate an actual tool or hitbox.
          const rise=clamp((t-hand.grabbedAt)/210,0,1)
          if(ghost?.visible&&rise<1&&!reduced.matches)
            ghost.position.y+=.14*Math.sin(Math.PI*rise)*(1-rise)
        }
        message=previewHint(s,p,hand,t)
        side=p?.id==='cup'?'bottom':p?.id==='pencil'||p?.id==='ruler'?'tool':'top'
        if(side==='tool'){
          const q=p.pose
          const start=desk.project(q),end=desk.project({x:q.x+Math.cos(q.angle),z:q.z+Math.sin(q.angle)})
          const x=start.x-end.x,y=end.y-start.y
          tilt=x*y/(x*x+y*y||1)
        }
      }
    }else if(stamp&&stamp.pending&&(s.pending||s.water.rulerPending)&&t-stamp.at<2400){
      message=['wait','等桥上让出空位',cancel,'warn'];anchor=stamp
    }else if(stamp&&stamp.conflict&&t-stamp.at<1100&&Math.hypot(stamp.x-pt.x,stamp.y-pt.y)<30){
      message=stamp.conflict==='已被村民拿走'?['ok',stamp.conflict,'','good']:['stop',stamp.conflict,'已收回','bad'];anchor=stamp
    }else{
      if(stamp&&!reduced.matches)drawing.land(stamp,t-stamp.at)
      if(ui.hover&&inside(pt)&&s.night.review<0&&(!stamp||Math.hypot(stamp.x-pt.x,stamp.y-pt.y)>10)){
        const age=hand.hoverAge
        drawing.hover(pt,age)
        if(age>=380&&age<(hand.known(ui.hover)?1750:2900))message=hoverHint(s,ui,hand)
      }
    }
    drawing.finish()
    hint(message,anchor,side,tilt,s.people)
  }
}

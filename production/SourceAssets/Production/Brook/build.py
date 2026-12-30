"""Layer body and rim picking, wet ceramic, and continuous water over the byte-verified RC25."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Brook'
prev=base.parent/'Fork'
prior=builds/'神明的桌面-空碟-RC25.html'
fresh=builds/'神明的桌面-空碟-RC26.html'
h=lambda f:sha256(f.read_bytes()).hexdigest()
if not prior.exists():subprocess.run([sys.executable,'build.py'],cwd=prev,check=True)
assert h(prior)=='00ee5229ebdb51b138737001a56bfa4e97635647724d7660e9db65a570ef23c6'
src=prior.read_bytes().decode('utf8')
changes=[]
def swap(a,b):
    global src
    assert src.count(a)==1 and not src.count(b),a[:55]
    src=src.replace(a,b)
    changes.append((a,b))
swap('Af="RC25 ','Af="RC26 ')
swap('DeskboundGods-RC25-','DeskboundGods-RC26-')
def load(name):
    return (base/name).read_text('utf8').strip()


swap('pickUp(t,e){',load('handle.inc')+'\npickUp(t,e){')
swap('!["cookie","pencil","eraser","cap","paper","ruler","sun"].includes(t.target)', 't.lip||!["cookie","pencil","eraser","cap","paper","ruler","sun","cup"].includes(t.target)')
swap('target:s,surfaceHeight:r.y','target:s,lip:this.isLip(t,i,r),surfaceHeight:r.y')
swap('this.ui.hover=i.target,this.ui.hoverGift=i.giftIndex','this.overLip=this.isLip(e,t,i),this.ui.hover=i.target,this.ui.hoverGift=i.giftIndex')
swap('this.el.toggleAttribute("data-grab",D3(i.target)),this.el.toggleAttribute("data-touch",!!i.target&&!D3(i.target))','this.el.toggleAttribute("data-grab",D3(i.target)&&!this.overLip),this.el.toggleAttribute("data-touch",!!i.target&&(!D3(i.target)||this.overLip))')
swap('s={...o,angle:r};if(t==="ruler"', 's={...o,angle:r};if(t==="cup")s=this.steadyLip(e,s);if(t==="ruler"')
swap('if(!i?.valid){t.id=-2;return}', '''if(!i?.valid){
   if(t.target==="cup"){
     if(this.state().water.tilting)this.command({type:"tilt",on:false,at:i.pose})
     t.blocked=Tf()+1150
   }
   t.id=-2;return
 }''')
swap('let i=e.type==="keydown";this.state().water.tilting', 'let i=e.type==="keydown";if(i&&t.free){t.aiming=true;t.blocked=0;this.preview(t)}this.state().water.tilting')
swap('const rotate=controls.turns()', 'if(preview.id==="cup")return controls.cupWords(state,preview,line)\n  const rotate=controls.turns()')
hover=':i==="cup"?["pour",r,'
swap(src[src.index(hover):src.index(':i==="paper"&&!n.water.paperLeft',src.index(hover))], ':i==="cup"?t.overLip?["pour","杯沿","轻敲看涟漪"]:["pour",r,"点取或拖起 · 按住空格倒水"]')
swap('y>85&&r.hover(h,y-85)', 'y>85&&r.hover(h,y-85,l.hover==="cup"&&t.overLip?"lip":D3(l.hover)?"pick":"tap")')
swap(src[src.index('function y(M,w){let v=So(w/180'):src.index('return{finish:u,show:g,land:b,hover:y}')],'''function y(M,w,mode){
  const v=So(w/150,0,1)
  if(v<=0)return
  const path=(x,y)=>c({x:M.x+x,y:M.y+y})
  if(mode==="lip"){
    s("M"+path(-18,1)+"q5 7 12 7M"+path(7,8)+"q9 -1 12 -8","water",2.25,v)
    return
  }
  if(mode==="pick"){
    const r=16
    s("M"+path(-r+4,-9)+"q-8 9 0 18M"+path(r-4,-9)+"q8 9 0 18","warm",2.35,v)
    return
  }
  const d=M.x>innerWidth-32?-1:1
  s("M"+path(9*d,-10)+"l"+4*d+" -6M"+path(15*d,-4)+"l"+6*d+" -2","warm",2.4,v)
}''')
swap("瓶盖和纸巾可以先点拿起，再点放下。右键或 Esc 取消","瓶盖、纸巾和杯身可点取再点放下。右键或 Esc 取消")
swap("拿起水杯，按住倾倒，松开扶正。指针指向落水处","端起杯子后，按住倒水，松开扶正。轻点杯沿看涟漪")
swap('function UI(n,e){let t=new ie',load('glaze.inc')+'\nfunction UI(n,e){let t=new ie')
swap('v.add(r,h.mesh,p,m,b,M)', 'v.add(r,h.mesh,p,m,b,M,glazeCup(e))')
swap('live:()=>XM(),','''live:()=>XM(),pourView:()=>{
 const g=n.getObjectByName("falling water"),a=n.getObjectByName("cup inlay"),p=n.getObjectByName("cup · lip")
 const count=g.visible?g.geometry.drawRange.count:0
 const vertices=g.geometry.attributes.position
 const ring=k=>{let x=0,y=0,z=0;for(let i=k;i<k+12;i++){x+=vertices.getX(i);y+=vertices.getY(i);z+=vertices.getZ(i)}
 return [x/12,y/12,-z/12]}
 const spans=Array.from({length:count/432},(_,j)=>[ring(j*84),ring(j*84+72)])
 return {segments:count/432,spans,ends:count?[ring(0),ring(count/432*84-12)]:[],beads:n.children.filter(t=>t.name==="airborne water"&&t.visible).length,
    lip:p?.visible,glaze:a?.visible&&a.parent.visible&&a.material.visible&&a.geometry.attributes.position.count,pr01:!!n.getObjectByName("PR01 · in play")}
},''')
swap(src[src.index('function uw(n,e){'):src.index('function OI(n,e){')],load('cascade.inc')+'\n')
back=src
for a,b in changes[::-1]:back=back.replace(b,a)
assert back.encode()==prior.read_bytes() and len(src.encode())<8388608
run.mkdir(exist_ok=True,parents=True)
fresh.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC26',sha256=h(fresh),bytes=fresh.stat().st_size,source=h(prior),recipe=h(base/'build.py'),story={f:h(base/f) for f in ('handle.inc','cascade.inc','glaze.inc')},changes=changes)
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(fresh))


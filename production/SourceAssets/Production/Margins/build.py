"""Layer an isolated tabletop close-ups over the byte-verified RC22."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Margins'
prev=base.parent/'Folio'
prior=builds/'神明的桌面-空碟-RC22.html'
fresh=builds/'神明的桌面-空碟-RC23.html'
h=lambda f:sha256(f.read_bytes()).hexdigest()
if not prior.exists():subprocess.run([sys.executable,'build.py'],cwd=prev,check=True)
assert h(prior)=='c151e18fd2d97880d84c701d8d83886eb1103c5255e8c59e1958977639480b97'
src=prior.read_bytes().decode('utf8')
changes=[]
def swap(a,b):
    global src
    assert src.count(a)==1 and not src.count(b),a[:55]
    src=src.replace(a,b)
    changes.append((a,b))
swap('Af="RC22 ','Af="RC23 ')
swap('DeskboundGods-RC22-','DeskboundGods-RC23-')
def load(name):
    return (base/name).read_text('utf8').strip()
swap('</head>', '<style>'+load('walk.css')+'</style></head>')
swap('<div class="shade"></div>', '<div class="shade"></div>'+load('walk.html'))
swap('function Av(n,e,t,i){',load('magic.inc')+'\n'+load('visit.inc')+'\nfunction Av(n,e,t,i){')
swap('A=Cw(Nt,()=>qe,w,()=>g);Il=', 'A=Cw(Nt,()=>qe,w,()=>g);bindTableVisits(Nt,w,fr,_);Il=')
swap('Nt.update(qe,I,w.frozen||_.filming())', 'Nt.visit?.update(I),Nt.update(qe,I,w.frozen||_.filming()||!!Nt.visit?.state.travel)')
swap('T(qe,yn),bx(qe,yn.time)', 'T(qe,yn),Nt.visit?.ui(),bx(qe,yn.time)')
swap('this.ui.hover=i.target,this.ui.hoverGift=i.giftIndex', 'this.view.visit?.hover(!i.target&&Sf(e,t)?this.view.visit.hit(e,t):null),this.ui.hover=i.target,this.ui.hoverGift=i.giftIndex')
swap('this.active={target:s,surfaceHeight:r.y', 'this.active={spot:!s&&e.button===0?this.view.visit?.hit(t,i)?.id:null,target:s,surfaceHeight:r.y')
swap('else if(r===null){let o=this.lastBlank;', 'else if(r===null&&t.spot!=null&&this.view.visit?.hit(t.cx,t.cy)?.id===t.spot){this.view.visit.move(t.spot)}else if(r===null){let o=this.lastBlank;')
swap('_.escape()||w.escape()', 'Nt.visit?.back()||_.escape()||w.escape()')
for marker in ['stop(){this.lensMoving=false;', 'spin(e,t){this.arrival=null,','reset(e=!1){this.lensMoving=false;','toggle(e,t=!1){this.lensMoving=false;', 'pan(e,t,i,r){if(this.framed&&this.pitch<14)', 'wheel(direction,x,y){']:
    swap(marker,marker.replace('{','{this.visit?.release();',1))
swap('bookmark(){return{frame:this.frame(),target:', 'bookmark(){return{peek:this.visit?.save()??null,frame:this.frame(),target:')
swap('this.arrival=e.follow?e.arrival:null,e.home&&this.reset(!0)', 'this.arrival=e.follow?e.arrival:null,e.home&&this.reset(!0),this.visit?.restore(e.peek)')
swap(src[src.index('function ZA(n){'):src.index('function JA(n){')],load('friends.inc'))
swap(src[src.index('function bv(n,e,t){'):src.index('function wA(n){')],'/* Mouse meshes share the close-up clay profile. */')
back=src
for a,b in changes[::-1]:back=back.replace(b,a)
assert back.encode()==prior.read_bytes() and len(src.encode())<8388608
run.mkdir(exist_ok=True,parents=True)
fresh.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC23',sha256=h(fresh),bytes=fresh.stat().st_size,source=h(prior),recipe=h(base/'build.py'),walk={f:h(base/f) for f in ('walk.css','walk.html','visit.inc','friends.inc','magic.inc')},changes=changes)
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(fresh))


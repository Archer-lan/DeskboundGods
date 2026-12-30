"""Layer an isolated camera revision over the byte-verified RC20c."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Loupe'
prev=base.parent/'Rim'
prior=builds/'神明的桌面-空碟-RC20c.html'
fresh=builds/'神明的桌面-空碟-RC21.html'
h=lambda f:sha256(f.read_bytes()).hexdigest()
if not prior.exists():subprocess.run([sys.executable,'build.py'],cwd=prev,check=True)
assert h(prior)=='d2811f6da5ee251ade895aabf2fcc6394b4328b297a0681add812c20dcd17dd3'
src=prior.read_bytes().decode('utf8')
changes=[]
def swap(a,b):
    global src
    assert src.count(a)==1 and not src.count(b),a[:55]
    src=src.replace(a,b)
    changes.append((a,b))
swap('Af="RC20c ','Af="RC21 ')
swap('DeskboundGods-RC20c-','DeskboundGods-RC21-')
swap('W=()=>n.framed&&!n.follow','registerFit=(n.surveyFit=F),W=()=>n.framed&&!n.lensDetail&&!n.follow')
swap('settle(e){this.take(e),this.framed=!0}', 'settle(e){this.lensDetail=false;this.take(e);this.framed=true}')
swap('take(e){this.focus=', 'take(e){this.lensMoving=false;this.focus=')
swap('toggle(e,t=!1){if(this.framed=', 'toggle(e,t=!1){this.lensMoving=false;if(this.framed=')
swap('reset(e=!1){if(this.framed=', 'reset(e=!1){this.lensMoving=false;if(this.framed=')
swap('framed:this.framed,seated:this.seated','framed:this.framed,lensDetail:!!this.lensDetail,lensMoving:!!this.lensMoving,seated:this.seated')
swap('this.framed=e.framed,this.follow=e.follow','this.framed=e.framed,this.lensDetail=e.lensDetail===true,this.lensMoving=e.lensMoving===true,this.follow=e.follow')
swap('holdObject(){this.atTable()||this.stop()}stop(){','stop(){this.lensMoving=false;')
swap(src[src.index('wheel(e,t,i){if(this.zoom>=52.5'):src.index('sync(){let e=ym(this.yaw)')],(base/'lens.inc').read_text('utf8'))
swap('let o=1-Math.exp(-t*(this.follow?7:11));this.focus.x+=','let o=this.zoomStep(t,1-Math.exp(-t*(this.follow?7:11)));this.focus.x+=')
swap('this.wheelRest+=r/(i===2?1:i===1?3:a);let c=', 'const lines=r/(i===2?1:i===1?3:a);if(!t){this.wheelRest=0;this.view.wheel(o*Math.min(36,Math.abs(lines)),e.clientX,e.clientY);return}this.wheelRest+=lines;let c=')
swap('if(!t){this.view.wheel(o*c,e.clientX,e.clientY);return}let l=o*c*s;', 'let l=o*c*s;/* held prop: whole steps only */')
# Maintain a horizontal footprint in windows narrower than square. Only
# the lens range changes. The authored angles and screen layout are intact.
swap('Ee.clamp(55.5/this.camera.aspect,32,55.5)','Ee.clamp(55.5/this.camera.aspect,32,155)')
swap('Math.min(95,Math.max(54.8,','Math.min(280,Math.max(54.8,')
swap('a.frame.zoom>0&&a.frame.zoom<100&&','a.frame.zoom>0&&a.frame.zoom<281&&')
swap('this.camera.near!==r&&(this.camera.near=r,this.camera.updateProjectionMatrix()),this.camera.position.set(', 'let farClip=Math.max(120,this.zoom+36);if(this.camera.near!==r||this.camera.far!==farClip){this.camera.near=r;this.camera.far=farClip;this.camera.updateProjectionMatrix()}this.camera.position.set(')
back=src
for a,b in changes[::-1]:back=back.replace(b,a)
assert back.encode()==prior.read_bytes() and len(src.encode())<8388608
run.mkdir(exist_ok=True,parents=True)
fresh.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC21',sha256=h(fresh),bytes=fresh.stat().st_size,source=h(prior),recipe=h(base/'build.py'),lens=h(base/'lens.inc'),changes=changes)
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(fresh))


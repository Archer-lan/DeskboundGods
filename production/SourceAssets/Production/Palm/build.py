"""Layer click placement and a returning request shot over the byte-verified RC23."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Palm'
prev=base.parent/'Margins'
prior=builds/'神明的桌面-空碟-RC23.html'
fresh=builds/'神明的桌面-空碟-RC24.html'
h=lambda f:sha256(f.read_bytes()).hexdigest()
if not prior.exists():subprocess.run([sys.executable,'build.py'],cwd=prev,check=True)
assert h(prior)=='1e7f3ed091fc8b1224de1f518c74de695e901070bdfa38f7c3501df85a6fd442'
src=prior.read_bytes().decode('utf8')
changes=[]
def swap(a,b):
    global src
    assert src.count(a)==1 and not src.count(b),a[:55]
    src=src.replace(a,b)
    changes.append((a,b))
swap('Af="RC23 ','Af="RC24 ')
swap('DeskboundGods-RC23-','DeskboundGods-RC24-')
def load(name):
    return (base/name).read_text('utf8').strip()
# Only the first unsolved request from the voluntary attention button
# gets an automatic return. Deliberate inspection from the journal stays put.
swap('eo("snap").click()):s(Y))','eo("snap").click()):s(Y,true))')
swap('function P(I){if(e.active||o()||!I||',load('listen.inc')+'\nfunction P(I,invited=false){if(e.active||o()||!I||')
swap('y&&(g=n.frame(),b=0,n.interrupt(!1),w()?p="look":','y&&(g=n.frame(),b=0,n.interrupt(!1),invited&&I==="wish"&&X.prayer===1&&X.tick===X.replay?p="listen":w()?p="look":')
swap('if(p==="look"){if(d){let Q=', 'if(p==="listen"){listenToChild(I,X,Z);return}if(p==="look"){if(d){let Q=')
swap('p==="intro"||p==="look"?(N()', 'p==="intro"||p==="look"||p==="listen"?(N()')
swap('n.flight=()=>["intro","look","back"]','n.flight=()=>p==="listen"?{mode:"back",origin:n.frame(),dest:null,ride:false,age:0,timeAtStart:L}:["intro","look","back"]')
swap('p==="intro"||p==="back")&&n.reset','p==="intro"||p==="back"||p==="listen")&&n.reset')
swap('Me&&H(Me[1],q,"prayer"+Q.prayer)','Me&&H(Z==="listen"&&Q.prayer===1?"「要是有一口能分给大家就好了。」":Me[1],q,"prayer"+Q.prayer)')
swap('a=t-n.replay*Sn,c=n.replay>=0&&n.replay>=n.runtime.lastPrayer&&a>=0&&a<=5?a:-1,u=s&&n.replay*Sn>=9.15&&c>=0?Math.min(11.3,5+c*1.37):t',
     '''arrival=n.people.child,returning=s&&n.replay*Sn>=9.15&&n.tick-n.replay<119,
     delay=returning?Math.max(0,arrival.since-n.replay)*Sn:0,
     a=t-n.replay*Sn-delay,c=n.replay>=0&&n.replay>=n.runtime.lastPrayer&&a>=0&&a<=5&&(!returning||arrival.motion==="dish")?a:-1,
     u=s&&n.replay*Sn>=9.15&&c>=0?Math.min(11.3,5+c*Math.max(1.37,6.15/Math.max(1.3,5.85-delay))):t''')
# Two-click placement uses the original preview and final release, including
# rotation, flood, placement, gift identity and bridge checks.
swap('get frozen(){return this.active?.button===0}',load('carry.inc')+'\nget frozen(){return this.active?.button===0}')
swap('down=e=>{if(this.isPaused()||this.active||','down=e=>{if(this.isPaused()||this.putDown(e)||this.active||')
swap('if(!t){this.hover(i,r);return}if(e.pointerId!==t.id)return;', 'if(!t){this.hover(i,r);return}if(this.glide(t,e)||e.pointerId!==t.id)return;')
swap('let i=this.ui.preview,r=t.target;if(t.crossed&&i&&xa(i.id))','''let i=this.ui.preview,r=t.target;
 if(this.pickUp(t,e))return
 if(t.free){
   if(this.nearStart(t)||i?.giftIndex===-1){this.cancel();return}
   if(!i?.valid){t.id=-2;return}
 }
 if(t.crossed&&i&&xa(i.id))''')
swap('()=>{this.active||this.hover(-1,-1)}','()=>{if(this.active?.id===-2)this.cancel();this.active||this.hover(-1,-1)}')
swap('interrupt=e=>{this.active?.id===e.pointerId&&','interrupt=e=>{if(e.type==="pointercancel"&&this.active?.pointer===e.pointerId){this.cancel();return}this.active?.id===e.pointerId&&')
swap('function VC(n,e,t,i){',load('hints.inc')+'\nfunction heldHint(n,e,t,i){')
swap(r'e.hoverGift==null?"\u62D6\u51FA\u4E00\u5757":"\u62D6\u5230\u522B\u5904"', 'e.hoverGift==null?"拖出一块或点取":"拖动或点取"')
swap(r't.known(i)?"\u62D6\u52A8\u632A\u5F00":"\u6309\u4F4F\u62D6\u52A8"', 't.known(i)?"拖动挪开":"拖动或点取"')
swap('拖动发光的太阳纹可以放下一束光。','拖动或点取发光的太阳纹可以放下一束光。')
swap('<dt>空格</dt><dd>拿起水杯','<dt>点取物件</dt><dd>饼干、铅笔、橡皮、短尺、瓶盖和纸巾可以先点拿起，再点放下。右键或 Esc 取消</dd>\n<dt>空格</dt><dd>拿起水杯')

# The first frame should show a lifted biscuit, not a red landing mark
# occluded inside the tin. Draw with the resident Tripo preview at the ray.
swap('r.show(c,f,t.guide,d);let M=So(','''if(u.free&&t.nearStart(u)){
  if(f?.id==="cookie"&&f.giftIndex==null&&y?.visible){
    const lift=1.99,at=e.ground(u.cx,u.cy,lift)
    if(Math.abs(at.x)<22&&Math.abs(at.z)<17){
      nt(y,at,lift,-.19)
      y.children[0].visible=false
      y.material.emissive.setHex(4861200)
      y.material.opacity=.97
    }
  }
 }else r.show(c,f,t.guide,d);let M=So(''')
back=src
for a,b in changes[::-1]:back=back.replace(b,a)
assert back.encode()==prior.read_bytes() and len(src.encode())<8388608
run.mkdir(exist_ok=True,parents=True)
fresh.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC24',sha256=h(fresh),bytes=fresh.stat().st_size,source=h(prior),recipe=h(base/'build.py'),hand={f:h(base/f) for f in ('listen.inc','carry.inc','hints.inc')},changes=changes)
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(fresh))


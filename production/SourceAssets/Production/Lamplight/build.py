"""RC37. Sight the desk lamp before setting its beam, keeping the RC36 live drag."""
from pathlib import Path
from hashlib import sha256
import json,sys,subprocess,re
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Lamplight'
prev=out/'神明的桌面-空碟-RC36.html'
page=out/'神明的桌面-空碟-RC37.html'
def h(p):return sha256(p.read_bytes()).hexdigest()
if not prev.exists():subprocess.run([sys.executable,'build.py'],cwd=base.parent/'Prelude',check=True)
assert h(prev)=='028d184d3f48d776567c220b480e98654b4f1bc2b2cd251fd69a37966f1845ef'
original=prev.read_bytes().decode()
def assets(html):
    blocks=re.findall(r'<script [^>]*type="application/json">(.*?)</script>',html,re.S)
    assert [len(json.loads(b)) for b in blocks]==[6,5,37,15]
    return [sha256(b.encode()).hexdigest() for b in blocks]
lo=original.index('function Yo(')
hi=original.index('/*! Bundled license',lo)
# Only the application. Preserve line breaks and every library byte.
def compact(s):
    text=re.sub(r'^[ \t]+','',s,flags=re.M)
    text=re.sub(r'^//[^\n]*$',lambda m:m[0] if re.search(r'copyright|license|https?://|[\x60\\]|@|^//!',m[0],re.I) else '',text,flags=re.M)
    return re.sub(r'\\u(3002|FF0C|3001|FF1F|201C|201D|3000|2726)',lambda m:chr(int(m[1],16)),text)
src=original[:lo]+compact(original[lo:hi])+original[hi:]
before=src
edits=[]
parts={}
def load(file):
    parts[file]=h(base/file)
    return '\n'.join(l.strip() for l in (base/file).read_text('utf8').strip().splitlines() if not l.startswith('//'))
def sub(a,b):
 global src
 assert src.count(a)==1 and b not in src,a[:70]
 edits.append((a,b))
 src=src.replace(a,b)
sub('Af="RC36 ','Af="RC37 ')
sub('DeskboundGods-RC36-','DeskboundGods-RC37-')
sub('["light",r,"拖动灯头"]','["light",r,"轻点或拖动灯头"]')
sub('挪动物件、掰下饼干、转动灯罩','挪动物件、掰下饼干、转动灯罩。也能轻点灯罩，再点要照的地方')
sub('"ruler","sun","cup"].includes(t.target)','"ruler","sun","cup","lamp"].includes(t.target)')
sub('if(t==="lamp"){let r=this.view.ground(e.cx,e.cy)','if(t==="lamp"){if(e.free&&this.nearStart(e)){e.draft=null;return}let r=this.view.ground(e.cx,e.cy)')
sub(';(o.x!==i.light.x||o.z!==i.light.z)', ';if(e.free){e.draft=o;return}(o.x!==i.light.x||o.z!==i.light.z)')
sub('if(!i?.valid){\nif(t.target==="cup")','if(t.target==="lamp"&&t.draft)this.command({type:"aim",at:t.draft});else if(!i?.valid){\nif(t.target==="cup")')
sub('e?.target==="lamp"&&e.crossed&&this.command','e?.target==="lamp"&&!e.free&&e.crossed&&this.command')
sub('if(!e)return["light",n.on?"移动光圈":"灯头转向",Ku]','if(!e)return guideLight(n,t.active,i)')
sub('r.show(c,f,t.guide,d)','r.show(handLight(c,u),f,t.guide,d)')
sub('m=f?.id==="cookie"?"crumb":f?.id==="cup"','m=f?.id==="cookie"?"crumb":u.target==="lamp"||f?.id==="cup"')
sub('function s4({scene:n,desk:e,controls:t,canvas:i})',load('light.inc')+'\nfunction s4({scene:n,desk:e,controls:t,canvas:i})')
sub('let h=gw(n),d=q_(n,h.paint)','let lightRay=sunbeam(n),h=gw(n),d=q_(n,h.paint)')
sub('h.update(X,yn),d.update(qe,yn)','const aimed=handLight(X,w.active);lightRay(aimed,w,yn,B);h.update(aimed,yn),d.update(qe,yn)')
sub('coverageMask:{value:i},beam:', 'picking:daylightHand,coverageMask:{value:i},beam:')
sub('uniform sampler2D coverageMask;','uniform float picking;\nuniform sampler2D coverageMask;')
sub('outgoingLight+=diffuseColor.rgb*vec3(.79,.47,.095)*sunlight;','outgoingLight+=diffuseColor.rgb*vec3(.79,.47,.095)*sunlight;\n'+load('beam.glsl'))
back=src
for a,b in reversed(edits):back=back.replace(b,a)
assert back==before and assets(src)==assets(original)
size=len(src.encode())
print('bytes',size,'remaining',8388608-size)
assert size<8388608
run.mkdir(parents=True,exist_ok=True)
page.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC37',sha256=h(page),bytes=size,source=h(prev),recipe=h(base/'build.py'),parts=parts,edits=len(edits),compact=len(original.encode())-len(before.encode()),embedded=assets(src))
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(report['sha256'],report['bytes'])

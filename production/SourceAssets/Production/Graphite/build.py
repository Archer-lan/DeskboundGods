"""RC34. Keep RC33 gameplay, archives, and source art immutable."""
from pathlib import Path
from hashlib import sha256
import json,sys,subprocess,re
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Graphite'
prev=out/'神明的桌面-空碟-RC33.html'
page=out/'神明的桌面-空碟-RC34.html'
def h(p):return sha256(p.read_bytes()).hexdigest()
if not prev.exists():subprocess.run([sys.executable,'build.py'],cwd=base.parent/'Shortbread',check=True)
assert h(prev)=='f9e34c130a66970e4fcc0958e37ec8ce72d859d70a32150cbcb861867683f0e3'
src=prev.read_bytes().decode()
edits=[]
parts={}
def load(file):
 parts[file]=h(base/file)
 return (base/file).read_text('utf8').strip()
def sub(a,b):
 global src
 assert src.count(a)==1 and b not in src,a[:60]
 edits.append((a,b))
 src=src.replace(a,b)
sub('Af="RC33 ','Af="RC34 ')
sub('DeskboundGods-RC33-','DeskboundGods-RC34-')
sub('function s4({scene:n',load('ferrule.inc')+'\n'+load('landing.inc')+'\nfunction s4({scene:n')
sub('let r=WC(e,i),o=GC(', 'let graphite;let r=WC(e,i),o=GC(')
sub('animateWafer?.(c,l,t,e,d),r.finish()', 'animateWafer?.(c,l,t,e,d),(graphite??=buildPencil(n))(c,l,t,e,d),r.finish()')
sub('if(controls.nearStart(hand))return ["move","已拿起","移到别处再点一下"]','if(controls.nearStart(hand))return ["move","已拿起",preview.id==="pencil"?kC+"<i></i>轻点放下":"移到别处再点一下"]')
back=src
for a,b in reversed(edits):back=back.replace(b,a)
assert back.encode()==prev.read_bytes()
# Replace escaped Han characters in the existing game script, never in data
# elements or GLSL. Do not alter identifiers, syntax or delimiters. Verify inverse.
start=src.index('window.__artReady=')
end=src.index('</script>',start)
body=src[start:end]
esc=re.compile(r'(?<!\\)\\u([4-9][0-9a-fA-F]{3})')
positions=[]
def han(m):
 assert int(m[1],16)>=0x4e00
 positions.append((m.start()-5*len(positions),m[0]))
 return chr(int(m[1],16))
packed=esc.sub(han,body)
assert len(positions)==4309
undo=list(packed)
for j,k in positions:undo[j]=k
assert ''.join(undo)==body
src=src[:start]+packed+src[end:]
assert len(src.encode())<8388608,len(src.encode())
run.mkdir(parents=True,exist_ok=True)
page.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC34',sha256=h(page),bytes=page.stat().st_size,source=h(prev),recipe=h(base/'build.py'),parts=parts,edits=len(edits),utf8Savings=len(positions)*3)
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(page),page.stat().st_size)

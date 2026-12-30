"""RC38. Keep atlas labels inside small windows and reduce first-use paints."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys,re
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Cartography'
page=out/'神明的桌面-空碟-RC38.html'
prev=out/'神明的桌面-空碟-RC37.html'
def h(p):return sha256(p.read_bytes()).hexdigest()
if not prev.exists():subprocess.run([sys.executable,'build.py'],cwd=base.parent/'Lamplight',check=True)
assert h(prev)=='0430ba68577ae711be66163e958474d57860cd7ffec10f56fd4dc8b32264fbd8'
parts={}
def css(file):
    raw=file.read_text('utf8')
    return ''.join(k.strip() for k in re.sub(r'/\*.*?\*/','',raw,flags=re.S).splitlines())
old=css(base.parent/'Prelude/pins.css')
new=css(base/'pins.css')
parts['pins.css']=h(base/'pins.css')
assert old!=new and '<' not in new and 'url(' not in new
def chunks(html):
    rows=re.findall(r'<script [^>]*type="application/json">(.*?)</script>',html,re.S)
    assert [len(json.loads(b)) for b in rows]==[6,5,37,15]
    return [sha256(b.encode()).hexdigest() for b in rows]
original=prev.read_bytes().decode('utf8')
src=original
anchor="""el.style.setProperty('--tagX',Ee.clamp(0,36-left-w/2,vw-left-w/2-36)+'px')
el.classList.toggle('up',up)
})"""
part=base/'labels.inc'
parts[part.name]=h(part)
labels='\n'.join(line.strip() for line in part.read_text('utf8').splitlines() if not line.lstrip().startswith('//'))
toggle="pinned=!pinned"
restore="if(!pinned&&marks.contains(document.activeElement))keyPin.focus({preventScroll:true})"
replace=[(old,new),(anchor,labels),(toggle,toggle+'\n'+restore),('Af="RC37 ','Af="RC38 '),('DeskboundGods-RC37-','DeskboundGods-RC38-')]
for a,b in replace:
    assert src.count(a)==1 and b not in src
    src=src.replace(a,b)
back=src
for a,b in reversed(replace):back=back.replace(b,a)
assert back.encode()==prev.read_bytes() and chunks(src)==chunks(original)
assert len(src.encode())<8388608
run.mkdir(parents=True,exist_ok=True)
page.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC38',sha256=h(page),bytes=page.stat().st_size,source=h(prev),recipe=h(base/'build.py'),parts=parts,edits=len(replace),before=len(old.encode()),after=len(new.encode()),embedded=chunks(src))
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(report['sha256'],report['bytes'])
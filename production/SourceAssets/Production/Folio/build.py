"""Layer an isolated postcard reader over the byte-verified RC21."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Folio'
prev=base.parent/'Loupe'
prior=builds/'神明的桌面-空碟-RC21.html'
fresh=builds/'神明的桌面-空碟-RC22.html'
h=lambda f:sha256(f.read_bytes()).hexdigest()
if not prior.exists():subprocess.run([sys.executable,'build.py'],cwd=prev,check=True)
assert h(prior)=='8157a42382c29a93da645d2122c8e2acf9afc2963ebd6c5a2ba5e25b3162afae'
src=prior.read_bytes().decode('utf8')
changes=[]
def swap(a,b):
    global src
    assert src.count(a)==1 and not src.count(b),a[:55]
    src=src.replace(a,b)
    changes.append((a,b))
swap('Af="RC21 ','Af="RC22 ')
swap('DeskboundGods-RC21-','DeskboundGods-RC22-')
def load(name):
    return (base/name).read_text('utf8').strip()
swap('</head>', '<style>'+load('viewer.css')+'</style></head>')
swap('<button id="turnCard"', '''<button id="readCard" aria-haspopup="dialog" aria-controls="folio" title="放大查看"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15.5 15.5L22 22M7 10H13M10 7V13"/></svg>细看</button><button id="turnCard"''')
swap('x.href=l.toDataURL("image/png"),x.click()','window.saveFolioPNG(x,l)')
swap('w.href=o.toDataURL("image/png"),w.click()','window.saveFolioPNG(w,o)')
swap('w4(r,o,a,c)}catch', 'w4(r,o,a,c),o.setAttribute("aria-label",o.getAttribute("aria-label")+"。"+l)}catch')
swap('</body>',load('viewer.html')+'<script>'+load('viewer.js')+'</script></body>')
back=src
for a,b in changes[::-1]:back=back.replace(b,a)
assert back.encode()==prior.read_bytes() and len(src.encode())<8388608
run.mkdir(exist_ok=True,parents=True)
fresh.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC22',sha256=h(fresh),bytes=fresh.stat().st_size,source=h(prior),recipe=h(base/'build.py'),reader={f:h(base/f) for f in ('viewer.js','viewer.html','viewer.css')},changes=changes)
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(fresh))


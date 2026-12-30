"""Illustrate the paused village on the verified RC28."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Grove'
prev=base.parent/'Canopy'
prior=builds/'神明的桌面-空碟-RC28.html'
fresh=builds/'神明的桌面-空碟-RC29.html'
h=lambda f:sha256(f.read_bytes()).hexdigest()
if not prior.exists():subprocess.run([sys.executable,'build.py'],cwd=prev,check=True)
assert h(prior)=='eabe3ddf8a3fa22bde3dd5d639ed0a985c51d39a3e90eabe2f84699364c15c2a'
src=prior.read_bytes().decode('utf8')
changes=[]
def swap(a,b):
    global src
    assert src.count(a)==1 and not src.count(b),a[:55]
    src=src.replace(a,b)
    changes.append((a,b))
swap('Af="RC28 ','Af="RC29 ')
swap('DeskboundGods-RC28-','DeskboundGods-RC29-')
def load(name):
    return (base/name).read_text('utf8').strip()


swap('</head>','<style>'+load('portraits.css')+'</style></head>')
swap('    <svg viewBox="0 0 336 149" fill="none" class="cameo"','    <div class="cameo"><svg viewBox="0 0 336 149" fill="none"')
swap('    <h2 id="moment">','''    <div id="miniScene" aria-hidden="true"></div></div>
    <div class="entryText"><h2 id="moment">''')
swap('<div class="portraits" id="people" aria-label="选择村民"></div>', '''<div class="workText" role="status" aria-atomic="true"><span id="whereNow"></span><strong id="whoNow"></strong><span id="voiceNow"></span></div></div>
    <div class="portraits" id="people" aria-label="左右键查看村民，回车跟随"></div>''')
swap('<small>轻点头像，跟着小人走一走</small>', '<small class="portraitHint">移到头像上或按 ← → 看看，点击跟随</small>')
swap('function _4({desk:n,controls:e,',load('vignettes.inc')+'\nfunction _4({desk:n,controls:e,')
swap('let y=null;function M(I){!r()&&!e.active',load('portraits.inc')+'\nlet y=null;function M(I){!r()&&!e.active')
swap('forEach(Q=>Q.disabled=X.night.review>=0)}','forEach(Q=>Q.disabled=X.night.review>=0);refreshPeople(X)}')
back=src
for a,b in changes[::-1]:back=back.replace(b,a)
assert back.encode()==prior.read_bytes() and len(src.encode())<8388608
run.mkdir(exist_ok=True,parents=True)
fresh.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC29',sha256=h(fresh),bytes=fresh.stat().st_size,source=h(prior),recipe=h(base/'build.py'),story={f:h(base/f) for f in ('vignettes.inc','portraits.inc','portraits.css')},changes=changes)
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(fresh))


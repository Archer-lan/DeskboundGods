"""RC36. Prioritize the illustrated loader and mark the existing places on demand."""
from pathlib import Path
from hashlib import sha256
import json,sys,subprocess,re
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Prelude'
prev=out/'神明的桌面-空碟-RC35.html'
page=out/'神明的桌面-空碟-RC36.html'
def h(p):return sha256(p.read_bytes()).hexdigest()
if not prev.exists():subprocess.run([sys.executable,'build.py'],cwd=base.parent/'FirstBell',check=True)
assert h(prev)=='576e4aecf487fded899bebcd9fae8caab50fa3bf1bb3d868b40ee2e3cedd336b'
original=prev.read_bytes().decode()
def assets(html):
    blocks=re.findall(r'<script [^>]*type="application/json">(.*?)</script>',html,re.S)
    assert [len(json.loads(b)) for b in blocks]==[6,5,37,15]
    return [sha256(b.encode()).hexdigest() for b in blocks]
# Omit comment-only lines in the custom app (strictly outside templates).
# Keep the original line breaks, all licenses, library code and all game data.
lo=original.index('function Yo(')
hi=original.index('/*! Bundled license',lo)
lines=original[lo:hi].split('\n')
removed={}
in_tpl=False
for i,line in enumerate(lines):
 if not in_tpl and line.startswith('//') and not re.search(r'copyright|license|^//!|@|https?://|[\\\x60]',line,re.I):
    removed[i]=line
    lines[i]=''
 if line.count(chr(96))%2:in_tpl=not in_tpl
assert not in_tpl
compact='\n'.join(lines)
head=original[:original.index('<body>')]
trimmed=re.sub(r'/\*[^*]*\*/','',head)
trimmed=re.sub(r'^[ \t]+','',trimmed,flags=re.M)
src=trimmed+original[len(head):lo]+compact+original[hi:]
edits=[]
parts={}
def load(file):
 parts[file]=h(base/file)
 text=(base/file).read_text('utf8').strip()
 if file.endswith('.inc'):return '\n'.join(l.strip() for l in text.splitlines() if not l.startswith('//'))
 return ''.join(l.strip() for l in text.splitlines())
def sub(a,b):
 global src
 assert src.count(a)==1 and b not in src,a[:70]
 edits.append((a,b))
 src=src.replace(a,b)
sub('Af="RC35 ','Af="RC36 ')
sub('DeskboundGods-RC35-','DeskboundGods-RC36-')
sub('桌边七景 · 方向键换景','桌边八景 · 方向键换景')
sub('</head>', '<style>'+load('blue.css')+load('pins.css')+'</style></head>')
start=src.index('<div id="boot"')
end=src.index('<dialog id="note"')
body=src.index('<body>')+6
sub(src[body:end],'\n'+src[start:end].replace('id="boot"','id="boot" data-blue')+'<script>'+load('blue.inc')+'</script>'+src[body:start])
sub('id="cover" hidden','id="cover" hidden inert')
sub('const mini=b.querySelector','b.removeAttribute("data-blue");const mini=b.querySelector')
sub('b.dataset.step=n','b.removeAttribute("data-blue");b.dataset.step=n')
sub('delete window.firstBell','el("cover").inert=false;delete window.firstBell')
sub('L=!0,performance.mark("desk-presented")','L=!0,entry.part(6),performance.mark("desk-presented")')
sub('<div id="edgeTip"',load('pins.markup')+'<div id="edgeTip"')
sub('tour.onclick=()=>step(1)',load('pins.inc')+'\ntour.onclick=()=>step(1)')
sub('if(tour.hidden===idle)tour.hidden=!idle','if(tour.hidden===idle)tour.hidden=!idle\npins(idle)')
sub('function back(){\nif(!state.origin','function back(){\nif(!marks.hidden){togglePins();return true}\nif(!state.origin')
sub('hover(null)\ntour.hidden=true','hover(null)\ntour.hidden=true;pins(false)')
back=src
for a,b in reversed(edits):back=back.replace(b,a)
assert back.startswith(trimmed)
back=head+back[len(trimmed):]
restored=back[lo:lo+len(compact)].split('\n')
for i,k in removed.items():restored[i]=k
back=back[:lo]+'\n'.join(restored)+back[lo+len(compact):]
assert back.encode()==prev.read_bytes()
assert len(src.encode())<8388608,len(src.encode())
assert assets(src)==assets(original)
run.mkdir(parents=True,exist_ok=True)
page.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC36',sha256=h(page),bytes=page.stat().st_size,source=h(prev),recipe=h(base/'build.py'),parts=parts,edits=len(edits),comments=len(removed),embedded=assets(src))
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(report['sha256'],report['bytes'])


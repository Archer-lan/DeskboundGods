"""Rebuild RC20c from a verified RC20b and retarget the local QA harness."""
from pathlib import Path
from hashlib import sha256
import json,sys,subprocess
here=Path(__file__).resolve().parent
kit=here.parent/'Kindling'
root=here.parents[2]
builds=root/'Builds'
run=builds/'Production/Rim'
old=builds/'神明的桌面-空碟-RC20b.html'
game=builds/'神明的桌面-空碟-RC20c.html'
digest='b698660d9bad5f8d2314d8b2b4f06b713f2686b6694615af23de612ff751749d'
h=lambda path:sha256(path.read_bytes()).hexdigest()
if not old.exists():
    subprocess.run([sys.executable,'build.py'],cwd=kit,check=True)
assert h(old)==digest
if not (kit/'QA/village.mjs').is_file():subprocess.run([sys.executable,'prepare.py'],cwd=kit,check=True)
run.mkdir(parents=True,exist_ok=True)
d=old.read_bytes()
# Contact shading at half resolution samples odd pixels. A forward
# difference at the last column or row would read the centre twice.
changes=[
 (b'ivec2 xy=ivec2(2.*gl_FragCoord.xy);',b'ivec2 hi=textureSize(depthMap,0)-ivec2(1); ivec2 xy=min(ivec2(2.*gl_FragCoord.xy),hi);'),
 (b'vec3 n=normalize(cross(abs(a.z)',b'if(xy.x>=hi.x)b=a; if(xy.y>=hi.y)d=c; vec3 n=normalize(cross(abs(a.z)'),
 (b'Af="RC20b ',b'Af="RC20c '),
 (b'DeskboundGods-RC20b-',b'DeskboundGods-RC20c-')]
for a,b in changes:
    assert d.count(a)==1 and b not in d
    d=d.replace(a,b)
reverse=d
for a,b in changes[::-1]:reverse=reverse.replace(b,a)
assert reverse==old.read_bytes() and len(d)<8*1024*1024
game.write_bytes(d)
(run/'game.html').write_bytes(d)
report=dict(id='RC20c',source=digest,sha256=h(game),bytes=len(d),script=h(Path(__file__)),inverseChecked=True,changes=[[a.decode(),b.decode()] for a,b in changes])
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(report['sha256'])
files=['web.py','QA/embedded.mjs','QA/queue.mjs','QA/village.mjs','edge.mjs','stages.mjs','pixels.mjs','open.mjs','handoff.mjs','desktop.py','native.mjs','Mozilla/firefox.mjs','Mozilla/test.mjs','Mozilla/page.mjs','Mozilla/orbit.mjs','QA/radeon.mjs','QA/adapters.py','observer.js','drive.mjs','playthrough.mjs','metrics.mjs','probe.mjs','focus.mjs','pour.mjs','endcap.mjs','reel.mjs','mix-audit.mjs']
for name in files:
    s=(kit/name).read_text('utf8').replace('RC20b','RC20c').replace('Kindling','Rim').replace(digest,h(game))
    if name in ['edge.mjs','stages.mjs']:
        s=s.replace("['Sunrise','Rim','Rim','Sunrise']","['Kindling','Rim','Rim','Kindling','Rim','Rim','Rim','Rim']")
    if name=='pixels.mjs':
        s=s.replace('../Sunrise/game.html','../Kindling/game.html').replace('a50c5aaf6cbe6dc7cb69fa2f9c83a306c9a478c5f762a5ce6e6a9dc6af4eaf60',digest)
        s=s.replace('let max=0,changed=0,sum=0,over2=0','let max=0,changed=0,sum=0,over2=0,interiorMax=0,interiorCount=0')
        s=s.replace('changed+=+(d>0);','const w=a.length===1664*936*4?1664:1280; if(i/4%w<w-6&&i/4>=6*w){interiorMax=Math.max(d,interiorMax);interiorCount+=+(d>2)} changed+=+(d>0);')
        s=s.replace('return {max,mean:sum','return {max,interiorMax,interiorCount,mean:sum')
    dst=here/name
    dst.parent.mkdir(exist_ok=True,parents=True)
    dst.write_bytes(s.encode('utf8'))


"""Extend the RC20 source archive with isolated recipe, checks and browser harness. Never package browser binaries."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
from tempfile import TemporaryDirectory
import sys,json,subprocess
here=Path(__file__).resolve().parent
root=here.parents[2]
out=root/'Builds'
dest=out/'Production/Kindling'
read=lambda p:json.loads(p.read_text('utf8'))
sha=lambda p:sha256(p.read_bytes()).hexdigest()
game=out/'神明的桌面-空碟-RC20b.html'
base=out/'神明的桌面-空碟-RC20.html'
files=read(dest/'build.json')['files']
for key,h in files.items():assert sha(root/key)==h,key
origin=read(here.parent/'Compass/asset-origin.json')
assert len(origin['tripo'])==47 and len(origin['sound'])==15
assert all(q['runtimeSHA256']==files[q['runtime']] for q in origin['tripo'].values())
assert all(q['sha256']==files[k] for k,q in origin['sound'].items())
template=out/'空碟源码-RC20.zip'
assert sha(template)=='78b34bf01a6dd89b6a29424cde18aef4b3251a1e0b4ef46f011ffc2e0bc58232'
extra=[base,out/'Production/Sunrise/game.html']
extra.extend(here/name for name in [
 'build.py','prepare.py','wire.mjs','clay.inc','pixels.mjs','repeat.mjs','edge.mjs','return.mjs','desktop.py','stages.mjs','native.mjs','QA/radeon.mjs','QA/adapters.py',
 'reel.mjs','mix-audit.mjs','open.mjs','handoff.mjs','profile.js','flight.mjs','review.html','page.mjs','proof.py','README.md','source.py'])
filename=out/'空碟源码-RC20b.zip'
with ZipFile(template) as z, ZipFile(filename,'w',compression=ZIP_DEFLATED,compresslevel=7) as w:
    assert z.testzip() is None
    for key in z.namelist():
        if key!='README.md':w.writestr(key,z.read(key))
    for f in extra:w.write(f,f.relative_to(root).as_posix())
    w.write(here/'README.md','README.md')
with ZipFile(filename) as z, TemporaryDirectory(dir=root/'Game/Prayer/test-output',prefix='kindling-') as temp:
    names=z.namelist()
    assert len(names)==len(set(names)) and z.testzip() is None
    assert not any(k.endswith(('.exe','.dll','.dat','.wav')) or 'test-output' in k or 'generated-' in k for k in names)
    z.extractall(temp)
    rebuilt=Path(temp)
    folder=rebuilt/here.relative_to(root)
    for s in [['build.py'],['prepare.py'],['web.py','--pack']]:
        subprocess.run([sys.executable,*s],cwd=folder,check=True)
    assert sha(game)==sha(rebuilt/game.relative_to(root))
    assert sha(out/'DeskboundGods-RC20b-Web.zip')==sha(rebuilt/'Builds/DeskboundGods-RC20b-Web.zip')
    for name in ['probe.mjs','QA/village.mjs','Mozilla/test.mjs','focus.mjs','drive.mjs','web.py']:
        assert sha(here/name)==sha(folder/name)
record=dict(name=filename.name,sha256=sha(filename),bytes=filename.stat().st_size,files=len(names),rebuilt=sha(game),tripo=47,sound=15)
print(record)
(dest/'source.json').write_text(json.dumps(record,ensure_ascii=False,indent=2),'utf8')


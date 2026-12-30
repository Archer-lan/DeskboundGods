"""Verify the source archive by actually reconstructing RC22 and RC23."""
from foundation import *
from tempfile import TemporaryDirectory
import subprocess
oldzip=builds/'空碟源码-RC22.zip'
assert h(oldzip)=='d22b53d20718ab9d44e34fbdfd5cb19bb9f63cf34020e9fb059cf7339151e01c'
dest=builds/'空碟源码-RC23.zip'
with ZipFile(oldzip) as r, ZipFile(dest,'w',compression=ZIP_DEFLATED,compresslevel=7) as z:
    assert r.testzip() is None
    for key in r.namelist():
        if key!='README.md':z.writestr(key,r.read(key))
    for file in ['build.py','prepare.py','walk.css','walk.html','friends.inc','magic.inc','visit.inc','tour.mjs','preview.mjs','proof.py','source.py','review.html','README.md']:
        z.write(base/file,(base/file).relative_to(root).as_posix())
    z.write(base/'README.md','README.md')
with ZipFile(dest) as z, TemporaryDirectory(dir=root/'Game/Prayer/test-output',prefix='margins-') as d:
    assert z.testzip() is None
    names=z.namelist()
    assert len(names)==len(set(names)) and not any('generated-' in k or 'test-output' in k or k.endswith(('.dll','.exe','.dat','.wav')) for k in names)
    z.extractall(d)
    here=Path(d)/base.relative_to(root)
    for task in [['build.py'],['prepare.py'],['web.py','--pack']]:
        subprocess.run([sys.executable,*task],cwd=here,check=True)
    for f in [game,builds/'DeskboundGods-RC23-Web.zip',base/'foundation.py',base/'Mozilla/test.mjs',base/'page.mjs',base/'reel.mjs',base/'Mozilla/orbit.mjs',base/'Mozilla/route.mjs',base/'QA/village.mjs',base/'native.mjs',base/'return.mjs',base/'host.mjs',base/'mix.inc']:
        assert h(f)==h(Path(d)/f.relative_to(root)),f
write('source',dict(rebuilt=h(game),name=dest.name,sha256=h(dest),bytes=dest.stat().st_size,files=len(names),web=h(builds/'DeskboundGods-RC23-Web.zip')))
print('Rebuilt HTML & Web',h(dest))


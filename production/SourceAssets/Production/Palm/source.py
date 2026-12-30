"""Verify the source archive by actually reconstructing RC23 and RC24."""
from foundation import *
from tempfile import TemporaryDirectory
import subprocess
oldzip=builds/'空碟源码-RC23.zip'
assert h(oldzip)=='209ff3137bc76d68b1f71a058dd92342d5909f2ee9126d1c3f4ba59e8a29a498'
dest=builds/'空碟源码-RC24.zip'
with ZipFile(oldzip) as r, ZipFile(dest,'w',compression=ZIP_DEFLATED,compresslevel=7) as z:
    assert r.testzip() is None
    for key in r.namelist():
        if key!='README.md':z.writestr(key,r.read(key))
    for file in ['build.py','prepare.py','carry.inc','listen.inc','hints.inc','first.mjs','proof.py','source.py','review.html','README.md']:
        z.write(base/file,(base/file).relative_to(root).as_posix())
    z.write(base/'README.md','README.md')
with ZipFile(dest) as z, TemporaryDirectory(dir=root/'Game/Prayer/test-output',prefix='palm-') as d:
    assert z.testzip() is None
    names=z.namelist()
    assert len(names)==len(set(names)) and not any('generated-' in k or 'test-output' in k or k.endswith(('.dll','.exe','.dat','.wav')) for k in names)
    z.extractall(d)
    here=Path(d)/base.relative_to(root)
    for task in [['build.py'],['prepare.py'],['web.py','--pack']]:
        subprocess.run([sys.executable,*task],cwd=here,check=True)
    for f in [game,builds/'DeskboundGods-RC24-Web.zip',base/'foundation.py',base/'Mozilla/test.mjs',base/'page.mjs',base/'reel.mjs',base/'Mozilla/orbit.mjs',base/'Mozilla/route.mjs',base/'QA/village.mjs',base/'native.mjs',base/'return.mjs',base/'first.mjs',base/'tour.mjs',base/'host.mjs',base/'mix.inc']:
        assert h(f)==h(Path(d)/f.relative_to(root)),f
write('source',dict(rebuilt=h(game),name=dest.name,sha256=h(dest),bytes=dest.stat().st_size,files=len(names),web=h(builds/'DeskboundGods-RC24-Web.zip')))
print('Rebuilt HTML & Web',h(dest))


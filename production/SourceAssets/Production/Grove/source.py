"""Verify the source archive by actually reconstructing RC28 and RC29."""
from foundation import *
from tempfile import TemporaryDirectory
import subprocess
oldzip=builds/'空碟源码-RC28.zip'
assert h(oldzip)=='1391f10ce6c700ee08e6bc66821b4f1b67a1a5b557f602fd7dfd40c1ad4e0ae9'
dest=builds/'空碟源码-RC29.zip'
with ZipFile(oldzip) as r, ZipFile(dest,'w',compression=ZIP_DEFLATED,compresslevel=7) as z:
    assert r.testzip() is None
    for key in r.namelist():
        if key!='README.md':z.writestr(key,r.read(key))
    for file in ['build.py','prepare.py','vignettes.inc','portraits.inc','portraits.css','portraits.mjs','beat.mjs','chain.mjs','meter.inc','meter.mjs','proof.py','source.py','review.html','README.md']:
        z.write(base/file,(base/file).relative_to(root).as_posix())
    z.write(base/'README.md','README.md')
with ZipFile(dest) as z, TemporaryDirectory(dir=root/'Game/Prayer/test-output',prefix='fork-') as d:
    assert z.testzip() is None
    names=z.namelist()
    assert len(names)==len(set(names)) and not any('generated-' in k or 'test-output' in k or k.endswith(('.dll','.exe','.dat','.wav')) for k in names)
    z.extractall(d)
    here=Path(d)/base.relative_to(root)
    for task in [['build.py'],['prepare.py'],['web.py','--pack']]:
        subprocess.run([sys.executable,*task],cwd=here,check=True)
    subprocess.run(['node','meter.mjs','--build'],cwd=here,check=True)
    for f in [game,builds/'空碟性能复测-RC29.html',builds/'DeskboundGods-RC29-Web.zip',base/'foundation.py',base/'Mozilla/test.mjs',base/'page.mjs',base/'reel.mjs',base/'Mozilla/orbit.mjs',base/'Mozilla/route.mjs',base/'QA/village.mjs',base/'native.mjs',base/'return.mjs',base/'first.mjs',base/'tour.mjs',base/'pour.mjs',base/'trail.mjs',base/'causes.mjs',base/'host.mjs',base/'tracking.mjs',base/'scout.mjs',base/'footsteps.mjs',base/'follow-time.mjs',base/'mix.inc',base/'history.mjs',base/'book-time.mjs']:
        assert h(f)==h(Path(d)/f.relative_to(root)),f
write('source',dict(rebuilt=h(game),name=dest.name,sha256=h(dest),bytes=dest.stat().st_size,files=len(names),web=h(builds/'DeskboundGods-RC29-Web.zip')))
print('Rebuilt HTML & Web',h(dest))


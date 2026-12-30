"""Rebuild the exact single HTML and the two-entry Web ZIP in an empty tree."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
from tempfile import TemporaryDirectory
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Cradle'
h=lambda p:sha256(p.read_bytes()).hexdigest()
archive=out/'空碟源码-RC30.zip'
assert h(archive)=='2f591bf66cee316034a6b92b16f7de09e9d28db6e77995ba70374c543d8e281e'
file=out/'空碟源码-RC31.zip'
parts=['build.py','halo.inc','latency.mjs','scale.mjs','wax.py','honey.inc','kind.inc','touch.inc','suite.py','fingers.mjs','input.mjs','hello.mjs','master.py','review.html','gallery.mjs','source.py','proof.py','README.md']
with ZipFile(archive) as prior, ZipFile(file,'w',ZIP_DEFLATED,compresslevel=7) as z:
    assert prior.testzip() is None
    for k in prior.namelist():
        if k!='README.md':z.writestr(k,prior.read(k))
    for name in parts:z.write(base/name,(base/name).relative_to(root).as_posix())
    z.write(base/'README.md','README.md')
# Reuse the installed Game dependencies while rebuilding from extracted sources.
scratch=root/'Game/Prayer/test-output'
scratch.mkdir(parents=True,exist_ok=True)
with TemporaryDirectory(dir=scratch,prefix='rebuild-') as tmp,ZipFile(file) as z:
    d=Path(tmp)
    assert z.testzip() is None and len(set(z.namelist()))==len(z.namelist())
    assert all((d/k).resolve().is_relative_to(d) and 'test-output' not in k for k in z.namelist())
    z.extractall(d)
    folder=d/base.relative_to(root)
    for task in [['build.py'],['suite.py'],['web.py','--pack']]:
        subprocess.run([sys.executable,*task],cwd=folder,check=True)
    subprocess.run(['node','meter.mjs','--build'],cwd=folder,check=True)
    for path in [out/'空碟性能复测-RC31.html',base/'meter.mjs',base/'meter.inc',out/'神明的桌面-空碟-RC31.html',out/'DeskboundGods-RC31-Web.zip',base/'web.py',base/'QA/village.mjs',base/'Mozilla/test.mjs',base/'Mozilla/route.mjs',base/'first.mjs',base/'history.mjs',base/'tour.mjs',base/'Mozilla/orbit.mjs',base/'lens.mjs',base/'mix.inc',base/'recover.mjs']:
        assert h(path)==h(d/path.relative_to(root)),path
    result={'archive':file.name,'sha256':h(file),'bytes':file.stat().st_size,'count':len(z.namelist()),'rebuilt':h(out/'神明的桌面-空碟-RC31.html'),'web':h(out/'DeskboundGods-RC31-Web.zip')}
(run/'source.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
print('Rebuilt',result['rebuilt'])


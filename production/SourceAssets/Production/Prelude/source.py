"""Rebuild the exact single HTML and the two-entry Web ZIP in an empty tree."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
from tempfile import TemporaryDirectory
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Prelude'
h=lambda p:sha256(p.read_bytes()).hexdigest()
archive=out/'空碟源码-RC35.zip'
assert h(archive)=='27cd9e5f7fe80d32c119f68b0b377571f54c8298dc29c40246f8105b42ac5094'
file=out/'空碟源码-RC36.zip'
parts=['build.py','lineage.py','rhythm.mjs','blue.inc','blue.css','pins.inc','pins.css','pins.markup','pins.mjs','sweep.mjs','visits.inc','suite.py','review.html','gallery.mjs','source.py','proof.py','README.md']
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
    for path in [out/'空碟性能复测-RC36.html',base/'meter.mjs',base/'meter.inc',out/'神明的桌面-空碟-RC36.html',out/'DeskboundGods-RC36-Web.zip',base/'web.py',base/'QA/village.mjs',base/'Mozilla/test.mjs',base/'Mozilla/route.mjs',base/'first.mjs',base/'history.mjs',base/'tour.mjs',base/'tour-old.mjs',base/'crossing.mjs',base/'tide.mjs',base/'temper.mjs',base/'startup-bench.mjs',base/'arrival.mjs',base/'journey.mjs',base/'master.py',base/'freight.mjs',base/'arc.mjs',base/'slice.mjs',base/'reuse.mjs',base/'Mozilla/orbit.mjs',base/'lens.mjs',base/'mix.inc',base/'recover.mjs',base/'fingers.mjs',base/'input.mjs',base/'scale.mjs',base/'tracking.mjs',base/'portraits.mjs',base/'pour.mjs',base/'Mozilla/check.py']:
        assert h(path)==h(d/path.relative_to(root)),path
    result={'archive':file.name,'sha256':h(file),'bytes':file.stat().st_size,'count':len(z.namelist()),'rebuilt':h(out/'神明的桌面-空碟-RC36.html'),'web':h(out/'DeskboundGods-RC36-Web.zip')}
(run/'source.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
print('Rebuilt',result['rebuilt'])


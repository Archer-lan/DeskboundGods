"""Rebuild the single-player HTML and web payload from an independent RC54 source tree."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
from tempfile import TemporaryDirectory
import subprocess,sys,json
here=Path(__file__).resolve().parent
root=here.parents[2]
out=root/'Builds'
dest=out/'Production/Alcove'
h=lambda p:sha256(p.read_bytes()).hexdigest()
previous=out/'空碟源码-RC53.zip'
assert h(previous)=='49824513dbb8dc391c671d84e9dc404d4b76adc4b72479e2de0f4dc94cdc5f72'
archive=out/'空碟源码-RC54.zip'
files=['build.mjs','tour.inc','tour.css','tour.json','walk.mjs','paths.mjs','click.mjs','turning.mjs','handoff.mjs','control.mjs','words.mjs','profile.mjs','repeat.mjs','subjects.json','suite.py','inspect_payload.py','focus.mjs','orbit.mjs','release.mjs','compare.mjs','glance.mjs','gallery.mjs','layout.py','cabinet.html','cabinet.css','album.py','proof.py','source.py','README.md']
with ZipFile(previous) as old,ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=7) as z:
    assert old.testzip() is None
    for key in old.namelist():
        if key!='README.md':z.writestr(key,old.read(key))
    for f in files:z.write(here/f,(here/f).relative_to(root).as_posix())
    z.write(here/'README.md','README.md')
scratch=root/'Game/Prayer/test-output'
scratch.mkdir(parents=True,exist_ok=True)
with TemporaryDirectory(dir=scratch,prefix='study-') as folder,ZipFile(archive) as z:
    tree=Path(folder)
    assert z.testzip() is None and len(set(z.namelist()))==len(z.namelist())
    assert all((tree/k).resolve().is_relative_to(tree) for k in z.namelist())
    z.extractall(tree)
    work=tree/here.relative_to(root)
    for task in [['node','build.mjs'],[sys.executable,'suite.py'],[sys.executable,'web.py','--pack'],['node','delivery.mjs']]:
        subprocess.run(task,cwd=work,check=True)
    targets=[out/'神明的桌面-空碟-RC54.html',out/'DeskboundGods-RC54-Web.zip',dest/'build.json',dest/'index.html.gz',dest/'http.json']
    for p in targets+[here/f for f in files+['QA/village.mjs','QA/embedded.mjs','startup-bench.mjs','opening.mjs','stream.mjs','compare.mjs','cards.mjs','integrity.py','integrity.mjs','front.css','front.html','album.html','delivery.mjs','compressed.mjs','live.mjs','web.py','lineage.py','pulse.mjs','Mozilla/test.mjs','receipts.mjs','first.mjs','stamps.mjs']]:
        assert h(p)==h(tree/p.relative_to(root)),str(p)
    result=dict(archive=archive.name,sha256=h(archive),bytes=archive.stat().st_size,files=len(z.namelist()),rebuilt=h(targets[0]),web=h(targets[1]))
(dest/'source.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),'utf8')
print(result)

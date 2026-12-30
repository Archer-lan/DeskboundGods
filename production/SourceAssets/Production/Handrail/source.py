"""Rebuild the single-player HTML and web payload from an independent RC46 source tree."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
from tempfile import TemporaryDirectory
import subprocess,sys,json
here=Path(__file__).resolve().parent
root=here.parents[2]
out=root/'Builds'
dest=out/'Production/Handrail'
h=lambda p:sha256(p.read_bytes()).hexdigest()
previous=out/'空碟源码-RC45.zip'
assert h(previous)=='6ea755dc788ee2fd947c3a794fef69c20f460b4923313366552ba1bffec7dd7a'
archive=out/'空碟源码-RC46.zip'
files=['build.mjs','follow.inc','lift.inc','notes.inc','paths.mjs','gesture.mjs','portage.mjs','butterfly.mjs','integrated.mjs','rates.mjs','reveal.mjs','isolate.mjs','chip.mjs','stamps.mjs','stargaze.mjs','settle.mjs','beat.mjs','offline.mjs','letters.mjs','homecoming.mjs','probe.mjs','stalls.mjs','signs.mjs','dolly.mjs','glide.mjs','film.mjs','suite.py','walk.mjs','tilt.mjs','kitten.mjs','close.mjs','room.html','gallery.mjs','proof.py','source.py','README.md']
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
    for task in [['node','build.mjs'],[sys.executable,'suite.py'],[sys.executable,'web.py','--pack']]:
        subprocess.run(task,cwd=work,check=True)
    targets=[out/'神明的桌面-空碟-RC46.html',out/'DeskboundGods-RC46-Web.zip',dest/'build.json']
    for p in targets+[here/f for f in files+['web.py','arc.mjs','tracking.mjs','QA/village.mjs','orbit.mjs','pulse.mjs','sweep.mjs','pins.mjs','Mozilla/test.mjs']]:
        assert h(p)==h(tree/p.relative_to(root)),str(p)
    result=dict(archive=archive.name,sha256=h(archive),bytes=archive.stat().st_size,files=len(z.namelist()),rebuilt=h(targets[0]),web=h(targets[1]))
(dest/'source.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),'utf8')
print(result)

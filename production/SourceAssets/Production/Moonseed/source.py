"""Package the new source along with its RC62 ancestor and verify a clean rebuild."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from tempfile import TemporaryDirectory
from hashlib import sha256
import json,subprocess,sys
here=Path(__file__).resolve().parent
root=here.parents[2]
dest=root/'Builds/Production/Moonseed'
out=root/'Builds'
h=lambda f:sha256(f.read_bytes()).hexdigest()
old=out/'空碟源码-RC62.zip'
archive=out/'空碟源码-RC63.zip'
assert h(old)=='769bd7479dcead64d5e4be6b463702d8877007b77dc550076fd71d2e7d12b05c'
files=['build.mjs', 'moon.inc', 'moon.css', 'README.md', 'suite.py', 'evening.mjs', 'evening.py', 'mooncheck.mjs', 'revisit.mjs', 'source.py', 'proof.py', 'verify_local.py']
with ZipFile(old) as z,ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=7) as a:
    assert z.testzip() is None
    for f in z.namelist():
        if f!='README.md':a.writestr(f,z.read(f))
    for f in files:a.write(here/f,(here/f).relative_to(root).as_posix())
    a.write(here/'README.md','README.md')
scratch=root/'Game/Prayer/test-output'
scratch.mkdir(parents=True,exist_ok=True)
with TemporaryDirectory(dir=scratch,prefix='seed-') as td,ZipFile(archive) as z:
    stage=Path(td)
    assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
    assert all((stage/f).resolve().is_relative_to(stage) for f in z.namelist())
    z.extractall(stage)
    work=stage/here.relative_to(root)
    for cmd in [['node','build.mjs'],[sys.executable,'suite.py'],[sys.executable,'web.py','--pack'],['node','delivery.mjs']]:
        subprocess.run(cmd,cwd=work,check=True)
    targets=[out/'神明的桌面-空碟-RC63.html',out/'DeskboundGods-RC63-Web.zip',dest/'build.json',dest/'index.html.gz',dest/'http.json']
    for f in targets+[here/f for f in files+['controls.mjs','watch.mjs','watch.py','cross.py','ordinary.py','ordinary.mjs','flow.mjs','readability.mjs','QA/village.mjs','first.mjs','handoff.mjs','words.mjs','inspect_payload.py','lineage.py','integrity.mjs','integrity.py']]:
        assert h(f)==h(stage/f.relative_to(root)),str(f)
    result=dict(archive=archive.name,sha256=h(archive),files=len(z.namelist()),rebuilt=h(targets[0]),web=h(targets[1]),bytes=archive.stat().st_size)
    (dest/'source.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
    print(result)

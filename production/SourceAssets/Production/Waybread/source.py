"""Package the new source along with its RC60 ancestor and verify a clean rebuild."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from tempfile import TemporaryDirectory
from hashlib import sha256
import json,subprocess,sys
here=Path(__file__).resolve().parent
root=here.parents[2]
dest=root/'Builds/Production/Waybread'
out=root/'Builds'
h=lambda f:sha256(f.read_bytes()).hexdigest()
old=out/'空碟源码-RC60.zip'
archive=out/'空碟源码-RC61.zip'
assert h(old)=='ef3e46ab4500dca3082e9ba524c87cf809d31b9f5f8dbb5c156238b4cde33f88'
files=['build.mjs','petition.inc','trail.inc','trail.css','README.md','suite.py','ordinary.mjs','ordinary.py','flow.mjs','story.mjs','readability.mjs','source.py','proof.py']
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
    targets=[out/'神明的桌面-空碟-RC61.html',out/'DeskboundGods-RC61-Web.zip',dest/'build.json',dest/'index.html.gz',dest/'http.json']
    for f in targets+[here/f for f in files+['QA/village.mjs','first.mjs','handoff.mjs','words.mjs','inspect_payload.py','lineage.py','integrity.mjs','integrity.py']]:
        assert h(f)==h(stage/f.relative_to(root)),str(f)
    result=dict(archive=archive.name,sha256=h(archive),files=len(z.namelist()),rebuilt=h(targets[0]),web=h(targets[1]),bytes=archive.stat().st_size)
    (dest/'source.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
    print(result)

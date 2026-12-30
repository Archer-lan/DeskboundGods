"""Rebuild the single-player HTML and web payload from an independent RC52 source tree."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
from tempfile import TemporaryDirectory
import subprocess,sys,json
here=Path(__file__).resolve().parent
root=here.parents[2]
out=root/'Builds'
dest=out/'Production/Parchment'
h=lambda p:sha256(p.read_bytes()).hexdigest()
previous=out/'空碟源码-RC51.zip'
assert h(previous)=='0021e33c2d21a17ade9d3bc7cdeb16fe5c35ae27b5967c5b4e337611300d5998'
archive=out/'空碟源码-RC52.zip'
files=['build.mjs','book.mjs','reader.js','prepare.mjs','suite.py','integrity.py','integrity.mjs','inspect_payload.py','lineage.py','front.css','front.html','front-test.inc','layout.py','cards.mjs','orbit.mjs','gallery.mjs','album.html','album.py','source.py','proof.py','README.md']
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
    targets=[out/'神明的桌面-空碟-RC52.html',out/'DeskboundGods-RC52-Web.zip',dest/'build.json',dest/'index.html.gz',dest/'http.json']
    for p in targets+[here/f for f in files+['QA/village.mjs','QA/embedded.mjs','startup-bench.mjs','opening.mjs','stream.mjs','compare.mjs','delivery.mjs','compressed.mjs','live.mjs','web.py','lineage.py','pulse.mjs','Mozilla/test.mjs','receipts.mjs','first.mjs','stamps.mjs']]:
        assert h(p)==h(tree/p.relative_to(root)),str(p)
    result=dict(archive=archive.name,sha256=h(archive),bytes=archive.stat().st_size,files=len(z.namelist()),rebuilt=h(targets[0]),web=h(targets[1]))
(dest/'source.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),'utf8')
print(result)

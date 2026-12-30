"""Package the new source along with its RC73 ancestor and verify a clean rebuild."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from tempfile import TemporaryDirectory
from hashlib import sha256
import json,subprocess,sys
here=Path(__file__).resolve().parent
root=here.parents[2]
dest=root/'Builds/Production/Waypost'
out=root/'Builds'
h=lambda f:sha256(f.read_bytes()).hexdigest()
old=out/'空碟源码-RC73.zip'
archive=out/'空碟源码-RC74.zip'
assert h(old)=='a0cea47527159054311c6a881d353d60867aa2d1c692745454edb9da51a9ca77'
files=['build.mjs', 'waypost.inc', 'harvest.inc', 'waypost.css', 'suite.py', 'source.py', 'proof.py', 'README.md', 'stamps.mjs', 'timing.mjs', 'idleVillage.mjs', 'idleVillage.py', 'warm.mjs', 'openingProof.py', 'guard.mjs', 'soundCheck.mjs', 'arrival.mjs', 'preferences.mjs']
with ZipFile(old) as z,ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=7) as a:
    assert z.testzip() is None
    for f in z.namelist():
        if f!='README.md':a.writestr(f,z.read(f))
    for f in files:a.write(here/f,(here/f).resolve().relative_to(root).as_posix())
    a.write(here/'README.md','README.md')
scratch=root/'Game/Prayer/test-output'
scratch.mkdir(parents=True,exist_ok=True)
with TemporaryDirectory(dir=scratch,prefix='post-') as td,ZipFile(archive) as z:
    stage=Path(td)
    assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
    assert all((stage/f).resolve().is_relative_to(stage) for f in z.namelist())
    z.extractall(stage)
    work=stage/here.relative_to(root)
    for cmd in [['node','build.mjs'],[sys.executable,'suite.py'],[sys.executable,'web.py','--pack'],['node','delivery.mjs']]:
        subprocess.run(cmd,cwd=work,check=True)
    targets=[out/'神明的桌面-空碟-RC74.html',out/'DeskboundGods-RC74-Web.zip',dest/'build.json',dest/'index.html.gz',dest/'http.json']
    for f in targets+[here/f for f in files+['consider.mjs','patient.py','patient.mjs','serve.py','serve.mjs','answer.mjs','corners.mjs','restore.mjs','respond.mjs','respond.py','ask.py','Mozilla/ask.mjs','checkpoints.mjs','checkpoints.py','late.mjs','review.py','grip.mjs','halo.mjs','pointer.mjs','response.mjs','shelter.mjs','fold.py','Mozilla/fold.mjs','lanes.py','lanes.mjs','trailnotes.py','reprint.mjs','shoot.mjs','prints.mjs','prints.py','ride.mjs','followup.py','gallery.py','browse.mjs','sight.mjs','fireprint.py','Mozilla/sunprint.mjs','Mozilla/firefox.mjs','Mozilla/route.mjs','QA/embedded.mjs','again.mjs','sips.mjs','workshop.mjs','guide.py','pictures.mjs','extras.py','artisan.mjs','artisan.py','cinema.mjs','second.py','second.mjs','edges.mjs','mooncheck.mjs','revisit.mjs','evening.py','evening.mjs','verify_local.py','controls.mjs','watch.mjs','watch.py','cross.py','ordinary.py','ordinary.mjs','flow.mjs','readability.mjs','QA/village.mjs','first.mjs','handoff.mjs','words.mjs','inspect_payload.py','lineage.py','integrity.mjs','integrity.py']]:
        assert h(f)==h(stage/f.resolve().relative_to(root)),str(f)
    result=dict(archive=archive.name,sha256=h(archive),files=len(z.namelist()),rebuilt=h(targets[0]),web=h(targets[1]),bytes=archive.stat().st_size)
    (dest/'source.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
    print(result)

"""Package the new source along with its RC70 ancestor and verify a clean rebuild."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from tempfile import TemporaryDirectory
from hashlib import sha256
import json,subprocess,sys
here=Path(__file__).resolve().parent
root=here.parents[2]
dest=root/'Builds/Production/Iris'
out=root/'Builds'
h=lambda f:sha256(f.read_bytes()).hexdigest()
old=out/'空碟源码-RC70.zip'
archive=out/'空碟源码-RC71.zip'
assert h(old)=='d6a3cd144a3d520dcf92cf7ecc677da846b913016f4f560ced1adffb64d240db'
files=['build.mjs', 'resolution.inc', 'enamel.css', 'suite.py', 'source.py', 'proof.py', 'README.md', 'logic.mjs', 'eveningCheck.mjs', 'meal.py', 'preferences.mjs', 'paired.py', 'compare.mjs', 'compareProof.py', 'arrival.mjs', 'cadence.py', 'cadence.html', 'cadence.mjs', '../Framecheck/arrival70.mjs', '../Framecheck/audit70.py', '../Framecheck/draw70.mjs', '../Framecheck/isolate70.mjs', '../Framecheck/lens70.mjs', '../Framecheck/lens70.py', '../Framecheck/measures70.mjs', '../Framecheck/origin70.mjs', '../Framecheck/overview70.py', '../Framecheck/preheat.inc', '../Framecheck/probe70.mjs', '../Framecheck/queue70.py', '../Framecheck/RC70.md', '../Framecheck/readreport70.mjs', '../Framecheck/serial70.py', '../Framecheck/service70.mjs', '../Framecheck/timings.html']
with ZipFile(old) as z,ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=7) as a:
    assert z.testzip() is None
    for f in z.namelist():
        if f!='README.md':a.writestr(f,z.read(f))
    for f in files:a.write(here/f,(here/f).resolve().relative_to(root).as_posix())
    a.write(here/'README.md','README.md')
scratch=root/'Game/Prayer/test-output'
scratch.mkdir(parents=True,exist_ok=True)
with TemporaryDirectory(dir=scratch,prefix='iris-') as td,ZipFile(archive) as z:
    stage=Path(td)
    assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
    assert all((stage/f).resolve().is_relative_to(stage) for f in z.namelist())
    z.extractall(stage)
    work=stage/here.relative_to(root)
    for cmd in [['node','build.mjs'],[sys.executable,'suite.py'],[sys.executable,'web.py','--pack'],['node','delivery.mjs']]:
        subprocess.run(cmd,cwd=work,check=True)
    targets=[out/'神明的桌面-空碟-RC71.html',out/'DeskboundGods-RC71-Web.zip',dest/'build.json',dest/'index.html.gz',dest/'http.json']
    for f in targets+[here/f for f in files+['serve.py','serve.mjs','answer.mjs','corners.mjs','restore.mjs','respond.mjs','respond.py','ask.py','Mozilla/ask.mjs','checkpoints.mjs','checkpoints.py','late.mjs','review.py','grip.mjs','halo.mjs','pointer.mjs','response.mjs','shelter.mjs','fold.py','Mozilla/fold.mjs','lanes.py','lanes.mjs','trailnotes.py','reprint.mjs','shoot.mjs','prints.mjs','prints.py','ride.mjs','followup.py','gallery.py','browse.mjs','sight.mjs','fireprint.py','Mozilla/sunprint.mjs','Mozilla/firefox.mjs','Mozilla/route.mjs','QA/embedded.mjs','again.mjs','sips.mjs','workshop.mjs','guide.py','pictures.mjs','extras.py','artisan.mjs','artisan.py','cinema.mjs','second.py','second.mjs','edges.mjs','mooncheck.mjs','revisit.mjs','evening.py','evening.mjs','verify_local.py','controls.mjs','watch.mjs','watch.py','cross.py','ordinary.py','ordinary.mjs','flow.mjs','readability.mjs','QA/village.mjs','first.mjs','handoff.mjs','words.mjs','inspect_payload.py','lineage.py','integrity.mjs','integrity.py']]:
        assert h(f)==h(stage/f.resolve().relative_to(root)),str(f)
    result=dict(archive=archive.name,sha256=h(archive),files=len(z.namelist()),rebuilt=h(targets[0]),web=h(targets[1]),bytes=archive.stat().st_size)
    (dest/'source.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
    print(result)

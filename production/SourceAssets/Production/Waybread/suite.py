"""Regenerate single-file release checks from the audited RC60 lab."""
from pathlib import Path
here=Path(__file__).resolve().parent
previous=here.parent/'Wellspring'
if not (previous/'QA/village.mjs').exists():
    import sys,subprocess
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
for name in ['web.py','delivery.mjs','first.mjs','startup-bench.mjs','integrity.mjs','integrity.py','inspect_payload.py','greeting.mjs','boundary.mjs','release.mjs','QA/village.mjs','QA/embedded.mjs','live.mjs','live.py','passage.mjs','stream.mjs','handoff.mjs','firstframe.mjs','focus.mjs','walk.mjs','curtain.mjs','receipts.mjs','pulse.mjs','reflow.mjs','words.mjs','opening.mjs','glance.mjs','dwell.mjs','stamps.mjs','sustained.mjs','run.py']+['Mozilla/'+n for n in ['chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py']]:
    p=here/name
    p.parent.mkdir(parents=True,exist_ok=True)
    s=(previous/name).read_text('utf8')
    s=s.replace('Wellspring','Waybread').replace('Footlight','Wellspring').replace('RC60','RC61').replace('RC59','RC60')
    p.write_text(s,'utf8')
for name in ['tour.json','subjects.json']:
    (here/name).write_bytes((previous/name).read_bytes())
src=(previous/'lineage.py').read_text('utf8').replace('Production/Wellspring','Production/Waybread').replace('RC60','RC61')
src=src.replace("assert current['source']==previous", """old=previous
previous=load(run.parent/'Wellspring/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
assert current['source']==previous""")
(here/'lineage.py').write_text(src,'utf8')

"""Derive this release's local checks from the last archived chapter."""
from pathlib import Path
import sys,subprocess
here=Path(__file__).resolve().parent
previous=here.parent/'Moonseed'
if not (previous/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
common=['evening.mjs','evening.py','mooncheck.mjs','revisit.mjs','verify_local.py','controls.mjs','watch.mjs','watch.py','cross.py','web.py','delivery.mjs','first.mjs','inspect_payload.py','lineage.py','integrity.py','integrity.mjs','handoff.mjs','words.mjs','QA/village.mjs','QA/embedded.mjs','greeting.mjs','readability.mjs','flow.mjs','ordinary.py','ordinary.mjs','boundary.mjs','opening.mjs','walk.mjs','stream.mjs','passage.mjs','startup-bench.mjs']
common+=['Mozilla/'+name for name in ['chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py']]
for name in common:
    p=here/name
    p.parent.mkdir(parents=True,exist_ok=True)
    s=(previous/name).read_text('utf8').replace('Moonseed','Reedlight').replace('Sundial','Moonseed').replace('RC63','RC64').replace('RC62','RC63')
    if name=='lineage.py':
        s=s.replace("previous=load(run.parent/'Moonseed/build.json')", """previous=load(run.parent/'Sundial/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Moonseed/build.json')""")
    p.write_text(s,'utf8')
for name in ['tour.json','subjects.json']:(here/name).write_bytes((previous/name).read_bytes())

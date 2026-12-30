"""Reuse the RC57 lab on a clean player. Leave the evidence for both builds intact."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Portico'
if not (prev/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['startup-bench.mjs','web.py','receipts.mjs','first.mjs','stamps.mjs','QA/embedded.mjs','QA/village.mjs','run.py','pulse.mjs','live.py','live.mjs','stream.mjs','delivery.mjs','opening.mjs','integrity.py','integrity.mjs','cards.mjs','front.css','front.html','album.html','lineage.py']
files+=['Mozilla/'+k+'.mjs' for k in ('firefox','chrome','page','test','orbit','route','night')]
files+=['Mozilla/check.py','inspect_payload.py','orbit.mjs','compare.mjs','focus.mjs','release.mjs','control.mjs','repeat.mjs','walk.mjs','paths.mjs','click.mjs','turning.mjs','words.mjs','glance.mjs','gallery.mjs','layout.py','cabinet.html','cabinet.css','album.py','handoff.mjs']
for f in files:
    src=(prev/f).read_text('utf8').replace('Portico','Solstice').replace('RC57','RC58').replace('RC56','RC57')
    if f=='lineage.py':
        src=src.replace("assert current['source']==previous", """old=previous
previous=load(run.parent/'Portico/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
assert current['source']==previous""")
    if f in ('control.mjs','compare.mjs'):
        src=src.replace('[56,57]','[57,58]').replace('[56,56]','[57,57]').replace('(56+i)','(57+i)').replace("'-56-'", "'-57-'").replace("'56B':'56'","'57B':'57'")
    dest=base/f
    dest.parent.mkdir(exist_ok=True,parents=True)
    dest.write_text(src,'utf8')
print('Generated',len(files),'files')

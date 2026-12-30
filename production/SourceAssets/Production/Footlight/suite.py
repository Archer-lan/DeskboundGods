"""Reuse the RC58 lab on a clean player. Leave the evidence for both builds intact."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Solstice'
if not (prev/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['startup-bench.mjs','web.py','receipts.mjs','first.mjs','stamps.mjs','QA/embedded.mjs','QA/village.mjs','run.py','pulse.mjs','live.py','live.mjs','stream.mjs','delivery.mjs','opening.mjs','integrity.py','integrity.mjs','cards.mjs','front.css','front.html','album.html','lineage.py']
files+=['Mozilla/'+k+'.mjs' for k in ('firefox','chrome','page','test','orbit','route','night')]
files+=['Mozilla/check.py','inspect_payload.py','orbit.mjs','compare.mjs','focus.mjs','release.mjs','control.mjs','repeat.mjs','walk.mjs','paths.mjs','click.mjs','turning.mjs','words.mjs','glance.mjs','gallery.mjs','layout.py','cabinet.html','cabinet.css','album.py','handoff.mjs']
files+=['bays.mjs','clock.mjs','entrance.mjs','firstframe.mjs','greeting.mjs','boundary.mjs','onset.mjs','sustained.mjs','reflow.mjs']
for f in files:
    src=(prev/f).read_text('utf8').replace('Solstice','Footlight').replace('RC58','RC59').replace('RC57','RC58')
    if f!='lineage.py':src=src.replace('Portico','Solstice')
    if f=='lineage.py':
        src=src.replace("assert current['source']==previous", """old=previous
previous=load(run.parent/'Solstice/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
assert current['source']==previous""")
    if f in ('control.mjs','compare.mjs'):
        src=src.replace('[57,58]','[58,59]').replace('[57,57]','[58,58]').replace('(57+i)','(58+i)').replace("'-57-'", "'-58-'").replace("'57B':'57'","'58B':'58'")
    dest=base/f
    dest.parent.mkdir(exist_ok=True,parents=True)
    dest.write_text(src,'utf8')
print('Generated',len(files),'files')

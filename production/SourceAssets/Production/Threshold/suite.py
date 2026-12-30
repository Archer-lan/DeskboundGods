"""Reuse the RC55 lab on a clean player. Leave the evidence for both builds intact."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Lacquer'
if not (prev/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['startup-bench.mjs','web.py','receipts.mjs','first.mjs','stamps.mjs','QA/embedded.mjs','QA/village.mjs','run.py','pulse.mjs','live.py','live.mjs','stream.mjs','delivery.mjs','opening.mjs','integrity.py','integrity.mjs','cards.mjs','front.css','front.html','album.html','lineage.py']
files+=['Mozilla/'+k+'.mjs' for k in ('firefox','chrome','page','test','orbit','route','night')]
files+=['Mozilla/check.py','inspect_payload.py','orbit.mjs','compare.mjs','focus.mjs','release.mjs','control.mjs','repeat.mjs','walk.mjs','paths.mjs','click.mjs','turning.mjs','words.mjs','glance.mjs','gallery.mjs','layout.py','cabinet.html','cabinet.css','album.py','handoff.mjs']
for f in files:
    src=(prev/f).read_text('utf8').replace('Lacquer','Threshold').replace('RC55','RC56').replace('RC54','RC55')
    if f=='lineage.py':
        src=src.replace("assert current['source']==previous", """old=previous
previous=load(run.parent/'Lacquer/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
assert current['source']==previous""")
    if f in ('control.mjs','compare.mjs'):
        src=src.replace('[54,55]','[55,56]').replace('[54,54]','[55,55]').replace('(54+i)','(55+i)').replace("'-54-'", "'-55-'").replace("'54B':'54'","'55B':'55'")
    dest=base/f
    dest.parent.mkdir(exist_ok=True,parents=True)
    dest.write_text(src,'utf8')
print('Generated',len(files),'files')

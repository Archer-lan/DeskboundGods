"""Reuse the RC54 lab on a clean player. Leave the evidence for both builds intact."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Alcove'
if not (prev/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['startup-bench.mjs','web.py','receipts.mjs','first.mjs','stamps.mjs','QA/embedded.mjs','QA/village.mjs','run.py','pulse.mjs','live.py','live.mjs','stream.mjs','delivery.mjs','opening.mjs','integrity.py','integrity.mjs','cards.mjs','front.css','front.html','album.html','lineage.py']
files+=['Mozilla/'+k+'.mjs' for k in ('firefox','chrome','page','test','orbit','route','night')]
files+=['Mozilla/check.py','inspect_payload.py','orbit.mjs','compare.mjs','focus.mjs','release.mjs','control.mjs','repeat.mjs','walk.mjs','paths.mjs','click.mjs','turning.mjs','words.mjs','glance.mjs','gallery.mjs','layout.py','cabinet.html','cabinet.css','album.py','handoff.mjs']
for f in files:
    src=(prev/f).read_text('utf8').replace('Alcove','Lacquer').replace('RC54','RC55').replace('RC53','RC54')
    if f=='lineage.py':
        src=src.replace("assert current['source']==previous", """old=previous
previous=load(run.parent/'Alcove/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
assert current['source']==previous""")
    if f in ('control.mjs','compare.mjs'):
        src=src.replace('[53,54]','[54,55]').replace('[53,53]','[54,54]').replace('(53+i)','(54+i)').replace("'-53-'", "'-54-'").replace("'53B':'53'","'54B':'54'")
    if f=='repeat.mjs':
        assert src.count("report.sets.push({pass,summary,")==1
        src=src.replace("report.sets.push({pass,summary,","report.sets.push({pass,summary,spanMs:round(trial.frames.at(-1)[0]-trial.frames[0][0]),")
    if f=='turning.mjs':
        src=src.replace('RC54.html','RC55.html')
    dest=base/f
    dest.parent.mkdir(exist_ok=True,parents=True)
    dest.write_text(src,'utf8')
print('Generated',len(files),'files')

"""Use the shipped RC52 test drivers on the RC53 player."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Parchment'
if not (prev/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['startup-bench.mjs','web.py','receipts.mjs','first.mjs','stamps.mjs','QA/embedded.mjs','QA/village.mjs','run.py','pulse.mjs','live.py','live.mjs','stream.mjs','delivery.mjs','opening.mjs','integrity.py','integrity.mjs','cards.mjs','front.css','front.html','album.html','lineage.py']
files+=['Mozilla/'+k+'.mjs' for k in ('firefox','chrome','page','test','orbit','route','night')]
files.append('Mozilla/check.py')
for f in files:
    src=(prev/f).read_text('utf8').replace('Parchment','Cabinet').replace('RC52','RC53').replace('RC51','RC52')
    if f=='web.py':
        src=src.replace("game=h(page)","if '--stage' in sys.argv:page=run/'game.html'\ngame=h(page)")
    if f=='lineage.py':
        src=src.replace('previous=chime',"""previous=load(run.parent/'Parchment/build.json')
assert previous['source']==chime['sha256'] and previous['embedded']==chime['embedded']""")
    dest=base/f
    dest.parent.mkdir(exist_ok=True,parents=True)
    dest.write_text(src,'utf8')
print('Generated',len(files),'files')

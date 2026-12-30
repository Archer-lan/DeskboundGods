"""Adapt the existing gameplay drivers, updating the expected page order for the new carving."""
from pathlib import Path
import subprocess,sys
here=Path(__file__).resolve().parent
prev=here.parent/'Grove'
files=['meter.inc','meter.mjs','run.py','web.py','first.mjs','pour.mjs','history.mjs','tour.mjs','tracking.mjs','portraits.mjs','host.mjs','host.py']
files += ['QA/'+f+'.mjs' for f in ['embedded','village','queue']]
files += ['Mozilla/'+f+'.mjs' for f in ['chrome','firefox','night','orbit','page','route','test']]
files.append('Mozilla/check.py')
if not (prev/'QA/village.mjs').exists():subprocess.run([sys.executable,'prepare.py'],cwd=prev,check=True)
for name in files:
    f=here/name
    f.parent.mkdir(exist_ok=True)
    value=(prev/name).read_text('utf8').replace('RC29','RC30').replace('Grove','Carving')
    if name=='Mozilla/firefox.mjs':
        needle="await once(ws,'open')"
        assert value.count(needle)==1
        value=value.replace(needle,"await once(ws,'open',{signal:AbortSignal.timeout(12000)})")
    if name=='history.mjs':
        needle="before[0]==='gift'&&before[1]==='station'"
        assert value.count(needle)==1
        value=value.replace(needle,"before[0]==='gift'&&before[1]==='carving'&&before[2]==='station'&&before.filter(k=>k==='carving').length===1")
    if name=='Mozilla/route.mjs':
        needle="await advance(p,92);await frame('gift')"
        assert value.count(needle)==1
        value=value.replace(needle,"await advance(p,33);await frame('hand');await advance(p,59);await frame('gift')")
    f.write_text(value,'utf8')
print('Prepared',len(files),'drivers')


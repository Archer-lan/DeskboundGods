"""Paired APU runs, plus a high-performance device. Preserve every run."""
import json,subprocess,sys
from datetime import datetime,timezone
from hashlib import sha256
from pathlib import Path
here=Path(__file__).resolve().parent
base=here.parents[2]/'Builds/Production/Iris'
digest=lambda f:sha256(f.read_bytes()).hexdigest()
get=lambda f:json.loads(f.read_text('utf8'))
game=get(base/'build.json')
folder=base/game['sha256'][:10]/'comparison'
failed=[]
for i,group in enumerate([['apu','stock','rtx'],['stock','rtx','apu'],['rtx','apu','stock']],1):
    for target in group:
        if len(sys.argv)>1 and target not in sys.argv[1:]: continue
        assert digest(base/'game.html')==game['sha256']
        path=folder/f'{target}-hands-{i}.json'
        if path.exists():
            row=get(path)
            if row['complete'] and row['script']==digest(here/'compare.mjs') and row['sha256']==game['source' if target=='stock' else 'sha256']:
                continue
            failed.append(path.name);continue
        print(datetime.now(timezone.utc).strftime('%H:%M:%S'),target,i,flush=True)
        code=subprocess.run(['node','compare.mjs',target,str(i)],cwd=here).returncode
        if code:failed.append(path.name)
print('Failed',failed)
sys.exit(bool(failed))

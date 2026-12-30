"""Serial foreground replays. Never run timers in parallel."""
import subprocess,sys
from pathlib import Path
from hashlib import sha256
import json
here=Path(__file__).resolve().parent
user=here.parents[2]/'Builds'
file=user/'神明的桌面-空碟-RC67.html'
h=lambda p:sha256(p.read_bytes()).hexdigest()
key=h(file)[:10]
folder=user/'Production'/'Framecheck'/key/'runs'
targets=sys.argv[1:] or ['apu:cart','rtx:cart','rtx:hands','apu:hands','rtx:water','apu:water','rtx:supper','apu:supper']
for t in targets:
    profile,name=t.split(':')
    for i in range(1,4):
        path=folder/f'{profile}-{name}-{i}.json'
        if path.exists():
            a=json.loads(path.read_text("utf8"))
            if a['sha256']==h(file) and a['script']==h(here/'foreground.mjs') and a['complete']:
                print('Kept',path.name,flush=True)
                continue
            raise RuntimeError('Preserve prior trial for inspection before retesting: '+path.name)
        print('Begin',profile,name,i,flush=True)
        subprocess.run(['node','foreground.mjs',profile,name,str(i)],cwd=here,check=True)

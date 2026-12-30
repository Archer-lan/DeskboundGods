"""Retime dinner on each display adapter using freshly launched browsers."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys
here=Path(__file__).resolve().parent
root=here.parents[2]/'Builds/Production/Iris'
h=lambda p:sha256(p.read_bytes()).hexdigest()
key=h(root/'game.html')
target=root/key[:10]/'runs'
for i in [1,2,3]:
 for gpu in ['rtx','apu']:
    f=target/f'{gpu}-service-{i}.json'
    if f.exists():
        a=json.loads(f.read_text('utf8'))
        assert a['complete'] and a['sha256']==key and a['script']==h(here/'eveningCheck.mjs')
        continue
    assert key==h(root/'game.html')
    print(gpu,i,flush=True)
    subprocess.run(['node','eveningCheck.mjs',gpu,'service',str(i)],check=True,cwd=here)

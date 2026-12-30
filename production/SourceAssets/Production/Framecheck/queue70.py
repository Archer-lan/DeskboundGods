"""Run the load and interaction captures sequentially. Preserve failed evidence."""
import json,sys,subprocess
from pathlib import Path
from hashlib import sha256
from datetime import datetime,timezone
here=Path(__file__).resolve().parent
game=here.parents[2]/'Builds'
build=game/'神明的桌面-空碟-RC70.html'
sha=lambda f:sha256(f.read_bytes()).hexdigest()
key=sha(build)
dest=game/'Production'/'Framecheck'/key[:10]
assert key==json.loads((game/'Production/Supperbell/build.json').read_text('utf8'))['sha256']
def log(*text): print(datetime.now(timezone.utc).strftime('%H:%M:%S'),*text,flush=True)
groups=sys.argv[1:] or ['apu:plain','apu:hands','rtx:hands','apu:water','rtx:water','apu:service','rtx:service','apu:cart','rtx:cart','apu:supper','rtx:supper']
failed=[]
for test in groups:
    assert sha(build)==key
    gpu,mode=test.split(':')
    if mode in ['plain','gzip']:
        cmd=['node','arrival70.mjs']+(['--apu'] if gpu=='apu' else [])+(['--gzip'] if mode=='gzip' else [])
        result=dest/'opening'/f'{gpu}-{mode}-five.json'
        if result.exists():
            j=json.loads(result.read_text('utf8'))
            if j['sha256']==key and j.get('sameFile') and j['scriptSha256']==sha(here/'arrival70.mjs') and len(j['runs'])==20:
                log('Kept',test)
                continue
            failed.append(test)
            log('Prior trial retained for inspection',test)
            continue
    else:
        cmd=[sys.executable,'serial70.py',test]
    log('Begin',test)
    with (dest/(gpu+'-'+mode+'.log')).open('ab') as console:
        status=subprocess.run(cmd,cwd=here,stdout=console,stderr=subprocess.STDOUT).returncode
    if status:failed.append(test)
    log('End',test,status)
log('Failed',failed)
sys.exit(bool(failed))

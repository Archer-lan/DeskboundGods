from pathlib import Path
import json,subprocess,sys,time
p=Path('../../../Builds/Production/Moonseed')
key=json.loads((p/'build.json').read_text('utf8'))['sha256'][:10]
checks=['node mooncheck.mjs stage','node QA/village.mjs','node controls.mjs','node flow.mjs stage','node readability.mjs','node handoff.mjs','node first.mjs','node words.mjs','python integrity.py','python web.py']
failed=[]
for name in checks:
    assert json.loads((p/'build.json').read_text('utf8'))['sha256'].startswith(key)
    cmd=name.split()
    if cmd[0]=='python':cmd[0]=sys.executable
    log=p/(Path(cmd[1]).stem+'-'+key+'.txt')
    print('start',name,flush=True)
    with log.open('wb') as file:
        result=subprocess.run(cmd,stdout=file,stderr=subprocess.STDOUT)
    print('exit',result.returncode,flush=True)
    if result.returncode:failed.append(name)
print('failed',failed)
sys.exit(bool(failed))

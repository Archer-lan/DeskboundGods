# Independently reproduce the one-second transfer stall, with isolated output names.
from pathlib import Path
from subprocess import run
from hashlib import sha256
import json
base=Path(__file__).resolve().parent
out=base.parents[2]/'Builds/Production/Threshold'
h=lambda p:sha256(p.read_bytes()).hexdigest()
report=out/'gap.json'
first=h(report)
data=json.loads(report.read_text('utf8'))
assert data['finished'] and not data.get('failure') and data['scriptSha256']==h(base/'startup-bench.mjs')
run(['node','startup-bench.mjs','--gap','--file=神明的桌面-空碟-RC55.html'],cwd=base,check=True)
src=(base/'startup-bench.mjs').read_bytes()
assert src.count(b"'gap.json'")==1
test=base/'stall-repeat.mjs'
test.write_bytes(src.replace(b"'gap.json'",b"'gap-repeat.json'"))
run(['node',test.name,'--gap'],cwd=base,check=True)
assert first==h(report)

"""Generate versioned regression runners from the existing in-repository tests."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Relay'
def ensure(rel):
    target=base/rel
    data=(prev/rel).read_text('utf8').replace('Production/Relay','Production/Hourglass').replace('RC75','RC76').replace("parent/'Relay'","parent/'Hourglass'")
    target.parent.mkdir(exist_ok=True,parents=True)
    if not target.exists() or target.read_bytes()!=data.encode():target.write_bytes(data.encode())
if not (prev/'sips.mjs').exists():subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
for k in ['sips','again','controls','composure','answer','respond','ordinary','startup-bench','QA/embedded','delivery','inspect_payload.py','web.py','respond.py','ordinary.py','restore','guard','preferences','consider','flow','corners','passage','passage.py','Mozilla/ask','Mozilla/route','Mozilla/firefox','Mozilla/page','Mozilla/chrome']:
    if k=='delivery':
        s=(prev/'delivery.mjs').read_text('utf8')
        (base/'delivery.mjs').write_bytes(s[:s.index('const base=readFileSync')].replace('Production/Relay','Production/Hourglass').encode())
        continue
    ensure(k if k.endswith('.py') else k+'.mjs')
